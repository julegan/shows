#!/usr/bin/env node
"use strict";
// Review-only artwork collection. Only fetch known public, event-specific source pages.
const fs = require("node:fs");
const path = require("node:path");
const {artworkCandidate,eventArtworkFromHtml} = require("./priority-importers");
const root = path.resolve(__dirname,"..");
const eventsFile = path.join(root,"events.js");
const reportFile = path.join(root,"discovery/artwork-backfill-review.md");

// Explicit source/venue pairing prevents a listing for another room or venue
// from silently becoming evidence for a SHOWS event.
const permitted = [
 {host:"www.twilightcafeandbar.com",route:/^\/event\/\d+\/[^/]+\/?$/i,venues:["Twilight Cafe and Bar"]},
 {host:"twilightcafeandbar.com",route:/^\/event\/\d+\/[^/]+\/?$/i,venues:["Twilight Cafe and Bar"]},
 {host:"www.startheaterportland.com",route:/^\/tm-event\/[^/]+\/?$/i,venues:["Star Theater"]},
 {host:"www.danteslive.com",route:/^\/tm-event\/[^/]+\/?$/i,venues:["Dante's"]},
 {host:"hawthornetheatre.com",route:/^\/event\/[^/]+\/hawthorne-theatre\/portland-oregon\/?$/i,venues:["Hawthorne Theatre"]},
 {host:"hawthornetheatre.com",route:/^\/event\/[^/]+\/hawthorne-lounge\/portland-oregon\/?$/i,venues:["Hawthorne Lounge"]},
 {host:"wonderballroom.com",route:/^\/event\/[^/]+\/wonder-ballroom\/portland-oregon\/?$/i,venues:["Wonder Ballroom"]},
 {host:"roselandpdx.com",route:/^\/event\/[^/]+\/roseland-theater\/portland-oregon\/?$/i,venues:["Roseland Theater"]},
 {host:"www.mcmenamins.com",route:/^\/events\/\d+-[^/]+\/?$/i,venues:["Crystal Ballroom"]},
 {host:"app.opendate.io",route:/^\/e\/[^/]+\/?$/i,venues:["Turn! Turn! Turn!","The Off Beat"]},
 {host:"calendar.friendsofnoise.org",route:/^\/shows\/[^/]+-\d+\/?$/i,venues:["The Off Beat"]},
 {host:"www.nofunportland.com",route:/^\/events\/[^/]+\/?$/i,venues:["No Fun"]},
 {host:"tickets.venuepilot.com",route:/^\/e\/[^/]+-the-coffin-portland-[a-z0-9]+\/?$/i,venues:["The Coffin Club"]},
 {host:"aftontickets.com",route:/^\/event\/buyticket\/[a-z0-9]+\/?$/i,venues:["High Limit Room"]},
 {host:"www.treetix.com",route:/^\/event$/,venues:["High Water Mark Lounge"]},
 {host:"www.treetix.com",route:/^\/event\/[1-9]\d{0,11}\/highwatermark\/?$/,venues:["High Water Mark Lounge"]},
 {host:"www.rosequarter.com",route:/^\/calendar-events\/[^/]+\/?$/i,venues:["Moda Center"]}
];
const venuePriority = ["Black Water","High Water Mark Lounge","Twilight Cafe and Bar",
 "The Coffin Club","Star Theater","Dante's","Hawthorne Theatre","Hawthorne Lounge",
 "Wonder Ballroom","Roseland Theater","Crystal Ballroom","Turn! Turn! Turn!",
 "High Limit Room","Moda Center","No Fun"];
