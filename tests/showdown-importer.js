"use strict";
const assert=require("node:assert/strict");
const a=require("../scripts/showdown-importer");
const {extract,run}=require("../scripts/discover-events");
const {sourceHealthSummary}=require("../scripts/source-health");
assert.equal(a.normal("Madam Cooper&#039;s Country Cabaret"),a.normal("Madam Cooper\'s Country Cabaret"));
const first="https://www.showdownpdx.com/tm-event/square-dancing-with-old-time-highway-and-caller-amy-hofer/";
const second="https://www.showdownpdx.com/tm-event/nug-how-strange-it-is-and-bonus-room/";
const title1="Square Dancing with Old Time Highway and Caller Amy Hofer / KARAOKE @ 9:30";
const title2="Nug, How Strange It Is, and Bonus Room";
function card({title=title1,url=first,weekday="Mon",monthday="Nov 2",time="Show: 7:00 pm",door="6:00 pm"}={}){
 return '<div class="tw-section"><div class="tw-event-datetime"><span class="tw-day-of-week">'+weekday+'</span>'+
 '<span class="tw-event-date">'+monthday+'</span></div><div class="tw-image">'+
 '<img class="event-img large" src="https://i.ticketweb.com/i/00/13/03/11/64_Original.jpg?v=3" /></div>'+
 '<div class="tw-name"><a href="'+url+'">'+title+'</a></div>'+
 '<div class="tw-date-time"><span class="tw-event-time">'+time+'</span>'+
 '<span class="tw-event-door-time">'+door+'</span></div></div>';
}
function google({title=title1,year=2026,mon="11",day="02",time="190000",location="1195 SE Powell Blvd,Portland,OR,US"}={}){
 const p=new URLSearchParams({action:"TEMPLATE",text:title,dates:String(year)+mon+day+"T"+time+"/"+String(year)+mon+day+"T"+time,location,ctz:"PST"});
 return '<a href="https://www.google.com/calendar/event?'+p.toString().replace(/&/g,"&amp;")+'">+ Google Calendar</a>';
}
const body1=card();
const body2=card({title:title2,url:second,weekday:"Thu",monthday:"Dec 3",time:"Show: 8:00 pm",door:"7:00 pm"});
const p1=a.parsePage(body1+'<a href="/page/2/">2</a>');
assert.equal(p1.entries.length,1);
assert.equal(p1.pagination[0],"https://www.showdownpdx.com/page/2/");
assert.equal(p1.entries[0].artwork.usageApproved,null);
assert.equal(a.eventUrl(first+"?utm=invalid"),null);
assert.equal(a.eventUrl(first.replace("www.showdownpdx.com","bad.example")),null);
assert.equal(a.pageUrl("https://www.showdownpdx.com/page/9/"),null);
assert.equal(a.pageUrl("http://www.showdownpdx.com/page/2/"),null);
assert.equal(a.parsePage(body1+body1).entries.length,1,"Same page repeated cards must dedupe");
assert.throws(()=>a.parsePage(body1.replace("Mon","Foo")),/No original Showdown event cards/);
const detail1=google();
const detail2=google({title:title2,mon:"12",day:"03",time:"200000"});
assert.equal(a.calendarLink(detail1).year,2026);
assert.equal(a.calendarLink(detail1).clock,"19:00");
assert.equal(a.parseDetail(detail1,p1.entries[0]).startDate,"2026-11-03T03:00:00.000Z","November PST");
assert.equal(a.parseDetail(detail1,p1.entries[0]).verifiedOriginalShowTime,true);
assert.equal(a.parseDetail(detail2,a.parsePage(body2).entries[0]).startDate,"2026-12-04T04:00:00.000Z");
assert.match(a.parseDetail(google({mon:"12"}),p1.entries[0]).hold,/disagree/);
assert.match(a.parseDetail(google({title:"Another show"}),p1.entries[0]).hold,/title/);
assert.match(a.parseDetail(google({location:"Seattle, WA"}),p1.entries[0]).hold,/location/);
assert.match(a.parseDetail("",p1.entries[0]).hold,/full-year/);
assert.equal(a.calendarLink(google()+google()),null);
assert.throws(()=>a.parsePage(card({time:"Doors: 7:00 pm"})),/No original Showdown event cards/);
// Replays of source-linked Dec/Jan/Feb events from discovery run 50383113408.
function rawGoogle({title,dates,location="1195 SE Powell Blvd,Portland,OR,US",heading=title,extra=""}){
 return '<div class="tw-name event-title">'+heading+'</div><a href="https://www.google.com/calendar/event?action=TEMPLATE&amp;text='+title+'&amp;dates='+dates+'&amp;location='+location+extra+'&amp;ctz=PST">+ Google Calendar</a>';
}
const examples=[
 {title:"Madam Cooper's Country Cabaret",weekday:"Wed",monthday:"Jan 6",time:"Show: 8:00 pm",door:"7:00 pm",dates:"20270106T200000/20270106T200000",expected:"2027-01-07T04:00:00.000Z"},
 {title:"Madam Cooper's Country Cabaret",weekday:"Wed",monthday:"Feb 3",time:"Show: 8:00 pm",door:"7:00 pm",dates:"20270203T200000/20270203T200000",expected:"2027-02-04T04:00:00.000Z"},
 {title:"MAITA with Isabeau Waia'u Walker",weekday:"Fri",monthday:"Jan 15",time:"Show: 8:00 pm",door:"7:00 pm",dates:"20270115T200000/20270115T200000",expected:"2027-01-16T04:00:00.000Z"},
 {title:"Two-Step Tuesday with Patsy's Decline and Two Step Lessons with Robbie",weekday:"Tue",monthday:"Jan 5",time:"Show: 7:30 pm",door:"7:00 pm",dates:"20270105T193000/20270105T193000",expected:"2027-01-06T03:30:00.000Z"},
 {title:"Whiskey Wednesday with Intermediate Two-Step Lessons and The James Sasser Quintet with TK's Four Dollars Short",weekday:"Wed",monthday:"Dec 23",time:"Show: 8:30 pm",door:"8:00 pm",dates:"20261223T203000/20261223T203000",expected:"2026-12-24T04:30:00.000Z"}
];
for(const fixture of examples){
 const row=a.parsePage(card(fixture)).entries[0];
 const result=a.parseDetail(rawGoogle(fixture),row);
 assert.equal(result.startDate,fixture.expected,JSON.stringify(result));
}
const winterTitle="Winter Solstice Celebration: Butterchurch/Smörkyrka with Scandi Dance Lessons and A Winter Song Circle";
const winter=a.parsePage(card({title:winterTitle.replace("ö","&ouml;"),weekday:"Mon",monthday:"Dec 21",
 time:"Show: 7:00 pm",door:"6:00 pm"})).entries[0];
