"use strict";
const assert=require("node:assert/strict");
const {reconcile,extract}=require("../scripts/discover-events");
const {analyze,renderSummary,renderHeld,renderImmediate}=require("../scripts/intake-review");
const {detectPublishedChanges,validatePublished,revolutionIdentity,revolutionOccurrence}=require("../scripts/source-change-review");
const {analyze:audit}=require("../scripts/report-venue-gap");
const {SOURCE_CALENDAR}=require("../scripts/coffin-venuepilot");
const today="2026-12-18";
const snow={id:"snow",title:"Snow Bar Chorale",venue:"Revolution Hall",startsAt:"2026-12-19T19:30:00-08:00",
 startTimeKind:"listed",url:"https://www.etix.com/ticket/p/57263739/snow-bar-chorale-portland-revolution-hall",
 discovery:{sourceId:"revolution-hall"},category:"Unclassified",tags:[],musicStyles:[]};
const sold={...snow,id:"snow-current",title:"SOLD OUT: Snow Bar Chorale",
 url:"https://www.etix.com/ticket/p/57263739/sold-outsnow-bar-chorale-portland-revolution-hall"};
const original=JSON.stringify(snow);
const options={today},run=[{id:"revolution-hall",status:"checked"}];
assert.equal(revolutionIdentity(snow),"57263739");
assert.equal(revolutionOccurrence(snow),revolutionOccurrence(sold));
let r=reconcile([snow],[{event:sold}]);
assert.equal(r.accepted.length,0);
assert.equal(r.held.length,1);
assert.equal(r.held[0].approvedMatchId,snow.id);
assert.match(r.held[0].hold,/sold-out label observed; verify current availability/);
assert.equal(JSON.stringify(snow),original);
assert.equal(reconcile([snow],[{event:snow}]).skipped.length,1);
assert.equal(detectPublishedChanges([snow],[{event:sold}],options).changes.length,1);
assert.match(detectPublishedChanges([snow],[{event:sold}],options).changes[0].detail,/verify current availability/);
assert.equal(validatePublished([snow],[{event:sold}],run,options).rows[0].status,"changed");
const late={...snow,id:"late",title:"Snow Bar Chorale (Late Show)",startsAt:"2026-12-19T22:30:00-08:00",
 url:"https://www.etix.com/ticket/p/99999999/snow-bar-chorale-late-portland-revolution-hall"};
assert.equal(reconcile([snow],[{event:late}]).accepted.length,1,"Separate ticketed sessions remain reviewable");
const another={...snow,id:"another",url:late.url};
assert.equal(validatePublished([snow],[{event:another}],run,options).rows[0].status,"missing","A same-title separate ticket is not observed coverage");
const changedRoom={...sold,venue:"Show Bar at Revolution Hall",url:sold.url.replace("portland-revolution-hall","portland-show-bar-at-revolution-hall")};
const changedDate={...sold,startsAt:"2026-12-20T19:30:00-08:00"};
for(const conflict of [changedRoom,changedDate]){
 const result=reconcile([snow],[{event:conflict}]);
 assert.equal(result.accepted.length,0);
 assert.equal(result.held[0].approvedMatchId,undefined);
 assert.equal(detectPublishedChanges([snow],[{event:conflict}],options).changes.length,0);
 assert.equal(validatePublished([snow],[{event:conflict}],run,options).rows[0].status,"ambiguous");
}
for(const conflict of [{...sold,venue:"Show Bar at Revolution Hall"},{...sold,url:sold.url.replace("www.etix.com","fake.invalid")},
 {...sold,url:sold.url+"?event=57263739"},{...sold,discovery:{sourceId:"other"}}])assert.equal(revolutionIdentity(conflict),null);
