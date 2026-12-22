"use strict";
const assert=require("node:assert/strict");
const {parseKenton,resolvedDay,visibleLines}=require("../scripts/kenton-importer");
const {urlOf,extract,reconcile}=require("../scripts/discover-events");
const source=require("../discovery/sources.json").sources.find(x=>x.id==="kenton-club");
const now=new Date("2026-10-25T04:30:00Z"); // Still Oct 24 in Portland.
const fixture=`<html><head><title>Kenton Club</title><script>Saturday October 24 BAD INJECTION</script></head>
<body><h1>Kenton Club</h1><p>All shows $10 cover unless noted</p>
<p>Saturday October 24</p><p>Weird Rainbow-Little Hexes-</p>
<p>Heirloom Monsters</p><p>Mask Appeal</p>
<p>Sunday November 1</p><p>1-6</p><p>Beelzebubs Bazaar a Free Market</p>
<p>Friday November 6</p><p>National Diet-Horsebag-Sun Blood Stories</p>
<p>Saturday November 7</p><p>DJ Action Slacks</p>
<p>Friday November 20 (Show starts at 8)</p><p>Glam Country-Fawkes Glove-Superplume</p>
<p>Saturday November 28</p><p>Muscle Cats-One Drink and Other lies</p>
<p>Saturday November</p><p>wfkcbooking @gmail.com</p><p>2025 N Kilpatrick St</p>
</body></html>`;
const rows=parseKenton(fixture,{now});
assert.equal(rows.length,6,"Six dated official entries, no fabricated seventh");
assert.equal(rows[0].dateOnly,"2026-10-24");
assert.match(rows[0].title,/Heirloom Monsters Mask Appeal/);
assert(!rows[0].title.includes("BAD INJECTION"),"Script content excluded");
assert.equal(rows[1].dateOnly,"2026-11-01");
assert.equal(rows[1].title,"Beelzebubs Bazaar a Free Market","Unlabeled market hours are not the title or guessed show time");
assert.equal(rows[4].dateOnly,"2026-11-20");
assert(!rows.some(x=>x.title.includes("wfkcbooking")));
assert.equal(resolvedDay("Friday","November",20,now),"2026-11-20");
assert.equal(resolvedDay("Tuesday","November",20,now),null,"Wrong weekday must not silently pass");
assert.equal(resolvedDay("Saturday","November",29,now),null,"Wrong date/weekday must not silently pass");
assert.equal(resolvedDay("Saturday","April",10,now),null,"Outside next 120 days");
assert.equal(urlOf(rows[0],source),"https://www.kentonclub.com/","Only the official roster URL is permitted");
assert.equal(urlOf({...rows[0],fullUrl:"https://not-kenton.example/"},source),null);
assert.equal(urlOf({...rows[0],fullUrl:"https://www.kentonclub.com/contact"},source),null);
const converted=rows.map(x=>extract(x,source,now));
assert(converted.every(x=>x.event),"All fixture shows produce dated review candidates");
assert.equal(converted[0].event.startTimeKind,"date-only");
assert.equal(converted[0].event.startsAt,"2026-10-24T00:00:00-07:00");
assert.equal(converted[1].event.category,"Markets","Official bazaar never reclassified as concert");
assert.equal(converted[2].event.category,"Music");
assert.notEqual(converted[0].event.id,converted[1].event.id,"Shared listing permalink cannot collapse event IDs");
assert.notEqual(converted[2].event.id,converted[3].event.id);
assert.equal(reconcile([],converted).accepted.length,6,"No unrelated distinct-day show is dropped");
const original=converted[5];
const updated=extract({...rows[5],title:rows[5].title+" Creature Party"},source,now);
assert.notEqual(updated.event.id,original.event.id,"An edit to a roster-only lineup changes its generated ID");
const refresh=reconcile([original.event],[original,updated]);
assert.equal(refresh.skipped.length,1,"An unchanged published bill is deduplicated");
assert.equal(refresh.accepted.length,0,"A lineup edit does not create a second listing");
assert.match(refresh.held[0].hold,/lineup update or a separate event/);
assert.equal(refresh.held[0].date,"2026-11-28");
const sameBatch=reconcile([],[original,updated]);
assert.equal(sameBatch.accepted.length,1);
assert.equal(sameBatch.held.length,1,"The same ambiguous pair is held even within one new batch");
assert.throws(()=>parseKenton("<h1>Kenton Club</h1><p>No roster</p>",{now}),/heading missing/);
assert(visibleLines("<div><script>evil</script><p>A&amp;B</p></div>").includes("A&B"));
console.log("PASS — Kenton official dated bills, matching weekdays, year bounds, unknown times, markets, unique IDs and fail closed.");

const notices=parseKenton(fixture.replace("<p>Saturday November</p>", "<p>Friday December 25</p><p>Closed Merry Christmas</p><p>Saturday December 26</p><p>NO Show</p><p>Sunday December 27</p><p>Closed Circuit Trio</p><p>Saturday November</p>"),{now});
assert.equal(notices.filter(x=>x.skip).length,2);
assert(notices.find(x=>x.title==="Closed Circuit Trio")?.sourceVerifiedMusic);
const holiday=parseKenton(fixture.replace('<p>Saturday November</p>','<p>Saturday December 26</p><p>NO Show</p><p>New Years Eve Celebration</p><p>featuring</p><p>Lab Rat-War Hero-Conspire</p><p>Friday January 8</p><p>DJ Action Slacks</p>'),{now});
assert(holiday.some(x=>x.skip&&x.title==='NO Show'&&x.date==='2026-12-26'));
assert(holiday.some(x=>x.hold&&x.title.includes('Lab Rat')&&!x.dateOnly),'Undated holiday is a distinct hold, not attached to December 26');
assert(!holiday.some(x=>x.dateOnly==='2026-12-26'&&x.title.includes('Lab Rat')));
assert(holiday.some(x=>x.title==='DJ Action Slacks'&&x.dateOnly==='2027-01-08'));
