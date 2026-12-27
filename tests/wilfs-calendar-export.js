"use strict";
const assert=require("node:assert/strict"),{parse,eventUrl,fetchExport,EXPORT,detailMetadata,probeDetails,parseMonth,datedDetail,probeNextMonth}=require("../scripts/wilfs-calendar-export");
const calendar=(...events)=>["BEGIN:VCALENDAR","VERSION:2.0",...events.flatMap(e=>["BEGIN:VEVENT",...e,"END:VEVENT"]),"END:VCALENDAR",""].join("\r\n");
const event=(id,title,start,extra=[])=>["UID:"+id,"SUMMARY:"+title,"URL:https://wilfsrestaurant.com/event/"+id+"/",start,...extra];
const rows=parse(calendar(
 event("tony","New Year’s Eve: Tony Pacini Trio","DTSTART;TZID=America/Los_Angeles:20261231T170000",["LOCATION:Wilfs Restaurant"]),
 event("closed","Closed for private event","DTSTART;VALUE=DATE:20270101"),
 event("jazz","Ron Steen Vocal Jazz Jam","DTSTART:20261231T030000Z"),
 event("repeat","Jazz Trio","DTSTART;TZID=America/Los_Angeles:20270102T190000",["RRULE:FREQ=WEEKLY"]),
 event("floating","Jazz Quartet","DTSTART:20270103T190000"),
 event("conflict","Jazz Quartet","DTSTART;TZID=America/Los_Angeles:20270104T190000",["LOCATION:Other Hall"]),
 event("same","First","DTSTART;TZID=America/Los_Angeles:20270105T190000"),
 event("same","Second","DTSTART;TZID=America/Los_Angeles:20270105T190000")
));
assert.equal(rows[0].disposition,"lead");assert.equal(rows[0].exportedTime.clockUtc,"2027-01-01T01:00:00.000Z");assert.match(rows[0].reason,/performance clock/);
assert.equal(rows[1].disposition,"hold");assert.equal(rows[2].date,"2026-12-30");assert(rows.slice(3).every(x=>x.disposition==="hold"));
const vancouver=parse(calendar(event("vancouver","Jazz Trio","DTSTART;TZID=America/Vancouver:20261226T190000")))[0];
assert.deepEqual(vancouver.exportedTime,{day:"2026-12-26",wallClock:"19:00:00",declaredZone:"America/Vancouver",kind:"exported-local-clock"});
assert.equal(vancouver.disposition,"lead");assert.match(vancouver.reason,/Portland offset/);
assert.equal(rows[4].rawStart.value,"20270103T190000");
assert.match(rows[4].reason,/DTSTART timezone/);
assert.equal(eventUrl("https://example.com/event/jazz/"),null);
assert.throws(()=>parse("<html>Blocked</html>"));assert.throws(()=>parse(calendar()));
assert.deepEqual(detailMetadata('<script type="application/ld+json">{"@type":"MusicEvent","name":"Trio","startDate":"2026-12-31T17:00:00-08:00","location":{"name":"Wilfs"}}</script>').schema[0].startDate,"2026-12-31T17:00:00-08:00");
(async()=>{
 const input=calendar(event("trio","Jazz Trio","DTSTART;TZID=America/Los_Angeles:20270108T190000"));
 const found=await fetchExport(async(url,options)=>{assert.equal(url,EXPORT);assert.equal(options.redirect,"error");return new Response(input,{headers:{"content-type":"text/calendar"}});});
 assert.equal(found.length,1);
 const checked=await probeDetails([{url:"https://wilfsrestaurant.com/event/billie-eidson-friends-2/"},{url:"https://wilfsrestaurant.com/event/unreviewed/"}],async(u,o)=>{assert.match(u,/billie-eidson/);assert.equal(o.redirect,"error");return new Response('<abbr class="tribe-events-start-date" title="2026-12-26">December 26</abbr>',{headers:{"content-type":"text/html"}});});
 assert.equal(checked.length,1);assert.equal(checked[0].dateMarkers.length,1);
 await assert.rejects(()=>fetchExport(async()=>new Response("blocked",{status:403})),/403/);
 await assert.rejects(()=>fetchExport(async()=>new Response("<html>blocked</html>",{headers:{"content-type":"text/html"}})),/non-calendar/);
 const monthUrl="https://wilfsrestaurant.com/events/2027-01/";
 const knownUrl="https://wilfsrestaurant.com/event/known/";
 const nextUrl="https://wilfsrestaurant.com/event/next/";
 const oldUrl="https://wilfsrestaurant.com/event/old/";
 const html='<a href="'+knownUrl+'">Known</a><a href="/event/next/">Next</a><a href="/event/old/">Old</a><a href="https://evil.example/event/a/">External</a>';
 assert.deepEqual(parseMonth(html,"2027-01"),[knownUrl,nextUrl,oldUrl]);
 assert.throws(()=>parseMonth("<html>Empty</html>","2027-01"),/inventory unknown/);
 const detail=(date,t="19:00:00",offset="-08:00")=>'<script type="application/ld+json">'+JSON.stringify({"@type":"Event",name:"Jazz Quartet",startDate:date+"T"+t+offset})+'</script><abbr class="tribe-events-start-date" title="'+date+'">Music</abbr>';
 assert.equal(datedDetail(detailMetadata(detail("2027-01-14")),"2027-01").disposition,"lead");
 assert.equal(datedDetail(detailMetadata(detail("2026-07-09")),"2027-01").disposition,"hold");
 assert.equal(datedDetail(detailMetadata(detail("2027-01-14","19:00:00","-07:00")),"2027-01").disposition,"hold");
 const calls=[];
 const report=await probeNextMonth([], [{url:knownUrl,venue:"Wilfs Restaurant & Jazz Bar",startsAt:"2027-01-08T19:00:00-08:00"}],async(url,opts)=>{
  calls.push(url);assert.equal(opts.redirect,"error");
  const content=url==="https://wilfsrestaurant.com/events/"?'<a href="'+monthUrl+'">January</a>':url===monthUrl?html:url===nextUrl?detail("2027-01-14"):detail("2026-07-09");
  return new Response(content,{headers:{"content-type":"text/html"}});
 },new Date("2026-12-26T20:00:00-08:00"));
 assert.deepEqual(calls,["https://wilfsrestaurant.com/events/",monthUrl,nextUrl,oldUrl]);
 assert.equal(report.knownUrlMatches,1);assert.equal(report.details[0].disposition,"lead");assert.equal(report.details[1].disposition,"hold");assert.match(report.coverage,/unknown/);
 await assert.rejects(()=>probeNextMonth([],[],async()=>new Response('<a href="https://example.com/events/2027-01/">January</a>',{headers:{"content-type":"text/html"}}),new Date("2026-12-26T20:00:00-08:00")),/not linked/);
 console.log("PASS — Wilfs original ICS bounded date/URL leads, closure/status/recurrence/location and conflict holds, no publication");
})().catch(e=>{console.error(e);process.exitCode=1;});
