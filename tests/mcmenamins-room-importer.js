"use strict";
const assert=require("node:assert/strict");
const importer=require("../scripts/mcmenamins-room-importer");
const discovery=require("../scripts/discover-events");
const registry=require("../discovery/sources.json").sources;
const url="https://www.mcmenamins.com/venueevent.aspx?id=279536&venueid=156";
const slug="https://www.mcmenamins.com/events/279536-new-years-eve-with-sweet-n-juicy";
const title="New Year's Eve with Sweet N' Juicy";
function index(rows=[{title,url,date:"12/31/2026"}]){
 const data=("{source:"+JSON.stringify(rows)+"}").replace(/&/g,"&amp;").replace(/"/g,"&quot;");
 return '<div id="eventAutoComplete" data-uk-autocomplete="'+data+'"></div>';
}
function card({name=title,link=url,venue="Al's Den",date="Thursday, December 31",time="8:30pm doors, 9pm show"}={}){
 return '<div class="uk-panel uk-panel-box tm-panel-card event detailed">'+
 '<div style="background-image:url(\'https://cdn.mcmenamins.com/system/uploads/MadborgAssets/artist.jpg\');"><a href="'+link+'"><h3 class="uk-panel-title">'+name+'</h3></a></div>'+
 '<h3 class="uk-panel-title">'+date+'</h3><p class="uk-panel-time uk-text-truncate">'+time+'</p><h4>at <span>'+venue+'</span></h4></div>';
}
const parse=(cards=[card()],rows)=>importer.roster(index(rows)+cards.join(""),"als-den");
const a=parse([card(),card()]);
assert.equal(a.length,1);
assert.equal(a[0].startDate,"2027-01-01T05:00:00.000Z");
assert.equal(a[0].venue,"Al’s Den");
assert.equal(a[0].artwork.usageApproved,null);
assert.equal(a[0].sourceVerifiedMusic,false);
assert.equal(importer.identity(url,"als-den").id,importer.identity(slug,"als-den").id);
for(const u of [url+"&other=1",url.replace("156","148"),url.replace("www.mcmenamins.com","example.org"),slug+"?other=1"])
 assert.equal(importer.identity(u,"als-den"),null);
assert.equal(importer.identity(url,"white-eagle-saloon"),null);
assert(parse([card({date:"Friday, December 31"})])[0].hold);
assert(parse([card({name:"Cancelled "+title})])[0].hold);
assert(parse([card({time:"9pm doors, 8pm show"})])[0].hold);
assert(parse([card({time:"TBA"})])[0].hold);
assert(parse([card({time:"11-2pm"})])[0].hold);
assert.equal(parse([card({time:"6-9pm"})])[0].startDate,"2027-01-01T02:00:00.000Z");
assert(parse([card(),card({time:"8pm show"})])[0].hold);
assert(parse([card(),card({venue:"Crystal Ballroom"})])[0].hold);
assert(parse([card()], [{title:"Different bill",url,date:"12/31/2026"}])[0].hold);
assert.throws(()=>importer.roster("missing","als-den"),/absent/);
assert.throws(()=>parse([card()], [{title,url,date:"12/31/2026"},{title,url,date:"1/1/2027"}]),/Conflicting/);
const src=registry.find(s=>s.id==="als-den"), now=new Date("2026-12-27T12:00:00-08:00");
const candidate=discovery.extract(a[0],src,now);
assert(candidate.event,JSON.stringify(candidate));
assert.equal(candidate.event.startTimeKind,"listed");
assert.equal(candidate.event.eventFormat,"unverified");
const approved={...candidate.event,id:"approved",url:slug};
assert.equal(discovery.reconcile([approved],[candidate]).accepted.length,0);
assert.equal(discovery.reconcile([approved],[candidate]).skipped.length,1);
const different={...approved,startsAt:"2026-12-31T20:00:00-08:00"};
assert.equal(discovery.reconcile([different],[candidate]).held.length,1);
assert.equal(discovery.reconcile([different],[candidate]).held[0].approvedMatchId,"approved");
const foreign={...candidate.event,venue:"White Eagle Saloon",discovery:{sourceId:"white-eagle-saloon"},url:slug};
assert.equal(discovery.reconcile([],[candidate,{event:foreign}]).held.length,2);
assert.equal(discovery.reconcile([],[candidate,{event:foreign}]).accepted.length,0);
(async()=>{
 let calls=0;
 const rows=await importer.fetchEvents(src,{request:async u=>{
  calls++;assert.equal(u,src.url);
  return new Response(index()+card(),{headers:{"content-type":"text/html"}});
 }});
 assert.equal(calls,1);assert.equal(rows.length,1);
 await assert.rejects(importer.fetchEvents({...src,url:"https://example.org/"},{request:()=>{throw Error("must not fetch")}}),/Unapproved/);
 await assert.rejects(importer.fetchEvents(src,{request:async()=>new Response("",{status:429})}),/not zero events/);
 console.log("PASS — original room/date identity, URL and date/clock holds, one bounded read, cross-room duplicate prevention, review-only intake");
})().catch(e=>{console.error(e);process.exitCode=1;});

// Kennedy School: room aliases are separate; same property is not same room.
for(const [id,room,printed] of [["kennedy-school-gymnasium","Kennedy School Gymnasium","Gymnasium"],["kennedy-school-honors-bar","Kennedy School Honors Bar","Honors Bar"]]){
 const uri="https://www.mcmenamins.com/events/280416-rosebolt";
 const data=index([{title:"Rosebolt",url:uri,date:"1/1/2027"}]);
 const row=card({name:"Rosebolt",link:uri,venue:printed,date:"Friday, January 1",time:"6pm doors, 7pm show"});
 const found=importer.roster(data+row,id);assert.equal(found[0].venue,room);assert.equal(found[0].sourceVerifiedMusic,false);
 assert.equal(found[0].startDate,"2027-01-02T03:00:00.000Z");
 assert.throws(()=>importer.roster(data+card({name:"Rosebolt",link:uri,venue:"Kennedy School Theater"}),id),/No original room-owned/);
}
