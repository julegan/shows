"use strict";
const assert=require("node:assert/strict");
const {CALENDAR,eventUrl,links,detail,fetchEvents}=require("../scripts/atlantis-importer");
const {extract,reconcile,urlOf}=require("../scripts/discover-events");
const source=require("../discovery/sources.json").sources.find(s=>s.id==="atlantis-lounge");
assert(source&&source.status==="pilot-enabled"&&source.adapter==="atlantis-original-html");
assert.equal(source.url,CALENDAR);
assert.equal(CALENDAR,"https://mississippipizza.com/calendar/",
 "Use the original venue's direct canonical URL; do not silently permit redirects");
assert.equal(eventUrl(CALENDAR),null,"Calendar URL must never be confused with an event detail URL");
const hiphop="https://mississippipizza.com/event/hungry-hungry-hip-hop-10/";
const soul="https://mississippipizza.com/event/mellow-rebels-soul-rose/";
const trivia="https://mississippipizza.com/event/free-trivia-sippi/";
assert.equal(eventUrl(hiphop),hiphop);
const accented="https://mississippipizza.com/event/m%C3%A9nage-%C3%A0h-twats/";
assert.equal(eventUrl(accented),accented,"Original accented artist slug remains eligible");
for(const invalid of ["https://mississippipizza.com/event/foo%2Fbar/","https://mississippipizza.com/event/foo%252Fbar/","https://mississippipizza.com/event/foo%00bar/","https://mississippipizza.com/event/%2e%2e/"])assert.equal(eventUrl(invalid),null);
for(const unsafe of ["https://other.example.com/event/hungry-hungry-hip-hop-10/",
 "http://mississippipizza.com/event/hungry-hungry-hip-hop-10/",
 "https://mississippipizza.com/events/",
 "https://mississippipizza.com/event/hungry-hungry-hip-hop-10/?tracking=1",
 "https://mississippipizza.com/admin/"])
 assert.equal(eventUrl(unsafe),null,"Reject foreign, tracking or non-event URL "+unsafe);
assert.equal(urlOf({fullUrl:hiphop},source),hiphop);
assert.equal(urlOf({fullUrl:"https://not-original.example.org/event/fake/"},source),null);
const calendar='<html><body>'+Array.from({length:12},()=>'<p>Original calendar links</p>').join("")+
 '<a href="'+hiphop+'">Hungry Hungry Hip Hop</a>'+
 '<a href="'+soul+'">Mellow Rebels</a>'+
 '<a href="'+hiphop+'">Same bill again</a>'+
 '<a href="https://foreign.example.org/event/fake/">External</a>'+
 '<a href="/events/">Calendar</a></body></html>';
assert.deepEqual(links(calendar),[hiphop,soul]);
assert.throws(()=>links("<html>no original events</html>"),/missing/);
const page=(title,date,time,description,room="The Atlantis Lounge")=>'<html><body>'+
 '<h4>'+room+'</h4><h1>'+title+'</h1><div>Ages 21 and up</div>'+
 '<img alt="'+title+'" src="/wp-content/uploads/2026/11/poster.jpg">'+
 '<div>'+date+'</div><p>'+time+'</p><span>$11.50</span>'+
 '<div>'+description+'</div><a href="https://www.etix.com/ticket">Buy Tickets</a>'+
 '<footer>Visit Us 3552 N Mississippi Ave Portland OR</footer></body></html>';
const hip=page("Hungry Hungry Hip Hop","Sunday, November 22, 2026","8pm",
 "Hungry Hungry Hip Hop is a showcase of local hip hop performers.");
const parsed=detail(hip,hiphop);
assert.equal(parsed.title,"Hungry Hungry Hip Hop");
assert.equal(parsed.startDate,"2026-11-23T04:00:00.000Z");
assert.equal(parsed.venue,"Mississippi Pizza / Atlantis Lounge");
assert(parsed.sourceVerifiedMusic);
assert(parsed.tags.some(x=>/hip hop/i.test(x)));
assert(!parsed.verifiedOriginalShowTime,"Listed event clock does not necessarily mean confirmed show start");
assert.equal(extract(parsed,source,new Date("2026-11-08T12:00:00-08:00")).event?.category,"Music");
assert.deepEqual(extract(parsed,source,new Date("2026-11-08T12:00:00-08:00")).event?.musicStyles,["Hip-hop & rap"]);
assert.equal(detail(page("Wrong","Monday, November 22, 2026","8pm","music"),hiphop).hold,
 "Invalid or weekday-conflicting original date");
assert.equal(detail(page("Missing room","Sunday, November 22, 2026","8pm","music","Other Club"),hiphop).hold,
 "Event-specific title/Atlantis Lounge room cannot be verified");
assert.equal(detail(page("No clock","Sunday, November 22, 2026","","music"),hiphop).hold,
 "Original event detail lacks a verified start clock");
assert.equal(detail(page("Invalid date","Sunday, November 32, 2026","8pm","music"),hiphop).hold,
 "Invalid or weekday-conflicting original date");
