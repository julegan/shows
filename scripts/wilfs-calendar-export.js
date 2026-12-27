"use strict";
// Original, venue-published iCalendar export. Research only: exported event
// clocks can describe dinner instead of music; never publish from this feed.
const EXPORT = "https://wilfsrestaurant.com/events/?ical=1";
const {wallToPacific}=require("./priority-importers");
const MAX_BYTES=1024*1024, MAX_EVENTS=200;
const excluded=/\b(?:closed|closure|private event|happy new year|no live music|cancelled|canceled|postponed|rescheduled|moved to)\b/i;
function eventUrl(raw){
 try{const u=new URL(raw);return u.origin==="https://wilfsrestaurant.com"&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&/^\/event\/[a-z0-9][a-z0-9-]{0,200}\/$/.test(u.pathname)?u.href:null;}catch{return null;}
}
function decode(s){return String(s||"").replace(/\\[nN]/g," ").replace(/\\([,;\\])/g,"$1").trim();}
function dateValue(p){
 if(!p)return null;
 const m=/^(20\d\d)(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)(Z)?)?$/.exec(p.value);
 if(!m)return null;
 const [,yr,mo,dy,hr,min,sec,z]=m, day=yr+"-"+mo+"-"+dy;
 const check=new Date(day+"T12:00:00Z");
 if(!Number.isFinite(+check)||check.toISOString().slice(0,10)!==day)return null;
 if(!hr)return {day,kind:"date-only"};
 if(+hr>23||+min>59||+sec>59)return null;
 if(z){const ms=Date.parse(day+"T"+hr+":"+min+":"+sec+"Z");if(!Number.isFinite(ms))return null;
  const parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(ms);
  const field=k=>parts.find(x=>x.type===k)?.value;
  return {day:field("year")+"-"+field("month")+"-"+field("day"),clockUtc:new Date(ms).toISOString(),kind:"exported-time"};
 }
 const zone=p.params.find(x=>/^TZID=/i.test(x))?.slice(5).replace(/^"|"$/g,"");
 // The live Wilfs feed labels Portland-local wall clocks America/Vancouver.
 // Those IANA zones may diverge (the explicit Portland detail offsets already
 // differ from the declared feed zone in some tzdata versions). Retain the raw
 // wall date/clock as a research lead only, never compute an instant from it.
 if(zone==="America/Vancouver")return {day,wallClock:hr+":"+min+":"+sec,declaredZone:zone,kind:"exported-local-clock"};
 if(zone!=="America/Los_Angeles")return null;
 const stamp=wallToPacific(+yr,+mo,+dy,hr+":"+min);
 return stamp?{day,clockUtc:stamp,kind:"exported-time"}:null;
}
function parse(raw){
 if(typeof raw!=="string"||raw.length>MAX_BYTES||!/^BEGIN:VCALENDAR\s/i.test(raw)||!/(?:^|\n)END:VCALENDAR\s*$/i.test(raw))throw Error("Unrecognized or oversized original iCalendar export");
 const text=raw.replace(/\r?\n[ \t]/g,""),blocks=[...text.matchAll(/(?:^|\r?\n)BEGIN:VEVENT\r?\n([\s\S]*?)\r?\nEND:VEVENT(?=\r?\n|$)/gi)];
 if(!blocks.length||blocks.length>MAX_EVENTS)throw Error("No bounded VEVENT records in export; unknown inventory");
 const calendarZone=text.match(/(?:^|\r?\n)X-WR-TIMEZONE:([^\r\n]+)/i)?.[1]?.trim()||null;
 const records=[];
 for(const b of blocks){
  const fields=new Map();
  // Reject nested VALARM as a source of event fields.
  const core=b[1].replace(/(?:^|\r?\n)BEGIN:VALARM\r?\n[\s\S]*?\r?\nEND:VALARM/gi,"");
  let conflicting=false;
  for(const line of core.split(/\r?\n/)){
   const at=line.indexOf(":");if(at<1)continue;const [key,...params]=line.slice(0,at).split(";");const k=key.toUpperCase();
   if(!["SUMMARY","URL","DTSTART","DTEND","STATUS","RRULE","RDATE","EXDATE","RECURRENCE-ID","UID","LOCATION"].includes(k))continue;
   const v={params,value:line.slice(at+1)};
   if(fields.has(k)&&JSON.stringify(fields.get(k))!==JSON.stringify(v))conflicting=true;
   fields.set(k,v);
  }
  const title=decode(fields.get("SUMMARY")?.value),url=eventUrl(fields.get("URL")?.value),start=dateValue(fields.get("DTSTART")),status=String(fields.get("STATUS")?.value||"").toUpperCase();
  const base={title,url,date:start?.day||null,uid:decode(fields.get("UID")?.value),exportedTime:start||null,rawStart:fields.get("DTSTART")||null,calendarZone};
  let reason=null;
  if(conflicting||!title||!url||!base.uid)reason="Missing or conflicting event identity/URL";
  else if(!start)reason="Unverified original DTSTART timezone or representation; inspect dated detail";
  else if(["RRULE","RDATE","EXDATE","RECURRENCE-ID"].some(k=>fields.has(k)))reason="Recurring series or exception; original dated detail required";
  else if(status==="CANCELLED"||excluded.test(title))reason="Closure or changed status; not an eligible music event without review";
  else if(fields.has("LOCATION")&&!/Wilf|800\s+NW\s+6th/i.test(decode(fields.get("LOCATION").value)))reason="Location not independently identified as Wilfs";
  else if(start.kind==="date-only")reason="All-day listing; music format and show clock unknown";
  records.push({...base,disposition:reason?"hold":"lead",reason:reason||(start.kind==="exported-local-clock"?"Original feed uses America/Vancouver for Portland; verify detail date, Portland offset and performance clock":"Verify original dated event detail and performance clock; export is not show evidence")});
 }
 const byKey=new Map();
 for(const r of records){const key=r.uid+"|"+r.date;if(!r.uid)continue;const old=byKey.get(key);if(old&&JSON.stringify(old)!==JSON.stringify(r)){old.disposition="hold";old.reason="Conflicting export occurrence";r.disposition="hold";r.reason=old.reason;}else byKey.set(key,r);}
 return records;
}
async function fetchExport(request=fetch){
 const r=await request(EXPORT,{redirect:"error",signal:AbortSignal.timeout(18000),headers:{Accept:"text/calendar, application/ics;q=0.9","User-Agent":"SHOWS-event-review/0.1"}});
 if(!r.ok)throw Error("Wilfs original export HTTP "+r.status+"; source coverage unknown");
 if(!/(?:text\/calendar|application\/(?:ics|octet-stream))/i.test(r.headers.get("content-type")||""))throw Error("Wilfs export returned non-calendar body; source coverage unknown");
 const reader=r.body?.getReader();if(!reader)throw Error("Missing response body");
 let size=0,parts=[];try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES)throw Error("Export exceeds bounded size");parts.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}
 return parse(Buffer.concat(parts).toString("utf8"));
}
// Inspect only three independently reviewed original dated event pages from
// the returned feed to determine whether its calendar clock matches detail.
const DETAIL_SAMPLES=new Set([
 "https://wilfsrestaurant.com/event/billie-eidson-friends-2/",
 "https://wilfsrestaurant.com/event/ron-steen-vocal-jazz-jam-every-wednesday-3/",
 "https://wilfsrestaurant.com/event/start-your-new-years-eve-with-tony-pacini-trio/"
]);
function detailMetadata(raw){
 const data=[],visit=obj=>{
  if(!obj||typeof obj!=="object")return;
  if(Array.isArray(obj)){obj.forEach(visit);return;}
  if([obj["@type"]].flat().includes("Event")||[obj["@type"]].flat().includes("MusicEvent"))
    data.push({name:obj.name,startDate:obj.startDate,endDate:obj.endDate,eventStatus:obj.eventStatus,location:obj.location?.name});
  if(obj["@graph"])visit(obj["@graph"]);
 };
 for(const m of raw.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  try{visit(JSON.parse(m[1]));}catch{}
 }
 const marks=[...raw.matchAll(/<(?:abbr|time|span)\b[^>]*(?:tribe-events-start-date|tribe-events-start-time|tribe-events-end-date|tribe-events-end-time)[^>]*>[\s\S]*?<\/(?:abbr|time|span)>/gi)].slice(0,12).map(m=>m[0].slice(0,300));
 return {schema:data.slice(0,5),dateMarkers:marks};
}
async function probeDetails(rows,request=fetch){
 const results=[];
 for(const url of [...new Set(rows.map(r=>r.url))].filter(u=>DETAIL_SAMPLES.has(u))){
  try{
   const r=await request(url,{redirect:"error",signal:AbortSignal.timeout(12000),headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"}});
   if(!r.ok||!/text\/html/i.test(r.headers.get("content-type")||""))throw Error("Detail unavailable HTTP "+r.status);
   const reader=r.body?.getReader();if(!reader)throw Error("Missing response body");
   let size=0,parts=[];try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES)throw Error("Detail exceeds bounded size");parts.push(Buffer.from(value));}}finally{await reader.cancel().catch(()=>{});}
   results.push({url,...detailMetadata(Buffer.concat(parts).toString("utf8"))});
  }catch(e){results.push({url,hold:String(e.message||e)});}
 }
 return results;
}
if(require.main===module)fetchExport().then(async rows=>{
 console.log("WILFS ORIGINAL EXPORT "+JSON.stringify({records:rows.length,leads:rows.filter(x=>x.disposition==="lead").length,holds:rows.filter(x=>x.disposition==="hold").length}));
 for(const r of rows)console.log("WILFS LEAD "+JSON.stringify(r));
 for(const d of await probeDetails(rows))console.log("WILFS DETAIL "+JSON.stringify(d));
}).catch(e=>{console.error(String(e));process.exitCode=1;});
module.exports={EXPORT,eventUrl,dateValue,parse,fetchExport,detailMetadata,probeDetails};
