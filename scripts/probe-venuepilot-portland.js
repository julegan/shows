"use strict";
// Owner-reviewed or owner-dispatched discovery experiment, not an importer or a publication lane.
// The provider suggested the documented [-1] wildcard; city filtering is local.
// Never record out-of-region rows, raw responses, cursors, or credentials.
const fs = require("node:fs");
const path = require("node:path");
const { ACCOUNT_ID, ENDPOINT, providerId, primaryTicketUrl, slugPage } = require("./coffin-venuepilot");
const PAGE_SIZE = 60;
const MAX_PAGES = 20;
const BASELINE_MAX_PAGES = 4;
const DAYS = 90;
const WINDOW_DAYS = 7;
const MAX_REQUESTS = 160; // Total across both filters, including failed requests.
const REQUEST_SPACING_MS = 500;
const RETRY_BACKOFF_MS = 4000;
const MAX_TRANSIENT_RETRIES = 2;
const QUERY = `query SHOWSPortlandCandidates($filter: EventSearchArguments!, $after: String) {
  events(filter: $filter, first: ${PAGE_SIZE}, after: $after) {
    nodes { id slug name startTime canceled ticketsUrl venue { id name city state street1 timezone } }
    pageInfo { hasNextPage endCursor }
  }
}`;
const dayFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit"
});
function portlandDay(date) {
  const p = Object.fromEntries(dayFormat.formatToParts(date).map(({type, value}) => [type, value]));
  return [p.year, p.month, p.day].join("-");
}
function addDays(date, days) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0,10);
}
function windowFor(now, days = DAYS) {
  if (!Number.isInteger(days) || days < 1 || days > DAYS) throw Error("Invalid discovery duration");
  const startDate = portlandDay(now);
  return {startDate, endDate: addDays(startDate, days - 1)};
}
function requestedWindow(now, startDate, endDate, days = DAYS) {
  const full = windowFor(now, days);
  if (!startDate && !endDate) return full;
  const valid = date => typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date;
  if (!valid(startDate) || !valid(endDate) || startDate > endDate ||
      startDate < full.startDate || endDate > full.endDate) {
    throw Error("Select both Portland dates within the next 90 days, in chronological order");
  }
  return {startDate, endDate};
}
function reviewedRequest(now, value) {
  // A missing/invalid main-branch request must never silently trigger 90 days
  // of API calls. Reviewed pushes require two explicit, bounded dates.
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      typeof value.startDate !== "string" || !value.startDate ||
      typeof value.endDate !== "string" || !value.endDate) {
    throw Error("Reviewed discovery request requires explicit dates");
  }
  return requestedWindow(now, value.startDate, value.endDate);
}
function slicesFor({startDate, endDate}) {
  const windows = [];
  for (let start = startDate; start <= endDate; start = addDays(start, WINDOW_DAYS)) {
    windows.push({startDate: start, endDate: [addDays(start, WINDOW_DAYS - 1), endDate].sort()[0]});
  }
  return windows;
}
function windowsFor(now, days = DAYS) {
  return slicesFor(windowFor(now, days));
}
const norm = v => String(v ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const safeText = v => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 240) : "";
const explicitTimestamp = v => typeof v === "string" && /T.+(?:Z|[+-]\d\d:\d\d)$/i.test(v) && Number.isFinite(Date.parse(v));

const countKeys = ["pages", "received", "outsidePortlandOrUnknown", "canceled",
  "outsideStartWindow", "unresolvedPortlandRows", "duplicateIds"];
