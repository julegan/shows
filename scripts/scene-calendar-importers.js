"use strict";

// Original public calendars. This module does not call ticket checkout APIs.
const {resolve:resolveVenue}=require("./venue-location");
const sources={
 "realm-calendar":{origin:"https://realmpdx.com",path:"/events/",type:"html"},
 "occ-calendar":{origin:"https://www.oregoncc.org",path:"/attend/events/feed",type:"xml"},
 "sos-booking-calendar":{origin:"https://www.sosbookingandproduction.com",path:"/booking?format=json-pretty",type:"json"}
};
const changed=/\b(?:canceled|cancelled|postponed|rescheduled|moved to)\b/i;
const isoDay=/^20\d{2}-\d{2}-\d{2}$/;
const entities={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" "};
function decode(text){
 return String(text||"").replace(/&(?:([a-z]+)|#(\d+)|#x([\da-f]+));/gi,(raw,name,decimal,hex)=>{
  if(name)return entities[name.toLowerCase()]||raw;
  const n=hex?parseInt(hex,16):Number(decimal);
  return n>0&&n<=0x10ffff?String.fromCodePoint(n):raw;
 });
}
const clean=text=>decode(String(text||"").replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim();
function eventUrl(value,adapter){
 const source=sources[adapter];
 if(!source)return null;
 try{
  const u=new URL(value,source.origin);
  if(u.origin!==source.origin||u.username||u.password||u.search||u.hash)return null;
  const slug="[a-z0-9][a-z0-9-]{0,160}";
  const pathname={
   "realm-calendar":new RegExp("^/"+slug+"/$","i"),
   "occ-calendar":new RegExp("^/attend/events/20\\d\\d/(?:0[1-9]|1[0-2])/"+slug+"/?$","i"),
   "sos-booking-calendar":new RegExp("^/booking/20\\d\\d/\\d{1,2}/\\d{1,2}/"+slug+"/?$","i")
  }[adapter];
  return pathname.test(u.pathname)&&u.pathname!==source.path?u.href:null;
 }catch(_){return null;}
}
function datedSpan(first,last,maxDays){
 if(!isoDay.test(first)||!isoDay.test(last))return [];
 const start=new Date(first+"T12:00:00Z"),end=new Date(last+"T12:00:00Z");
 if(!Number.isFinite(+start)||!Number.isFinite(+end)||start.toISOString().slice(0,10)!==first||end.toISOString().slice(0,10)!==last)return [];
 const count=(end-start)/86400000+1;
 if(!Number.isInteger(count)||count<1||count>maxDays)return [];
 return Array.from({length:count},(_,i)=>new Date(+start+i*86400000).toISOString().slice(0,10));
}
function parseRealm(html){
 const payload=String(html).match(/\bwindow\.realmEventDesk\s*=\s*(\{[^\r\n]+?\});/);
 if(!payload)throw Error("REALM's published calendar metadata is unavailable");
 const rows=Object.entries(JSON.parse(payload[1]).rows||{});
 if(!rows.length||rows.length>100)throw Error("REALM calendar has no bounded set of published rows");
 const cards=new Map([...String(html).matchAll(/<div class="ue-event-list-item elementor-repeater-item-([a-f0-9]+)"[^>]*>/gi)].map((m,i,a)=>[m[1],String(html).slice(m.index,a[i+1]?.index??m.index+4000)]));
 if(!cards.size)throw Error("REALM calendar cards were not found");
 const result=[];
 for(const [id,row] of rows){
  const card=cards.get(id);
  if(!card)continue; // Ignore history or unpublished rows in the embedded metadata.
  const title=clean(row?.name),url=eventUrl(row?.shortUrl,"realm-calendar");
  const dates=datedSpan(row?.start,row?.end||row?.start,2);
  const genre=clean(card.match(/ue-event-list-item-details-attributes-location[^>]*>\s*<div[^>]*>([^<]*)</i)?.[1]);
  if(!title||!url||!dates.length||changed.test(title)){
   result.push({title,url,hold:"REALM listing lacks an eligible dated event or marks a schedule change"});continue;
  }
  for(const dateOnly of dates)result.push({title,fullUrl:url,dateOnly,sourceDateOnly:true,sourceDates:dates,sourceVerifiedMusic:true,
   sourceFormat:/\bDJ SET\b/i.test(title)?"dj":null,
   tags:["Electronic music",...genre.split(/[,/]/).map(x=>x.trim()).filter(Boolean)],
   timeEvidence:"REALM calendar confirms the date. Confirm doors and set times on the linked ticket page."});
 }
 if(!result.length)throw Error("REALM calendar cards and dated rows do not match");
 return result;
}
const market=/\b(?:oddities|curiosities|crafty wonderland|craft fair|zine (?:fest|symposium)|tattoo (?:expo|convention)|vintage market)\b/i;
function parseOcc(xml){
 if(!/<rss\b/i.test(xml)||!/<title>\s*calendar of events\s*<\/title>/i.test(xml))throw Error("Oregon Convention Center calendar RSS identity mismatch");
 const items=[...String(xml).matchAll(/<item>\s*([\s\S]*?)<\/item>/gi)];
 if(!items.length||items.length>150)throw Error("Oregon Convention Center RSS has no bounded item batch");
 const result=[];
 for(const [,item] of items){
  const title=clean(item.match(/<title>([\s\S]*?)<\/title>/i)?.[1]);
  if(!market.test(title))continue;
  const url=eventUrl(decode(item.match(/<link>([^<]+)<\/link>/i)?.[1]),"occ-calendar");
  const desc=decode(item.match(/<description>([\s\S]*?)<\/description>/i)?.[1]);
  const dates=[...desc.matchAll(/<time\b[^>]*datetime=["'](20\d\d-\d\d-\d\d)T[^"']*["']/gi)].map(x=>x[1]);
  const days=dates.length===2?datedSpan(dates[0],dates[1],7):[];
  if(!url||!days.length||changed.test(title)){
   result.push({title,url,hold:"OCC listing lacks a verified local date span or marks a schedule change"});continue;
  }
  // The venue RSS range can include load-in/strike. Do not treat it as visitor hours.
  for(const dateOnly of days)result.push({title,fullUrl:url,dateOnly,sourceDateOnly:true,sourceDates:days,categories:["Market"],
   timeEvidence:"Oregon Convention Center calendar dates; confirm the organizer's public hours."});
 }
 return result;
}
function parseSos(payload){
 if(payload?.collection?.urlId!=="booking"||payload.collection.typeName!=="events"||!Array.isArray(payload.upcoming)||payload.upcoming.length>100)throw Error("SOS official booking roster unavailable");
 return payload.upcoming.flatMap(item=>{
  const location=item.location||{};
  const locality=clean(location.addressLine2);
  if(!/^Portland,\s*(?:OR|Oregon)\b/i.test(locality))return [];
  const title=clean(item.title),url=eventUrl(item.fullUrl,"sos-booking-calendar");
  const verified=resolveVenue({name:location.addressTitle,street:location.addressLine1,city:"Portland",state:"OR",postalCode:locality.match(/\b97\d{3}\b/)?.[0]});
  if(!title||!url||!verified||!Number.isSafeInteger(item.startDate)||changed.test(title))
   return [{title,url,hold:"SOS Portland listing needs original room, date, or current status verification"}];
  return [{title,fullUrl:url,...verified,startDate:item.startDate,sourceVerifiedMusic:true,
   description:clean(item.excerpt||item.body).slice(0,360),timeEvidence:"Original SOS organizer calendar lists this date and time; confirm doors versus show."}];
 });
}
const parsers={"realm-calendar":parseRealm,"occ-calendar":parseOcc,"sos-booking-calendar":text=>parseSos(JSON.parse(text))};
async function fetchEvents(source,request=fetch){
 const config=sources[source.adapter];
 if(!config||source.url!==config.origin+config.path)throw Error("Unapproved scene calendar source URL");
 const response=await request(source.url,{redirect:"error",signal:AbortSignal.timeout(15000),headers:{"User-Agent":"SHOWS-event-review/0.1"}});
 if(!response.ok||!(response.headers.get("content-type")||"").toLowerCase().includes(config.type))throw Error("Original scene calendar unavailable: HTTP "+response.status);
 const body=await response.text();
 if(body.length>2500000)throw Error("Original scene calendar exceeds source size bound");
 return parsers[source.adapter](body);
}
module.exports={eventUrl,parseRealm,parseOcc,parseSos,fetchEvents};
