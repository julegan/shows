"use strict";
// Laurelthirst's already watched, original public homepage includes EventON
// schemas even though the visible cards are href="#" toggles. Only research
// leads: no recurrence expansion, network requests, event writes or trust.
const HOME="https://laurelthirst.com/";
const MAX_BYTES=2_600_000,MAX_RECORDS=50;
function occurrenceUrl(raw){
 try{
  const u=new URL(raw);
  if(u.origin!==HOME.slice(0,-1)||u.username||u.password||u.port||u.search||u.hash||
     !/^\/events\/[a-z0-9-]+(?:\/var\/ri-\d+\.l-l1)?\/?$/i.test(u.pathname))return null;
  // EventON publishes the same occurrence URL with both l-L1 and l-l1
  // and a trailing slash variant; do not collapse distinct recurrence indices.
  return u.origin+u.pathname.toLowerCase().replace(/\/$/,"")+"/";
 }catch{return null;}
}
function localStamp(value){
 const m=/^(20\d{2}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?-([78]):00$/.exec(value||"") ||
    /^(20\d{2}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?-0([78]):00$/.exec(value||"");
 if(!m)return null;
 const [,day,h,min,sec="00",zone]=m;
 const iso=day+"T"+h+":"+min+":"+sec+"-0"+zone+":00";
 const ms=Date.parse(iso);
 if(!Number.isFinite(ms))return null;
 const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(ms).map(p=>[p.type,p.value]));
 if(parts.year+"-"+parts.month+"-"+parts.day!==day||parts.hour!==h||parts.minute!==min||parts.second!==sec)return null;
 return {day,clock:h+":"+min,iso,ms};
}
const text=v=>String(v||"").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&#(?:39|8217);|&apos;|’/g,"'").replace(/\s+/g," ").trim();
function visibleClock(value){
 const m=/^(\d{1,2}):(\d{2})\s*(am|pm)$/i.exec(text(value));
 if(!m||+m[1]<1||+m[1]>12||+m[2]>59)return null;
 return String(+m[1]%12+(m[3].toLowerCase()==="pm"?12:0)).padStart(2,"0")+":"+m[2];
}
function parse(html){
 if(typeof html!=="string"||Buffer.byteLength(html)>MAX_BYTES)throw Error("Laurelthirst calendar body is missing or exceeds review bound");
 const cards=[...html.matchAll(/<div\b[^>]*class=["']evo_event_schema["'][^>]*>[\s\S]*?<script\s+type=["']application\/ld\+json["']\s*>([\s\S]*?)<\/script>\s*<\/div>\s*<p\b[^>]*class=["']desc_trig_outter["'][^>]*>\s*<a\b([^>]*)>([\s\S]*?)<\/a>/gi)];
 if(!cards.length||cards.length>MAX_RECORDS)throw Error("No bounded EventON original card/schema pairs; Laurelthirst coverage unknown");
 const records=[];
 for(const [,raw,attrs,card] of cards){
  let j;try{j=JSON.parse(raw);}catch{records.push({disposition:"hold",reason:"Malformed event schema"});continue;}
  if(!j||typeof j!=="object"||Array.isArray(j)){records.push({disposition:"hold",reason:"Malformed event schema"});continue;}
  const url=occurrenceUrl(j.url),start=localStamp(j.startDate),end=localStamp(j.endDate);
  const title=text(j.name),visibleTitle=text(card.match(/<span\b[^>]*itemprop=["']name["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]);
  const year=card.match(/\bdata-syr=["'](20\d\d)["']/)?.[1];
  const month=card.match(/\bdata-smon=["']([A-Za-z]+)["']/)?.[1];
  const day=card.match(/<em\s+class=["']date["']>(\d{1,2})<\/em>/i)?.[1];
  const clock=visibleClock(card.match(/<em\s+class=["']time["']>([^<]+)<\/em>/i)?.[1]);
  const identity=/^event_(\d+)_([0-9]+)$/.exec(j["@id"]||"");
  const cardId=attrs.match(/\bid=["']evc_(\d+)["']/)?.[1];
  const index=url?.match(/\/var\/ri-(\d+)\.l-l1\//i)?.[1]||"0";
  const row={title,url,dateHint:start?.day||null,clockHint:start?.clock||null,sourceId:j["@id"]||null};
  let reason;
  if(j["@type"]!=="Event"||j["@context"]!=="https://schema.org"||!url||!identity||
    identity[2]!==index||cardId?.slice(10)!==identity[1])reason="Original occurrence identity or URL not verified";
  else if(j.eventStatus!=="https://schema.org/EventScheduled"||
    j.eventAttendanceMode!=="https://schema.org/OfflineEventAttendanceMode"||/\b(?:closed|cancelled|canceled|postponed|rescheduled|no show)\b/i.test(title))reason="Changed status, closure or nonphysical event";
  else if(!start||!end||end.ms<=start.ms||!title||title.toLowerCase()!==visibleTitle.toLowerCase()||
    year!==start.day.slice(0,4)||String(day).padStart(2,"0")!==start.day.slice(8,10)||
    month!==new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",month:"long"}).format(start.ms)||
    clock!==start.clock)reason="Visible card and Pacific schema date/title/clock disagree";
  records.push({...row,disposition:reason?"hold":"lead",reason:reason||"Original visible card and dated occurrence schema agree; verify details, category and price before review"});
 }
 const byUrl=new Map();for(const r of records){if(!r.url)continue;const old=byUrl.get(r.url);if(old){old.disposition=r.disposition="hold";old.reason=r.reason="Duplicate/conflicting original occurrence URL";}else byUrl.set(r.url,r);}
 return records;
}
module.exports={HOME,occurrenceUrl,localStamp,parse};
