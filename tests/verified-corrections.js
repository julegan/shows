"use strict";
const assert=require("node:assert/strict");
const {sourceOf,proposeCorrections,renderReview}=require("../scripts/verified-corrections");
const sources=require("../discovery/sources.json").sources;
const miss=sources.find(s=>s.id==="mississippi-polaris");
const jack=sources.find(s=>s.id==="jack-london-revue");
const rose=sources.find(s=>s.id==="alberta-rose-theatre");
const now="2026-11-06";
const make=(src,id,venue,url,time,options={})=>({
 id:"legacy-"+id,title:"The Distinct Original Concert",venue,
 address:src.addresses?.[venue]||src.address,source:src.name,url,
 category:"Music",tags:["Original verified event"],musicStyles:["Jazz"],
 startTimeKind:"listed",startsAt:time,endsAt:null,
 sourceCheckedAt:"2026-11-06",free:null,age:"Not published",
 description:"Original venue calendar",discovery:{sourceId:src.id,method:"primary-source-collection",
 verifiedOriginalShowTime:true},...options
});
const old=make(miss,"mississippi","Mississippi Studios",
 "https://www.etix.com/ticket/p/67262153/sold-outroger-clyne-the-peacemakers-hell-to-breakfast-tour-night-1-portland-mississippi-studios",
 "2026-11-21T20:00:00-08:00");
const observed={event:{...old,startsAt:"2026-11-21T19:30:00-08:00"}};
assert(sourceOf(old),"Original Mississippi venue id and ticket permalink match");
assert(sourceOf(make(jack,"jack","Jack London Revue",
 "https://www.jacklondonrevue.com/tm-event/a-jazz-bill/","2026-11-19T20:00:00-08:00")));
assert(sourceOf(make(rose,"rose","Alberta Rose Theatre",
 "https://albertarosetheatre.com/event/an-original-bill/alberta-rose-theatre/portland-oregon/",
 "2026-11-20T20:00:00-08:00")));