const priority = name => {const i=venuePriority.indexOf(name);return i<0?999:i;};
function supportedUrl(raw,venue) {
 try {
  const u=new URL(raw);
  if(u.protocol!=="https:"||u.username||u.password||u.hash)return null;
  // Ticket platform adds a known tracking hint; remove it before fetching.
  if(u.hostname==="tickets.venuepilot.com" && u.searchParams.get("direct")==="true" &&
      [...u.searchParams.keys()].length===1)u.search="";
  if(u.hostname==="www.treetix.com" && u.port)return null;
  const treetix=u.hostname==="www.treetix.com" && u.pathname==="/event" &&
      /^\d+$/.test(u.searchParams.get("id")||"") &&
      u.searchParams.get("cal")==="highwatermark" && [...u.searchParams.keys()].length===2;
  if(u.search&&!treetix)return null;
  if(!permitted.some(x=>u.hostname===x.host&&x.route.test(u.pathname)&&x.venues.includes(venue)))return null;
  return u.href;
 }catch(_){return null;}
}
function originalUrl(event) {
 const primary=supportedUrl(event.url,event.venue);
 if(primary||event.venue!=="High Limit Room")return primary;
 // A reviewed source record can carry the ticket page even when the public
 // listing points directly to a flyer. Don't crawl generic or ambiguous links.
 const urls=[...new Set((Array.isArray(event.sources)?event.sources:[])
  .filter(s=>s?.kind==="official-ticketing")
  .map(s=>supportedUrl(s.url,event.venue))
  .filter(u=>u&&new URL(u).hostname==="aftontickets.com"))];
 return urls.length===1?urls[0]:null;
}
function pacificDay(now=new Date()) {
 const p=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
 const get=t=>p.find(x=>x.type===t).value;
 return get("year")+"-"+get("month")+"-"+get("day");
}
function addDays(day,offset){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isInteger(offset))throw Error("Invalid Pacific day");
 const [y,m,d]=day.split("-").map(Number),date=new Date(Date.UTC(y,m-1,d));
 if(date.toISOString().slice(0,10)!==day)throw Error("Invalid Pacific date");
 date.setUTCDate(date.getUTCDate()+offset);
 return date.toISOString().slice(0,10);
}
const byStart=(a,b)=>a.startsAt.localeCompare(b.startsAt)||priority(a.venue)-priority(b.venue)||a.id.localeCompare(b.id);
function pendingForArtwork(input,options={}){
 const today=options.today||pacificDay(),tomorrow=addDays(today,1);
 return input.filter(e=>e.startsAt?.slice(0,10)>=today&&!e.artwork&&originalUrl(e)&&
  (e.category==="Music"||e.startsAt.slice(0,10)<=tomorrow)).sort(byStart);
}
// Always examine the entire eligible today/tomorrow queue; the operating
// budget only limits the nonurgent backlog. Separate groups rotate on each run.
function planLookups(events,options={}){
 const today=options.today||pacificDay(),tomorrow=addDays(today,1),week=addDays(today,7);
 const requested=Number(options.max??200);
 const backlogBudget=Number.isFinite(requested)?Math.max(0,Math.min(250,Math.floor(requested))):200;
 const cycleNumber=Number.isFinite(Number(options.batch))?Math.max(0,Math.floor(Number(options.batch))):0;
 const nearTermTotal=events.filter(e=>e.startsAt?.slice(0,10)>=today&&e.startsAt.slice(0,10)<=tomorrow).sort(byStart);
 const urgent=nearTermTotal.filter(e=>originalUrl(e));
 const pending=pendingForArtwork(events,{today});
 const weekQueue=pending.filter(e=>e.startsAt.slice(0,10)>tomorrow&&e.startsAt.slice(0,10)<=week);
 const laterQueue=pending.filter(e=>e.startsAt.slice(0,10)>week);
 // Reserve some capacity for the future queue when this week's missing art
 // exceeds the budget, so later shows do not starve for weeks.
 let weekSlots=Math.min(weekQueue.length,laterQueue.length&&backlogBudget>=2?
  Math.max(1,Math.floor(backlogBudget*0.8)):backlogBudget);
 let laterSlots=Math.min(laterQueue.length,backlogBudget-weekSlots);
 weekSlots=Math.min(weekQueue.length,backlogBudget-laterSlots);
 const count=(xs,slots)=>slots>0&&xs.length?Math.ceil(xs.length/slots):1;
 const rotated=(xs,slots)=>slots>0&&xs.length?Array.from({length:Math.min(slots,xs.length)},(_,i)=>
  xs[(cycleNumber%count(xs,slots)*slots+i)%xs.length]):[];
 const selected=[...urgent,...rotated(weekQueue,weekSlots),...rotated(laterQueue,laterSlots)];
 const batchCount=Math.max(count(weekQueue,weekSlots),count(laterQueue,laterSlots));
 return {selected,urgent,nearTermTotal,nearTermOverflow:0,
  backlogBudget,backlogOverflow:weekQueue.length+laterQueue.length-weekSlots-laterSlots,
  weekQueue:weekQueue.length,laterQueue:laterQueue.length,requestedBatch:cycleNumber,
  batch:cycleNumber%batchCount,batchCount};
}
function clean(s) {
 return String(s||"").replace(/<[^>]*>/g," ").replace(/&(?:amp|nbsp|quot|apos);/gi," ")
  .replace(/&#(?:\d+|x[0-9a-f]+);/gi," ").normalize("NFKD")
  .replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
}
function titleEvidence(html) {
 const titles=[];
 for(const m of String(html).matchAll(/<(?:title|h1)\b[^>]*>([\s\S]*?)<\/(?:title|h1)>/gi))titles.push(m[1]);
 for(const m of String(html).matchAll(/<meta\b[^>]*>/gi)){
  const attrs=Object.fromEntries([...m[0].matchAll(/([A-Za-z:-]+)\s*=\s*["']([^"']*)["']/g)].map(x=>[x[1].toLowerCase(),x[2]]));
  if(["og:title","twitter:title"].includes((attrs.property||attrs.name||"").toLowerCase()))titles.push(attrs.content);
 }
 for(const m of String(html).matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  try {
   const json=JSON.parse(m[1]);
   const nodes=Array.isArray(json)?json:[json];
   for(const node of nodes.flatMap(x=>Array.isArray(x["@graph"])?x["@graph"]:[x])){
    if(/Event$/.test(String(node?.["@type"]||""))&&node.name)titles.push(node.name);
   }
  }catch(_){}
 }
 return titles.map(clean).filter(Boolean);
}
function titleMatches(html,event) {
 const candidates=titleEvidence(html);
 const stop=new Set(["the","and","with","live","show","tour","presents","present","guest",
  "guests","feat","featuring","night","at","plus","for","from","w","a","of"]);
 const tokens=clean(event.title).split(" ").filter(x=>x.length>=4&&!stop.has(x)).slice(0,6);
 // Source pages are linked to specific events. Require at least one distinctive
 // headliner/title token in event-specific title evidence (not the full site body).
 return !!tokens.length&&candidates.some(title=>tokens.some(token=>title.split(" ").includes(token)));
}
function aftonArtwork(html,url,event) {
 const tokens=[...new Set(clean(event.title).split(" ").filter(t=>t.length>=4&&!["with","live","show","tour","room","high","limit","the"].includes(t)))];
 if(tokens.length<2)return {outcome:"TITLE_NOT_VERIFIED"};
 const rows=[];
 for(const m of String(html).matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  try{
   const data=JSON.parse(m[1]);
   for(const entry of Array.isArray(data)?data:[data]){
    for(const item of Array.isArray(entry?.["@graph"])?entry["@graph"]:[entry]){
     if(!/Event$/.test(String(item?.["@type"]||"")))continue;
     const date=String(item.startDate||"");
     if(!/(?:Z|[+-]\d{2}:\d{2})$/i.test(date)||!Number.isFinite(Date.parse(date))||
       pacificDay(new Date(date))!==event.startsAt?.slice(0,10))continue;
     if(clean(item.location?.name)!=="high limit room"||clean(item.location?.address?.addressLocality)!=="portland"||
       !/^(?:or|oregon)$/.test(clean(item.location?.address?.addressRegion)))continue;
     const words=new Set(clean(item.name).split(" "));
     if(tokens.filter(t=>words.has(t)).length<2)continue;
     rows.push(item);
    }
   }
  }catch(_){}
 }
 if(rows.length!==1)return {outcome:"AFTON_EVENT_NOT_CORROBORATED"};
 const item=rows[0];
 if(!/(?:^|\/)EventScheduled$/.test(String(item.eventStatus||"")))return {outcome:"SOURCE_STATUS_REVIEW"};
 if(event.artwork)return {outcome:"SOURCE_TITLE_TOKEN_MATCH"};
 const img=(Array.isArray(item.image)?item.image:[item.image]).flatMap(value=>{
  const candidate=artworkCandidate(value,url);
  if(!candidate)return [];
  const parsed=new URL(candidate);
  return parsed.hostname==="cdn2.aftontickets.com"&&parsed.pathname.startsWith("/event_images/")?[candidate]:[];
 })[0];
 return img?{outcome:"PROPOSED",artwork:{url:img,sourceUrl:url,origin:"official-event-page",credit:"High Limit Room via Afton Tickets",usageApproved:null}}:
  {outcome:"NO_EVENT_IMAGE"};
}
function reason(error) {
 const s=String(error?.message||error||"Fetch failed");
 if(/^HTTP \d+/.test(s))return s.replace(" ","_");
 if(/redirect/i.test(s))return "REDIRECT_BLOCKED";
 if(/timed?out|abort/i.test(s))return "TIMEOUT";
 return "FETCH_ERROR";
}
function summarize(events,today,eligible) {
 const music=events.filter(e=>e.category==="Music"&&e.startsAt.slice(0,10)>=today);
 const missing=music.filter(e=>!e.artwork);
 const supported=missing.filter(e=>originalUrl(e));
 const counts=new Map();
 for(const e of missing){
  const key=e.venue;
  if(!counts.has(key))counts.set(key,{venue:key,missing:0,eligible:0});
  counts.get(key).missing++;
  if(originalUrl(e))counts.get(key).eligible++;
 }
 return {music:music.length,withArt:music.length-missing.length,missing:missing.length,
  eligible:supported.length,unsupported:missing.length-supported.length,
  venues:[...counts.values()].sort((a,b)=>b.missing-a.missing||a.venue.localeCompare(b.venue))};
}
function markdownRow(s){return String(s||"").replace(/\|/g,"/").replace(/\r?\n/g," ");}
async function main(){
 const original=fs.readFileSync(eventsFile,"utf8");
 const match=original.match(/window\.SHOWS_EVENTS\s*=\s*(\[[\s\S]*?\]);\s*$/);
 if(!match)throw Error("Cannot locate source event array");
 const events=JSON.parse(match[1]);
 const today=pacificDay();
 const pending=pendingForArtwork(events,{today});
 const baseline=summarize(events,today,pending);
 const max=Math.max(0,Math.min(250,Number(process.env.MAX_ARTWORK_LOOKUPS??200)||0));
 const manualBatch=process.env.ARTWORK_BATCH_MODE==="manual";
 const runAttempt=manualBatch?0:Math.max(0,Math.floor(Number(process.env.ARTWORK_RUN_ATTEMPT||1))-1);
 const requestedBatch=Math.max(0,Math.floor(Number(process.env.ARTWORK_BATCH)||0))+runAttempt;
 const plan=planLookups(events,{today,max,batch:requestedBatch});
 const {batch,batchCount}=plan,batchEvents=plan.selected;
 const failures=[],successes=[],nearTermChecks=[];
 const count=new Map();
 const cache=new Map();
 const tally=(key)=>count.set(key,(count.get(key)||0)+1);
 // Limit to four simultaneous requests, and no concurrent calls to the same
 // source host. Deduplicate repeat source URLs and keep event-level evidence.
 // A small pause between rounds avoids hammering one site's event pages.
 const byHost=new Map();
 for(const e of batchEvents){
  const host=new URL(originalUrl(e)).hostname;
  if(!byHost.has(host))byHost.set(host,[]);
  byHost.get(host).push(e);
 }
 const processEvent=async e=>{
  const url=originalUrl(e);
  let outcome="UNKNOWN",artwork=null;
  try {
   if(!cache.has(url)){
    const response=await fetch(url,{headers:{Accept:"text/html","User-Agent":"SHOWS-artwork-review/0.2"},
     signal:AbortSignal.timeout(14000),redirect:"error"});
    if(!response.ok)throw Error("HTTP "+response.status);
    const body=await response.text();
    if(body.length>1000000)throw Error("Page too large");
    cache.set(url,body);
   }
   const html=cache.get(url);
   if(new URL(url).hostname==="aftontickets.com"&&url!==supportedUrl(e.url,e.venue)){
    ({outcome,artwork}=aftonArtwork(html,url,e));
   }else if(!titleMatches(html,e))outcome="TITLE_NOT_VERIFIED";
   else if(titleEvidence(html).some(t=>/\b(?:cancelled|canceled|postponed|rescheduled|moved)\b/i.test(t)))
     outcome="SOURCE_STATUS_REVIEW";
   else if(e.artwork)outcome="SOURCE_TITLE_TOKEN_MATCH";
   else {
    artwork=eventArtworkFromHtml(html,url,e.title);
    outcome=artwork?"PROPOSED":"NO_EVENT_IMAGE";
   }
  }catch(error){outcome=reason(error);}
  tally(outcome);
  if(e.startsAt.slice(0,10)<=addDays(today,1))nearTermChecks.push({event:e,reason:outcome});
  if(artwork&&!e.artwork){e.artwork=artwork;successes.push({event:e,artwork});}
  else if(outcome!=="SOURCE_TITLE_TOKEN_MATCH")failures.push({event:e,reason:outcome});
 };
 while(byHost.size){
  const round=[...byHost].slice(0,4);
  for(const [host] of round){
   const q=byHost.get(host),e=q.shift();
   byHost.delete(host);
   if(q.length)byHost.set(host,q);
   round.find(x=>x[0]===host)[1]=e;
  }
  await Promise.all(round.map(([,e])=>processEvent(e)));
  if(byHost.size)await new Promise(resolve=>setTimeout(resolve,250));
 }
 if(successes.length){
  const prefix=original.slice(0,match.index);
  fs.writeFileSync(eventsFile,prefix+"window.SHOWS_EVENTS = "+JSON.stringify(events,null,2)+";\n");
 }
 const report=[
  "# SHOWS artwork backfill — review report","",
  "Generated "+new Date().toISOString()+"; Portland date: "+today+". This workflow does not publish images.",
  "Image URLs must be reviewed for event identity, attribution, suitability and usage terms before approval. No files are mirrored.","",
  "## Outcome","",
  "- Upcoming music listings: **"+baseline.music+"**",
  "- Already have image references: **"+baseline.withArt+"**",
  "- Missing artwork: **"+baseline.missing+"**",
  "- Missing listings with supported individual source pages: **"+baseline.eligible+"**",
  "- Missing listings needing another source or individual permalink: **"+baseline.unsupported+"**",
  "- Highest priority: **"+today+" and "+addDays(today,1)+"** (all event types, including unknown)",
  "- Near-term events: **"+plan.nearTermTotal.length+"**; eligible source pages: **"+plan.urgent.length+"**",
  "- Near-term eligible source rechecks this run: **"+nearTermChecks.length+"** of **"+plan.urgent.length+"** (never truncated by the backlog budget)",
  "- Missing music artwork beyond tomorrow: **"+plan.weekQueue+"** in coming week, **"+plan.laterQueue+"** beyond",
  "- Rotating older-art batch: **"+batch+"** of **"+(batchCount-1)+"** (requested "+requestedBatch+"; backlog budget "+max+"; total requests include all eligible today/tomorrow)",
  "- Missing older-art entries not examined in this run: **"+plan.backlogOverflow+"** (distributed across subsequent runs)",
  "- Total original event-page requests attempted: **"+batchEvents.length+"**; artwork proposed: **"+successes.length+"**; other responses: **"+failures.length+"**","",
  "## Today and tomorrow — original-source freshness checks","",
  "A source title match confirms the linked page still mentions this bill; it does NOT independently reverify every date, clock, room, admission or cancellation. Keep prior sourceCheckedAt dates unless those details have been individually corroborated.","",
  "| Event and venue | Previously checked | Current source-page result | Original URL |",
  "| --- | --- | --- | --- |",
  ...nearTermChecks.sort((a,b)=>byStart(a.event,b.event)).map(x=>"| "+
   markdownRow(x.event.title)+" ("+markdownRow(x.event.venue)+") | "+
   (x.event.sourceCheckedAt||"Unknown")+" | "+x.reason+" | "+x.event.url+" |"),
  ...plan.nearTermTotal.filter(e=>!originalUrl(e)).slice(0,35).map(e=>"| "+
   markdownRow(e.title)+" ("+markdownRow(e.venue)+") | "+
   (e.sourceCheckedAt||"Unknown")+" | Source URL not eligible for original-page recheck | "+e.url+" |"),
  "",
  "## Event-specific original-page check outcomes","",
  ...(count.size?[...count].sort((a,b)=>b[1]-a[1]).map(([key,n])=>"- "+key+": "+n):["- No eligible pages in this batch. Try a different batch, or extend approved event-specific sources."]),
  "",
  "## Missing music artwork by venue","",
  "| Venue | Missing | Eligible individual pages |",
  "| --- | ---: | ---: |",
  ...baseline.venues.map(x=>"| "+markdownRow(x.venue)+" | "+x.missing+" | "+x.eligible+" |"),
  "",
  "## Proposed source-linked artwork","",
  ...(successes.length?successes.map(x=>"- **"+markdownRow(x.event.title)+"** ("+x.event.venue+"): "+x.artwork.sourceUrl+" — image: "+x.artwork.url):
    ["No new verified images proposed in this batch. The action completed successfully but created no PR."]),
  "",
  "## Unsupported or unavailable source pages","",
  ...failures.map(x=>"- "+markdownRow(x.event.title)+" ("+x.event.venue+") — "+x.reason+" — "+x.event.url),
  "",
  "## Next steps","",
  "1. Every run checks **all eligible** today/tomorrow source pages before older candidates, even those already illustrated. A match does not prove date or time accuracy.",
  "2. Source-backed poster proposals are sent to review, not automatically published. Do not replace an event flyer with a generic venue photo.",
  "3. Older missing-art events are scanned by date tier with a larger operational budget (default 200, maximum 250) that does **not** constrain near-term rechecks. Runs rotate through any remaining backlog.",
  "4. Missing original event URLs and unmatched page titles remain explicit gaps, not invented show details.",
  "5. Once the event day passes, its expired poster is not prioritized for new artwork."

 ];
 fs.mkdirSync(path.dirname(reportFile),{recursive:true});
 fs.writeFileSync(reportFile,report.join("\n")+"\n");
 console.log(JSON.stringify({today,batch,batchCount,attempted:batchEvents.length,proposed:successes.length,
  missing:baseline.missing,eligible:baseline.eligible,unsupported:baseline.unsupported,
  nearTerm:plan.nearTermTotal.length,nearTermEligible:plan.urgent.length,
  nearTermChecked:nearTermChecks.length,nearTermOverflow:plan.nearTermOverflow,
  backlogBudget:plan.backlogBudget,backlogOverflow:plan.backlogOverflow,
  reasons:Object.fromEntries(count)},null,2));
}
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1;});
module.exports={originalUrl,pendingForArtwork,planLookups,addDays,pacificDay,titleEvidence,titleMatches,summarize,aftonArtwork};
