"use strict";
// Review-only original calendar readers. Never fetch linked pages or publish rows.
// The visible card and its independently encoded timestamp must agree.
const {localStamp}=require("./laurelthirst-calendar-review");
const BLUE="https://bluediamondpdx.net/venue/blue-diamond/";
const HAVALINA="https://havalinapdx.com/events";
const HOSTEL="https://www.hostelcafepdx.com/event-schedule";
const LIMIT=2_600_000,MAX=50;
const plain=s=>String(s||"").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&#(?:39|8217);|&apos;|’/g,"'").replace(/&quot;|&#34;/g,'"').replace(/\s+/g," ").trim();
const attr=(s,name)=>s.match(new RegExp("\\b"+name+"=[\"']([^\"']*)[\"']","i"))?.[1];
const clock=s=>{const m=/^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(plain(s));return m&&+m[1]>=1&&+m[1]<=12&&+m[2]<60?String(+m[1]%12+(/pm/i.test(m[3])?12:0)).padStart(2,"0")+":"+m[2]:null;};
const changed=t=>/\b(?:cancelled|canceled|postponed|rescheduled|closed|no show)\b/i.test(t);
function occurrenceUrl(raw,home){
 try{
  const u=new URL(raw,home);
  if(u.origin!==new URL(home).origin||u.username||u.password||u.search||u.hash||u.port)return null;
  const re=home===BLUE?/^\/event\/[a-z0-9-]+(?:\/20\d{2}-\d{2}-\d{2})?\/?$/:home===HOSTEL?/^\/event-schedule\/20\d{2}\/\d{1,2}\/\d{1,2}\/[a-z0-9-]+\/?$/:/^\/events\/[a-z0-9-]+\/?$/;
  if(!re.test(u.pathname))return null;
  return u.origin+u.pathname.replace(/\/$/,"")+(home===BLUE?"/":"");
 }catch{return null;}
}
function cards(html,marker){
 if(typeof html!=="string"||Buffer.byteLength(html)>LIMIT)throw Error("Original calendar body missing or exceeds review bound");
 const rows=[...html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/gi)].filter(m=>String(attr(m[1],"class")||"").split(/\s+/).includes(marker));
 if(!rows.length||rows.length>MAX)throw Error("No bounded original dated cards; calendar coverage unknown");
 return rows;
}
function getTitle(card,marker,home){
 for(const m of card.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)){
  if(String(attr(m[1],"class")||"").split(/\s+/).includes(marker))return {url:occurrenceUrl(attr(m[1],"href"),home),title:plain(m[2])};
 }
 return {url:null,title:""};
}
function getTime(card,marker){
 for(const m of card.matchAll(/<time\b([^>]*)>([\s\S]*?)<\/time>/gi)){
  if(String(attr(m[1],"class")||"").split(/\s+/).includes(marker))return {date:attr(m[1],"datetime"),body:m[2]};
 }
 return {};
}
function finish(rows){
 const seen=new Map();for(const r of rows){if(!r.url)continue;const prev=seen.get(r.url);if(prev){prev.disposition=r.disposition="hold";prev.reason=r.reason="Duplicate/conflicting event permalink";}else seen.set(r.url,r);}
 return rows;
}
function parseBlue(html){
 const visible=cards(html,"tribe-events-calendar-list__event"),schemas=new Map();
 for(const m of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  let j;try{j=JSON.parse(m[1]);}catch{continue;}
  for(const z of Array.isArray(j)?j:[j]){
   if(z?.["@type"]!=="Event")continue;
   const u=occurrenceUrl(z.url,BLUE);if(!u)continue;
   const list=schemas.get(u)||[];list.push(z);schemas.set(u,list);
  }
 }
 return finish(visible.map(([,attrs,card])=>{
  const {url,title}=getTitle(card,"tribe-events-calendar-list__event-title-link",BLUE),matches=schemas.get(url)||[],z=matches[0]||{};
  const start=localStamp(z.startDate),end=localStamp(z.endDate),t=getTime(card,"tribe-events-calendar-list__event-datetime");
  const times=[...String(t.body||"").matchAll(/(\d{1,2}:\d{2}\s*(?:am|pm))/gi)].map(m=>clock(m[1]));
  const location=z.location?.address;
  let reason;
  if(!url||!title||matches.length!==1||plain(z.name)!==title)reason="Missing or conflicting original event title/schema";
  else if(z.eventStatus!=="https://schema.org/EventScheduled"||z.eventAttendanceMode!=="https://schema.org/OfflineEventAttendanceMode"||changed(title))reason="Changed status or nonphysical event";
  else if(z.location?.url!==BLUE||location?.addressLocality!=="Portland"||location?.addressRegion!=="OR")reason="Original Portland venue identity not verified";
  else if(!start||!end||end.ms<=start.ms||start.day!==t.date||times.length!==2||times[0]!==start.clock||times[1]!==end.clock)reason="Visible dates or clocks disagree with Pacific schema";
  return {title,url,dateHint:start?.day||null,clockHint:start?.clock||null,disposition:reason?"hold":"lead",reason:reason||"Original visible card and scheduled Portland event schema agree; review bill and genre before publication"};
 }));
}
function utcLocal(raw){
 const m=/^(20\d\d)(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/.exec(raw||"");if(!m)return null;
 const iso=m.slice(1,4).join("-")+"T"+m.slice(4,7).join(":")+"Z",ms=Date.parse(iso);
 if(!Number.isFinite(ms)||new Date(ms).toISOString().replace(".000Z","Z")!==iso)return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(ms).map(p=>[p.type,p.value]));
 return {day:p.year+"-"+p.month+"-"+p.day,clock:p.hour+":"+p.minute,ms};
}
function parseSquarespace(html,home){
 return finish(cards(html,"eventlist-event--upcoming").map(([,attrs,card])=>{
  const {url,title}=getTitle(card,"eventlist-title-link",home),d=getTime(card,"event-date");
  let s=getTime(card,"event-time-localized-start"),e=getTime(card,"event-time-localized-end");
  if(home===HOSTEL){
   s=getTime(card,"event-time-12hr-start");e=getTime(card,"event-time-12hr-end");
  }
  if(!s.date&&!e.date){
   const cross=[...card.matchAll(/<time\b([^>]*)>([\s\S]*?)<\/time>/gi)].filter(m=>String(attr(m[1],"class")||"").split(/\s+/).includes("event-time-localized"));
   if(cross.length===2)[s,e]=cross.map(m=>({date:attr(m[1],"datetime"),body:m[2]}));
  }
  const exports=[...card.matchAll(/<a\b([^>]*)>/gi)].filter(m=>String(attr(m[1],"class")||"").split(/\s+/).includes("eventlist-meta-export-google"));
  let start,end;
  if(exports.length===1){
   // Parse the inert published export href only; do not request Google or an ICS file.
   const href=attr(exports[0][1],"href");try{const u=new URL(href.replace(/&amp;/g,"&"));if(u.hostname==="www.google.com"&&u.pathname==="/calendar/event"){const parts=u.searchParams.get("dates")?.split("/")||[];if(parts.length===2)[start,end]=parts.map(utcLocal);}}catch{}
  }
  let reason;
  if(!url||!title||changed(title))reason="Missing identity or changed status";
  else if(!start||!end||end.ms<=start.ms||start.day!==d.date||start.day!==s.date||end.day!==e.date||start.clock!==clock(s.body)||end.clock!==clock(e.body))reason="Visible date/clock and original encoded export disagree";
  return {title,url,dateHint:start?.day||null,clockHint:start?.clock||null,disposition:reason?"hold":"lead",reason:reason||"Original visible date, local clocks and encoded export agree; verify music scope and artists before review"};
 }));
}
function parser(home){
 if(home===BLUE)return {parse:parseBlue,occurrenceUrl:u=>occurrenceUrl(u,BLUE)};
 if(home===HAVALINA||home===HOSTEL)return {parse:html=>parseSquarespace(html,home),occurrenceUrl:u=>occurrenceUrl(u,home)};
 return null;
}
module.exports={BLUE,HAVALINA,HOSTEL,parser};
