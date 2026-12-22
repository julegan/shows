"use strict";
/* Starday publishes public Google Calendar event objects in an Elementor
 * data-events attribute. Read-only: no credentials or private endpoints.
 * Validate unique per-event public Google calendar links, full date,
 * Pacific timezone/offset and event title; never guess dates or showtimes.
 */
function htmlDecode(s){
 return String(s||"").replace(/&#(?:x([0-9a-f]+)|(\d+));/gi,(_,h,d)=>{const cp=parseInt(h||d,h?16:10);return cp>0&&cp<=0x10ffff?String.fromCodePoint(cp):" "})
  .replace(/&(?:quot|amp|apos|nbsp|lt|gt);/gi,c=>({"&quot;":'"',"&amp;":"&","&apos;":"'","&nbsp;":" ","&lt;":"<","&gt;":">"}[c.toLowerCase()]||" ")).replace(/\s+/g," ").trim();
}
function sourceUrl(raw,id){
 try{
  const u=new URL(raw);
  if(u.protocol!=="https:"||u.hostname!=="www.google.com"||u.pathname!=="/calendar/event"||u.username||u.password||u.port||u.hash||[...u.searchParams.keys()].some(k=>k!=="eid"))return null;
  const key=u.searchParams.get("eid");
  if(!key||key.length>600||!/^[-_+\/A-Za-z0-9=]+$/.test(key))return null;
  const decoded=Buffer.from(key.replace(/-/g,"+").replace(/_/g,"/"),"base64").toString("utf8");
  if(!decoded.startsWith(id+" ")||!/(?:@g|@gmail\.com|@group\.calendar\.google\.com)$/.test(decoded.split(" ").slice(1).join(" ")))return null;
  return u.href;
 }catch(_){return null}
}
function startISO(value){
 if(typeof value!=="string"||!/^20\d\d-\d\d-\d\dT\d\d:\d\d(?::\d\d)?(?:-07:00|-08:00)$/.test(value))return null;
 const d=new Date(value);if(!Number.isFinite(d.valueOf()))return null;
 const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZoneName:"shortOffset"}).formatToParts(d).map(x=>[x.type,x.value]));
 const m=value.match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/);
 const local=[p.year,p.month,p.day,p.hour,p.minute].join("-");
 if(!m||local!==m.slice(1).join("-"))return null;
 const offset=p.timeZoneName==="GMT-7"?"-07:00":p.timeZoneName==="GMT-8"?"-08:00":"";
 if(!offset||!value.endsWith(offset))return null;
 return d.toISOString();
}
function records(html){
 if(typeof html!=="string"||html.length>2500000)throw Error("Unexpected original Starday page size");
 const tags=[...html.matchAll(/<div\b[^>]*\bid="eael-event-calendar-[a-z0-9]+"[^>]*\bdata-events="([^"]*)"/gi)];
 if(tags.length!==1)throw Error("Starday venue calendar missing or ambiguously repeated");
 const value=JSON.parse(htmlDecode(tags[0][1]));
 if(!Array.isArray(value)||value.length<1||value.length>6000)throw Error("Unexpected original calendar event count: "+value.length);
 return value;
}
function verifiedCalendarDay(value){
 const raw=String(value||"");
 const date=/^20\d\d-\d\d-\d\d$/.test(raw)?raw:
   (startISO(raw)?raw.slice(0,10):null);
 if(!date)return null;
 const d=new Date(date+"T12:00:00Z");
 return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===date?date:null;
}
function parseItem(x){
 if(!x||typeof x!=="object")return {hold:"Invalid source event"};
 const title=htmlDecode(x.title).replace(/<[^>]*>/g," ").slice(0,280);
 // A reported full date or independently valid Pacific-offset start helps
 // prioritize a held source row. It NEVER authorizes admission when timezone,
 // venue, event identity or status is unclear. Wrong offsets remain undated.
 const url=sourceUrl(x.url,x.google_event_id),reviewDay=verifiedCalendarDay(x.start);
 const hold=reason=>({hold:reason,title,venue:"Starday Tavern",...(url?{url}:{}),
  ...(reviewDay?{date:reviewDay,dateEvidence:x.start_timezone==="America/Los_Angeles"?
   "Original calendar date; event details not verified":"Reported date or Pacific-offset start; source timezone unconfirmed or conflicting"}:{})});
 if(!title)return hold("Missing source event title");
 if(url&&reviewDay&&/^(?:closed(?: for (?:the )?(?:christmas|holidays?|new year(?:['’]s)?(?: day| eve)?))?|limited hours)$/i.test(title))
  return {skip:"Explicit venue operations notice; not a public event",title,url,date:reviewDay,venue:"Starday Tavern"};
 if(/\b(?:postponed|cancelled|canceled|rescheduled|moved to)\b/i.test(title))return hold("Source lists schedule change");
 if(x.start_timezone!=="America/Los_Angeles")return hold("Event lacks independently verified Portland source timezone");
 if(!url)return hold("Invalid original public Google Calendar permalink");
 const allDay=x.allDay===true||x.allDay==="true"||x.allDay==="on";
 if(allDay){
  // The original calendar supplies a verified calendar DATE, but not a showtime.
  // Stage a source-attributed date-only candidate rather than hiding an event.
  // Midnight is only a sorting anchor downstream, never a published showtime.
  const day=verifiedCalendarDay(x.start),end=x.end?verifiedCalendarDay(x.end):null;
  if(!day||(x.end&&(!end||end<day)))return hold("Invalid all-day source date or end date");
  return {title,fullUrl:url,google_event_id:x.google_event_id,dateOnly:day,sourceDateOnly:true,
   venue:"Starday Tavern",sourceVerifiedMusic:false,
   timeEvidence:"Original Starday Google Calendar confirms the event date only; doors and performance time unconfirmed",
   description:"Original venue all-day calendar entry; midnight is a sorting anchor, not a showtime. Verify event identity, venue, cancellation status and other details before approval."};
 }
 const startDate=startISO(x.start);
 if(!startDate)return hold("Invalid source timezone or start date");
 if(x.end&&(!startISO(x.end)||Date.parse(x.end)<Date.parse(startDate)))return hold("Invalid source event end time");
 return {title,fullUrl:url,google_event_id:x.google_event_id,startDate,venue:"Starday Tavern",
  // Use narrowly explicit music evidence for classification, never publish
  // the entire description (it may contain staff-only booking instructions).
  sourceVerifiedMusic:/\bmusic (?:starts?|start time|cutoff|cut-off)\b/i.test(String(x.description||"").slice(0,3500)),
  timeEvidence:"Original Starday public Google calendar publishes the event start and timezone; verify whether this is doors or showtime",
  description:"Original venue calendar entry; lineup, genre, doors/show distinction and original event status require editorial verification"};
}
function parseStarday(html,source){
 if(source.id!=="starday-tavern"||new URL(source.url).origin!=="https://stardaytavern.com")throw Error("Unexpected Starday source");
 const seen=new Set(),out=[];
 for(const item of records(html)){
  const value=parseItem(item);
  const key=value.fullUrl||String(item.id||"")+"|"+String(item.start||"");
  if(seen.has(key))continue;
  seen.add(key);out.push(value);
 }
 return out;
}

/*
 * Starday's original venue calendar sometimes exceeds the default 18-second
 * response timeout. Retry ONE transient transport error or 502/503/504 while
 * keeping the same first-party HTTPS URL and no redirects. Never retry 403.
 * Validation failures are held, never treated as an empty event calendar.
 */
const STARDAY_URL="https://stardaytavern.com/";
function transientStardayFailure(e){
 return e?.name==="TimeoutError"||e?.name==="AbortError"||
   /^(?:fetch failed|network timeout)$/i.test(String(e?.message||""));
}
async function fetchOfficialStarday(source,request=fetch){
 if(source?.id!=="starday-tavern"||source.adapter!=="starday-google-html"||
    source.url!==STARDAY_URL||source.baseUrl!=="https://stardaytavern.com")
  throw Error("Unapproved Starday original source");
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await request(STARDAY_URL,{
    headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},
    redirect:"error",signal:AbortSignal.timeout(25000)
   });
   if(!response.ok){
    // Service-side temporary failures may clear; forbidden/blocked access won't.
    if(attempt===0&&[502,503,504].includes(response.status))continue;
    throw Error("HTTP "+response.status);
   }
   if(!response.headers.get("content-type")?.includes("text/html"))throw Error("Starday official calendar was not HTML");
   const html=await response.text();
   // Content and structure checks remain the parser's responsibility.
   // A malformed feed will NOT trigger the network retry.
   return parseStarday(html,source);
  }catch(e){
   if(attempt===0&&transientStardayFailure(e))continue;
   throw e;
  }
 }
 throw Error("Starday source retry exhausted");
}

module.exports={htmlDecode,sourceUrl,startISO,records,parseItem,parseStarday,transientStardayFailure,fetchOfficialStarday};
