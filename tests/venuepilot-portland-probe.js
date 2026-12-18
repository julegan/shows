"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {run, windowFor, summary, MAX_PAGES} = require("../scripts/probe-venuepilot-portland");
const {ENDPOINT} = require("../scripts/coffin-venuepilot");
const appId = "a".repeat(64);
const now = new Date("2026-12-19T02:00:00Z"); // Dec 18 in Portland.
const venue = {id: 50, name: "The Coffin", city: "Portland", state: "OR",
  street1: "421 SE Grand Ave", timezone: "America/Los_Angeles"};
const event = (id, overrides = {}) => ({
  id, name: "Show " + id, startTime: "2026-12-19T05:00:00Z", canceled: false,
  slug: "show-" + id, ticketsUrl: "https://tickets.venuepilot.com/e/show-" + id + "?tracking=x",
  venue, ...overrides
});
const page = (nodes, hasNextPage = false, endCursor = null) => ({
  data: {events: {nodes, pageInfo: {hasNextPage, endCursor}}}
});
const mock = (fn, requests = []) => async (url, options) => {
  assert.equal(url, ENDPOINT);
  assert.equal(options.redirect, "error");
  assert.equal(options.headers["x-vp-app-id"], appId);
  const body = JSON.parse(options.body);
  requests.push(body.variables);
  return {ok: true, json: async () => fn(body.variables)};
};
const input = {appId, now};
test("bounded seven Portland dates, independent forward pagination, exact Portland/OR scope and conservative comparison", async () => {
  assert.deepEqual(windowFor(now), {startDate: "2026-12-18", endDate: "2026-12-24"});
  const requests = [];
  const other = {...venue, id: 99, name: "New Portland venue"};
  const request = mock(({filter, after}) => filter.accountIds[0] === 3434
    ? page([event(1)])
    : after === null
      ? page([event(1), event(2, {venue: other}), event(3, {venue: {...venue, city: "Portland", state: "ME", name: "OUTSIDE"}}),
          event(4, {venue: {...venue, city: "Vancouver", name: "OUTSIDE"}}),
          event(5, {venue: {...venue, state: null, name: "OUTSIDE"}}),
          event(6, {canceled: true}), event(7, {canceled: null}), event(8, {startTime: "2026-12-18T01:00:00Z"})], true, "p1")
      : page([event(2, {venue: other}), event(9, {venue: other, startTime: "2026-12-25T07:59:00Z"})]), requests);
  const report = await run({...input, request, venues: {venues: [{id: "coffin-club", name: "The Coffin Club", aliases: ["The Coffin"]}]},
    sources: {sources: [{id: "coffin-club", venueRegistryId: "coffin-club"}]},
    events: [{id: "approved", title: "Edited title", startsAt: "2026-12-18T21:00:00-08:00",
      venue: "The Coffin Club", url: "https://tickets.venuepilot.com/e/show-1"}]});
  assert.deepEqual(requests.map(x=>[x.filter.accountIds, x.after]), [[[3434],null],[[-1],null],[[-1],"p1"]]);
  assert.ok(requests.every(x => x.filter.startDate === "2026-12-18" && x.filter.endDate === "2026-12-24"));
  assert.equal(report.wildcard.status, "complete");
  assert.equal(report.wildcard.received, 10);
  assert.equal(report.wildcard.outsidePortlandOrUnknown, 3);
  assert.equal(report.wildcard.canceled, 1);
  assert.equal(report.wildcard.unresolvedPortlandRows, 1);
  assert.equal(report.wildcard.outsideStartWindow, 1);
  assert.equal(report.wildcard.duplicateIds, 1);
  assert.equal(report.wildcard.portlandCandidates, 3);
  assert.equal(report.venues.length, 2);
  const coffin = report.venues.find(v => v.venueId === "50"), candidate = report.venues.find(v => v.venueId === "99");
  assert.equal(coffin.accountId, null);
  assert.equal(coffin.account3434VenueObserved, true);
  assert.deepEqual(coffin.sourceIds, ["coffin-club"]);
  assert.equal(coffin.events[0].calendarComparison, "likely-listed");
  assert.equal(coffin.events[0].account3434EventObserved, true);
  assert.equal(candidate.registryMatch, null);
  assert.equal(candidate.events[0].calendarComparison, "needs-reconciliation");
  assert.equal(candidate.events[0].ticketUrl, "https://tickets.venuepilot.com/e/show-2");
  assert.ok(!JSON.stringify(report).includes("OUTSIDE") && !JSON.stringify(report).includes(appId));
  assert.match(summary(report), /not confirmed missing/);
});
test("page cap is incomplete, even with many valid events", async () => {
  let pages = 0;
  const report = await run({...input, request: mock(({filter}) => filter.accountIds[0] === 3434
    ? page([event(1)])
    : page([event(100 + pages)], true, "cursor-" + ++pages))});
  assert.equal(pages, MAX_PAGES);
  assert.equal(report.wildcard.status, "incomplete");
  assert.equal(report.wildcard.reason, "page limit reached");
  assert.equal(report.baselineNotObservedInWildcard, 1);
  assert.ok(!JSON.stringify(report).includes("cursor-"));
});
test("control failure stops wildcard; GraphQL error payload is never retained", async () => {
  let calls = 0;
  const report = await run({...input, request: mock(() => { calls++; return {errors: [{message: "PRIVATE " + appId}], ...page([event(1)])}; })});
  assert.equal(calls, 1);
  assert.equal(report.baseline.status, "incomplete");
  assert.equal(report.wildcard.status, "not-run");
  assert.ok(!JSON.stringify(report).includes("PRIVATE"));
});
test("repeat cursor and conflicting event IDs are reported, not passed as valid leads", async () => {
  let calls = 0;
  const report = await run({...input, request: mock(({filter}) => filter.accountIds[0] === 3434 ? page([event(1)]) :
    page([event(1, {name: "Conflicting " + ++calls})], true, "same"))});
  assert.equal(report.wildcard.status, "incomplete");
  assert.equal(report.wildcard.reason, "pagination did not advance");
  assert.equal(report.wildcard.conflictingIds, 1);
  assert.equal(report.wildcard.portlandCandidates, 0);
  assert.equal(report.venues.length, 0);
});
test("no guessed dates, venue IDs, cancellation or timezone; no credential in transport error", async () => {
  const report = await run({...input, request: mock(({filter}) => filter.accountIds[0] === 3434 ? page([event(1)]) :
    page([event(1), event(2,{startTime:"2026-12-18T21:00:00"}), event(3,{venue:{...venue,id:null}}),
     event(4,{venue:{...venue,timezone:null}}), event(5,{ticketsUrl:"https://untrusted.invalid/path", slug:"../../invalid"})]))});
  assert.equal(report.wildcard.unresolvedPortlandRows, 3);
  assert.equal(report.wildcard.portlandCandidates, 2);
  assert.equal(report.venues[0].events.find(e=>e.eventId==="5").ticketUrl,null);
  const failure = await run({...input, request: async () => {throw Error(appId)}});
  assert.equal(failure.baseline.reason,"request or response unavailable");
  assert.ok(!JSON.stringify(failure).includes(appId));
  await assert.rejects(run({...input,appId:"bad",request:()=>assert.fail("unexpected request")}),/Missing or invalid/);
});
