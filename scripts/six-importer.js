"use strict";
// The public Squarespace HTML roster, never recurring schedules or private endpoints.
const {clean}=require("./alberta-street-pub-importer");
const {wallToPacific}=require("./priority-importers");
const {musicStylesFromSource}=require("./event-classification");
const BASE="https://themidnightsocietypdx.net",CALENDAR=BASE+"/the-sx/";
const ROOM="The Six (Midnight PDX Bar)",COMPLEX="The Midnight Society",ADDRESS="3341 SE Belmont Street, Portland, OR 97214";
const norm=s=>clean(s,300).normalize("NFKC").toLowerCase().replace(/[’‘]/g,"'");
function eventUrl(raw){
 try{const u=new URL(raw,BASE);return u.origin===BASE&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/the-sx\/[a-z0-9][a-z0-9-]{1,220}\/?$/i.test(u.pathname)?u.origin+u.pathname.replace(/\/$/,""):null;}catch{return null;}
}
const clock=s=>{const m=clean(s).match(/^(\d{1,2})(?::(\d{2}))?\s*([ap])m$/i);if(!m||+m[1]<1||+m[1]>12||+(m[2]||0)>59)return null;return String(+m[1]%12+(m[3].toLowerCase()==="p"?12:0)).padStart(2,"0")+":"+(m[2]||"00");};
function dateAt(stamp){return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(stamp));}
function timeAt(stamp){return new Intl.DateTimeFormat("en-GB",{timeZone:"America/Los_Angeles",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(stamp));}
const validStamp=s=>typeof s==="string"&&/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d(?:-0[78]:?00)$/.test(s)&&Number.isFinite(Date.parse(s));
const wall=(date,t)=>wallToPacific(+date.slice(0,4),+date.slice(5,7),+date.slice(8,10),t);
// Link only the event card’s original, site-owned image. Never mirror or infer an image.
function cardArtwork(body,title,url){
 for(const m of body.matchAll(/<img\b[^>]*>/gi)){
  const tag=m[0],alt=tag.match(/\balt="([^"]*)"/i)?.[1],raw=tag.match(/\bdata-image="([^"]+)"/i)?.[1];
  if(norm(alt)!==norm(title)||!raw)continue;
  try{const u=new URL(raw);if(u.origin==="https://images.squarespace-cdn.com"&&!u.username&&!u.password&&!u.search&&!u.hash&&
    /^\/content\/v1\/611ddf21a599ba5f28de5e88\/[a-z0-9-]+\/[^/]+\.(?:jpe?g|png|webp)$/i.test(u.pathname))
    return {url:u.href,sourceUrl:url,origin:"official-venue-calendar",credit:"The Midnight Society official dated event card",usageApproved:null};}catch{}
 }
 return null;
}
function parseRoster(html){
 if(typeof html!=="string"||html.length>3000000||!/<title>[^<]*The Midnight Society/i.test(html))throw Error("Six original calendar identity/schema failed");
 const cards=[...html.matchAll(/<article\b[^>]*class="[^"]*\beventlist-event--upcoming\b[^"]*"[^>]*>([\s\S]*?)<\/article>/gi)];
 if(!cards.length||cards.length>100)throw Error("Six dated upcoming-card inventory missing or oversized");
 const rows=new Map();
 for(const [,body] of cards){
  const heading=body.match(/<h1\b[^>]*class="[^"]*eventlist-title[^"]*"[^>]*>\s*<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
  const date=body.match(/<time\b[^>]*class="event-date"[^>]*datetime="(20\d\d-\d\d-\d\d)"[^>]*>/i)?.[1];
  const localClock=clock(body.match(/<time\b[^>]*class="event-time-localized(?:-start)?"[^>]*>([^<]+)<\/time>/i)?.[1]);
  const url=eventUrl(heading?.[1]),title=clean(heading?.[2],220);
  if(!url||!title||!date||!localClock)throw Error("Six upcoming card missing event identity/date/clock");
  const key=url+"|"+date;
  if(rows.has(key)&&(rows.get(key).title!==title||rows.get(key).localClock!==localClock))throw Error("Six repeated roster card disagrees");
  const artwork=cardArtwork(body,title,url);
  rows.set(key,{url,title,date,localClock,...(artwork?{artwork}:{})});
 }
 return [...rows.values()];
}
// A performer link must label a named act in the original bill AND begin
// its own artist bio paragraph. Generic ticket, label, compilation, and
// unrelated support links are not artist identity evidence. Never fetch media.
function linkedPerformers(detail,title){
 const words=s=>" "+norm(s).replace(/[^\p{L}\p{N}]+/gu," ").trim()+" ";
 const billing=words(title),byName=new Map();
 for(const p of detail.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)){
  const a=p[1].match(/^\s*(?:<(?:strong|b|span)\b[^>]*>\s*)*<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
  if(!a)continue;
  const name=clean(a[2],100),key=words(name);
  if(name.length<2||!billing.includes(key)||/^(?:bandcamp|music|tickets?|listen|website|official site)$/i.test(name))continue;
  try{
   const u=new URL(a[1].replace(/&amp;/gi,"&"));
   if(u.protocol!=="https:"||u.username||u.password||u.port||u.search||u.hash||
      !/^[a-z0-9-]+\.bandcamp\.com$/.test(u.hostname)||!/^\/(?:music\/?|album\/[a-z0-9-]+\/?|track\/[a-z0-9-]+\/?)?$/.test(u.pathname))continue;
   const old=byName.get(key)||{name,urls:new Set()};old.urls.add(u.origin+u.pathname);byName.set(key,old);
  }catch{}
 }
 // A source typo can point two billed artists to the same release/profile
 // (observed on a historical Six bill). Neither link is safe to attach.
 const owners=new Map();
 for(const [key,a] of byName) for(const url of a.urls){
  const canonical=url.replace(/\/$/,""),names=owners.get(canonical)||new Set();
  names.add(key);owners.set(canonical,names);
 }
 return [...byName.values()].filter(a=>a.urls.size===1&&owners.get([...a.urls][0].replace(/\/$/,"")).size===1)
  .map(a=>({name:a.name,urls:[...a.urls]}));
}
function parseDetail(html,row){
 const hold=reason=>({hold:reason,title:row.title,url:row.url,date:row.date,venue:ROOM});
 if(typeof html!=="string"||html.length>3000000)return hold("Six original detail unavailable or oversized");
 const events=[];for(const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)){
  try{const data=JSON.parse(m[1]);for(const j of Array.isArray(data)?data:data["@graph"]||[data])if(j["@type"]==="Event")events.push(j);}catch{}
 }
 const e=events.length===1?events[0]:null;
 const shown=clean(html.match(/<h1\b[^>]*class="[^"]*eventitem-title[^"]*"[^>]*>([\s\S]*?)<\/h1>/i)?.[1],220);
 const detail=html.match(/class="eventitem-column-content"[^>]*>([\s\S]*?)<\/article>/i)?.[1]||"";
 const body=clean(detail,6000);
 if(!e||norm(e.name?.replace(/\s+-\s+The Midnight Society\s*$/i,""))!==norm(row.title)||norm(shown)!==norm(row.title)||
    norm(e.location?.name)!==norm(COMPLEX)||!/^3341 Southeast Belmont Street Portland, OR, 97214 United States$/i.test(clean(e.location?.address))||
    !validStamp(e.startDate)||dateAt(e.startDate)!==row.date||timeAt(e.startDate)!==row.localClock||!body||
    /\b(?:cancelled|canceled|postponed|rescheduled)\b/i.test(row.title+" "+body))
  return hold("Six original detail disagrees with roster title, room, date, status or clock");
 // A shared event is a single occurrence, not two independent stages.
 const complexWide=/\b(?:two|2) floors?\b/i.test(body)&&/\b(?:upstairs|downstairs)\b/i.test(body);
 const venue=complexWide?COMPLEX:ROOM;
 const doorMusic=[...body.matchAll(/\bdoors\s+(\d{1,2}(?::\d\d)?\s*[ap]m?)\b\s*(?:[,;\/|–-]\s*)?music\s+(\d{1,2}(?::\d\d)?\s*[ap]m?)\b/gi)];
 const normalizeClock=s=>clock(/m$/i.test(s)?s:s+"m");
 // Some first-party event descriptions explicitly use “DOORS 8:30 MUSIC 9”
 // with no meridiem; use the roster PM only with the unambiguous same-evening pair.
 const shorthand=body.match(/\bdoors\s+(\d{1,2}(?::\d\d)?)\s+music\s+(\d{1,2}(?::\d\d)?)\b/i);
 let show=null;
 if(doorMusic.length===1||shorthand){
  const a=doorMusic[0]||shorthand,door=doorMusic.length===1?normalizeClock(a[1]):clock(a[1]+"pm"),music=doorMusic.length===1?normalizeClock(a[2]):clock(a[2]+"pm");
  if(!door||!music||door!==row.localClock||music<door||Date.parse(wall(row.date,music))-Date.parse(wall(row.date,door))>4*3600000)return hold("Original doors/music pair conflicts with calendar time");
  show=wall(row.date,music);
 }
 const dj=/\b(?:DJ\s+[A-Z][A-Za-z]|DJs\b|DJ, all Dance)\b/i.test(body)&&!show;
 const karaoke=/\bkaraoke\b/i.test(row.title);
 const sourcePerformers=show&&!karaoke?linkedPerformers(detail,row.title):[];
 const categories=karaoke?["Karaoke"]:show||dj?["Music",...musicStylesFromSource({title:row.title,tags:[body.slice(0,1200)]})]:[];
 return {title:row.title,fullUrl:row.url,venue,address:ADDRESS,neighborhood:"Sunnyside",startDate:show||e.startDate,
  ...(show?{doorsDate:e.startDate,verifiedOriginalShowTime:true}:{}),sourceFormat:show?"live":dj&&!karaoke?"dj":null,categories,sourceMusicStyles:categories.filter(s=>s!=="Music"&&s!=="Karaoke"),
  ...(sourcePerformers.length?{sourcePerformers}:{}),...(row.artwork?{artwork:row.artwork}:{}),description:body.slice(0,1200),timeEvidence:show?"The original dated event explicitly distinguishes doors and music start.":"The original dated calendar and event page agree on the listed start; end time and doors/show semantics are not assumed."};
}
async function fetchEvents(src,request=fetch){
 if(src.id!=="the-six"||src.adapter!=="six-original-html"||src.url!==CALENDAR||src.baseUrl!==BASE)throw Error("Unapproved Six source");
 async function get(url){const r=await request(url,{redirect:"manual",signal:AbortSignal.timeout(20000),headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"}});if(!r.ok||!r.headers.get("content-type")?.includes("text/html"))throw Error("Original Six page HTTP "+r.status);return r.text();}
 const rows=parseRoster(await get(CALENDAR)),out=[];let blocked=false;
 for(const row of rows){
  if(blocked){out.push({hold:"Remaining original details not requested after access restriction",...row,venue:ROOM});continue;}
  try{out.push(parseDetail(await get(row.url),row));}catch(e){if(/\b(?:401|403|429)\b/.test(e.message))blocked=true;out.push({hold:"Original detail unavailable: "+e.message,...row,venue:ROOM});}
 }
 if(!out.some(r=>r.startDate))throw Error("Six original source verified no dated events");
 if(blocked||out.some(r=>r.hold))out.partialError="Six original detail coverage incomplete; inspect held records";
 return out;
}
module.exports={BASE,CALENDAR,ROOM,COMPLEX,eventUrl,parseRoster,parseDetail,fetchEvents};