function emptyScan(accountId, status = "not-run", reason = null) {
  return {accountFilter: accountId, ...Object.fromEntries(countKeys.map(k => [k, 0])),
    conflictingIds: 0, status, reason, events: [], conflictingEventIds: []};
}
// Do not emit error messages/cause details from a credentialed request. Only
// explicitly recognized transient transport failures qualify for one delayed
// retry of the same read-only page; HTTP responses and GraphQL errors never do.
function requestFailure(error, signal, readingBody = false) {
  if (error?.name === "TimeoutError" || signal.reason?.name === "TimeoutError") {
    return {reason: "request timed out", retryable: true};
  }
  const code = error?.cause?.code || error?.code;
  if (["ECONNRESET", "ETIMEDOUT", "EAI_AGAIN", "UND_ERR_CONNECT_TIMEOUT",
       "UND_ERR_HEADERS_TIMEOUT", "UND_ERR_BODY_TIMEOUT", "UND_ERR_SOCKET"].includes(code)) {
    return {reason: "transient connection failure", retryable: true};
  }
  if (readingBody && error?.name === "SyntaxError") return {reason: "invalid JSON response", retryable: false};
  return {reason: "request or response unavailable", retryable: false};
}
async function requestPage({appId, request, accountId, window, after, budget, pause}) {
  let retry = false;
  while (budget.used < budget.limit) {
    if (budget.used) await pause(retry ? RETRY_BACKOFF_MS : REQUEST_SPACING_MS);
    budget.used++;
    const signal = AbortSignal.timeout(10000);
    let response, failure;
    try {
      response = await request(ENDPOINT, {
        method: "POST", redirect: "error", signal,
        headers: {"Content-Type": "application/json", Accept: "application/json",
          "x-vp-app-id": appId, "User-Agent": "SHOWS-venuepilot-discovery/0.1"},
        body: JSON.stringify({query: QUERY, variables: {
          filter: {accountIds: [accountId], ...window}, after
        }})
      });
    } catch (error) { failure = requestFailure(error, signal); }
    if (!failure) {
      if (!response.ok) return {reason: "HTTP " + (Number.isInteger(response.status) ? response.status : "error")};
      try { return {payload: await response.json()}; }
      catch (error) { failure = requestFailure(error, signal, true); }
    }
    if (!failure.retryable || retry || budget.retries >= MAX_TRANSIENT_RETRIES ||
        budget.used >= budget.limit) return {reason: failure.reason};
    budget.retries++;
    retry = true;
  }
  return {reason: "total request limit reached"};
}
async function scan({appId, request, accountId, window, maxPages, budget = {used: 0, limit: MAX_REQUESTS, retries: 0}, pause = async () => {}}) {
  const result = emptyScan(accountId, "incomplete");
  const byId = new Map(), conflicts = new Set(), cursors = new Set();
  let after = null;
  while (result.pages < maxPages) {
    const {payload, reason} = await requestPage({appId, request, accountId, window, after, budget, pause});
    if (reason) { result.reason = reason; break; }
    if (payload?.errors?.length) { result.reason = "GraphQL returned errors; no partial page accepted"; break; }
    const conn = payload?.data?.events;
    if (!Array.isArray(conn?.nodes) || conn.nodes.length > PAGE_SIZE ||
        typeof conn.pageInfo?.hasNextPage !== "boolean") {
      result.reason = "unexpected response shape"; break;
    }
    result.pages++;
    result.received += conn.nodes.length;
    for (const row of conn.nodes) {
      const v = row?.venue;
      if (norm(v?.city) !== "portland" || !["or", "oregon"].includes(norm(v?.state))) {
        result.outsidePortlandOrUnknown++; continue;
      }
      if (row.canceled === true) { result.canceled++; continue; }
      const eventId = providerId(row.id), venueId = providerId(v.id);
      if (row.canceled !== false || !eventId || !venueId || !safeText(row.name) ||
          !safeText(v.name) || v.timezone !== "America/Los_Angeles" || !explicitTimestamp(row.startTime)) {
        result.unresolvedPortlandRows++; continue;
      }
      const date = portlandDay(new Date(row.startTime));
      if (date < window.startDate || date > window.endDate) { result.outsideStartWindow++; continue; }
      const entry = {eventId, venueId, venue: safeText(v.name), street: safeText(v.street1),
        date, startsAt: new Date(row.startTime).toISOString(), title: safeText(row.name),
        ticketUrl: primaryTicketUrl(row.ticketsUrl), providerEventUrl: slugPage(row.slug)};
      if (byId.has(eventId)) {
        result.duplicateIds++;
        if (JSON.stringify(byId.get(eventId)) !== JSON.stringify(entry)) conflicts.add(eventId);
      } else byId.set(eventId, entry);
    }
    if (!conn.pageInfo.hasNextPage) {result.status = "complete"; break;}
    const cursor = conn.pageInfo.endCursor;
    if (typeof cursor !== "string" || !cursor || cursors.has(cursor) || !conn.nodes.length) {
      result.reason = "pagination did not advance"; break;
    }
    cursors.add(cursor); after = cursor;
  }
  if (result.status !== "complete" && !result.reason) result.reason = "page limit reached";
  result.conflictingIds = conflicts.size;
  // A conflicting identity is never passed off as a candidate.
  for (const id of conflicts) byId.delete(id);
  return {...result, events: [...byId.values()], conflictingEventIds: [...conflicts]};
}

