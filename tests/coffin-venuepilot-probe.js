"use strict";
const assert = require("node:assert/strict");
const test = require("node:test");
const { ACCOUNT_ID, ENDPOINT } = require("../scripts/coffin-venuepilot");
const { probe, portlandDay } = require("../scripts/probe-coffin-venuepilot");
const secret = "a".repeat(64);
const date = "2026-12-16";
const venue = { name: "The Coffin Club", street1: "421 SE Grand Ave", city: "Portland",
  state: "OR", timezone: "America/Los_Angeles" };
const event = (id, overrides) => ({ id, name: "Public show", startTime: "2026-12-17T05:00:00Z",
  canceled: false, ticketsUrl: "https://tickets.venuepilot.com/e/event", venue, ...overrides });
const page = (nodes, cursor = null) => ({ ok: true, json: async () => ({ data: {
  events: { nodes, pageInfo: { hasNextPage: cursor !== null, endCursor: cursor } }
} }) });
const run = request => probe({ appId: secret, startDate: date, request });
test("Portland date is used across UTC midnight", () => {
  assert.equal(portlandDay(new Date("2026-12-17T01:00:00Z")), date);
});
test("counts unique IDs, not URLs or titles, and separates forms of holds", async () => {
  const cursors = [];
  const result = await run(async (url, options) => {
    assert.equal(url, ENDPOINT);
    assert.equal(options.redirect, "error");
    assert.equal(options.method, "POST");
    assert.equal(options.headers["x-vp-app-id"], secret);
    const body = JSON.parse(options.body);
    assert.deepEqual(body.variables.filter, { accountIds: [3434], startDate: date });
    assert.match(body.query, /^query /);
    assert(!JSON.stringify(body).includes(secret));
    cursors.push(body.variables.after);
    if (cursors.length === 1) return page([event(1), event(2), event(3, { ticketsUrl: null })], "next");
    return page([event("1"), event(4, { ticketsUrl: "" }),
      event(5, { ticketsUrl: "https://example.org/e/unusable" }),
      event(6, { canceled: true, ticketsUrl: null }),
      event(7, { venue: { ...venue, city: "Somewhere else" }, ticketsUrl: null }),
      event(8), event(8, { startTime: "2026-12-17T06:00:00Z" }), event(null)]);
  });
  assert.deepEqual(cursors, [null, "next"]);
  assert.deepEqual(result, { accountId: ACCOUNT_ID, startDate: date, pages: 2, rawRows: 11,
    uniqueProviderIds: 8, duplicateRows: 2, rowsWithoutProviderId: 1, conflictingIds: 1,
    canceled: 1, unverified: 1, ticketLinked: 2, missingTicketLink: 2, unusableTicketLink: 1 });
  assert(!JSON.stringify(result).includes(secret));
});
test("missing credentials stop before any request", async () => {
  await assert.rejects(probe({ appId: "", request: () => assert.fail("unexpected request") }), /Missing or invalid/);
});
test("HTTP, JSON, GraphQL and network errors never reflect provider or request details", async () => {
  await assert.rejects(run(async () => ({ ok: false, status: 403 })), /HTTP 403/);
  await assert.rejects(run(async () => ({ ok: true, json: async () => { throw Error(secret); } })),
    { message: "VenuePilot returned invalid JSON." });
  await assert.rejects(run(async () => ({ ok: true, json: async () => ({ errors: [{ message: secret }] }) })),
    { message: "VenuePilot did not return a valid events page." });
  await assert.rejects(run(async () => { throw Error(secret); }), { message: "VenuePilot request failed; no coverage result." });
});
test("repeated, blank, and over-budget cursors fail instead of reporting partial coverage", async () => {
  await assert.rejects(run(async () => page([], "same")), /missing or repeated/);
  await assert.rejects(run(async () => page([], " ")), /missing or repeated/);
  let calls = 0;
  await assert.rejects(run(async () => page([], String(++calls))), /four-page/);
  assert.equal(calls, 4);
});
test("an empty result is observable and is not evidence of venue coverage", async () => {
  const result = await run(async () => page([]));
  assert.equal(result.uniqueProviderIds, 0);
  assert.equal(result.ticketLinked + result.missingTicketLink + result.unusableTicketLink, 0);
});