assert.equal(winter.title,winterTitle);
assert.equal(a.parseDetail(rawGoogle({title:winterTitle,dates:"20261221T190000/20261221T190000"}),winter).startDate,"2026-12-22T03:00:00.000Z");
assert.equal(a.normal("Sm&#246;rkyrka"),a.normal("Smörkyrka"));
assert.equal(a.normal("Sm&#xF6;rkyrka"),a.normal("Sm&ouml;rkyrka"));
const ampTitle="MY LIFE IN BLACK & WHITE + DRY COUNTY CROOKS CD Release Party and Advisory";
const amp=a.parsePage(card({title:ampTitle.replace("&","&amp;"),weekday:"Sat",monthday:"Jan 2",
 time:"Show: 9:00 pm",door:"8:00 pm"})).entries[0];
const ampFixture={title:ampTitle,dates:"20270102T210000/20270102T210000"};
const repaired=rawGoogle(ampFixture);
assert.equal(a.parseDetail(repaired,amp).startDate,"2027-01-03T05:00:00.000Z","Unescaped ampersand fragments + exact matching original detail heading");
const noHeading=a.parseDetail(repaired.replace(/<div[\s\S]*?<\/div>/,""),amp);
assert.match(noHeading.hold,/title conflicts/);
assert.equal(noHeading.date,"2027-01-02","Date from matching original calendar and location remains a review clue, not an event");
assert.equal(noHeading.startDate,undefined);
assert.match(a.parseDetail(rawGoogle({...ampFixture,heading:"Different show"}),amp).hold,/title conflicts/);
assert.match(a.parseDetail(rawGoogle({...ampFixture,title:"MY LIFE IN BLACK & OTHER SHOW",heading:ampTitle}),amp).hold,/title conflicts/);
assert.match(a.parseDetail(rawGoogle({...ampFixture,extra:"&amp;dates=20270103T210000/20270103T210000"}),amp).hold,/full-year/);
const badRoom=a.parseDetail(rawGoogle({...ampFixture,location:"Seattle, WA"}),amp);
assert(badRoom.hold);assert.equal(badRoom.date,undefined);
const badDate=a.parseDetail(rawGoogle({...ampFixture,dates:"20270103T210000/20270103T210000"}),amp);
assert(badDate.hold);assert.equal(badDate.date,undefined);
const wrongClock=a.parseDetail(rawGoogle({...ampFixture,dates:"20270102T200000/20270102T200000"}),amp);
assert(wrongClock.hold);assert.equal(wrongClock.date,"2027-01-02");assert.equal(wrongClock.startDate,undefined);
console.log("PASS — five apostrophe cases, Unicode title, broken ampersand serialization with matching original detail, dated review holds and negative guards");
const parsed=a.parseDetail(detail1,p1.entries[0]);
assert(!parsed.sourceVerifiedMusic,"Country/scene listings must be classified accurately");
const source={id:"showdown",name:"The Showdown",venue:"The Showdown",adapter:"showdown-original-html",baseUrl:a.ROOT,address:"1195 SE Powell Blvd, Portland, OR 97202",neighborhood:"Brooklyn"};
(async()=>{
 const calls=[];
 const request=async u=>{
  calls.push(u);
  const s=u===a.HOME?body1+'<a href="/page/2/">2</a>':
    u===a.ROOT+"/page/2/"?body2:
    u===first?detail1:
    u===second?detail2:null;
  if(!s)throw Error("Unexpected original URL "+u);
  return {ok:true,status:200,headers:{get:()=>"text/html; charset=utf-8"},
   body:new ReadableStream({start(c){c.enqueue(new TextEncoder().encode(s));c.close()}})};
 };
 const items=await a.fetchEvents({...source,url:a.HOME},{request});
 assert.equal(items.length,2);
 assert(items.every(x=>x.startDate&&!x.hold));
 assert.equal(calls.length,4,"Two pages and two original event details, no provider checkout calls");
 const mapped=extract(items[1],source,new Date("2026-11-02T12:00:00-08:00"));
 assert(mapped.event,JSON.stringify(mapped));
 assert.equal(mapped.event.venue,"The Showdown");
 assert.equal(mapped.event.startsAt,"2026-12-03T20:00:00-08:00");
 assert.equal(mapped.event.startTimeKind,"listed");
 assert.equal(mapped.event.artwork.usageApproved,null);
 const blocked=await a.fetchEvents({...source,url:a.HOME},{request:async u=>{
  if(u!==first)return request(u);
  return {ok:false,status:429,headers:{get:()=>"text/html"}};
 }});
 assert(blocked.some(x=>x.hold),"HTTP 429 is held, never swallowed or treated as empty source");
 const partialCalls=[];
 const partial=await a.fetchEvents({...source,url:a.HOME},{request:async u=>{
  partialCalls.push(u);
  if(u===a.ROOT+"/page/2/")throw new DOMException("The operation was aborted due to timeout","TimeoutError");
  return request(u);
 }});
 assert.match(partial.partialError,/page 2 of 2 timed out; later page inventory unknown/);
 assert.equal(partial.length,1);
 assert.equal(partial[0].fullUrl,first);
 assert(partial[0].startDate,"Earlier original records still require/receive full detail validation");
 assert.deepEqual(partialCalls,[a.HOME,a.ROOT+"/page/2/",first],"No retry or requests for undiscovered later cards");
 const partialRun=await run({now:new Date("2026-11-02T12:00:00-08:00"),write:false,load:async s=>s.id==="showdown"?partial:[]});
 const health=partialRun.sourceRuns.find(s=>s.id==="showdown");
 const {validatePublished}=require("../scripts/source-change-review");
 const observed=extract(partial[0],source,new Date("2026-11-02T12:00:00-08:00"));
 assert(observed.event);
 const unobserved={...observed.event,id:"unobserved-showdown",title:title2,url:second,sources:[{url:second,kind:"organizer"}]};
 const check=validatePublished([observed.event,unobserved],[observed],[health],{today:"2026-11-02"});
 assert.equal(check.rows.find(r=>r.id===observed.event.id).status,"observed");
 assert.equal(check.rows.find(r=>r.id===unobserved.id).status,"source-unavailable","A pagination timeout is not evidence an unmatched show is missing");
 assert.equal(health.status,"failed");assert.equal(health.partial,true);assert.equal(health.examined,1);
 assert(partialRun.errors.some(s=>s.source==="showdown"&&/inventory unknown/.test(s.error)));
 assert.match(sourceHealthSummary({sourceRuns:[health],sourceRegistry:[{...source,status:"pilot-enabled"}]}),/PARTIAL \(FAILED\)/);
 const deniedCalls=[];
 await assert.rejects(()=>a.fetchEvents({...source,url:a.HOME},{request:async u=>{
  deniedCalls.push(u);
  if(u===a.ROOT+"/page/2/")return {ok:false,status:429,headers:{get:()=>"text/html"}};
  return request(u);
 }}),/page 2 unavailable.*429/);
 assert.deepEqual(deniedCalls,[a.HOME,a.ROOT+"/page/2/"],"Do not continue source requests after a rate-limit response");
 await assert.rejects(()=>a.fetchEvents({...source,url:a.HOME},{request:async()=>{throw new DOMException("The operation was aborted due to timeout","TimeoutError");}}),/first calendar page unavailable.*timeout/);
 console.log("PASS — Showdown multi-page original events, year from per-event Google Calendar, Pacific timing, title/venue, tickets and review holds");
})().catch(e=>{console.error(e);process.exitCode=1});