function compare({wildcard, baseline, events, venues, sources, window}) {
  const registry = venues.venues || [];
  const approved = events.filter(e => String(e.startsAt || "").slice(0,10) >= window.startDate &&
    String(e.startsAt || "").slice(0,10) <= window.endDate);
  const names = new Map();
  for (const venue of registry) {
    for (const name of [venue.name, ...(venue.aliases || [])]) {
      const n = norm(name);
      if (n) names.set(n, [...new Set([...(names.get(n) || []), venue.id])]);
    }
  }
  const venueKey = name => {
    const ids = names.get(norm(name));
    return ids?.length === 1 ? "registry:" + ids[0] : "name:" + norm(name);
  };
  const baselineIds = new Set(baseline.events.map(e => e.eventId));
  const baselineVenueIds = new Set(baseline.events.map(e => e.venueId));
  const wildIds = new Set(wildcard.events.map(e => e.eventId));
  const groups = new Map();
  for (const row of wildcard.events) {
    const ids = names.get(norm(row.venue)) || [];
    const registryId = ids.length === 1 ? ids[0] : null;
    const related = approved.filter(e => String(e.startsAt).slice(0,10) === row.date &&
      venueKey(e.venue) === venueKey(row.venue));
    const urls = [row.ticketUrl, row.providerEventUrl].filter(Boolean);
    const byLink = related.filter(e => [e.url, ...(e.sources || []).map(s => s.url)]
      .some(url => urls.includes(primaryTicketUrl(url))));
    const byTitle = related.filter(e => norm(e.title) === norm(row.title));
    const matched = [...new Set([...byLink, ...byTitle])];
    const match = matched.length === 1 ? "likely-listed" : matched.length > 1 ? "ambiguous" : "needs-reconciliation";
    const entry = {...row, account3434EventObserved: baselineIds.has(row.eventId),
      calendarComparison: match, matchingApprovedIds: matched.map(e => e.id)};
    if (!groups.has(row.venueId)) groups.set(row.venueId, {
      venueId: row.venueId, venue: row.venue, street: row.street,
      accountId: null, account3434VenueObserved: baselineVenueIds.has(row.venueId),
      registryMatch: registryId,
      sourceIds: registryId ? [...new Set((sources.sources || [])
        .filter(s => s.venueRegistryId === registryId || s.id === sources.sharedSourceCoverage?.[registryId])
        .map(s => s.id))] : [],
      events: []
    });
    groups.get(row.venueId).events.push(entry);
  }
  const {events: wildcardEvents, conflictingEventIds: _wildcardConflicts, ...wildcardCounts} = wildcard;
  const {events: baselineEvents, conflictingEventIds: _baselineConflicts, ...baselineCounts} = baseline;
  return {
    window, wildcard: {...wildcardCounts, portlandCandidates: wildcardEvents.length},
    baseline: {...baselineCounts, portlandCandidates: baselineEvents.length},
    // No account ID is present in the public event/venue schema. A venue may
    // host several promoters. Even absence from a completed baseline is not proof of account ownership.
    baselineNotObservedInWildcard: baselineEvents.filter(e => !wildIds.has(e.eventId)).length,
    venues: [...groups.values()].sort((a,b) => a.venue.localeCompare(b.venue)),
    limitations: [
      "Only announced events with explicit Portland, Oregon and Pacific timezone, non-canceled status, stable IDs and starts within the requested Portland dates are candidates.",
      "Complete means pagination ended, not that every real-world event or account was returned. Incomplete scans cannot establish absence.",
      "Venue IDs are NOT account IDs. The API does not return account ownership; request account IDs from VenuePilot using these venue/event leads.",
      "Calendar comparisons are conservative original-link/title/date/venue matches, not verification of clocks, status, identity, scope or a missing event. No records are imported."
    ]
  };
}
// Keep valid candidates from all scanned windows; a provider identity that
// disagrees across windows is excluded rather than counted as two events.
function combineScans(scans, accountId) {
  const combined = emptyScan(accountId);
  const byId = new Map(), conflicts = new Set();
  for (const scan of scans) {
    for (const key of countKeys) combined[key] += scan[key];
    for (const id of scan.conflictingEventIds) conflicts.add(id);
    for (const event of scan.events) {
      if (byId.has(event.eventId)) {
        combined.duplicateIds++;
        if (JSON.stringify(byId.get(event.eventId)) !== JSON.stringify(event)) conflicts.add(event.eventId);
      } else byId.set(event.eventId, event);
    }
  }
  for (const id of conflicts) byId.delete(id);
  combined.events = [...byId.values()];
  combined.conflictingEventIds = [...conflicts];
  combined.conflictingIds = conflicts.size;
  combined.status = scans.every(s => s.status === "complete") ? "complete"
    : scans.every(s => s.status === "not-run") ? "not-run" : "incomplete";
  const reasons = [...new Set(scans.map(s => s.reason).filter(Boolean))];
  combined.reason = reasons.length ? reasons.join("; ") : null;
  return combined;
}
function summarizeScan(scan) {
  const {events, conflictingEventIds, ...counts} = scan;
  return {...counts, portlandCandidates: events.length};
}
function haltReason(scan) {
  // Stop on transport/provider errors (including rate limiting and the
  // provider's documented HTTP 500 auth failure). After bounded transport-only retry, stop.
  if (scan.status === "incomplete" &&
      !["page limit reached", "pagination did not advance"].includes(scan.reason)) return scan.reason;
  return null;
}
async function run({appId, request = fetch, now = new Date(), events = [], venues = {}, sources = {},
  days = DAYS, startDate, endDate, maxRequests = MAX_REQUESTS, pause = async () => {}}) {
  if (!/^[a-f0-9]{64}$/i.test(appId || "")) throw Error("Missing or invalid owner-configured VenuePilot app ID");
  if (!Number.isInteger(maxRequests) || maxRequests < 1 || maxRequests > MAX_REQUESTS) throw Error("Invalid request budget");
  const window = requestedWindow(now, startDate, endDate, days);
  const budget = {used: 0, limit: maxRequests, retries: 0};
  const baselines = [], wildcards = [], windows = [];
  let stopped = null;
  for (const slice of slicesFor(window)) {
    if (!stopped && budget.used >= budget.limit) stopped = "total request limit reached";
    const baseline = stopped ? emptyScan(ACCOUNT_ID, "not-run", stopped)
      : await scan({appId, request, accountId: ACCOUNT_ID, window: slice,
        maxPages: BASELINE_MAX_PAGES, budget, pause});
    stopped ||= haltReason(baseline);
    const wildcard = stopped ? emptyScan(-1, "not-run", stopped)
      : baseline.status !== "complete" ? emptyScan(-1, "not-run", "baseline incomplete")
      : budget.used >= budget.limit ? emptyScan(-1, "not-run", "total request limit reached")
      : await scan({appId, request, accountId: -1, window: slice, maxPages: MAX_PAGES, budget, pause});
    stopped ||= haltReason(wildcard);
    if (!stopped && budget.used >= budget.limit &&
        (baseline.status !== "complete" || wildcard.status !== "complete")) stopped = "total request limit reached";
    baselines.push(baseline); wildcards.push(wildcard);
    windows.push({...slice, baseline: summarizeScan(baseline), wildcard: summarizeScan(wildcard)});
  }
  const baseline = combineScans(baselines, ACCOUNT_ID);
  const wildcard = combineScans(wildcards, -1);
  return {...compare({wildcard, baseline, events, venues, sources, window}),
    requestBudget: {used: budget.used, limit: budget.limit}, transientRetries: budget.retries, stopped,
    windows};
}
function summary(report) {
  const candidates = report.venues.flatMap(v => v.events);
  return [
    "## VenuePilot Portland discovery — review only",
    "", `Portland dates: ${report.window.startDate} through ${report.window.endDate}.`,
    "", `- Completed windows (both filters): ${report.windows.filter(w => w.baseline.status === "complete" && w.wildcard.status === "complete").length}/${report.windows.length}.`,
    `- Provider requests: ${report.requestBudget.used}/${report.requestBudget.limit}; transient retries: ${report.transientRetries}.`,
    `- Account 3434 control: ${report.baseline.status}; ${report.baseline.portlandCandidates} Portland candidates across ${report.baseline.pages} pages.`,
    `- Wildcard query: ${report.wildcard.status}; ${report.wildcard.received} rows examined across ${report.wildcard.pages} pages; ${report.wildcard.portlandCandidates} Portland candidates.`,
    `- VenuePilot venue IDs: ${report.venues.length}; ${new Set(report.venues.map(v => v.registryMatch).filter(Boolean)).size} distinct matched SHOWS venues; ${report.venues.filter(v => !v.registryMatch).length} IDs without a unique existing venue-name match.`,
    `- Additional account leads: ${report.venues.flatMap(v => v.events).filter(e => !e.account3434EventObserved).length} candidate events not observed in account 3434 (not proof of another account ID).`,
    `- Candidate events needing calendar reconciliation: ${candidates.filter(e => e.calendarComparison !== "likely-listed").length} (not confirmed missing).`,
    `- Account 3434 control events not observed in wildcard: ${report.baselineNotObservedInWildcard} (not proof of absence).`,
    "", ...(!report.baseline.portlandCandidates ? ["No usable account 3434 control events were found; wildcard coverage cannot be checked against a positive control."] : []),
    report.wildcard.reason ? `Wildcard limitation: ${report.wildcard.reason}.` : "Wildcard pagination ended.",
    "", "| Portland dates | Control status | Wildcard status | Wildcard pages | Portland candidates |",
    "| --- | --- | --- | ---: | ---: |",
    ...report.windows.map(w => `| ${w.startDate} – ${w.endDate} | ${w.baseline.status}${w.baseline.reason ? " (" + w.baseline.reason + ")" : ""} | ${w.wildcard.status}${w.wildcard.reason ? " (" + w.wildcard.reason + ")" : ""} | ${w.wildcard.pages} | ${w.wildcard.portlandCandidates} |`),
    "", "Download the Portland-only JSON artifact for venue and event references; ask VenuePilot to confirm account IDs. No calendar changes or new sources were activated.",
    "", ...report.limitations.map(l => "- " + l), ""
  ].join("\n");
}
if (require.main === module) {
  (async () => {
    const root = path.resolve(__dirname, "..");
    const raw = fs.readFileSync(path.join(root, "events.js"), "utf8");
    const events = JSON.parse(raw.match(/window\.SHOWS_EVENTS\s*=\s*(\[[\s\S]*?\]);\s*$/)?.[1] || "null");
    if (!Array.isArray(events)) throw Error("Approved dataset unavailable");
    const venues = require("../discovery/venues.json"), sources = require("../discovery/sources.json");
    const now = new Date();
    let startDate = process.env.VENUEPILOT_START_DATE || undefined;
    let endDate = process.env.VENUEPILOT_END_DATE || undefined;
    try {
      if (process.env.GITHUB_EVENT_NAME === "push") {
        const request = JSON.parse(fs.readFileSync(path.join(root, "discovery", "venuepilot-discovery-request.json"), "utf8"));
        ({startDate, endDate} = reviewedRequest(now, request));
      } else {
        requestedWindow(now, startDate, endDate);
      }
    } catch (_) {
      console.error("Invalid reviewed discovery request or dates. A main push requires both valid Portland dates (YYYY-MM-DD) within the next 90 days; a manual run may leave both dates blank.");
      process.exitCode = 1;
      return;
    }
    const report = await run({appId: process.env.COFFIN_VENUEPILOT_APP_ID, events, venues, sources, now, startDate, endDate,
      pause: ms => new Promise(resolve => setTimeout(resolve, ms))});
    fs.writeFileSync("venuepilot-portland-report.json", JSON.stringify(report, null, 2) + "\n");
    const message = summary(report);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, message);
    console.log(message);
    // Keep partial reports available, but do not give the workflow a green result.
    if (report.baseline.status !== "complete" || report.wildcard.status !== "complete" || report.wildcard.conflictingIds ||
        report.baseline.conflictingIds || report.baselineNotObservedInWildcard) process.exitCode = 1;
  })().catch(() => { console.error("VenuePilot experiment could not produce a report; check owner configuration and repository inputs."); process.exitCode = 1; });
}
module.exports = {run, scan, compare, windowFor, windowsFor, requestedWindow, reviewedRequest, summary, MAX_PAGES, BASELINE_MAX_PAGES, MAX_REQUESTS};
