"use strict";
const assert=require("node:assert/strict");
const {normalizeUrl,detectPublishedChanges,renderChangeReview}=require("../scripts/source-change-review");
const make=(url,startsAt,venue="Star Theater",kind="listed")=>({url,startsAt,venue,title:"Metal Night",startTimeKind:kind,discovery:{sourceId:"star-theater"}});
const original="https://www.startheaterportland.com/tm-event/metal-night/";
assert.equal(normalizeUrl("https://bar.blackwaterpdx.com/"),null);
assert.equal(normalizeUrl("https://roselandpdx.com/events/"),null);
assert.equal(normalizeUrl("javascript:alert(1)"),null);
const existing=[make(original,"2027-02-15T20:00:00-08:00")];
const observed=event=>[{event}];
const at="2026-10-24";
let delta=detectPublishedChanges(existing,observed(make(original,"2027-02-16T20:00:00-08:00")),{today:at});
assert.equal(delta.changes.length,1);
assert.equal(delta.changes[0].kind,"Date changed");
assert.match(renderChangeReview(delta),/2027-02-15 → 2027-02-16/);
delta=detectPublishedChanges(existing,observed(make(original,"2027-02-15T21:00:00-08:00")),{today:at});
assert.equal(delta.changes[0].kind,"Listed time changed");
delta=detectPublishedChanges([{...existing[0],startTimeKind:"doors"}],observed(make(original,"2027-02-15T21:00:00-08:00")),{today:at});
assert.equal(delta.changes.length,0,"Doors and listed performance times are not equivalent");
delta=detectPublishedChanges(existing,observed(make(original,"2027-02-15T20:00:00-08:00","Other venue")),{today:at});
assert.equal(delta.changes[0].kind,"Venue changed");
delta=detectPublishedChanges(existing,[{url:original,hold:"Official event canceled",sourceId:"star-theater"}],{today:at});
assert.equal(delta.changes[0].kind,"Official status requires review");
delta=detectPublishedChanges(existing,[],{today:at});
assert.equal(delta.changes.length,0,"A missing event from today's retrieved pages is not a cancellation");
delta=detectPublishedChanges([make("https://bar.blackwaterpdx.com/","2027-03-01T00:00:00-08:00","Black Water")],
 [{event:make("https://bar.blackwaterpdx.com/","2027-03-02T00:00:00-08:00","Black Water")}],{today:at});
assert.equal(delta.changes.length,0,"Shared venue homepage is not a unique event link");
delta=detectPublishedChanges([...existing,{...existing[0],id:"second"}],
 observed(make(original,"2027-02-16T20:00:00-08:00")),{today:at});
assert.equal(delta.changes.length,0);
assert.equal(delta.ambiguous.length,1,"Reused event links must be held");
delta=detectPublishedChanges([{...existing[0],startTimeKind:"show"}],
 observed({...make(original,"2027-02-15T21:00:00-08:00"),discovery:{sourceId:"star-theater",verifiedOriginalShowTime:true}}),{today:at});
assert.equal(delta.changes[0].kind,"Source-confirmed SHOW time changed",
 "Approved labeled showtimes remain monitored when original detail updates");
delta=detectPublishedChanges([{...existing[0],startTimeKind:"show"}],
 observed(make(original,"2027-02-15T21:00:00-08:00")),{today:at});
assert.equal(delta.changes.length,0,"Unattested listed/doors times cannot be compared to an explicitly verified SHOW time");
delta=detectPublishedChanges(existing,observed(make(original,"2027-02-15T20:00:00-08:00")),{today:at});
assert.equal(delta.changes.length,0,"Unchanged approved event is not reported");
console.log("PASS — review-only, uniquely matching official event schedule changes; no missing-is-canceled inference");

const {validatePublished,renderValidation}=require("../scripts/source-change-review");
const bleak={id:"bleak",title:"Bleakfest",venue:"The Off Beat",startsAt:"2026-12-12T18:30:00-08:00",url:"https://calendar.friendsofnoise.org/shows/bleakfest-756862",discovery:{sourceId:"the-off-beat"}};
const week=[bleak,{...bleak,id:"far",title:"Later show",startsAt:"2027-01-01T18:30:00-08:00",url:"https://calendar.friendsofnoise.org/shows/later-123"}];
let v=validatePublished(week,[],[{id:"the-off-beat",status:"checked"}],{today:"2026-12-09"});
assert.equal(v.total,2);assert.equal(v.counts.missing,2);assert.equal(v.urgent.length,1);
assert.match(renderValidation(v),/Missing is not canceled/);
v=validatePublished(week,[],[{id:"the-off-beat",status:"failed"}],{today:"2026-12-09"});
assert.equal(v.counts["source-unavailable"],2);
v=validatePublished(week,[{event:bleak}],[{id:"the-off-beat",status:"checked"}],{today:"2026-12-09"});
assert.equal(v.counts.observed,1);assert.equal(v.urgent.length,0);
v=validatePublished(week,[{event:{...bleak,startsAt:"2026-12-13T18:30:00-08:00"}}],[{id:"the-off-beat",status:"checked"}],{today:"2026-12-09"});
assert.equal(v.counts.changed,1);assert.equal(v.urgent.length,1);
v=validatePublished(week,[],[],{today:"2026-12-09"});assert.equal(v.counts["not-covered"],2);
console.log("PASS — every upcoming occurrence gets a disposition; next-seven-day missing and source failures are explicit.");

