"use strict";
const assert=require("node:assert/strict");
const m=require("../scripts/the-1905-importer");
const {wallToPacific}=require("../scripts/priority-importers");
const URL="https://the1905.turntabletickets.com/shows/13202/2026-11-07";
function performance(id,clock="18:30",patch={}){
 const instant=wallToPacific(2026,11,7,clock);
 return {id,show_id:13202,date:"2026-11-07",time:clock,datetime:new Date(instant).toISOString(),sold:false,
  show:{id:13202,name:"Nicole McCabe",description:"<p>Live modern jazz music.</p>",
    image:"https://assets-prod.turntabletickets.com/media/the1905/show-13202/flyer.jpg"},...patch};
}
const data=[performance(48287),performance(48289,"20:30")];
function fixture(items=data,hasMore=true){
 return '<html><head><title>Shows - The 1905</title></head><body>'+
  '<a href="/shows/13202/2026-11-07">Original show page</a>'+
  '<script>window.__pinia='+JSON.stringify({performancePaginate:{ssrPrefetchDone:true,hasMore,performances:items}})+';</script></body></html>';
}
assert.equal(m.showUrl(URL),URL);
for(const link of ["https://other.example/shows/13202/2026-11-07",URL+"?utm_campaign=bad",URL+"#fake","https://the1905.turntabletickets.com/calendar"]){
 assert.equal(m.showUrl(link),null,"Only original event-specific links can be referenced");
}
assert.equal(m.image("https://attacker.invalid/flyer.jpg",13202,URL),null);
assert.equal(m.image("https://assets-prod.turntabletickets.com/media/other/show-13202/flyer.jpg",13202,URL),null);
const got=m.parse(fixture());
assert.equal(got.partial,true,"When source says there are more pages, do not report full coverage");
assert.deepEqual(got.records.map(x=>x.sourcePerformanceId),["48287","48289"],"Independent ticket IDs retained");
assert.deepEqual(got.records.map(x=>x.startDate),["2026-11-08T02:30:00.000Z","2026-11-08T04:30:00.000Z"]);
assert.deepEqual(got.records.map(x=>x.title),["Nicole McCabe — 6:30 PM show","Nicole McCabe — 8:30 PM show"]);
assert.deepEqual(got.records[0].categories,["Jazz"]);
assert.equal(got.records[0].artwork.usageApproved,null);
assert.equal(got.records[0].artwork.sourceUrl,URL);
assert.match(got.records[0].timeEvidence,/not doors/);
assert.equal(m.parse(fixture([performance(48287,"18:30",{datetime:"2026-11-08T04:00:00Z"}),performance(48289,"20:30")])).records[0].hold.startsWith("Original show clock"),true);
assert.equal(m.parse(fixture([performance(48287,"18:30",{show:{id:13203,name:"Wrong",image:""}}),performance(48289,"20:30")])).records[0].hold.startsWith("Original performance"),true);
assert.equal(m.parse(fixture([performance(48287,"18:30",{show:{id:13202,name:"Jazz trivia",description:"Music",image:""}}),performance(48289,"20:30")])).records[0].categories.length,0,
 "Genre claims must not derive from venue reputation");
assert.throws(()=>m.parse(fixture().replace("/shows/13202/2026-11-07","/calendar")),/show permalinks not found/);
assert.throws(()=>m.parse(fixture().replace("Shows - The 1905","Unrelated ticket site")),/ticket page changed/);
// First-party SSR can contain last night's performance even after the public
// upcoming show link has disappeared. This is historical, not a future hold.
const testNow=new Date("2026-11-06T16:30:00-08:00");
assert.equal(m.pacificDay(testNow),"2026-11-06");
assert.equal(m.pacificDay(new Date("2026-11-07T04:30:00Z")),"2026-11-06","Time zone, not UTC date, controls stale listing detection");
const oldShow=performance(48101,"18:30",{
 date:"2026-11-05",datetime:"2026-11-06T02:30:00Z",
 show_id:13185,show:{id:13185,name:"Previous night's trio",description:"Jazz",image:null}
});
const recent=m.parse(fixture([oldShow,performance(48287)],true),{now:testNow});
assert.equal(recent.records[0].skip,"Historical performance no longer linked in the upcoming calendar");
assert.equal(recent.records[1].sourcePerformanceId,"48287");
const wrongUTC=performance(48287,"18:30",{datetime:"2026-11-08T10:30:00Z"});
const missingLink=performance(48999,"20:30",{
 show_id:13333,show:{id:13333,name:"New listing without public link",description:"",image:null}
});
const sourceDrift=m.parse(fixture([oldShow,wrongUTC,missingLink]),{now:testNow});
assert.equal(sourceDrift.records.length,3);
assert.equal(sourceDrift.records.filter(r=>r.skip).length,1);
assert.equal(sourceDrift.records.filter(r=>r.hold).length,2);
assert(!sourceDrift.records.some(r=>r.startDate),
 "Inconsistent source data must not magically generate validated events");
assert.match(sourceDrift.records[1].hold,/clock and Pacific date conflict/);
assert.match(sourceDrift.records[2].hold,/lacks a linked event/);
assert.equal(m.parse(fixture([missingLink]),{now:testNow}).records[0].hold,
 "Original ticket performance lacks a linked event-specific page",
 "Future event missing its original link remains a hold, never a historical skip");

