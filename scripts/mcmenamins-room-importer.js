"use strict";
// Original Portland room calendars. No detail-page fanout, private API,
// recurrence inference, or trust promotion. A dated card is not proof of music.
const {plain}=require("./aladdin-importer");
const mission=require("./mission-importer");
const {dateFromRecord}=require("./lolas-importer");
const {wallToPacific,time24,artworkCandidate}=require("./priority-importers");
const ROOT="https://www.mcmenamins.com";
const ROOMS={
 "kennedy-school-gymnasium":{path:"/kennedy-school/gymnasium",venue:"Kennedy School Gymnasium",printed:"Gymnasium"},
 "kennedy-school-honors-bar":{path:"/kennedy-school/honors-bar",venue:"Kennedy School Honors Bar",printed:"Honors Bar"},
 "white-eagle-saloon":{path:"/white-eagle-saloon-hotel/white-eagle",venue:"White Eagle Saloon",printed:"White Eagle Saloon"},
 "als-den":{path:"/crystal-hotel/als-den/music-events/",venue:"Al’s Den",printed:"Al's Den",venueId:"156"}
};
const norm=s=>plain(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
function identity(raw,roomId){
 try{
  const u=new URL(raw,ROOT),room=ROOMS[roomId];
  if(u.origin!==ROOT||u.username||u.password||u.hash)return null;
  const id=/^\/events\/(\d{4,8})(?:-[a-z0-9-]+)?$/.exec(u.pathname)?.[1];
  if(id&&!u.search)return {id,url:u.href};
  const match=/^\?id=(\d{4,8})&venueid=(\d+)$/.exec(u.search);
  if(u.pathname==="/venueevent.aspx"&&match&&room?.venueId===match[2])return {id:match[1],url:u.href};
 }catch{}
 return null;
}
function index(raw,roomId){
 const tags=[...raw.matchAll(/<div id="(?:mobileEventAutoComplete|eventAutoComplete)"[^>]*data-uk-autocomplete="([^"]+)"/g)];
 if(!tags.length)throw Error("Original room full-year index missing");
 const map=new Map();
 for(const m of tags){
  const decoded=m[1].replace(/&quot;/g,'"').replace(/&amp;/g,"&").replace(/&#39;/g,"'");
  if(!decoded.startsWith("{source:")||!decoded.endsWith("}"))throw Error("Original room index changed");
  const rows=JSON.parse(decoded.slice(8,-1));
  if(!Array.isArray(rows)||!rows.length||rows.length>180)throw Error("Original room index empty or oversized");
  for(const row of rows){
   const key=identity(row.url,roomId);
   if(!key||typeof row.title!=="string")continue;
   const old=map.get(key.id);
   if(old&&(old.date!==row.date||norm(old.title)!==norm(row.title)))throw Error("Conflicting original room index records");
   map.set(key.id,{...row,...key});
  }
 }
 return map;
}
function roster(html,roomId){
 const room=ROOMS[roomId];if(!room)throw Error("Unknown room");
 const raw=String(html),cards=[...raw.matchAll(/<div class="[^"]*\bevent detailed(?: movie)?"[^>]*>/g)];
 if(!cards.length||cards.length>240)throw Error("Original room event cards absent or oversized");
 const indexed=index(raw,roomId),seen=new Map(),other=[],foreign=new Set();
 for(let i=0;i<cards.length;i++){
  const block=raw.slice(cards[i].index,cards[i+1]?.index||raw.length).slice(0,26000);
  const title=plain(block.match(/<h3 class="uk-panel-title">([\s\S]*?)<\/h3>/)?.[1]);
  const key=identity(block.match(/<a\b[^>]*href=["']([^"']+)["']/)?.[1],roomId);
  const printed=plain(block.match(/at\s*<span>([^<]+)<\/span>/)?.[1]);
  if(printed!==room.printed){if(key)foreign.add(key.id);other.push({skip:"Non-room event card excluded",title,venue:printed});continue;}
  if(!key||!title){other.push({hold:"Room card lacks original event identity",title});continue;}
  const record=indexed.get(key.id);
  const heads=[...block.matchAll(/<h3 class="uk-panel-title">([\s\S]*?)<\/h3>/g)].map(x=>plain(x[1]));
  const day=heads.find(x=>/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),/.test(x));
  const date=dateFromRecord(record,day);
  const time=plain(block.match(/<p class="uk-panel-time[^"]*">([\s\S]*?)<\/p>/)?.[1]);
  let hold;
  if(!record||!date||norm(record.title)!==norm(title))hold="Original card billing, weekday and full-year index disagree";
  if(/\b(?:cancelled|canceled|postponed|rescheduled|moved to)\b/i.test(title))hold="Original booking status changed";
  const range=/^(\d{1,2}(?::\d\d)?)\s*[-–]\s*(\d{1,2}(?::\d\d)?)\s*([ap]m)$/i.exec(time);
  // A compact same-meridiem range is a listed start only if ordered, not a
  // labelled performance start. Ambiguous noon/midnight crossings stay held.
  let parsed=mission.times(time);
  if(range){
   const first=time24(range[1]+range[3]),last=time24(range[2]+range[3]);
   parsed=first&&last&&first<last?{clock:first,kind:"listed"}:null;
  }
  if(!parsed?.clock||/\b(?:TBA|TBD)\b/i.test(time))hold="No unambiguous original listed start";
  const stamp=date&&parsed?wallToPacific(date.year,date.month,date.day,parsed.clock):null;
  if(!stamp)hold=hold||"Invalid Pacific time";
  if(parsed?.doors&&date){const door=wallToPacific(date.year,date.month,date.day,time24(parsed.doors));if(!door||Date.parse(door)>Date.parse(stamp))hold="Original doors occur after start";}
  // Prefer the exact observed original index permalink. No synthesized URL.
  const url=record?.url||key.url;
  let artwork;
  try{const u=new URL(block.match(/background-image:url\('([^']+)'\)/)?.[1]);if(u.origin==="https://cdn.mcmenamins.com"&&u.pathname.startsWith("/system/uploads/MadborgAssets/")&&artworkCandidate(u.href,url))artwork={url:u.href,sourceUrl:url,origin:"official-venue-calendar",credit:"McMenamins original room event image",usageApproved:null};}catch{}
  const row=hold?{hold,title,url,venue:room.venue,date:date?.fullDate}:{
   title:record.title.trim(),fullUrl:url,venue:room.venue,startDate:stamp,rosterDate:date.fullDate,rosterTime:time,
   sourceVerifiedMusic:false,categories:/\bcomedy\b/i.test(title)?["Comedy"]:[],
   timeEvidence:"Original room card and full-year index agree on date and billing; published time label: "+parsed.kind+".",
   description:"Original room calendar listing; review music format, full bill and clock before publication.",...(artwork?{artwork}:{})
  };
  const old=seen.get(key.id);
  seen.set(key.id,old&&JSON.stringify(old)!==JSON.stringify(row)?{hold:"Conflicting duplicate room cards",title,url,venue:room.venue}:row);
 }
 if(!seen.size)throw Error("No original room-owned cards");
 for(const id of foreign)if(seen.has(id)){const row=seen.get(id);seen.set(id,{hold:"One event ID appears in multiple rooms",title:row.title,url:row.fullUrl||row.url,venue:room.venue});}
 for(const [id,row] of indexed)if(!seen.has(id)&&!foreign.has(id))other.push({hold:"Full-year index has no matching room-specific card",title:row.title,url:row.url,venue:room.venue});
 return [...seen.values(),...other];
}
async function fetchEvents(source,{request=fetch}={}){
 const room=ROOMS[source.id];
 if(!room||source.url!==ROOT+room.path||source.baseUrl!==ROOT||source.venue!==room.venue)throw Error("Unapproved McMenamins room configuration");
 const response=await request(source.url,{redirect:"error",signal:AbortSignal.timeout(18000),headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"}});
 if(!response.ok||!response.headers.get("content-type")?.includes("text/html"))throw Error("Original room unavailable HTTP "+response.status+"; not zero events");
 const reader=response.body?.getReader();if(!reader)throw Error("Unreadable original room HTML");
 let size=0;const chunks=[];
 for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1800000){await reader.cancel();throw Error("Original room HTML oversized");}chunks.push(Buffer.from(value));}
 const items=roster(Buffer.concat(chunks).toString("utf8"),source.id);
 if(!items.some(x=>x.startDate))throw Error("No corroborated original room dates; not zero events");
 return items;
}
module.exports={ROOT,ROOMS,identity,roster,fetchEvents};
if(require.main===module)(async()=>{
 for(const [id,room] of Object.entries(ROOMS)){
  const rows=await fetchEvents({id,url:ROOT+room.path,baseUrl:ROOT,venue:room.venue});
  console.log(JSON.stringify({id,dated:rows.filter(x=>x.startDate).length,held:rows.filter(x=>x.hold).length,skipped:rows.filter(x=>x.skip).length,holds:rows.filter(x=>x.hold).slice(0,10),sample:rows.filter(x=>x.startDate).slice(0,5).map(({title,fullUrl,rosterDate,rosterTime})=>({title,fullUrl,rosterDate,rosterTime}))},null,2));
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
