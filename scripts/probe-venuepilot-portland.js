"use strict";
// Owner-dispatched discovery experiment, not an importer or a publication lane.
// The provider suggested the documented [-1] wildcard; city filtering is local.
// Never record out-of-region rows, raw responses, cursors, or credentials.
const fs = require("node:fs");
const path = require("node:path");
const { ACCOUNT_ID, ENDPOINT, providerId, primaryTicketUrl, slugPage } = require("./coffin-venuepilot");
const PAGE_SIZE = 60;
const MAX_PAGES = 20;
const BASELINE_MAX_PAGES = 4;
const DAYS = 7;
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
function windowFor(now) {
  const startDate = portlandDay(now);
  const end = new Date(startDate + "T12:00:00Z");
  end.setUTCDate(end.getUTCDate() + DAYS - 1);
  return {startDate, endDate: end.toISOString().slice(0,10)};
}
const norm = v => String(v ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const safeText = v => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 240) : "";
const explicitTimestamp = v => typeof v === "string" && /T.+(?:Z|[+-]\d\d:\d\d)$/i.test(v) && Number.isFinite(Date.parse(v));

async function scan({appId, request, accountId, window, maxPages}) {
  const result = {accountFilter: accountId, pages: 0, received: 0, outsidePortlandOrUnknown: 0,
    canceled: 0, outsideStartWindow: 0, unresolvedPortlandRows: 0, duplicateIds: 0,
    conflictingIds: 0, status: "incomplete", reason: null};
  const byId = new Map(), conflicts = new Set(), cursors = new Set();
  let after = null;
  while (result.pages < maxPages) {
    let response, payload;
    try {
      response = await request(ENDPOINT, {
        method: "POST", redirect: "error", signal: AbortSignal.timeout(10000),
        headers: {"Content-Type": "application/json", Accept: "application/json",
          "x-vp-app-id": appId, "User-Agent": "SHOWS-venuepilot-discovery/0.1"},
        body: JSON.stringify({query: QUERY, variables: {
          filter: {accountIds: [accountId], ...window}, after
        }})
      });
      if (!response.ok) { result.reason = "HTTP " + (Number.isInteger(response.status) ? response.status : "error"); break; }
      payload = await response.json();
    } catch (_) { result.reason = "request or response unavailable"; break; }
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
  return {...result, events: [...byId.values()]};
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
  const {events: wildcardEvents, ...wildcardCounts} = wildcard;
  const {events: baselineEvents, ...baselineCounts} = baseline;
  return {
    window, wildcard: {...wildcardCounts, portlandCandidates: wildcardEvents.length},
    baseline: {...baselineCounts, portlandCandidates: baselineEvents.length},
    // No account ID is present in the public event/venue schema. A venue may
    // host several promoters. Even absence from a completed baseline is not proof of account ownership.
    baselineNotObservedInWildcard: baselineEvents.filter(e => !wildIds.has(e.eventId)).length,
    venues: [...groups.values()].sort((a,b) => a.venue.localeCompare(b.venue)),
    limitations: [
      "Only announced events with explicit Portland, Oregon and Pacific timezone, non-canceled status, stable IDs and starts within the seven Portland dates are candidates.",
      "Complete means pagination ended, not that every real-world event or account was returned. Incomplete scans cannot establish absence.",
      "Venue IDs are NOT account IDs. The API does not return account ownership; request account IDs from VenuePilot using these venue/event leads.",
      "Calendar comparisons are conservative original-link/title/date/venue matches, not verification of clocks, status, identity, scope or a missing event. No records are imported."
    ]
  };
}
async function run({appId, request = fetch, now = new Date(), events = [], venues = {}, sources = {}}) {
  if (!/^[a-f0-9]{64}$/i.test(appId || "")) throw Error("Missing or invalid owner-configured VenuePilot app ID");
  const window = windowFor(now);
  // Scoped control first; do not proceed to wildcard if the known account request fails.
  const baseline = await scan({appId, request, accountId: ACCOUNT_ID, window, maxPages: BASELINE_MAX_PAGES});
  const wildcard = baseline.status === "complete"
    ? await scan({appId, request, accountId: -1, window, maxPages: MAX_PAGES})
    : {accountFilter: -1, status: "not-run", reason: "baseline incomplete", pages: 0, received: 0, events: []};
  return compare({wildcard, baseline, events, venues, sources, window});
}
function summary(report) {
  const candidates = report.venues.flatMap(v => v.events);
  return [
    "## VenuePilot Portland discovery — review only",
    "", `Portland dates: ${report.window.startDate} through ${report.window.endDate}.`,
    "", `- Account 3434 control: ${report.baseline.status}; ${report.baseline.portlandCandidates} Portland candidates across ${report.baseline.pages} pages.`,
    `- Wildcard query: ${report.wildcard.status}; ${report.wildcard.received} rows examined across ${report.wildcard.pages} pages; ${report.wildcard.portlandCandidates} Portland candidates.`,
    `- Venue leads: ${report.venues.length}; ${report.venues.filter(v => !v.registryMatch).length} without a unique existing venue-name match.`,
    `- Candidate events needing calendar reconciliation: ${candidates.filter(e => e.calendarComparison !== "likely-listed").length} (not confirmed missing).`,
    `- Account 3434 control events not observed in wildcard: ${report.baselineNotObservedInWildcard} (not proof of absence).`,
    "", ...(!report.baseline.portlandCandidates ? ["No usable account 3434 control events were found; wildcard coverage cannot be checked against a positive control."] : []),
    report.wildcard.reason ? `Wildcard limitation: ${report.wildcard.reason}.` : "Wildcard pagination ended.",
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
    const report = await run({appId: process.env.COFFIN_VENUEPILOT_APP_ID, events, venues, sources});
    fs.writeFileSync("venuepilot-portland-report.json", JSON.stringify(report, null, 2) + "\n");
    const message = summary(report);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, message);
    console.log(message);
    // Keep partial reports available, but do not give the workflow a green result.
    if (report.wildcard.status !== "complete" || report.wildcard.conflictingIds ||
        report.baseline.conflictingIds || report.baselineNotObservedInWildcard) process.exitCode = 1;
  })().catch(() => { console.error("VenuePilot experiment could not produce a report; check owner configuration and repository inputs."); process.exitCode = 1; });
}
module.exports = {run, scan, compare, windowFor, summary, MAX_PAGES, BASELINE_MAX_PAGES};
