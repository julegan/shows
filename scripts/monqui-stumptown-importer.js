"use strict";
// Public original event rosters and detail pages only. No AXS API, credentials,
// undocumented feeds, checkout requests or guessed ticket IDs.
const {clean,clockText,dateFor}=require("./alberta-rose-importer");
const {wallToPacific}=require("./priority-importers");
const {resolve:resolveVenue,key}=require("./venue-location");
const {DetailBatchError}=require("./source-diagnostics");
const MONQUI="https://monqui.com",MONQUI_CALENDAR=MONQUI+"/venues/oregon/";
const AXS="https://www.axs.com",AXS_PATH="/venues/135169/stumptown-music-hall-portland-tickets";
const AXS_CALENDAR=AXS+AXS_PATH+"?staticDetails=staticDetails";
const ROOM="Stumptown Music Hall",ADDRESS="1310 NE 9th Avenue, Portland, OR 97232";
const dateRX=/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat),?\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\b/i;
const dateFull=/\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),?\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})\b/i;
const months=["January","February","March","April","May","June","July","August","September","October","November","December"];
const status=/\b(?:canceled|cancelled|postponed|rescheduled|moved to)\b/i;
const packageTitle=/\b(?:VIP upgrade|ticket add-on|parking pass|upgrade only|(?:multi|\d+)[-– ]show package)\b/i;
const norm=s=>key(clean(s,400));
const strip=s=>String(s||"").replace(/<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi," ");
const attrs=s=>Object.fromEntries([...s.matchAll(/([\w:-]+)\s*=\s*["']([^"']*)["']/g)].map(m=>[m[1].toLowerCase(),clean(m[2],1600)]));
const links=s=>[...s.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)].map(m=>({url:attrs(m[1]).href,label:clean(m[2],300),attrs:attrs(m[1])})).filter(a=>a.url);
const classes=(s,tag,cls)=>[...s.matchAll(new RegExp("<"+tag+"\\b([^>]*)>([\\s\\S]*?)<\\/"+tag+"\\s*>","gi"))].filter(m=>(attrs(m[1]).class||"").split(/\s+/).includes(cls));
function monquiEventUrl(raw,portlandOnly=true){
 try{const u=new URL(raw,MONQUI);if(u.origin!==MONQUI||u.username||u.password||u.search||u.hash)return null;
 const m=/^\/event\/[a-z0-9][a-z0-9%\-]{0,220}\/([a-z0-9-]+)\/([a-z0-9-]+-oregon)\/$/i.exec(u.pathname);
 return m&&/^[\p{L}\p{N}-]+$/u.test(decodeURIComponent(u.pathname.split("/")[2]))&&(!portlandOnly||m[2]==="portland-oregon")?u.href:null;}catch(_){return null;}
}
function axsEvent(raw){
 try{const u=new URL(raw,AXS);if(u.origin!==AXS||u.username||u.password||u.hash||[...u.searchParams.keys()].some(k=>k!=="skin")||(u.search&&u.searchParams.get("skin")!=="stumptown"))return null;
 const m=/^\/events\/([1-9]\d{4,10})(?:\/[a-z0-9-]+)?\/?$/i.exec(u.pathname);return m?{id:m[1],url:u.origin+u.pathname.replace(/\/$/,"")}:null;}catch(_){return null;}
}
function ticket(raw){
 const a=axsEvent(raw);if(a)return {...a,provider:"axs"};
 try{const u=new URL(raw);if(u.origin!=="https://www.etix.com"||u.username||u.password||u.hash||[...u.searchParams.keys()].some(k=>k!=="partner_id"))return null;
 const m=/^\/ticket\/p\/(\d{5,12})\/[a-z0-9%\-]+\/?$/i.exec(u.pathname);return m?{provider:"etix",id:m[1],url:u.origin+u.pathname}:null;}catch(_){return null;}
}
function ldEvents(html){
 const all=[];for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(attrs(m[1]).type!=="application/ld+json")continue;
  try{const p=JSON.parse(m[2]);for(const e of Array.isArray(p)?p:p["@graph"]||[p])if(["Event","MusicEvent","ComedyEvent"].includes(e["@type"]))all.push(e);}catch(_){}
 }return all;
}
function parseMonquiRoster(html){
 if(typeof html!=="string"||html.length>3000000||!/<title>[^<]*Oregon\s*\|\s*Monqui Presents/i.test(html))throw Error("Monqui Oregon public calendar identity/schema failed");
 const markers=[...html.matchAll(/<div\b[^>]*class\s*=\s*["'][^"']*\brhpSingleEvent\b[^"']*["'][^>]*>/gi)];
 if(!markers.length||markers.length>300)throw Error("Monqui original roster card count invalid");
 const groups=[...html.matchAll(/<span\b[^>]*class\s*=\s*["'][^"']*rhp-events-list-separator-month[^"']*["'][^>]*>\s*<span>\s*([A-Za-z]+)\s+(20\d\d)\s*<\/span>/gi)];
 const seen=new Map();
 for(let i=0;i<markers.length;i++){
  const at=markers[i].index,end=markers[i+1]?.index??html.length;
  const block=strip(html.slice(at,end)),as=links(block),refs=[...new Set(as.map(a=>monquiEventUrl(a.url,false)).filter(Boolean))];
  // Restrict to actual card-specific event links; no city inferred from the promoter office.
  if(refs.length!==1)throw Error("Monqui card does not identify one original event permalink");
  const url=refs[0],sourceUrl=monquiEventUrl(url);
  const title=as.find(a=>a.attrs.id==="eventTitle"&&monquiEventUrl(a.url,false)===url)?.label;
  const room=as.find(a=>(a.attrs.class||"").split(/\s+/).includes("venueLink"))?.label;
  if(!sourceUrl){seen.set(url,{skip:"Original event link explicitly outside Portland",title,url});continue;}
  const group=groups.filter(g=>g.index<at).at(-1),month=months.findIndex(m=>m.toLowerCase()===group?.[1].toLowerCase())+1;
  const dated=classes(block,"div","eventDateListTop")[0]||block.match(/<div[^>]*id=["']eventDate["'][^>]*>([\s\S]*?)<\/div>/i);
  const dm=dateRX.exec(clean(dated?.[2]||dated?.[1]||"",100));
  const y=Number(group?.[2]),clock=clockText(clean(block,4500).match(/\bShow:\s*\d{1,2}(?::\d\d)?\s*[ap]m(?:\s*\/\s*)?(?:\s*Doors:\s*\d{1,2}(?::\d\d)?\s*[ap]m)?/i)?.[0]);
  const day=dm&&month&&months[month-1].slice(0,3).toLowerCase()===dm[2].toLowerCase()?dateFor(month,y,dm[3],dm[1],clock.show||"00:00",clock.doors):null;
  const date=day?new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(day)):null;
  const tickets=[...new Map(as.map(a=>ticket(a.url)).filter(Boolean).map(t=>[t.provider+":"+t.id,t])).values()];
  let row={title,url,fullUrl:url,room,date,calendarShow:clock.show,calendarDoors:clock.doors,ticket:tickets.length===1?tickets[0]:null};
  if(!title||!room||!date||clock.conflicting||!clock.show||tickets.length>1)row={...row,hold:"Original Monqui card missing unique bill, venue, date, show clock or ticket identity"};
  if(packageTitle.test(title||""))row={...row,skip:"Ticket add-on, not a separate performance"};
  if(status.test(title||""))row={...row,hold:"Original Monqui card has status change"};
  if(seen.has(url)){const old=seen.get(url);if(old.title!==row.title||old.date!==row.date||old.room!==row.room)seen.set(url,{...row,hold:"Repeated Monqui permalink has conflicting date/bill/room"});}
  else seen.set(url,row);
 }
 return [...seen.values()];
}
function dateAt(start){return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(start));}
function timeAt(start){return new Intl.DateTimeFormat("en-GB",{timeZone:"America/Los_Angeles",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(start));}
function instant(s){
 if(typeof s!=="string"||!/^20\d\d-\d\d-\d\dT\d\d:\d\d(?::\d\d)?-0[78]:?00$/.test(s))return null;
 const d=new Date(s);return Number.isFinite(+d)&&dateAt(d)===s.slice(0,10)&&timeAt(d)===s.slice(11,16)?d.toISOString():null;
}
function parseMonquiDetail(html,row){
 const hold=reason=>({hold:reason,title:row.title,url:row.url,date:row.date,venue:row.room});
 const schema=ldEvents(html).filter(e=>monquiEventUrl(e.url)===row.url);
 if(schema.length!==1)return hold("Monqui detail missing one matching original event schema");
 const e=schema[0],h=strip(html),title=clean(h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]),start=instant(e.startDate);
 const a=typeof e.location?.address==="string"?clean(e.location.address,400):"";
 const m=/^(.+?),\s*Portland,\s*(?:Oregon|OR)(?:\s+(97\d{3}))?\s*$/i.exec(a);
 const loc=m&&resolveVenue({name:e.location.name,city:"Portland",state:"OR",street:m[1],postalCode:m[2]});
 if(m&&!loc)return hold("Original Monqui address conflicts with the registered Portland room: "+a);
 const detailDate=dateFull.exec(clean(h.match(/<span\b[^>]*class\s*=\s*["'][^"']*\beventStDate\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]));
 const show=clockText(clean(h,120000).match(/\bShow:\s*\d{1,2}(?::\d\d)?\s*[ap]m(?:\s*Doors:\s*\d{1,2}(?::\d\d)?\s*[ap]m)?/i)?.[0]);
 const direct=ticket(e.offers?.url);
 if(!start||!loc||norm(title)!==norm(e.name)||norm(title)!==norm(row.title)||norm(e.location?.name)!==norm(row.room)||dateAt(start)!==row.date||
    !detailDate||months.findIndex(s=>s.toLowerCase()===detailDate[2].toLowerCase())+1!==Number(row.date.slice(5,7))||Number(detailDate[3])!==Number(row.date.slice(8))||
    show.show!==row.calendarShow||timeAt(start)!==show.show||show.conflicting||
    (row.ticket&&(!direct||direct.id!==row.ticket.id||direct.provider!==row.ticket.provider))||
    status.test(title)||e.eventStatus&&e.eventStatus!=="https://schema.org/EventScheduled")
  return hold("Monqui original detail disagrees with card identity, date, clock, status, ticket or Portland venue");
 const art=typeof e.image==="string"&&/^https:\/\/monqui\.com\/wp-content\/uploads\/20\d\d\/\d\d\/[^?#]+\.(?:jpe?g|png|webp)$/i.test(e.image)?{url:e.image,sourceUrl:row.url,origin:"official-event-page",credit:"Monqui Presents original event artwork",usageApproved:null}:null;
 const age=clean(h.match(/<div\b[^>]*class\s*=\s*["'][^"']*\beventAgeRestriction\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i)?.[1]);
 return {title,fullUrl:row.url,...loc,startDate:start,verifiedOriginalShowTime:true,sourceEventType:e["@type"],sourceTicket:direct,
  ...(show.doors?{doorsDate:wallToPacific(Number(row.date.slice(0,4)),Number(row.date.slice(5,7)),Number(row.date.slice(8)),show.doors)}:{}),
  ...(age?{sourceAge:age}:{}),...(art?{artwork:art}:{}),
  timeEvidence:"Monqui's original dated roster and event detail agree on the stated SHOW clock; compare authorized ticket details where available.",
  description:"Original Monqui promoter listing.",sourceVerifiedMusic:e["@type"]==="MusicEvent"};
}
function axsPageData(html){
 const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>attrs(m[1]).id==="__NEXT_DATA__"&&attrs(m[1]).type==="application/json");
 if(scripts.length!==1)throw Error("AXS original page schema missing");return JSON.parse(scripts[0][2]).props?.pageProps;
}
function axsPageUrl(raw,page){
 try{const u=new URL(raw,AXS);if(u.origin!==AXS||u.pathname!==AXS_PATH||u.username||u.password||u.hash||u.searchParams.get("staticDetails")!=="staticDetails"||
    [...u.searchParams.keys()].some(k=>!["staticDetails","page"].includes(k))||Number(u.searchParams.get("page")||1)!==page)return null;return u.href;}catch(_){return null;}
}
function parseAxsRoster(html,page){
 const p=axsPageData(html),v=p?.discoveryVenueData,items=p?.venueEventsData?.eventItems,total=p?.venueEventsData?.totalEvents;
 if(Number(p?.venueId)!==135169||!Array.isArray(items)||items.length>300||!Number.isInteger(total)||total<1||total>300)
  throw Error("AXS venue roster schema or venue ID mismatch");
 const hrefs=links(strip(html)).map(a=>a.url),rows=[];
 for(const e of items){
  const id=String(e.id),linksFor=hrefs.map(axsEvent).filter(t=>t?.id===id);
  const url=linksFor.find(t=>/\/events\/\d+\//.test(t.url))?.url||linksFor[0]?.url;
  const date=typeof e.date==="string"&&e.date.slice(0,10),title=clean(e.headlinersText||e.title);
  if(!url||!title||!/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(e.date||"")||e.venueId!==135169||e.venueTitle!==ROOM||e.city!=="Portland"||e.state!=="OR"||e.country!=="United States")
   throw Error("AXS public event ID, link, room, title or date mismatch");
  rows.push({id,url,title,date,localClock:e.date.slice(11,16),category:e.majorCategory,hidden:e.hideEventTime||e.eventDateOnly,support:clean(e.supportingText,500)});
 }
 const next=p.nextPageUrl?axsPageUrl(p.nextPageUrl,page+1):null;
 if(p.nextPageUrl&&(!next||!hrefs.some(h=>axsPageUrl(h,page+1)===next)))throw Error("AXS next roster page not a published same-venue link");
 return {rows,total,next};
}
const styleByCategory={"Rock":"Rock","Pop":"Pop","Jazz":"Jazz","Blues":"Blues","Country":"Country","Hip Hop / Rap":"Hip-hop & rap","Hip-Hop / Rap":"Hip-hop & rap","R&B":"R&B & soul","R&B / Soul":"R&B & soul","Metal":"Metal","Electronic":"Electronic & dance","Dance / Electronic":"Electronic & dance","Folk":"Folk & bluegrass","Reggae":"Reggae & ska","Classical":"Classical & chamber"};
function performerAnchors(s){
 return links(s||"").flatMap(a=>{try{const u=new URL(a.url,AXS);return u.origin===AXS&&/^\/artists\/\d+\/[a-z0-9-]+$/i.test(u.pathname)&&!u.search&&!u.hash&&a.label?[{name:a.label,urls:[u.href]}]:[];}catch(_){return [];}});
}
function parseAxsDetail(html,row,url){
 const hold=reason=>({hold:reason,title:row.title,url:row.url,date:row.date,venue:ROOM});
 let p;try{p=axsPageData(html)?.discoveryEventData;}catch(_){return hold("AXS original detail schema unavailable");}
 const found=ldEvents(html).filter(e=>e.location?.name===ROOM);
 if(found.length!==1||!p)return hold("AXS detail does not identify exactly one event at Stumptown");
 const e=found[0],start=instant(e.startDate),v=p.venue,link=axsEvent(url);
 if(!link||link.id!==row.id||String(p.eventId)!==row.id||v?.venueId!==135169||v.title!==ROOM||v.city!=="Portland"||v.state!=="OR"||v.countryCode!=="US"||v.timeZone!=="America/Los_Angeles"||
    !/^1310 NE 9th Ave(?:nue)?$/i.test(v.address||"")||e.location.address?.addressLocality!=="Portland"||
    norm(e.name)!==norm(row.title)||norm(p.title?.headlinersText)!==norm(row.title)||!start||dateAt(start)!==row.date||timeAt(start)!==row.localClock||
    instant(p.eventDatetimeISO)!==start||row.hidden||p.eventDateOnly||p.hideEventTime||p.active!==true||p.private||p.publishStatus!==1||e.eventStatus!=="https://schema.org/EventScheduled"||packageTitle.test(row.title)||status.test(row.title))
  return hold("AXS detail disagrees with roster identity, scheduled status, Portland room or explicit local show clock");
 const performers=[...performerAnchors(p.title?.headliners),...performerAnchors(p.title?.supporting)];
 const names=new Set(performers.map(a=>norm(a.name)));
 const add=name=>{if(name&&!names.has(norm(name))){performers.push({name,urls:[]});names.add(norm(name));}};
 // The dated ticket card explicitly lists these supporting names, including
 // unlinked names. Preserve ampersands inside act names; do not split on spaces.
 const support=clean(p.title?.supportingText,500).replace(/^with\s+/i,"");
 if(support&&!names.has(norm(support))&&!performerAnchors(p.title?.supporting).length&&!support.includes(","))add(support);
 if(support.includes(","))for(const name of support.split(",").map(s=>s.trim()))add(name);
 for(const artist of Array.isArray(e.performer)?e.performer:[]){
  const name=clean(artist?.name);
  if(name.includes(",")&&name.split(",").every(n=>names.has(norm(n))))continue;
  add(name);
 }
 const primary=p.minorCategory1Label,cats=[p.majorCategory1Label,primary,p.minorCategory2Label,p.minorCategory3Label].filter(Boolean);
 const doors=typeof p.doorDatetime==="string"&&/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(p.doorDatetime)&&p.doorDatetimeZone==="America/Los_Angeles"&&p.doorDatetime.slice(0,10)===row.date
  ?wallToPacific(Number(row.date.slice(0,4)),Number(row.date.slice(5,7)),Number(row.date.slice(8)),p.doorDatetime.slice(11,16)):null;
 if(doors&&Date.parse(doors)>Date.parse(start))return hold("AXS doors clock follows show clock");
 const art=(e.image||[]).find(u=>typeof u==="string"&&/^https:\/\/images\.discovery-prod\.axs\.com\/20\d\d\/\d\d\/[^?#]+\.(?:jpe?g|png|webp)$/i.test(u));
 return {title:row.title,fullUrl:link.url,venue:ROOM,address:ADDRESS,neighborhood:"Lloyd District",startDate:start,verifiedOriginalShowTime:true,
  sourceTicket:{provider:"axs",id:link.id,url:link.url},sourceAge:clean(p.age,100),sourcePerformers:performers,sourceBilling:clean(p.title?.supportingText,500),
  sourceGenre:styleByCategory[primary]||null,sourceVerifiedMusic:p.majorCategory1Label==="Music"&&row.category==="Music",categories:cats,
  ...(doors?{doorsDate:doors}:{}),...(art?{artwork:{url:art,sourceUrl:link.url,origin:"official-event-page",credit:"Authorized AXS event listing",usageApproved:null}}:{}),
  timeEvidence:"Authorized ticket event and venue roster agree on the published show clock.",
  description:"Stumptown Music Hall official ticket listing."};
}
async function get(url,request,allowedRedirect){
 const response=await request(url,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},redirect:"manual",signal:AbortSignal.timeout(22000)});
 if(allowedRedirect&&[301,302,307,308].includes(response.status)){
  const next=allowedRedirect(response.headers.get("location"));if(!next)throw Error("Unapproved event redirect");
  return get(next,request);
 }
 if(!response.ok||!response.headers.get("content-type")?.includes("text/html"))throw Error("Original page HTTP "+response.status);
 const body=await response.text();if(body.length>3000000)throw Error("Original event page oversized");return {body,url:response.url||url};
}
async function detailBatch(rows,fn,label){
 const out=[];let blocked=null;
 for(let i=0;i<rows.length;i+=4){
  const group=rows.slice(i,i+4);
  if(blocked){out.push(...group.map(r=>r.hold||r.skip?r:{hold:"Remaining details not requested after provider access restriction: "+blocked,title:r.title,url:r.url,date:r.date,venue:r.room||ROOM}));continue;}
  out.push(...await Promise.all(group.map(async r=>{
   if(r.hold||r.skip)return r;try{return await fn(r);}catch(e){if(/\b(?:401|403|429)\b/.test(e.message))blocked=e.message;
    return {hold:"Original detail unavailable: "+e.message,title:r.title,url:r.url,date:r.date,venue:r.room||ROOM};}
  })));
 }
 if(!out.some(r=>r.startDate))throw new DetailBatchError(label+" did not verify any dated performance",out);
 if(blocked||out.some(r=>r.hold&&/detail unavailable|not requested after/.test(r.hold)))out.partialError=label+" partial original-detail coverage: "+(blocked||"one or more detail fetches failed");
 return out;
}
async function fetchMonqui(src,request=fetch){
 if(src.id!=="monqui-presents"||src.adapter!=="monqui-promoter-html"||src.url!==MONQUI_CALENDAR||src.baseUrl!==MONQUI)throw Error("Unapproved Monqui source");
 const rows=parseMonquiRoster((await get(src.url,request)).body);
 return detailBatch(rows,async row=>parseMonquiDetail((await get(row.url,request)).body,row),"Monqui");
}
async function fetchStumptown(src,request=fetch){
 if(src.id!=="stumptown-music-hall"||src.adapter!=="stumptown-axs-html"||src.url!==AXS_CALENDAR||src.baseUrl!==AXS)throw Error("Unapproved Stumptown ticket roster");
 const seen=new Map();let url=src.url,total=null,page=1;
 while(url&&page<=30){const p=parseAxsRoster((await get(url,request)).body,page);
  if(total!==null&&total!==p.total)throw Error("AXS roster total changed during pagination");total=p.total;
  for(const r of p.rows){const old=seen.get(r.id);if(old&&(old.date!==r.date||old.title!==r.title||old.localClock!==r.localClock))throw Error("AXS repeated ID conflicts across pages");seen.set(r.id,r);}
  url=p.next;page++;
 }
 if(url||seen.size!==total)throw Error("AXS published roster pagination incomplete: "+seen.size+"/"+total);
 return detailBatch([...seen.values()],async r=>{const result=await get(r.url,request,raw=>{const a=axsEvent(raw);return a?.id===r.id?a.url:null;});return parseAxsDetail(result.body,r,result.url);},"Stumptown AXS");
}
module.exports={MONQUI,MONQUI_CALENDAR,AXS,AXS_CALENDAR,monquiEventUrl,axsEvent,ticket,parseMonquiRoster,parseMonquiDetail,parseAxsRoster,parseAxsDetail,fetchMonqui,fetchStumptown};
