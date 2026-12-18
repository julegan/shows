"use strict";
const assert=require("node:assert/strict");
const {analyze,renderSummary,renderImmediate,renderHeld}=require("../scripts/intake-review");
const {reconcile}=require("../scripts/discover-events");
const {SOURCE_CALENDAR,toEvent}=require("../scripts/coffin-venuepilot");
const today="2026-12-18";
const original={id:"curated",title:"Krampus Nacht: Ghost Fetish / Nightsister / Mourning Service",
 venue:"The Coffin Club",startsAt:"2026-12-18T20:30:00-08:00",startTimeKind:"show",category:"Music",
 url:"https://tickets.venuepilot.com/e/krampus-nacht-2026-12-18-the-coffin-portland-96812d"};
const observation={...original,id:"provider",title:"KRAMPUS NACHT",sourceCalendar:SOURCE_CALENDAR,
 sourceEventId:"987",discovery:{sourceId:"coffin-club"},startTimeKind:"listed"};
const dj={...observation,id:"dj",title:"DJ Amargada",sourceEventId:"988",
 url:"https://tickets.venuepilot.com/e/dj-amargada-2026-12-18-the-coffin-portland-ac5057",
 startsAt:"2026-12-18T22:00:00-08:00"};
const reconciled=reconcile([original],[{event:observation},{event:dj}]);
assert.equal(reconciled.accepted.length,0);
assert.equal(reconciled.held.length,2);
assert.equal(reconciled.held[0].approvedMatchId,"curated");
assert.equal(reconciled.held[1].date,today);
assert.equal(reconciled.held[1].venue,original.venue);
assert.equal(reconciled.held[1].approvedMatchId,undefined);
const moved=toEvent({id:66,slug:"tim-cappello-2027-04-03-the-coffin-portland-2889e1",name:"Tim Cappello",canceled:false,
 startTime:"2027-04-04T03:30:00Z",ticketsUrl:"https://tickets.venuepilot.com/e/tim-cappello-2027-04-03-the-coffin-portland-2889e1",
 venue:{name:"The Get Down",street1:"680 SE 6th Ave",city:"Portland",state:"OR",timezone:"America/Los_Angeles"}});
assert.match(moved.hold,/venue identity/);
assert.equal(moved.date,"2027-04-03","Preserve source's local date while keeping wrong-room record held");
assert.equal(moved.startDate,undefined);
const bad=toEvent({id:66,name:"Unknown clock",canceled:false,startTime:"2026-12-18T20:30:00",venue:{timezone:"America/Los_Angeles"}});
assert.equal(bad.date,undefined,"An offset-less clock cannot establish even a source review date");
const noTime={...original,id:"dateonly",title:"Time TBA",startsAt:"2026-12-19T00:00:00-08:00",startTimeKind:"date-only",category:"Unclassified",url:"https://example.org/e/dateonly"};
const multi={...noTime,id:"second",startsAt:"2026-12-19T20:00:00-08:00",startTimeKind:"doors",url:noTime.url};
const unique={...original,id:"other",title:"Another",startsAt:"2026-12-20T20:00:00-08:00",startTimeKind:"listed",url:"https://example.org/e/another"};
const invalidDate={hold:"bad timestamp",date:"2026-02-30",title:"Unknown"};
const result=analyze({today,approved:[original,noTime,multi,unique],accepted:[{...unique,id:"new",startsAt:"2026-12-18T20:00:00-08:00"}],
 held:[...reconciled.held,moved,invalidDate,{hold:"timing",title:"Time TBA",date:"2026-12-19",venue:noTime.venue,url:noTime.url},{hold:"temporarily unavailable",title:unique.title,date:"2026-12-20",url:unique.url}],
 validation:{rows:[{date:today,status:"observed"},{date:"2026-12-19",status:"missing"},{date:"2026-12-20",status:"held"}]},
 sourceRuns:[{id:"coffin-club",status:"checked"},{id:"empty",status:"empty"}],
 sourceRegistry:[{id:"coffin-club",name:"Coffin",status:"pilot-enabled"},{id:"empty",name:"Empty",status:"pilot-enabled"},{id:"failed",name:"Not run",status:"pilot-enabled"}]});
const earlier=analyze({today,approved:[original],held:[{approvedMatchId:original.id,date:"2026-12-17",hold:"possible date change"}]});
assert.equal(earlier.rows[0].reviewDate,today,"A past source date must not hide an imminent approved occurrence");
assert.equal(result.metrics[0].approved,3);
assert.equal(result.metrics[0].newProposals,1);
assert.equal(result.metrics[0].relatedHolds,1);
assert.equal(result.metrics[0].unresolvedHolds,2,"Same-night DJ and shared URL conflict are not assumed duplicates");
assert.equal(result.metrics[0].approvedUnresolved,1);
assert.equal(result.metrics[0].dateOnly,1);
assert.equal(result.metrics[0].listedOrDoors,1);
assert.equal(result.metrics[0].unclassified,2);
assert.equal(result.metrics[1].relatedHolds,1);
assert.equal(result.metrics[1].approvedUnresolved,1);
assert.equal(result.metrics[3].unresolvedHolds,1);
assert.equal(result.unknownDate.length,1);
assert.equal(result.immediate.held.length,3);
assert.equal(result.immediate.proposals.length,1);
assert.match(renderImmediate(result),/Today and tomorrow/);
assert.equal(result.unavailable.length,2);
assert.equal(result.rows.length,6);
assert.equal(result.rows[0].reviewDate,today);
assert.equal(result.rows.at(-1).reviewDate,null);
assert.match(renderSummary(result),/Neither is proof of a missing show/);
assert(renderHeld(result).some(s=>s.includes("Related approved listing")));
assert(renderHeld(result).some(s=>s.includes("(date unknown)")));
console.log("PASS — source-date priority, approved relationships, unresolved identity, unknown date and optional detail counts remain separate.");
