"use strict";
/* VenuePilot public, read-only, app-scoped events API.
 * This is NOT the website widget API. A 64-hex application id must be issued
 * independently by VenuePilot and supplied as a GitHub Actions secret.
 * Do not fetch events without permission; no fallback to private endpoints.
 */
const ACCOUNT_ID=3434; // Published in The Coffin's own public widget.
const ENDPOINT="https://public.api.venuepilot.com/graphql";
const DETAIL_LIMIT=36;
const SOURCE_CALENDAR="venuepilot-3434";
const QUERY=`query SHOWSCoffinEvents($filter: EventSearchArguments!, $after: String) {
 events(filter: $filter, first: 60, after: $after) {
  nodes { id slug name description startTime doorTime canceled ticketsUrl
   images { name highlighted variants { variant src } }
   venue { name street1 city state timezone }
  }
  pageInfo { hasNextPage endCursor }
 }
}`;
const localDay=()=>{
 const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 return [parts.year,parts.month,parts.day].join("-");
};
function primaryTicketUrl(input){
 try{
  const u=new URL(input);
  if(u.protocol!=="https:"||u.hostname!=="tickets.venuepilot.com"||u.username||u.password||u.port||!/^\/e\/[a-z0-9][a-z0-9-]*$/i.test(u.pathname))return null;
  u.search="";u.hash="";return u.href;
 }catch(_){return null}
}
function getArtwork(images,pageUrl){
 if(!Array.isArray(images))return null;
 const pictures=[...images].sort((a,b)=>Number(!!b?.highlighted)-Number(!!a?.highlighted));
 for(const i of pictures){
  for(const v of Array.isArray(i?.variants)?i.variants:[]){
   try{
    const u=new URL(v?.src);
    if(u.protocol!=="https:"||u.username||u.password||u.href.length>1100||/\.svg$|\.gif$/i.test(u.pathname))continue;
    if(/logo|default|placeholder|tracking/i.test(u.pathname))continue;
    return {url:u.href,sourceUrl:pageUrl,origin:"official-event-page",credit:i.name||"Official ticketing event artwork",usageApproved:null};
   }catch(_){}
  }
 }
 return null;
}
function providerId(id){
 if(typeof id==="number"&&Number.isSafeInteger(id)&&id>0)id=String(id);
 return typeof id==="string"&&/^[1-9][0-9]{0,19}$/.test(id)?id:null;
}
function slugPage(slug){
 return typeof slug==="string"&&/^[a-z0-9][a-z0-9-]{1,220}$/.test(slug)?primaryTicketUrl("https://tickets.venuepilot.com/e/"+slug):null;
}
const pacificClock=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
function localParts(stamp){
 const pt=Object.fromEntries(pacificClock.formatToParts(new Date(stamp)).map(p=>[p.type,p.value]));
 return {date:[pt.year,pt.month,pt.day].join("-"),clock:pt.hour+":"+pt.minute};
}
// The calendar custom element is now hydrated in the browser, not present
// in the original response. The same public page's event hero provides
// independently labelled title/date/show/doors/address and current permalink.
// Only use this alternative when the old control is absent; contradictory old
// controls still fail closed. No browser rendering, private API or challenge.
function publicHeroFailure(html,item,url,decode,key){
 const markup=html.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>/gi," ");
 const tagPattern=name=>new RegExp("<"+name+"\\b(?:[^>\"']|\"[^\"]*\"|'[^']*')*>","gi");
 const attrs=tag=>{
  const out=Object.create(null);
  for(const m of tag.matchAll(/\s([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)){
   const name=m[1].toLowerCase();
   if(Object.hasOwn(out,name))return null;
   out[name]=decode(m[2]??m[3]);
  }
  return out;
 };
 const byId=(scope,tag,id)=>{
  const found=[...scope.matchAll(tagPattern(tag))].filter(m=>[...m[0].matchAll(/\sdata-testid\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].some(x=>(x[1]??x[2])===id));
  return found.length===1&&attrs(found[0][0])?found[0]:null;
 };
 const body=(scope,tag,m,max=16000)=>{
  if(!m)return null;
  const start=m.index+m[0].length,tail=scope.slice(start,start+max);
  const nested=new RegExp("<\\/?"+tag+"\\b(?:[^>\"']|\"[^\"]*\"|'[^']*')*>","gi");
  let depth=1;
  for(const t of tail.matchAll(nested)){
   if(t[0][1]==="/"){if(--depth===0)return tail.slice(0,t.index);}
   else if(!t[0].endsWith("/>"))depth++;
  }
  return null;
 };
 const visible=s=>decode(String(s||"").replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim();
 const heroTag=byId(markup,"div","event-hero-text");
 if(!heroTag)return "event-specific calendar control missing";
 const hero=body(markup,"div",heroTag);
 if(!hero)return "event-specific public hero incomplete";
 const headings=[...hero.matchAll(tagPattern("h2"))];
 const title=headings.length===1?visible(body(hero,"h2",headings[0],2000)):"";
 if(!title||key(title)!==key(item.name))return "public title differs";
 const dateTag=byId(hero,"li","event-hero-chip-date"),timeTag=byId(hero,"li","event-hero-chip-times"),venueTag=byId(hero,"address","event-hero-venue");
 if(!dateTag||!timeTag||!venueTag||!(headings[0].index<dateTag.index&&dateTag.index<timeTag.index&&timeTag.index<venueTag.index))return "event-specific public date, time or room ambiguous or missing";
 const dateText=visible(body(hero,"li",dateTag,2000));
 if(!Number.isFinite(Date.parse(item.startTime)))return "invalid API clock";
 const show=localParts(item.startTime);
 // The API's explicit timezone plus the same public Portland street address
 // and the same calendar date/local clock replace the old control's timezone.
 if(item.venue?.timezone!=="America/Los_Angeles")return "API timezone unverified for public hero";
 const expected=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",weekday:"short",month:"short",day:"numeric",year:"numeric"}).format(new Date(item.startTime));
 if(dateText.replace(/, ([A-Za-z]{3}) 0(\d),/,", $1 $2,")!==expected)return "public local date differs";
 const doors=Number.isFinite(Date.parse(item.doorTime))?localParts(item.doorTime):null;
 const clockText=visible(body(hero,"li",timeTag,2000));
 const parts=clockText.split(/\s*,\s*/);
 const clocks=Object.create(null);
 for(const part of parts){
  const m=part.match(/^(1[0-2]|[1-9])(?::([0-5]\d))?\s*([ap]m)\s+(Doors|Show)$/i);
  if(!m)return "public clock format unverified";
  const label=m[4].toLowerCase();
  if(Object.hasOwn(clocks,label))return "ambiguous public clocks";
  clocks[label]=String(Number(m[1])%12+(m[3].toLowerCase()==="pm"?12:0)).padStart(2,"0")+":"+(m[2]||"00");
 }
 if(clocks.show&&clocks.show!==show.clock)return "public show clock differs from API start";
 if(clocks.doors&&doors&&(doors.date!==show.date||clocks.doors!==doors.clock))return "public doors clock differs from API doors";
 if(clocks.doors&&!doors&&!clocks.show)return "public doors clock lacks API corroboration";
 if(!clocks.show&&!clocks.doors)return "public clock format unverified";
 const room=visible(body(hero,"address",venueTag,2000));
 if(!/^(?:the )?coffin(?: club)?,\s*421\s+(?:se|southeast)\s+grand\b[^,]*,\s*portland,\s*or\b/i.test(room))return "public room/address differs";
 const crumb=byId(markup,"a","checkout-breadcrumb-tickets");
 const link=crumb&&attrs(crumb[0]);
 try{if(!link||link["aria-current"]!=="page"||new URL(link.href,url).href!==url)return "public breadcrumb permalink differs";}catch(_){return "public breadcrumb permalink differs";}
 return null;
}
function publicPageFailure(html,item,url){
 if(typeof html!=="string"||html.length>1000000)return "missing or oversized HTML";
 if(!url||url!==slugPage(item.slug))return "event-specific permalink mismatch";
 const decode=s=>String(s||"").replace(/&(?:#(x[0-9a-f]+|[0-9]+)|(amp|quot|apos|lt|gt|nbsp));/gi,(_,num,name)=>{
  if(name)return {amp:"&",quot:'"',apos:"'",lt:"<",gt:">",nbsp:" "}[name.toLowerCase()];
  const n=/^x/i.test(num)?parseInt(num.slice(1),16):Number(num);
  return n>0&&n<=0x10ffff?String.fromCodePoint(n):"";
 });
 const key=s=>decode(s).normalize("NFKC").replace(/\s+/g," ").trim().toLowerCase();
 if(/data-testid\s*=\s*(?:"[^"]*(?:cancelled|canceled)[^"]*"|'[^']*(?:cancelled|canceled)[^']*')/i.test(html))return "public page reports cancellation";
 const tag=[...html.matchAll(/<add-to-calendar-button\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi)]
  .map(m=>m[0]).filter(value=>/\bdata-testid\s*=\s*(?:"header-add-to-calendar"|'header-add-to-calendar')/i.test(value));
 if(!tag.length)return publicHeroFailure(html,item,url,decode,key);
 if(tag.length!==1)return "ambiguous calendar controls";
 if(!Number.isFinite(Date.parse(item.startTime)))return "invalid API clock";
 const attrs=Object.create(null);
 for(const m of tag[0].matchAll(/\s([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)){
  const name=m[1].toLowerCase();
  if(Object.hasOwn(attrs,name))return "duplicate calendar attributes";
  attrs[name]=m[2]??m[3];
 }
 const show=localParts(item.startTime);
 const doors=Number.isFinite(Date.parse(item.doorTime))?localParts(item.doorTime):null;
 const sameClock=attrs.starttime===show.clock||(doors?.date===show.date&&attrs.starttime===doors.clock);
 const description=decode(attrs.description);
 if(/data-testid\s*=\s*(?:"[^"]*(?:cancelled|canceled)[^"]*"|'[^']*(?:cancelled|canceled)[^']*')/i.test(html))return "public page reports cancellation";
 if(key(attrs.name)!==key(item.name))return "public title differs";
 if(attrs.startdate!==show.date)return "public local date differs";
 if(!sameClock)return "public clock differs from API start and doors";
 if(attrs.timezone!=="America/Los_Angeles")return "public timezone differs";
 if(!/^(?:the )?coffin(?: club)?,\s*421\s+(?:se|southeast)\s+grand\b[^,]*,\s*portland,\s*or\b/i.test(decode(attrs.location)))return "public room/address differs";
 if(primaryTicketUrl(description.match(/https:\/\/tickets\.venuepilot\.com\/e\/[a-z0-9-]+/i)?.[0])!==url)return "public calendar permalink differs";
 return null;
}
function publicPageMatches(html,item,url){return publicPageFailure(html,item,url)===null;}
function nonEventNotice(title,description,missingLink){
 const label=title.toLowerCase().replace(/[.!]+$/,"").trim();
 if(/^(?:(?:the )?coffin(?: club)? (?:is )?|we(?: are|'re) )?closed(?:[.!]|$|\s+(?:for\s+)?(?:xmas|christmas|thanksgiving|new year(?:'s)?|holidays?|maintenance|private event)\b)/i.test(label))
  return {skip:"Explicit venue closure notice; not a public event"};
 const body=String(description||"").replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/gi," ").trim();
 if(missingLink&&!body&&/^(?:happy new year|merry christmas|happy holidays)$/.test(label))
  return {hold:"Holiday greeting only; no public program or ticket details verified"};
 return null;
}
function toEvent(item,verifiedPage=null){
 if(!item||typeof item!=="object")return {hold:"Unusable event record"};
 const title=typeof item.name==="string"?item.name.replace(/\s+/g," ").trim().slice(0,280):"";
 const venue=item.venue||{},ticketLink=primaryTicketUrl(item.ticketsUrl),id=providerId(item.id);
 const missingLink=item.ticketsUrl==null||typeof item.ticketsUrl==="string"&&!item.ticketsUrl.trim();
 const url=ticketLink||(missingLink&&verifiedPage===slugPage(item.slug)?verifiedPage:null);
 // Preserve the provider's reported Pacific-local calendar day for triage,
 // even when title, status, or room validation fails. Never infer it from
 // the ticket slug or from an offset-less clock.
 const reportedDate=typeof item.startTime==="string"&&/(?:Z|[+-]\d{2}:\d{2})$/i.test(item.startTime)&&Number.isFinite(Date.parse(item.startTime))&&venue.timezone==="America/Los_Angeles"?{date:localParts(item.startTime).date}:{};

 if(item.canceled)return {hold:"Official ticketing record is canceled",title,url,...reportedDate};
 if(!title||!id)return {hold:"Missing title or stable VenuePilot event ID",title,...reportedDate};
 if(item.canceled!==false)return {hold:"VenuePilot cancellation status is unverified",title,url,...reportedDate};
 if(!/^(?:the )?coffin(?: club)?$/i.test(String(venue.name||"").trim())||
    !/^portland$/i.test(String(venue.city||"").trim())||
    !/^(?:or|oregon)$/i.test(String(venue.state||"").trim())||
    !/^421\s+(?:s(?:e|outheast)\s+)?grand\b/i.test(String(venue.street1||"").trim()))
   return {hold:"Ticketing venue identity/address not verified as The Coffin Portland",title,url,...reportedDate};
 if(venue.timezone&&venue.timezone!=="America/Los_Angeles")return {hold:"Ticketing venue timezone conflicts with Portland",title,url,...reportedDate};
 if(typeof item.startTime!=="string"||!/(?:Z|[+-]\d{2}:\d{2})$/i.test(item.startTime)||!Number.isFinite(Date.parse(item.startTime)))return {hold:"Event has no valid official start time",title,url,...reportedDate};
 if(item.doorTime&&(!Number.isFinite(Date.parse(item.doorTime))||Date.parse(item.startTime)<Date.parse(item.doorTime)))
  return {hold:"Event begins before its published door time",title,url,...reportedDate};
 const notice=nonEventNotice(title,item.description,missingLink);
 if(notice)return {...notice,title,url,...reportedDate};
 if(!url)return {hold:missingLink?"No ticket link; verify the event-specific public page":"Unusable original VenuePilot ticket URL",title,date:localParts(item.startTime).date,detailCandidate:missingLink?slugPage(item.slug):null};
 const artwork=getArtwork(item.images,url);
 return {title,fullUrl:url,venue:"The Coffin Club",startDate:item.startTime,originalEventId:id,originalCalendar:SOURCE_CALENDAR,
  timeEvidence:"VenuePilot official announced-event API startTime; editorial show/doors confirmation required",
  sourceVerifiedMusic:false,description:(ticketLink?"Official VenuePilot event listing. ":"Official public event page verified; ticket and door admission details need review. ")+String(item.description||"").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim().slice(0,450),
  ...(artwork?{artwork}:{})};
}
function parsePage(body){
 if(!body||typeof body!=="object"||!body.data?.events||Array.isArray(body.errors)&&body.errors.length)throw Error("Official VenuePilot API did not return a valid events connection");
 const e=body.data.events,p=e.pageInfo;
 if(!Array.isArray(e.nodes)||!p||typeof p.hasNextPage!=="boolean")throw Error("VenuePilot event schema changed; stop collection");
 if(e.nodes.length>60)throw Error("VenuePilot returned more than 60 events in one page");
 return {events:e.nodes.map(item=>toEvent(item)),raw:e.nodes,next:p.hasNextPage?p.endCursor:null,hasNext:p.hasNextPage};
}
async function fetchCoffinEvents({appId=process.env.COFFIN_VENUEPILOT_APP_ID,request=fetch,detailRequest=fetch,startDate=localDay()}={}){
 if(typeof appId!=="string"||!/^[0-9a-f]{64}$/.test(appId))throw Error("VenuePilot app ID missing or invalid. Provision integration and store COFFIN_VENUEPILOT_APP_ID in GitHub Actions secrets.");
 if(!/^\d{4}-\d\d-\d\d$/.test(startDate))throw Error("Invalid startDate");
 const byId=new Map(),unidentified=[],cursors=new Set();
 let after=null,complete=false;
 for(let page=0;page<4;page++){
  const response=await request(ENDPOINT,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json","x-vp-app-id":appId,"User-Agent":"SHOWS-event-review/0.1"},
    body:JSON.stringify({operationName:"SHOWSCoffinEvents",query:QUERY,variables:{filter:{accountIds:[ACCOUNT_ID],startDate},after}}),
    signal:AbortSignal.timeout(16000),redirect:"error"});
  if(!response.ok)throw Error("VenuePilot public API HTTP "+response.status+"; verify integration access (credentials never logged)");
  const batch=parsePage(await response.json());
  for(const item of batch.raw){
   const id=providerId(item?.id);
   if(!id){unidentified.push(toEvent(item));continue;}
   const v=item.venue||{}, key=JSON.stringify([item.name,item.slug,item.startTime,item.doorTime,item.canceled,item.ticketsUrl,v.name,v.street1,v.city,v.state,v.timezone]);
   const prior=byId.get(id);
   if(!prior)byId.set(id,{item,key,conflict:false});
   else if(prior.key!==key)prior.conflict=true;
  }
  if(!batch.hasNext){complete=true;break;}
  if(typeof batch.next!=="string"||!batch.next.trim()||cursors.has(batch.next))throw Error("VenuePilot pagination cursor missing or repeated");
  after=batch.next;cursors.add(after);
 }
 if(!complete)throw Error("VenuePilot event pagination exceeds bounded 240-event window; adapter needs review");
 const entries=[...byId.values()].sort((a,b)=>String(a.item.startTime||"").localeCompare(String(b.item.startTime||"")));
 const results=entries.map(({item,conflict})=>conflict?{hold:"Conflicting records for one VenuePilot event ID",title:String(item.name||"").slice(0,280)}:toEvent(item));
 const needs=results.map((row,i)=>({row,i})).filter(({row})=>row.detailCandidate);
 for(const {row,i} of needs.slice(DETAIL_LIMIT)){
  results[i]={hold:"Public detail check cap reached; nearer records prioritized",title:row.title,date:row.date,url:row.detailCandidate};
 }
 for(let offset=0;offset<Math.min(needs.length,DETAIL_LIMIT);offset+=4){
  await Promise.all(needs.slice(offset,Math.min(offset+4,DETAIL_LIMIT)).map(async({row,i})=>{
   const item=entries[i].item,url=row.detailCandidate;
   let reason;
   try{
    const response=await detailRequest(url,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},
     redirect:"error",signal:AbortSignal.timeout(10000)});
    if(!response.ok)reason="HTTP "+(Number.isInteger(response.status)?response.status:"unknown");
    else reason=publicPageFailure(await response.text(),item,url);
    if(reason===null){results[i]=toEvent(item,url);return;}
   }catch(e){reason=/timeout|abort/i.test(String(e?.name||""))?"request timeout":"request failed or redirect rejected";}
   results[i]={hold:"Event-specific public page did not corroborate VenuePilot title, Portland room and local start: "+reason,title:row.title,date:row.date,url};
  }));
 }
 return [...results,...unidentified];
}
module.exports={ACCOUNT_ID,ENDPOINT,QUERY,SOURCE_CALENDAR,providerId,primaryTicketUrl,slugPage,publicPageMatches,publicPageFailure,toEvent,parsePage,fetchCoffinEvents};