// Dec 15 original detail pages place this exact marker between date and clock.
const updatedTemplate=page("Mango Twist- Live Music & Dancing!","Wednesday, December 16, 2026","Add to Calendar 8:30 pm","A collective playing tropical Latin music.").replace("<p>Add to Calendar 8:30 pm</p>","<div>Add to Calendar</div><p>8:30 pm</p>");
const mangoUrl="https://mississippipizza.com/event/mango-twist-live-music-dancing/";
const mango=detail(updatedTemplate,mangoUrl);
assert.equal(mango.startDate,"2026-12-17T04:30:00.000Z");
const menuTemplate=updatedTemplate.replace("</div><p>8:30 pm</p>","</div><ul><li>Google Calendar</li><li>Apple Calendar</li><li>Outlook 365</li><li>Outlook Live</li><li>Yahoo Calendar</li><li>iCalendar</li></ul><p>8:30 pm</p>");
assert.equal(detail(menuTemplate,mangoUrl).startDate,"2026-12-17T04:30:00.000Z","A finite calendar-provider menu does not obscure the dated listed clock");
assert(detail(menuTemplate.replace("Yahoo Calendar","Next show starts"),mangoUrl).hold,"An unrelated text token is not skipped");
assert(detail(menuTemplate.replace("Add to Calendar","Upcoming shows"),mangoUrl).hold,"The known control marker is required");
assert(mango.sourceVerifiedMusic);
assert.equal(extract(mango,source,new Date("2026-12-15T12:00:00-08:00")).event.startTimeKind,"listed");
const accentedDetail=detail(page("Ménage Àh Twats","Thursday, December 17, 2026","Add to Calendar 8 pm","A Portland musical comedy trio"),accented);
assert.equal(accentedDetail.startDate,"2026-12-18T04:00:00.000Z");
const paddedMarkup='<div class="'+("layout-wrapper ".repeat(220))+'"></div>';
const wrapped=page("Ménage Àh Twats","Thursday, December 17, 2026","Add to Calendar 8 pm","A musical comedy trio")
 .replace("</h4><h1>","</h4>"+paddedMarkup+"<h1>");
assert.equal(detail(wrapped,accented).startDate,"2026-12-18T04:00:00.000Z","Adjacent exact visible room heading survives non-content wrapper markup");
assert(detail(wrapped.replace("The Atlantis Lounge","Other room"),accented).hold);
assert(detail(wrapped.replace("<h1>","<h4>Different room</h4><h1>"),accented).hold,"Do not reuse a room heading across another heading");
assert.equal(urlOf(accentedDetail,source),accented);
assert(detail(page("Unknown clock","Wednesday, December 16, 2026","Something unrelated 8:30 pm","music"),mangoUrl).hold,"Never skip arbitrary unverified date/clock content");
assert(detail(page("Wrong weekday","Thursday, December 16, 2026","Add to Calendar 8:30 pm","music"),mangoUrl).hold);
const nonMusic=detail(page("FREE! Trivia-sippi! Weekly Quiz Night!","Wednesday, November 25, 2026","6pm","Bring a team!"),trivia);
assert.equal(extract(nonMusic,source,new Date("2026-11-08T12:00:00-08:00")).event?.category,"Other",
 "A nonmusic venue entry must not be mislabeled hip-hop");
const unknown=detail(page("Local Original Artist","Sunday, November 22, 2026","5pm","Enjoy the evening."),soul);
assert.equal(extract(unknown,source,new Date("2026-11-08T12:00:00-08:00")).event?.category,"Unclassified",
 "Unknown genres remain eligible");
const now=new Date("2026-11-08T12:00:00-08:00");
const first=extract(parsed,source,now);
const second=extract(unknown,source,now);
assert(first.event&&second.event);
assert.equal(reconcile([],[first,second]).accepted.length,2,
 "Separate original events with different identities and verified clocks can appear on the same day");
assert.equal(reconcile([first.event],[first]).accepted.length,0,"Stable original permalink avoids repeated insertion");
assert.equal(reconcile([extract({...parsed,startDate:"2026-11-30T04:00:00.000Z"},source,now).event],[first]).held[0]?.hold,
 "Potential reschedule of an existing event URL","Changed event date cannot silently duplicate a published occurrence");
const pages=new Map([[CALENDAR,calendar],[hiphop,hip],[soul,page("Local Original Artist","Sunday, November 22, 2026","5pm","Enjoy the evening.")]]);
const attempted=[];
(async()=>{
 const rows=await fetchEvents(source,async url=>{
  attempted.push(url);
  if(!pages.has(url))return {ok:false,status:404,headers:{get:()=>"text/html"}};
  return {ok:true,status:200,headers:{get:()=>"text/html; charset=UTF-8"},text:async()=>pages.get(url)};
 });
 assert.equal(rows.length,2);
 assert(rows.every(x=>x.startDate));
 assert.equal(attempted.length,3);
 assert.equal(rows[0].title,"Hungry Hungry Hip Hop");
 const held=await fetchEvents(source,async url=>({
  ok:url!==soul,status:url===soul?404:200,
  headers:{get:()=>"text/html"},text:async()=>pages.get(url)
 }));
 assert(held.some(x=>x.hold),"Unavailable original details produce individual holds, not fabricated events");
 await assert.rejects(fetchEvents(source,async url=>({
  ok:url===CALENDAR,status:url===CALENDAR?200:503,
  headers:{get:()=>"text/html"},text:async()=>pages.get(url)
 })),error=>error.name==="DetailBatchError"&&error.examined===2&&error.held.length===2&&error.held.every(r=>/HTTP 503/.test(r.hold))&&error.message.includes("2 ×"));
 console.log("PASS — Atlantis original event intake, independent dated detail, safe clock, genre and same-day identities");
})().catch(e=>{console.error(e);process.exitCode=1;});
