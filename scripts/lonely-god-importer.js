"use strict";
// Public promoter roster + original event detail + linked public ticket detail.
// No checkout calls, inferred recurrence, or trusted publication.
const {officialEventUrl,officialArtwork,eventSchema}=require("./turnturnturn-opendate");
const {resolve}=require("./venue-location");
const BASE="https://www.lonelygodpdx.com",CALENDAR=BASE+"/events/";
const clean=s=>String(s||"").replace(/<[^>]*>/g," ").replace(/&amp;|&#38;/g,"&").replace(/&quot;|&#34;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/\s+/g," ").trim();
const norm=s=>clean(s).normalize("NFKC").toLowerCase();
function eventUrl(raw){
 try{const u=new URL(raw,BASE);return u.origin===BASE&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/events\/[a-z0-9-]{1,220}\/?$/.test(u.pathname)?BASE+u.pathname.replace(/\/$/,""):null;}catch{return null;}
}
function ticketUrl(raw){
 try{const u=new URL(raw);if(u.search&&u.search!=="?utm_source=lonelygod")return null;u.search="";return officialEventUrl(u.href);}catch{return null;}
}
const parts=(stamp,options)=>new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",...options}).format(new Date(stamp));
const stamp=s=>typeof s==="string"&&/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(s)&&Number.isFinite(Date.parse(s));
function parseRoster(html){
 if(typeof html!=="string"||html.length>1500000||!/<title>[^<]*Lonely God/i.test(html))throw Error("Lonely God calendar identity missing");
 const cards=[...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*class="event-card"[^>]*>([\s\S]*?)<\/a>/g)];
 if(!cards.length||cards.length>100)throw Error("Lonely God dated roster missing or oversized");
 const seen=new Set(),result=[];
 for(const [,link,body] of cards){
  const url=eventUrl(link),title=clean(body.match(/class="event-title"[^>]*>(.*?)<\/h3>/s)?.[1]),venue=clean(body.match(/class="event-stage"[^>]*>(.*?)<\/span>/s)?.[1]);
  const clock=clean(body.match(/class="date-time"[^>]*>(.*?)<\/(?:div|span)>/s)?.[1]);
  const month=clean(body.match(/class="date-month"[^>]*>(.*?)<\/div>/s)?.[1]),day=Number(clean(body.match(/class="date-day"[^>]*>(.*?)<\/div>/s)?.[1]));
  if(!url||!title||!venue||!month||!day||!/^\d{1,2}(?::\d{2})? [ap]m$/i.test(clock)||seen.has(url))throw Error("Lonely God roster card identity/date missing or repeated");
  seen.add(url);result.push({url,title,venue,month,day,clock});
 }
 return result;
}
function parsePromoter(html,row){
 const e=eventSchema(html);
 const t=ticketUrl(e?.offers?.url);
 if(!e||eventUrl(e.url)!==row.url||norm(e.name)!==norm(row.title)||norm(e.location?.name)!==norm(row.venue)||
  e.organizer?.name!=="Lonely God"||e.eventStatus!=="https://schema.org/EventScheduled"||
  !stamp(e.startDate)||!stamp(e.doorTime)||!t||
  parts(e.startDate,{month:"short"}).toUpperCase()!==row.month||Number(parts(e.startDate,{day:"numeric"}))!==row.day||
  norm(parts(e.doorTime,{hour:"numeric",minute:"2-digit"})).replace(":00","")!==norm(row.clock).replace(":00","")||
  Date.parse(e.doorTime)>Date.parse(e.startDate))throw Error("Promoter detail disagrees with dated roster, scheduled status or linked ticket");
 return {schema:e,ticket:t};
}
function parseTicket(html,row,detail){
 const hold=hold=>({hold,title:row.title,url:row.url,venue:row.venue});
 const e=eventSchema(html),p=detail.schema,a=e?.location?.address;
 if(!e||norm(e.name)!==norm(row.title)||norm(e.location?.name)!==norm(row.venue)||ticketUrl(e.offers?.url)!==detail.ticket||
  e.eventStatus!=="https://schema.org/EventScheduled"||!stamp(e.startDate)||!stamp(e.doorTime)||
  Date.parse(e.startDate)!==Date.parse(p.startDate)||Date.parse(e.doorTime)!==Date.parse(p.doorTime)||
  /\b(?:cancelled|canceled|postponed|rescheduled)\b/i.test(row.title))return hold("Original ticket identity, status or clock disagrees with promoter");
 const location=resolve({name:e.location.name,city:a?.addressLocality,state:a?.addressRegion,street:a?.streetAddress,postalCode:a?.postalCode});
 if(!location||!location.address)return hold("Original ticket lacks explicit Portland venue/address");
 const description=clean(p.description||e.description).slice(0,1000);
 const image=Array.isArray(p.image)?p.image[0]:p.image;
 const artwork=officialArtwork(image,detail.ticket);
 const nonMusic=/\b(?:karaoke|trivia|comedy|burlesque|drag|lesson|workshop|brunch|screening|musical)\b/i.test(row.title)||/\bdisorderly performances\b/i.test(description);
 const live=!nonMusic&&(/\s+\+\s+|\balbum release\b/i.test(row.title)||/\blive music\b/i.test(description));
 return {...location,title:row.title,fullUrl:detail.ticket,organizerUrl:row.url,startDate:e.startDate,doorsDate:e.doorTime,
  verifiedOriginalShowTime:true,sourceVerifiedMusic:!nonMusic&&p["@type"]==="MusicEvent",sourceFormat:live?"live":null,
  categories:!nonMusic&&p["@type"]==="MusicEvent"?["Music"]:[],description,
  timeEvidence:"Original promoter and public ticket page agree on Portland venue, date, doors and showtime.",
  ...(artwork?{artwork}:{})};
}
async function fetchEvents(src,request=fetch){
 if(src.id!=="lonely-god"||src.url!==CALENDAR||src.baseUrl!==BASE||src.adapter!=="lonely-god-original")throw Error("Unapproved Lonely God source");
 async function get(url){
  const r=await request(url,{redirect:"manual",signal:AbortSignal.timeout(18000),headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"}});
  if(!r.ok||!r.headers.get("content-type")?.includes("text/html"))throw Error("Original page HTTP "+r.status);
  const b=await r.text();if(b.length>1500000)throw Error("Original page oversized");return b;
 }
 const rows=parseRoster(await get(CALENDAR)),out=[];let blocked=false;
 for(const row of rows){
  if(blocked){out.push({hold:"Remaining original pages not requested after access restriction",...row});continue;}
  try{const detailHtml=await get(row.url+"/"),d=parsePromoter(detailHtml,row),item=parseTicket(await get(d.ticket),row,d);
   if(!item.hold){const age=clean(detailHtml.match(/>Ages<\/dt>\s*<dd[^>]*>([^<]+)<\/dd>/i)?.[1]);if(/^(?:21\+|18\+|All Ages)$/i.test(age))item.sourceAge=age;}
   out.push(item);
  }catch(e){if(/HTTP (?:401|403|429)\b/.test(e.message))blocked=true;out.push({hold:e.message,...row});}
 }
 if(out.some(x=>x.hold))out.partialError="Lonely God original detail coverage incomplete; inspect held records";
 return out;
}
module.exports={BASE,CALENDAR,eventUrl,ticketUrl,parseRoster,parsePromoter,parseTicket,fetchEvents};