assert.equal(reconcile([],[{event:snow},{event:sold}]).accepted.length,0,"A reused ID within the incoming batch cannot add even one record");
assert.equal(reconcile([snow],[{event:sold},{event:sold}]).held.every(h=>!h.approvedMatchId),true);
assert.equal(detectPublishedChanges([snow],[{event:{...snow,startsAt:"2026-12-19T20:30:00-08:00"}},{event:sold}],options).changes.length,0);
assert.equal(validatePublished([snow],[{event:sold},{event:sold}],run,options).rows[0].status,"ambiguous");
const args={events:[snow],found:[{event:sold}],reconciled:r,today,sourceRuns:run,
 venueRegistry:{venues:[{id:"revolution-hall",name:"Revolution Hall"}],editorialPreferenceGroups:{preferred:["revolution-hall"]}},
 sourceRegistry:{sources:[{id:"revolution-hall",venueRegistryId:"revolution-hall",status:"pilot-enabled"}]}};
assert.equal(audit(args).rows[0].represented,1);
assert.equal(audit({...args,found:[{event:another}]}).rows[0].represented,0);
assert.equal(audit({...args,found:[{event:sold},{event:sold}]}).rows[0].represented,0);
console.log("PASS — exact Etix ID/room/date matches, separate sessions, sold-out review, collision and coverage guards");

const krampus={id:"krampus",title:"Krampus Nacht: Ghost Fetish / Nightsister / Mourning Service",
 venue:"The Coffin Club",startsAt:"2026-12-18T20:30:00-08:00",startTimeKind:"show",category:"Music",
 url:"https://tickets.venuepilot.com/e/krampus-nacht-2026-12-18-the-coffin-portland-96812d",
 description:"Updated live lineup: Ghost Fetish, Nightsister and Mourning Service. DJ Amargada in the Crypt, DJ Danse du Corpse upstairs, and burlesque."};
const cummunion={...krampus,id:"cummunion",title:"Cummunion",startsAt:"2026-12-19T21:00:00-08:00",
 description:"Cummunion: Fuck the Holidays",url:"https://tickets.venuepilot.com/e/cummunion-2026-12-19-the-coffin-portland-dca91f"};
const dj=(title,slug,suffix,date,id,time)=>({id,title,venue:krampus.venue,startsAt:date+"T"+time+":00-08:00",
 url:"https://tickets.venuepilot.com/e/"+slug+"-"+date+"-the-coffin-portland-"+suffix,
 sourceCalendar:SOURCE_CALENDAR,sourceEventId:id,startTimeKind:"listed",discovery:{sourceId:"coffin-club"}});
const amargada=dj("DJ Amargada","dj-amargada","ac5057",today,"111","23:00"),
 danse=dj("Dj Danse du Corspe","dj-danse-du-corspe","e2ae6b",today,"112","22:00"),
 duchess=dj("DJ Dark Duchess","dj-dark-duchess","8441bb","2026-12-19","113","22:00");
const batch=[{event:amargada,sourceContext:"in the crypt: DJ Amargada"},{event:danse},
 {event:duchess,sourceContext:"review source room and cover"},{event:sold}];
const approved=[krampus,cummunion,snow],review=reconcile(approved,batch);
assert.equal(review.accepted.length,0);
assert.equal(review.held.length,4);
const triage=analyze({today,approved,held:review.held});
assert.deepEqual([triage.metrics[0].relatedHolds,triage.metrics[0].possibleComponentHolds,triage.metrics[0].unresolvedHolds],[1,2,1]);
assert.equal(triage.rows.find(x=>x.title===amargada.title).componentMatch.basis,"exact DJ name mentioned");
assert.match(triage.rows.find(x=>x.title===danse.title).componentMatch.basis,/adjacent-letter/);
assert.equal(triage.rows.find(x=>x.title===duchess.title).componentMatch,null);
assert.equal(triage.rows.find(x=>x.title===duchess.title).sourceContext,"review source room and cover");
assert.match(renderSummary(triage),/Possible components of existing bills/);
const table=renderSummary(triage).split("\n").filter(line=>line.startsWith("|")).slice(0,6);
assert(table.every(line=>line.split("|").length===9),"Every priority table row has seven cells");
const coffinSource=require("../discovery/sources.json").sources.find(s=>s.id==="coffin-club");
const raw=extract({title:duchess.title,fullUrl:duchess.url,venue:duchess.venue,startDate:duchess.startsAt,
 originalEventId:duchess.sourceEventId,originalCalendar:SOURCE_CALENDAR,description:"<b>Room:</b> example source text"},coffinSource,new Date(today+"T12:00:00-08:00"));
