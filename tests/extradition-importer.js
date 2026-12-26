"use strict";
const assert=require("node:assert/strict");
const m=require("../scripts/extradition-importer");
const d=require("../scripts/discover-events");
const src=require("../discovery/sources.json").sources.find(s=>s.id==="extradition");
const day="2027-04-10",url="/calendar/2027/4/10/2027-spring-concert";
const roster=(...rows)=>'<title>Calendar — Extradition</title><h2>PERFORMANCE CALENDAR</h2>'+rows.join("");
const card=({title="2027 Spring Concert",path=url,date=day,clock="7:30 PM",exportClock="20270411T023000Z",address="5431 Northeast 20th Avenue Portland, OR, 97211 United States",venue="Leaven Community"}={})=>'<article class="eventlist-event eventlist-event--upcoming"><h1 class="eventlist-title"><a href="'+path+'">'+title+'</a></h1><time class="event-date" datetime="'+date+'"></time><time class="event-time-12hr-start" datetime="'+date+'">'+clock+'</time><li class="eventlist-meta-item eventlist-meta-address event-meta-item">'+venue+' <a href="https://maps.google.com/?q='+encodeURIComponent(address)+'">map</a></li><a href="https://www.google.com/calendar/event?dates='+exportClock+'/20270411T043000Z" class="eventlist-meta-export-google">Calendar</a></article>';
const now=new Date("2026-12-26T20:00:00Z");
const rows=m.parse(roster(card()));
assert.equal(rows.length,1);assert.equal(rows[0].startDate,"2027-04-11T02:30:00.000Z");
assert.equal(rows[0].title,"Extradition — 2027 Spring Concert");
assert.equal(rows[0].venue,"Leaven Community");
const record=d.extract(rows[0],src,now);
assert.equal(record.event.category,"Music");
assert.equal(record.event.eventFormat,"live");
assert.equal(record.event.startTimeKind,"listed");
assert.equal(record.event.startsAt,"2027-04-10T19:30:00-07:00");
assert.equal(record.event.venue,"Leaven Community");
assert.equal(d.reconcile([record.event],[record]).skipped.length,1);
const changed={...record,event:{...record.event,startsAt:"2027-04-10T20:30:00-07:00"}};
assert.equal(d.reconcile([record.event],[changed]).held[0].approvedMatchId,record.event.id);
for(const invalid of [{exportClock:"20270411T033000Z"},{address:"5431 Northeast 20th Avenue Vancouver, WA, 98660 United States"},{venue:"Unknown hall"},{date:"2027-04-11"},{title:"Cancelled Concert"},{path:"https://elsewhere.example/calendar/2027/4/10/2027-spring-concert"}]){
 const bad=m.parse(roster(card(invalid)));assert(bad[0].hold,JSON.stringify(invalid));assert(bad.partialError);
}
const duplicate=m.parse(roster(card(),card()));assert(duplicate[1].hold);
assert.throws(()=>m.parse("<html>unrelated</html>"),/identity/);
assert.throws(()=>m.parse(roster()),/roster/);
assert.equal(m.eventUrl("https://extraditionpdx.com/calendar/2027/4/10/spring?ref=x"),null);
assert(!require("../discovery/trusted-sources.json").sources.some(s=>s.id==="extradition"));
const scope=d.scopeStarday([
 {startDate:"2026-12-25T23:59:00-08:00"},{dateOnly:"2026-12-26"},{date:"2027-01-02",hold:"needs review"},
 {startDate:"2026-12-26T07:59:00Z"}, {date:"2028-12-26"},{hold:"date unknown"},{date:"2026-02-30",hold:"invalid date"}
],now);
assert.equal(scope.outside,3);assert.equal(scope.active.length,4);
assert.deepEqual(d.orderedSources([{id:"secondary",status:"pilot-enabled",priority:"secondary"},{id:"core",status:"pilot-enabled",priority:"highest"},{id:"disabled",status:"adapter-needed"},{id:"scene",status:"pilot-enabled"}]).map(s=>s.id),["core","scene","secondary"]);
const published=d.parseFile(require("fs").readFileSync(require("path").join(__dirname,"../events.js"),"utf8")).events;
assert.equal(d.reconcile(published,[record]).skipped.length,1,"Daily discovery does not duplicate reviewed Extradition spring listing");
console.log("PASS — original Extradition dates, DST, venue, clock, live format, duplicate and status safety; secondary source ordering and dated archive scoping.");
