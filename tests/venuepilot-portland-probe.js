"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {run, windowFor, windowsFor, requestedWindow, reviewedRequest, summary, MAX_PAGES, MAX_REQUESTS} = require("../scripts/probe-venuepilot-portland");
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
const input = {appId, now, days: 7};
test("bounded seven Portland dates, independent forward pagination, exact Portland/OR scope and conservative comparison", async () => {
  assert.deepEqual(windowFor(now, 7), {startDate: "2026-12-18", endDate: "2026-12-24"});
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

test("default 90 consecutive Portland dates finds an additional venue in the last window", async () => {
  const requests = [];
  const windows = windowsFor(now);
  assert.deepEqual(windowFor(now), {startDate: "2026-12-18", endDate: "2027-03-17"});
  assert.equal(windows.length, 13);
  assert.deepEqual(windows.at(-1), {startDate: "2027-03-12", endDate: "2027-03-17"});
  const allDates = windows.flatMap(w => {
    const dates = [];
    for (let d = new Date(w.startDate + "T12:00:00Z"); d.toISOString().slice(0,10) <= w.endDate; d.setUTCDate(d.getUTCDate()+1)) dates.push(d.toISOString().slice(0,10));
    return dates;
  });
  assert.equal(allDates.length, 90);
  assert.equal(new Set(allDates).size, 90);
  assert.ok(allDates.every((d,i) => !i || Date.parse(d) - Date.parse(allDates[i-1]) === 86400000));
  const late = event(99, {startTime:"2027-03-18T06:59:00Z",venue:{...venue,id:99,name:"Late venue"}});
  const report = await run({appId, now, request: mock(({filter}) => {
    if (filter.startDate === windows[0].startDate) return page([event(1)]);
    // A spanning event appears again on the following slice, but is excluded
    // from its start-date candidate set instead of artificially inflating coverage.
    if (filter.startDate === windows[1].startDate) return page([event(1)]);
    if (filter.startDate === windows.at(-1).startDate && filter.accountIds[0] === -1) return page([late]);
    return page([]);
  }, requests)});
  assert.deepEqual(requests.map(r => ({startDate:r.filter.startDate,endDate:r.filter.endDate})), windows.flatMap(w=>[w,w]));
  assert.equal(report.wildcard.status,"complete");
  assert.equal(report.baseline.status,"complete");
  assert.equal(report.wildcard.portlandCandidates,2);
  assert.equal(report.wildcard.outsideStartWindow,1);
  assert.equal(report.venues.find(v=>v.venueId==="99").events[0].date,"2027-03-17");
  assert.deepEqual(report.requestBudget,{used:26,limit:MAX_REQUESTS});
  assert.match(summary(report),/13\/13/);
});
test("a capped week does not hide later windows; incomplete coverage remains explicit", async () => {
  let n = 0;
  const report = await run({appId, now, days:14, request:mock(({filter}) =>
    filter.accountIds[0] === -1 && filter.startDate === "2026-12-18"
      ? page([event(++n)], true, "p"+n)
      : filter.accountIds[0] === -1 ? page([event(99,{startTime:"2026-12-26T05:00:00Z"})]) : page([]))});
  assert.equal(report.windows[0].wildcard.status,"incomplete");
  assert.equal(report.windows[1].wildcard.status,"complete");
  assert.equal(report.wildcard.status,"incomplete");
  assert.ok(report.venues[0].events.some(e=>e.eventId==="99"));
  assert.match(summary(report),/1\/2/);
});
test("provider error stops future requests and exposes unscanned windows without leaking responses", async () => {
  for (const status of [401,403,429,500]) {
    let calls=0;
    const report=await run({appId, now, request:async () => {
      if (++calls <= 2) return {ok:true,json:async()=>page([event(1)])};
      return {ok:false,status,json:async()=>assert.fail("must not read error body")};
    }});
    assert.equal(calls,3);
    assert.equal(report.windows[0].wildcard.status,"complete");
    assert.equal(report.windows[1].baseline.reason,"HTTP "+status);
    assert.equal(report.windows[2].baseline.status,"not-run");
    assert.equal(report.wildcard.portlandCandidates,1);
    assert.equal(report.wildcard.status,"incomplete");
    assert.equal(report.stopped,"HTTP "+status);
  }
});
test("global request cap stops requests, preserves completed data and flags remaining dates", async () => {
  let calls=0, pauses=0;
  const report=await run({appId,now,maxRequests:3,pause:async()=>{pauses++},
    request:mock(({filter})=>{calls++;return page(filter.startDate==="2026-12-18"?[event(1)]:[]);})});
  assert.equal(calls,3);
  assert.equal(pauses,2);
  assert.equal(report.requestBudget.used,3);
  assert.equal(report.windows[0].wildcard.status,"complete");
  assert.equal(report.windows[1].wildcard.status,"not-run");
  assert.equal(report.windows[2].baseline.status,"not-run");
  assert.equal(report.stopped,"total request limit reached");
  assert.equal(report.wildcard.portlandCandidates,1);
  assert.match(summary(report),/1\/13/);
});
test("conflicting provider identity across weeks is excluded from combined leads", async () => {
  const report=await run({appId,now,days:14,request:mock(({filter})=> filter.accountIds[0] === 3434 ? page([]) :
    page([event(1,{startTime:filter.startDate+"T20:00:00Z"})]))});
  assert.equal(report.wildcard.conflictingIds,1);
  assert.equal(report.wildcard.portlandCandidates,0);
  assert.equal(report.venues.length,0);
});

test("resume just the remaining dates; reject partial, malformed, past or out-of-horizon inputs before requests", async () => {
  const startDate="2027-03-05", endDate="2027-03-17", requests=[];
  const report=await run({appId,now,startDate,endDate,request:mock(()=>page([]),requests)});
  assert.deepEqual(report.window,{startDate,endDate});
  assert.deepEqual(report.windows.map(w=>[w.startDate,w.endDate]),[
    ["2027-03-05","2027-03-11"],["2027-03-12","2027-03-17"]]);
  assert.equal(requests.length,4);
  assert.ok(requests.every(r=>r.filter.startDate>=startDate && r.filter.endDate<=endDate));
  assert.equal(report.wildcard.status,"complete");
  for (const dates of [
    [startDate,undefined],[undefined,endDate],["2027-02-30",endDate],
    ["2026-12-17",endDate],[startDate,"2027-03-18"],[endDate,startDate],
    ["2027-03-05; echo bad",endDate]
  ]) {
    await assert.rejects(run({appId,now,startDate:dates[0],endDate:dates[1],request:()=>assert.fail("invalid dates accessed provider")}),/Select both Portland dates/);
  }
  assert.deepEqual(requestedWindow(now,"",""),windowFor(now));
});
test("transient timeout retries same cursor after backoff without double counting", async () => {
  const calls=[],pauses=[];
  let timeout=true;
  const request=async(url,options)=>{
    const vars=JSON.parse(options.body).variables;calls.push(vars);
    if (vars.after==="p1" && timeout) {timeout=false;throw Object.assign(new Error(appId),{name:"TimeoutError"});}
    return {ok:true,json:async()=> vars.filter.accountIds[0]===3434 ? page([event(1)]) :
      vars.after===null ? page([event(1)],true,"p1") : page([event(2)])};
  };
  const report=await run({...input,request,pause:async ms=>pauses.push(ms)});
  assert.equal(report.wildcard.status,"complete");
  assert.equal(report.wildcard.pages,2);
  assert.equal(report.wildcard.portlandCandidates,2);
  assert.equal(report.requestBudget.used,4);
  assert.equal(report.transientRetries,1);
  assert.deepEqual(calls.at(-1),calls.at(-2));
  assert.deepEqual(pauses,[500,500,4000]);
  assert.ok(!JSON.stringify(report).includes(appId));
});
test("known repeated transient failures stop after one retry of a page; no future windows searched", async () => {
  let calls=0;
  const report=await run({appId,now,request:async()=>{calls++;throw Object.assign(new Error(appId),{cause:{code:"ECONNRESET"}});}});
  assert.equal(calls,2);
  assert.equal(report.transientRetries,1);
  assert.equal(report.stopped,"transient connection failure");
  assert.equal(report.windows[1].baseline.status,"not-run");
  assert.ok(!JSON.stringify(report).includes(appId));
});
test("total retry cap and request cap preserve partial results; no third transport retry", async () => {
  let attempts=0;
  const report=await run({appId,now,request:async()=>{
    if (++attempts%2===1) throw Object.assign(new Error("PRIVATE"),{name:"TimeoutError"});
    return {ok:true,json:async()=>page(attempts===2?[event(1)]:[event(1)])};
  }});
  assert.equal(attempts,5);
  assert.equal(report.transientRetries,2);
  assert.equal(report.windows[0].wildcard.status,"complete");
  assert.equal(report.windows[1].baseline.reason,"request timed out");
  assert.equal(report.wildcard.portlandCandidates,1);
  const limited=await run({appId,now,maxRequests:1,request:async()=>{throw Object.assign(new Error("PRIVATE"),{name:"TimeoutError"});}});
  assert.equal(limited.requestBudget.used,1);
  assert.equal(limited.transientRetries,0);
});
test("malformed JSON does not trigger retry or leak body", async () => {
  let calls=0;
  const report=await run({appId,now,request:async()=>{calls++;return {ok:true,json:async()=>{throw new SyntaxError("PRIVATE "+appId);}};}});
  assert.equal(calls,1);
  assert.equal(report.stopped,"invalid JSON response");
  assert.ok(!JSON.stringify(report).includes("PRIVATE"));
});
test("two VenuePilot IDs matching one known venue are presented as IDs, not distinct physical venues", async()=>{
  const report=await run({...input,venues:{venues:[{id:"coffin-club",name:"The Coffin"}]},request:mock(({filter})=>filter.accountIds[0]===3434?page([event(1)]):page([event(1),event(2,{venue:{...venue,id:51}})]))});
  assert.equal(report.venues.length,2);
  assert.match(summary(report),/VenuePilot venue IDs: 2; 1 distinct matched SHOWS venues/);
});

test("reviewed main push requires an explicit validated range, never defaults to a full search", () => {
  const selected = {startDate:"2027-03-05",endDate:"2027-03-17",purpose:"complete remaining dates"};
  assert.deepEqual(reviewedRequest(now, selected), {startDate:selected.startDate,endDate:selected.endDate});
  for (const value of [null,{},[],{startDate:"",endDate:""},{startDate:selected.startDate},
    {startDate:"2026-12-17",endDate:selected.endDate},{startDate:selected.startDate,endDate:"2027-03-18"}]) {
    assert.throws(()=>reviewedRequest(now,value));
  }
});
test("automatic credentialed research is restricted to a reviewed main request-file change", () => {
  const workflow = require("node:fs").readFileSync(require("node:path").resolve(__dirname,"../.github/workflows/probe-venuepilot-portland.yml"),"utf8");
  assert.match(workflow,/^  push:\n    branches: \[main\]\n    paths:\n      - 'discovery\/venuepilot-discovery-request\.json'$/m);
  assert.doesNotMatch(workflow,/^  (schedule|pull_request|pull_request_target|workflow_run):/m);
  assert.match(workflow,/^permissions:\n  contents: read\n\n/m);
  assert.match(workflow,/if: github\.ref == 'refs\/heads\/main' && \(github\.event_name == 'push' \|\| github\.event_name == 'workflow_dispatch'\)/);
  const request = require("../discovery/venuepilot-discovery-request.json");
  assert.match(request.startDate,/^\d{4}-\d{2}-\d{2}$/);
  assert.match(request.endDate,/^\d{4}-\d{2}-\d{2}$/);
  assert.ok(request.startDate<=request.endDate);
});
