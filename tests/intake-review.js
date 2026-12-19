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

// Three actual held observations from the December 18 review have renamed
// OpenDate links retaining the existing provider ID. Scope to this verified
// adapter only. Neither a reused ID nor a URL from another host proves identity.
const {turnIdentity,detectPublishedChanges,validatePublished}=require("../scripts/source-change-review");
const oldTurn={id:"turn-old",venue:"Turn! Turn! Turn!",title:"Xmas Party w/ The Neon Prairie Dogs + Black Shelton",
 startsAt:"2026-12-19T20:00:00-08:00",startTimeKind:"listed",
 url:"https://app.opendate.io/e/xmas-party-w-the-neon-prairie-dogs-black-shelton-december-19-2026-814224",
 discovery:{sourceId:"turn-turn-turn"}};
const updated={...oldTurn,id:"turn-new",title:"Buddy Wynkoop + The Neon Prairie Dogs + Black Shelton",
 url:"https://app.opendate.io/e/buddy-wynkoop-the-neon-prairie-dogs-black-shelton-december-19-2026-814224"};
const seenTurn={event:updated};
assert.equal(turnIdentity(oldTurn),"814224");
assert.equal(turnIdentity({...updated,venue:"Other venue"}),null);
assert.equal(turnIdentity({...updated,discovery:{sourceId:"other"}}),null);
assert.equal(turnIdentity({...updated,url:updated.url.replace("app.opendate.io","example.org")}),null);
assert.equal(turnIdentity({...updated,url:updated.url+"?id=814224"}),null);
const turnResult=reconcile([oldTurn],[seenTurn]);
assert.equal(turnResult.accepted.length,0);
assert.equal(turnResult.held[0].approvedMatchId,oldTurn.id);
assert.equal(detectPublishedChanges([oldTurn],[seenTurn],{today}).changes[0].kind,"Original Turn billing / ticket link changed");
assert.equal(validatePublished([oldTurn],[seenTurn],[],{today}).rows[0].status,"changed");
assert.equal(validatePublished([oldTurn],[seenTurn,seenTurn],[],{today}).rows[0].status,"ambiguous");
assert.equal(detectPublishedChanges([oldTurn],[seenTurn,seenTurn],{today}).changes.length,0);
assert.equal(reconcile([oldTurn],[{event:{...oldTurn}}]).skipped.length,1);
assert.equal(reconcile([oldTurn],[{event:{...updated,startsAt:"2026-12-20T20:00:00-08:00"}}]).held[0].approvedMatchId,oldTurn.id);
assert.equal(validatePublished([oldTurn],[{event:{...updated,startsAt:"2026-12-20T20:00:00-08:00"}}],[],{today}).rows[0].status,"changed");
console.log("PASS — current Turn OpenDate renamed billing links are attached to the original occurrence for editorial corrections.");

// Only unchanged date/time/room and untouched source-discovered records enter
// the owner-review draft as edits; duplicate IDs or editorial enrichment hold.
const turnBilling=require("../scripts/turn-billing-review");
const baseTurn={...oldTurn,id:"auto-turn-turn-turn-test",subtitle:"Source-discovered venue event · details need review",
 address:"8 NE Killingsworth St, Portland, OR 97211",
 discovery:{sourceId:"turn-turn-turn",method:"primary-source-collection"},
 category:"Music",eventFormat:"unverified",musicStyles:[],price:"See organizer for current admission",age:"Not published",
 free:null,endsAt:null,description:"Automatically discovered from a primary venue or promoter listing. Original bill.",
 sources:[{url:oldTurn.url}],artwork:{sourceUrl:oldTurn.url,usageApproved:null},addedIn:"auto-discovery-2026-12-07"};
const currentTurn={...baseTurn,...updated,discovery:{sourceId:"turn-turn-turn",method:"primary-source-collection"},
 sourceCheckedAt:today,description:"Automatically discovered from a primary venue or promoter listing. Current bill.",
 sources:[{url:updated.url}],artwork:{sourceUrl:updated.url,usageApproved:null}};
const edits=turnBilling.propose([baseTurn],[{event:currentTurn}],today);
assert.equal(edits.edits.length,1);
assert.equal(edits.events[0].title,updated.title);
assert.equal(edits.events[0].id,baseTurn.id);
assert.equal(edits.events[0].startsAt,baseTurn.startsAt);
assert.equal(edits.events[0].artwork.sourceUrl,updated.url);
assert.equal(turnBilling.propose([baseTurn],[{event:currentTurn},{event:currentTurn}],today).edits.length,0);
assert.equal(turnBilling.propose([baseTurn],[{event:{...currentTurn,startsAt:"2026-12-19T21:00:00-08:00"}}],today).edits.length,0);
assert.equal(turnBilling.propose([{...baseTurn,musicStyles:["Punk"]}],[{event:currentTurn}],today).edits.length,0);
assert.equal(turnBilling.propose([baseTurn],[{event:{...currentTurn,category:"Karaoke"}}],today).edits.length,0);
assert.equal(turnBilling.propose([baseTurn],[{event:{...currentTurn,address:"Wrong room"}}],today).edits.length,0);
console.log("PASS — unchanged, independently verified Turn bills can prepare one owner-review correction and preserve the event ID.");


// An unknown-date hold can be urgent based on its previously approved date,
// provided title, unique original link and source all agree. Source date
// remains null, and no assertion of current occurrence is made.
const mission={id:"mission-approved",venue:"Mission Theater",title:"Dr. Brady Smith",
 startsAt:"2026-12-18T20:00:00-08:00",url:"https://www.mcmenamins.com/events/278043-dr-brady-smith",
 discovery:{sourceId:"mission-theater"}};
const missionHold={sourceId:"mission-theater",title:mission.title,url:mission.url,hold:"Mission card lacks event identity, date or unambiguous published start"};
const linked=analyze({today,approved:[mission],held:[missionHold]});
assert.equal(linked.rows[0].match.id,mission.id);
assert.equal(linked.rows[0].sourceDate,null);
assert.equal(linked.rows[0].reviewDate,today);
assert.equal(linked.unknownDate.length,0);
assert.match(renderImmediate(linked),/source date unknown; approved 2026-12-18/);
for(const h of [{...missionHold,sourceId:"other"},{...missionHold,title:"Different event"},
 {...missionHold,date:"2026-12-19"},{...missionHold,date:"2026-02-30"},{...missionHold,venue:"Another room"}]){
 assert.equal(analyze({today,approved:[mission],held:[h]}).rows[0].match,null);
}
assert.equal(analyze({today,approved:[mission,{...mission,id:"another"}],held:[missionHold]}).rows[0].match,null);
console.log("PASS — use approved date for an otherwise undated exact source identity only as a review hint");