// The exact two December 20 source observations were ticket-shaped holiday
// closure notices; neither is a performance, even with valid IDs and clocks.
function holidayNotice(id,showId,date){
 return {id,show_id:showId,date,time:"13:00",datetime:date+"T21:00:00Z",sold:true,
  show:{id:showId,name:"CLOSED FOR THE HOLIDAYS",description:"<p>The 1905 will be closed 12/23/26 - 1/1/27. We will be back for shows on 1/2/27!</p>",
   image:`https://assets-prod.turntabletickets.com/media/the1905/show-${showId}/closed_sign.jpg`}};
}
const closures=[holidayNotice(50238,13790,"2026-12-23"),holidayNotice(50239,13791,"2026-12-24")];
const links=closures.map(p=>`<a href="/shows/${p.show_id}/${p.date}">Notice</a>`).join("");
const closedBatch=m.parse(fixture([...closures,performance(48287)],false).replace("<body>","<body>"+links),{now:testNow});
assert.deepEqual(closedBatch.records.slice(0,2).map(r=>r.skip),[
 "Explicit venue closure notice; not a public event","Explicit venue closure notice; not a public event"]);
assert.deepEqual(closedBatch.records.slice(0,2).map(r=>r.date),["2026-12-23","2026-12-24"]);
assert.deepEqual(closedBatch.records.slice(0,2).map(r=>r.sourcePerformanceId),["50238","50239"]);
assert(closedBatch.records.slice(0,2).every(r=>!r.startDate&&!r.sourceVerifiedMusic&&!r.artwork));
assert.equal(closedBatch.records[2].sourcePerformanceId,"48287","A valid show on the same batch is unaffected");
for(const name of ["Closed for Christmas Eve","The 1905 is closed for repairs","Closed for maintenance"]){
 const p=performance(48287,"18:30",{show:{id:13202,name,description:"",image:null}});
 assert.equal(m.parse(fixture([p]),{now:testNow}).records[0].skip,"Explicit venue closure notice; not a public event");
}
for(const name of ["Closed Circuit Trio","Holiday Jazz Spectacular","Closed for the Holidays — A Live Jazz Revue","Closed"]){
 const p=performance(48287,"18:30",{show:{id:13202,name,description:"Live jazz performance",image:null}});
 assert(m.parse(fixture([p]),{now:testNow}).records[0].startDate,`Must preserve actual programming: ${name}`);
}

(async()=>{
 const src=require("../discovery/sources.json").sources.find(s=>s.id==="the-1905");
 const mock=async()=>({ok:true,status:200,headers:{get:()=>"text/html"},text:async()=>fixture()});
 const fetched=await m.fetchEvents(src,mock,{now:testNow});
 assert.equal(fetched.length,2);
 assert.deepEqual(fetched.map(e=>e.sourcePerformanceId),["48287","48289"]);
 // Actual source drift: homepage first batch contains old performances while
 // public rendered event links point to separately rendered upcoming shows.
 const current=performance(50241,"18:30",{date:"2026-12-23",datetime:"2026-12-24T02:30:00Z",show_id:13790,show:{id:13790,name:"New Quartet",description:"Live jazz"}});
 const path="/shows/13790/2026-12-23", path2="/shows/13791/2026-12-24";
 const page=(canonical,event,venue="The 1905")=>'<title>Event - Wed, Dec 23 - The 1905</title><script>window.__pinia='+JSON.stringify({setting:{ssrCanonicalPath:canonical,venue_name:venue,timezone:"US/Pacific"},performancePaginate:{detailPerformances:[event],ssrPrefetchDone:false}})+';</script>';
 const drift=fixture([oldShow]).replace("<body>",'<body><a href="'+path+'">New Quartet</a><a href="'+path2+'">Closure</a>');
 const response=body=>({ok:true,status:200,headers:{get:()=>"text/html"},text:async()=>body});
 const now=new Date("2026-12-21T12:00:00-08:00"),requests=[];
 const recovered=await m.fetchEvents(src,async url=>{requests.push(url);return response(url===src.url?drift:url.endsWith(path)?page(path,current):page(path2,closures[1]));},{now});
 assert.equal(requests.length,3);
 assert(recovered.some(x=>x.title==="New Quartet — 6:30 PM show"&&x.startDate));
 assert(recovered.some(x=>x.title==="CLOSED FOR THE HOLIDAYS"&&x.skip));
 assert.throws(()=>m.parseDetail(page(path,current,"Other club"),path,"2026-12-21"),/venue, path/);
 assert.throws(()=>m.parseDetail(page(path,{...current,date:"2026-12-25"}),path,"2026-12-21"),/identity disagrees/);
 let calls=0;
 const denied=await m.fetchEvents(src,async url=>{calls++;return url===src.url?response(drift):{ok:false,status:403};},{now});
 assert.equal(calls,2,"Do not continue requests after provider forbids access");
 assert(denied.some(x=>x.hold?.includes("HTTP 403")));
 assert(denied.some(x=>x.hold?.includes("access restriction")));
 await assert.rejects(()=>m.fetchEvents({...src,url:"https://bad.example/"},mock),/Unexpected/);
 console.log("PASS — The 1905 original ticketed jazz performance IDs, year/clock/Pacific UTC agreement, standalone source links, artwork review, pagination caveat");
})().catch(e=>{console.error(e);process.exitCode=1});

// Exact new year closure notices with explicitly corroborating descriptions.
for(const name of ["CLOSED ON NEW YEAR'S DAY","HAPPY NEW YEAR FROM THE 1905"]){
 const p=performance(48287,"18:30",{show:{id:13202,name,description:"<p>The 1905 will be closed 12/23/26 - 1/1/27. We will be back for shows on 1/2/27!</p>"}});
 assert.equal(m.parse(fixture([p]),{now:testNow}).records[0].skip,"Explicit venue closure notice; not a public event");
}
for(const description of ["Live jazz celebration","The 1905 will be closed after our live show"]){
 const p=performance(48287,"18:30",{show:{id:13202,name:"HAPPY NEW YEAR FROM THE 1905",description}});
 assert(m.parse(fixture([p]),{now:testNow}).records[0].startDate,"An actual holiday concert is not a closure");
}