const result=proposeCorrections([old],[observed],{today:now});
assert.equal(result.proposals.length,1,"Same uniquely verified official show clock becomes a concrete correction proposal");
assert.equal(result.events.length,1);
assert.equal(result.events[0].startsAt,"2026-11-21T19:30:00-08:00");
assert.equal(result.events[0].startTimeKind,"show","Explicitly verified SHOW clock not confused with doors");
assert.equal(result.events[0].id,old.id,"Existing published ID remains stable");
assert.deepEqual(result.events[0].musicStyles,old.musicStyles,"No invented classification");
assert.equal(result.events[0].sourceCorrection.previousStartsAt,old.startsAt);
assert.match(renderReview(result),/Source-confirmed SHOW time|verified SHOW time/i);
assert(renderReview(result).includes(old.url),"Source URL retained as evidence");
const keep=(event,rows=[{event}])=>proposeCorrections([old],rows,{today:now});
assert.equal(keep({...observed.event,startsAt:old.startsAt}).proposals.length,0,"No difference is not a correction");
assert.equal(keep({...observed.event,startsAt:"2026-11-22T19:30:00-08:00"}).proposals.length,0,"Date changes never auto-correct");
assert.equal(keep({...observed.event,startsAt:"2026-11-21T16:30:00-08:00"}).proposals.length,0,"Large time drift is held");
assert.equal(keep({...observed.event,title:"Different Artist"}).proposals.length,0,"Changed artist lineup needs research");
assert.equal(keep({...observed.event,title:old.title+" - CANCELLED"}).proposals.length,0,"Canceled show never becomes a time correction");
assert.equal(keep({...observed.event,venue:"Polaris Hall"}).proposals.length,0,"Wrong room is never changed");
assert.equal(keep({...observed.event,address:"Unknown"}).proposals.length,0,"Location mismatch held");
assert.equal(keep({...observed.event,startTimeKind:"doors"}).proposals.length,0,"Doors-only is not a verified SHOW clock");
assert.equal(keep({...observed.event,discovery:{...old.discovery,verifiedOriginalShowTime:false}}).proposals.length,0,"Source clock attestation is required");
assert.equal(keep({...observed.event,discovery:{sourceId:"untrusted"}}).proposals.length,0,"Unknown source cannot self-authorize");
assert.equal(keep({...observed.event,url:"https://example.invalid/bill"}).proposals.length,0,"Offsite event URLs cannot self-authorize");
assert.equal(keep({...observed.event,source:"Someone else"}).proposals.length,0,"Source provenance match required");
assert.equal(proposeCorrections([old],[observed,observed],{today:now}).proposals.length,0,"Duplicated source observations are ambiguous");
assert.equal(proposeCorrections([old,{...old,id:"duplicate"}],[observed],{today:now}).proposals.length,0,"Reused URL in approved inventory is ambiguous");
assert.equal(proposeCorrections([old],[],{today:now}).proposals.length,0,"Missing from feed never means cancelled");
assert.equal(proposeCorrections([old],[observed],{today:"2026-12-01"}).proposals.length,0,"Past changes are not approved");
const collision=Array.from({length:9},(_,i)=>({
 ...old,id:"old-"+i,url:"https://www.etix.com/ticket/p/"+(12345670+i)+"/"+
 "original-event-"+i+"-portland-mississippi-studios",
 startsAt:"2026-11-"+String(10+i).padStart(2,"0")+"T20:00:00-08:00"
}));
const mass=collision.map(e=>({event:{...e,startsAt:e.startsAt.replace("20:00:00","19:30:00")}}));
assert.equal(proposeCorrections(collision,mass,{today:now}).heldBatch,9);
assert.equal(proposeCorrections(collision,mass,{today:now}).proposals.length,0,"Bulk source drift held rather than rewriting all records");
assert.throws(()=>proposeCorrections([],[],{}),/current Pacific date/);
console.log("PASS — evidence-backed official showtime correction proposals hold ambiguity, dates, cancellations, identity mismatches, bulk drift and unsupported metadata");
// Current Mississippi parser emits a genuinely labeled SHOW time, rather
// than the legacy listed-clock representation. Same clock is enrichment,
// while actual clock changes retain the original drift cap and review lane.
const same={event:{...old,startTimeKind:'show',doorsAt:'2026-11-21T19:00:00-08:00',age:'21+',sourceBilling:'Verified Support'}};
const enriched=proposeCorrections([old],[same],{today:now});
assert.equal(enriched.proposals.length,0);assert.equal(enriched.details.length,1);
assert.equal(enriched.events[0].startTimeKind,'show');assert.equal(enriched.events[0].doorsAt,same.event.doorsAt);assert.equal(enriched.events[0].age,'21+');assert.equal(enriched.events[0].sourceBilling,'Verified Support');assert.equal(enriched.events[0].sourceCheckedAt,old.sourceCheckedAt);assert.deepEqual(enriched.events[0].musicStyles,old.musicStyles);assert.equal(proposeCorrections(enriched.events,[same],{today:now}).details.length,0,'Replay idempotent');
assert.equal(proposeCorrections([old],[{event:{...same.event,doorsAt:'2026-11-21T21:00:00-08:00'}}],{today:now}).details.length,0,'Doors after show held');
assert.equal(proposeCorrections([{...old,age:'All ages'}],[same],{today:now}).details.length,0,'Conflicting editorial age held');
assert.equal(proposeCorrections([{...old,sourceBilling:'Original Support'}],[same],{today:now}).details.length,0,'Do not replace existing support lineup');
assert.equal(proposeCorrections([{...old,statusReview:'Possible cancellation'}],[same],{today:now}).details.length,0);
assert.equal(proposeCorrections([old],[{event:{...same.event,sourceCheckedAt:'2026-11-05'}}],{today:now}).details.length,0,'Stale observations cannot enrich');
assert.equal(proposeCorrections([old],[{event:{...same.event,startsAt:'2026-11-21T19:30:00-08:00'}}],{today:now}).proposals.length,1,'Explicit show representation is accepted by existing review correction guard');
const off=sources.find(s=>s.id==='the-off-beat');const offOld=make(off,'off','The Off Beat','https://calendar.friendsofnoise.org/shows/correct-bill-november-21-2026-123456','2026-11-21T20:00:00-08:00');const offNew={event:{...offOld,startTimeKind:'show',doorsAt:'2026-11-21T19:00:00-08:00',age:'All ages'}};
assert.equal(proposeCorrections([offOld],[offNew],{today:now}).details.length,1);
assert.equal(proposeCorrections([offOld],[{event:{...offNew.event,startsAt:'2026-11-21T19:30:00-08:00'}}],{today:now}).proposals.length,0,'Off Beat clock changes still require separate research');