const oldBill={...bleak,id:"perennial",title:"1/12 Perennial",url:"https://calendar.friendsofnoise.org/shows/1-12-perennial-january-12-2027-758117",startsAt:"2027-01-12T19:00:00-08:00",startTimeKind:"listed"};
const updated={...oldBill,id:"new-slug",title:"1/12 Perennial, The Mistons, She-pocalypse",url:"https://calendar.friendsofnoise.org/shows/1-12-perennial-the-mistons-she-pocalypse-january-12-2027-758117"};
const checkOptions={today:"2026-12-15"};
const checkRun=[{id:"the-off-beat",status:"checked"}];
const change=detectPublishedChanges([oldBill],observed(updated),checkOptions);
assert.equal(change.changes.length,1);
assert.equal(change.changes[0].kind,"Billing / permalink changed");
assert.equal(change.changes[0].url,updated.url);
assert.equal(validatePublished([oldBill],observed(updated),checkRun,checkOptions).counts.changed,1);
assert.equal(detectPublishedChanges([oldBill],observed({...updated,venue:"Other room"}),checkOptions).changes.length,0);
assert.equal(detectPublishedChanges([oldBill],observed({...updated,startsAt:"2027-01-13T19:00:00-08:00"}),checkOptions).changes.length,0);
assert.equal(detectPublishedChanges([oldBill],observed({...updated,url:updated.url.replace("calendar.friendsofnoise.org","other.example")}),checkOptions).changes.length,0);
assert.equal(detectPublishedChanges([oldBill],observed({...updated,discovery:{sourceId:"other-source"}}),checkOptions).changes.length,0);
assert.equal(detectPublishedChanges([oldBill],[{event:updated},{event:updated}],checkOptions).ambiguous.length,1);
assert.equal(validatePublished([oldBill],[{event:updated},{event:updated}],checkRun,checkOptions).counts.ambiguous,1);
assert.equal(detectPublishedChanges([oldBill],observed(oldBill),checkOptions).changes.length,0);
console.log("PASS — Off Beat renamed billing retains occurrence identity; duplicate, foreign, moved or mismatched source IDs are not inferred as updates.");

const conflict={...oldBill,startTimeKind:"date-only",startsAt:"2027-01-12T00:00:00-08:00"};
assert.equal(detectPublishedChanges([oldBill],observed(conflict),checkOptions).changes[0].kind,"Performance clock unconfirmed");
assert.equal(validatePublished([oldBill],observed(conflict),checkRun,checkOptions).counts.held,1);
assert.equal(detectPublishedChanges([conflict],observed(conflict),checkOptions).changes.length,0);
assert.match(detectPublishedChanges([oldBill],observed({...updated,startTimeKind:conflict.startTimeKind,startsAt:conflict.startsAt}),checkOptions).changes[0].detail,/clock unconfirmed/);

const detailOld={id:"no-fun-detail",title:"Artist • TBA",venue:"No Fun",url:"https://www.nofunportland.com/events/artist-tba",startsAt:"2027-02-15T19:00:00-08:00",startTimeKind:"listed",discovery:{sourceId:"no-fun"}};
const detailNew={...detailOld,startsAt:"2027-02-15T20:00:00-08:00",startTimeKind:"show",doorsAt:detailOld.startsAt,sourceBilling:"Artist • Support",sourcePerformers:[{name:"Artist",urls:["https://example-artist.bandcamp.com/"]},{name:"Support",urls:[]}],discovery:{sourceId:"no-fun",verifiedOriginalShowTime:true}};
assert.equal(detectPublishedChanges([detailOld],[{event:detailNew}],{today:"2026-12-22"}).changes[0].kind,"Original listing details require review");
assert.equal(detectPublishedChanges([detailNew],[{event:detailNew}],{today:"2026-12-22"}).changes.length,0);
assert.equal(detectPublishedChanges([detailOld],[{event:detailNew},{event:detailNew}],{today:"2026-12-22"}).changes.length,0);

const renamedDetail={...detailNew,title:"Artist • Support",url:"https://www.nofunportland.com/events/artist-support"};
assert.equal(detectPublishedChanges([detailOld],[{event:renamedDetail}],{today:"2026-12-22"}).changes[0].kind,"No Fun placeholder billing / permalink review");
assert.equal(detectPublishedChanges([detailOld],[{event:{...renamedDetail,title:"Unrelated • Support"}}],{today:"2026-12-22"}).changes.length,0);
