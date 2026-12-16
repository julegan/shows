"use strict";
const { ACCOUNT_ID, ENDPOINT, primaryTicketUrl, toEvent } = require("./coffin-venuepilot");

const QUERY = `query SHOWSCoffinCoverage($filter: EventSearchArguments!, $after: String) {
  events(filter: $filter, first: 60, after: $after) {
    nodes { id name startTime doorTime canceled ticketsUrl venue { name street1 city state timezone } }
    pageInfo { hasNextPage endCursor }
  }
}`;

function portlandDay(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function providerId(row) {
  const id = row?.id;
  if (typeof id === "string" && id.trim() && id === id.trim()) return id;
  if (Number.isSafeInteger(id) && id > 0) return String(id);
  return null;
}

function classify(row) {
  if (row.canceled === true) return "canceled";
  if (row.canceled !== false) return "unverified";
  const venue = row.venue || {};
  if (!/^(?:the )?coffin(?: club)?$/i.test(String(venue.name || "").trim()) ||
      !/^portland$/i.test(String(venue.city || "").trim()) ||
      !/^(?:or|oregon)$/i.test(String(venue.state || "").trim()) ||
      !/^421\s+(?:s(?:e|outheast)\s+)?grand\b/i.test(String(venue.street1 || "").trim()) ||
      (venue.timezone && venue.timezone !== "America/Los_Angeles") ||
      typeof row.name !== "string" || !row.name.trim() ||
      typeof row.startTime !== "string" || !Number.isFinite(Date.parse(row.startTime)) ||
      (row.doorTime && (!Number.isFinite(Date.parse(row.doorTime)) ||
        Date.parse(row.doorTime) > Date.parse(row.startTime)))) return "unverified";
  if (row.ticketsUrl == null || (typeof row.ticketsUrl === "string" && !row.ticketsUrl.trim())) {
    return "missingTicketLink";
  }
  if (!primaryTicketUrl(row.ticketsUrl)) return "unusableTicketLink";
  return toEvent(row).startDate ? "ticketLinked" : "unverified";
}

function fingerprint(row) {
  const v = row.venue || {};
  return JSON.stringify([row.name, row.startTime, row.doorTime, row.canceled,
    row.ticketsUrl, v.name, v.street1, v.city, v.state, v.timezone]);
}

function summarize(rows, pages, startDate) {
  const result = { accountId: ACCOUNT_ID, startDate, pages, rawRows: rows.length,
    uniqueProviderIds: 0, duplicateRows: 0, rowsWithoutProviderId: 0,
    conflictingIds: 0, canceled: 0, unverified: 0,
    ticketLinked: 0, missingTicketLink: 0, unusableTicketLink: 0 };
  const byId = new Map();
  for (const row of rows) {
    const id = providerId(row);
    if (id === null) { result.rowsWithoutProviderId++; continue; }
    const key = fingerprint(row);
    const previous = byId.get(id);
    if (previous) {
      result.duplicateRows++;
      if (previous.key !== key) previous.conflict = true;
    } else {
      byId.set(id, { key, row, conflict: false });
    }
  }
  result.uniqueProviderIds = byId.size;
  for (const { row, conflict } of byId.values()) {
    if (conflict) result.conflictingIds++;
    else result[classify(row)]++;
  }
  return result;
}

async function probe({ appId = process.env.COFFIN_VENUEPILOT_APP_ID,
  request = fetch, startDate = portlandDay() } = {}) {
  if (typeof appId !== "string" || !/^[0-9a-f]{64}$/.test(appId)) {
    throw Error("Missing or invalid COFFIN_VENUEPILOT_APP_ID.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) throw Error("Invalid reporting date.");
  const rows = [], cursors = new Set();
  let after = null;
  for (let page = 1; page <= 4; page++) {
    let response;
    try {
      response = await request(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json",
          "x-vp-app-id": appId, "User-Agent": "SHOWS-coffin-coverage/1.0" },
        body: JSON.stringify({ operationName: "SHOWSCoffinCoverage", query: QUERY,
          variables: { filter: { accountIds: [ACCOUNT_ID], startDate }, after } }),
        signal: AbortSignal.timeout(16000), redirect: "error"
      });
    } catch (_) { throw Error("VenuePilot request failed; no coverage result."); }
    if (!response.ok) {
      const code = Number.isInteger(response.status) ? ` (HTTP ${response.status})` : "";
      throw Error(`VenuePilot denied or failed the request${code}.`);
    }
    let body;
    try { body = await response.json(); } catch (_) { throw Error("VenuePilot returned invalid JSON."); }
    const events = body?.data?.events;
    if (body?.errors?.length || !Array.isArray(events?.nodes) || events.nodes.length > 60 ||
        typeof events.pageInfo?.hasNextPage !== "boolean") {
      throw Error("VenuePilot did not return a valid events page.");
    }
    rows.push(...events.nodes);
    if (!events.pageInfo.hasNextPage) return summarize(rows, page, startDate);
    after = events.pageInfo.endCursor;
    if (typeof after !== "string" || !after.trim() || cursors.has(after)) {
      throw Error("VenuePilot pagination cursor was missing or repeated; no coverage result.");
    }
    cursors.add(after);
  }
  throw Error("VenuePilot exceeded the four-page probe limit; no partial result reported.");
}

async function main() {
  try {
    const result = await probe();
    console.log(JSON.stringify(result, null, 2));
    if (!(result.ticketLinked + result.missingTicketLink + result.unusableTicketLink)) {
      console.error("No active Coffin Club records with a verified venue and time were found.");
      process.exitCode = 1;
    }
  } catch (error) {
    // Do not print arbitrary errors, request/response bodies, or credential values.
    console.error(/^Missing or invalid COFFIN_|^Invalid reporting date\.$|^VenuePilot (?:request failed|denied or failed|returned invalid|did not return|pagination cursor|exceeded the four-page)/.test(error.message)
      ? error.message : "Coffin Club probe failed; no coverage result.");
    process.exitCode = 1;
  }
}

if (require.main === module) main();
module.exports = { QUERY, portlandDay, probe, summarize };