// Turn! Turn! Turn! exact same-ticket time edit remains review-only and holds
// changed title/venue, missing explicit source attestation and invalid doors.
const turn=sources.find(s=>s.id==="turn-turn-turn");
const turnOld=make(turn,"turn","Turn! Turn! Turn!","https://app.opendate.io/e/example-january-1-2027-817030","2027-01-01T20:00:00-08:00");
const turnNew={...turnOld,startTimeKind:"show",sourceCheckedAt:"2027-01-01",startsAt:"2027-01-01T20:30:00-08:00",doorsAt:"2027-01-01T20:00:00-08:00"};
const corrected=proposeCorrections([turnOld],[{event:turnNew}],{today:"2027-01-01"});assert.equal(corrected.proposals.length,1);assert.equal(corrected.events[0].doorsAt,turnNew.doorsAt);
const moved=proposeCorrections([turnOld],[{event:{...turnNew,venue:"Different room"}}],{today:"2027-01-01"});assert.equal(moved.proposals.length,0);assert.equal(moved.holds.length,1);assert(renderReview(moved).includes("Next evidence needed"));

const lg=sources.find(s=>s.id==="lonely-god"), ticket="https://app.opendate.io/e/kimaya-diggs-w-lexie-les-aisles-january-18-2027-822912", prom="https://www.lonelygodpdx.com/events/kimaya-diggs-w-lexie-les-aisles";
const from=make(lg,"kimaya","LaVerne's",ticket,"2027-01-18T19:30:00-08:00",{address:"700 NE Dekum St, Portland, OR",doorsAt:"2027-01-18T19:00:00-08:00",sources:[{kind:"promoter",url:prom}]});
const to={...from,venue:"Swan Dive",address:"727 SE Grand Ave, Portland, OR",startTimeKind:"show",sourceCheckedAt:"2027-01-01",venueLocationEvidence:{city:"Portland",region:"OR"},sources:[{kind:"promoter",url:prom,checkedAt:"2027-01-01"},{kind:"organizer",url:ticket,checkedAt:"2027-01-01"}]};
const mv=proposeCorrections([from],[{event:to}],{today:"2027-01-01"});assert.equal(mv.details.length,1);assert.equal(mv.events[0].id,from.id);assert.equal(mv.events[0].venue,"Swan Dive");assert.equal(mv.events[0].movedFrom,"LaVerne's");
assert.equal(proposeCorrections([from],[{event:{...to,sources:to.sources.slice(0,1)}}],{today:"2027-01-01"}).details.length,0);
const oldJack=make(jack,"oldjack","Jack London Revue","https://www.jacklondonrevue.com/tm-event/kimaya-diggs/","2027-01-18T20:00:00-08:00");
const canceled={...oldJack,sourceCheckedAt:"2027-01-01",eventStatus:"canceled",sourceCancellationEvidence:"Exact original venue detail TicketWeb link marked Cancelled",sources:[{kind:"organizer",url:oldJack.url,checkedAt:"2027-01-01"}]};
const cx=proposeCorrections([oldJack],[{event:canceled}],{today:"2027-01-01"});assert.equal(cx.details.length,1);assert.equal(cx.events[0].eventStatus,"canceled");assert.equal(cx.events[0].id,oldJack.id);
assert.equal(proposeCorrections([oldJack],[{event:{...canceled,sourceCancellationEvidence:undefined}}],{today:"2027-01-01"}).details.length,0);