assert(raw.event);
assert.equal(raw.sourceContext,"Room: example source text");
assert.equal(raw.event.sourceContext,undefined,"Source excerpt is review metadata, not a new public event field");
assert.match(renderImmediate(triage),/independent listing not ruled out/);
assert(renderHeld(triage).some(s=>s.includes("Source description (unverified room/admission)")));
assert.equal(analyze({today,approved:[krampus,{...krampus,id:"second",url:krampus.url.replace("96812d","abcdef")}],held:[review.held[0]]}).possibleComponentHolds,0);
assert.equal(analyze({today,approved:[{...krampus,startsAt:"2026-12-19T20:30:00-08:00"}],held:[review.held[0]]}).possibleComponentHolds,0);
assert.equal(analyze({today,approved:[{...krampus,description:"DJ Amargadawolf"}],held:[review.held[0]]}).possibleComponentHolds,0);
assert.equal(analyze({today,approved:[{...krampus,description:"DJ Amargida"}],held:[review.held[0]]}).possibleComponentHolds,0);
assert.equal(analyze({today,approved,held:[{...review.held[0],url:"https://example.org/dj-amargada"}]}).possibleComponentHolds,0);
assert.equal(analyze({today,approved,held:[{...review.held[0],hold:"Ticket page unavailable"}]}).possibleComponentHolds,0);
console.log("PASS — replay of four Dec 18–19 holds: one verified ID relationship, two possible components, one unresolved; all still held");


// Live #347 follow-up: the original Amargada description explicitly offers
// an independent cover as an alternative to the Krampus ticket. This permits
// only a proposal for Julie's review, never an asserted current price.
const separateAdmission="Official public event page verified; ticket and door admission details need review. Dj Amargada Darkwave • EBM • Industrial • Post-Punk GOTH EN ESPAÑOL A night of dark dance decadence Come early for the Krampus Ball ticket includes dance party ! or $10 cover";
const independentlyAttended=reconcile([krampus],[{event:{...amargada,startsAt:"2026-12-18T22:00:00-08:00"},sourceContext:separateAdmission}]);
assert.equal(independentlyAttended.accepted.length,1);
assert.equal(independentlyAttended.held.length,0);
assert(independentlyAttended.accepted[0].tags.includes("Separate admission described by source; review combined versus separate bill"));
assert.equal(independentlyAttended.accepted[0].price,undefined);
for(const record of [
 {event:{...amargada},sourceContext:"Krampus ticket includes dance party"},
 {event:{...amargada},sourceContext:"$10 cover"},
 {event:{...amargada,sourceEventId:null},sourceContext:separateAdmission},
 {event:{...amargada,startsAt:"2026-12-18T21:00:00-08:00"},sourceContext:separateAdmission},
 {event:{...amargada,url:"https://example.org/event"},sourceContext:separateAdmission}
])assert.equal(reconcile([krampus],[record]).accepted.length,0);
assert.equal(reconcile([krampus,{...krampus,id:"second",url:krampus.url.replace("96812d","abcdef")}],[{event:{...amargada},sourceContext:separateAdmission}]).accepted.length,0);
assert.equal(reconcile([krampus],[{event:{...danse},sourceContext:"official event page verified"}]).accepted.length,0);
console.log("PASS — original explicit alternative cover admits a distinct Coffin dance party to manual review, not inferred price or unrelated DJ");
