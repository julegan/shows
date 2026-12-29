#!/usr/bin/env node
"use strict";
/* Portland independent MUSIC and DIY scene source SCOUT, not an event importer.
 * Only curated HTTPS seed pages are fetched. Discovered links are NOT fetched,
 * claimed to be events, or used to copy images or infer event dates.
 */
const fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"..");
const seeds=require("../discovery/scene-scout-seeds.json");
const sourceRegistry=require("../discovery/sources.json");
const venueRegistry=require("../discovery/venues.json");
const laurelthirst=require("./laurelthirst-calendar-review");
const datedVenues=require("./dated-venue-calendar-review");
const datedParser=url=>url===laurelthirst.HOME?laurelthirst:datedVenues.parser(url);
const datedUrl=url=>laurelthirst.occurrenceUrl(url)||datedVenues.parser(datedVenues.BLUE).occurrenceUrl(url)||datedVenues.parser(datedVenues.HAVALINA).occurrenceUrl(url)||datedVenues.parser(datedVenues.HOSTEL).occurrenceUrl(url);
const MAX_REGISTRY_PAGES=20;
const EVENT_RX=/\b(?:event|market|bazaar|fair|festival|fest|show|showcase|concert|gig|tickets?|live[\s-]?music|open[\s-]?mic|cypher|beat[\s-]?battle|listening[\s-]?party|pop[\s-]?up|holiday|calendar|vendors?|exhibition|makers?)\b/i;
const SCENE_RX=/\b(?:goth(?:ic)?|darkwave|punk|hardcore|metal|indie|independent|zines?|small.press|oddities|oddity|curiosities|peculiar|occult|witch(?:y)?|spooky|horror|weird|diy|queer|lgbtq|vintage|flea|record|vinyl|makers?|arts?|comics?|nerdy?|geeks?|book(?:s)?|media|hip[\s-]?hop|rap(?:pers?|ping)?|r\s*&\s*b|rnb|neo[\s-]?soul|soul)\b/i;
const STRONG_RX=/\b(?:goth(?:ic)?|darkwave|punk|hardcore|metal|indie|independent|zines?|small.press|oddities|oddity|curiosities|peculiar|occult|witch(?:y)?|spooky|horror|weird|diy|queer|lgbtq|vintage|flea|record|vinyl|comics?|nerdy?|geeks?|book(?:s)?|media|hip[\s-]?hop|rap(?:pers?|ping)?|r\s*&\s*b|rnb|neo[\s-]?soul|soul)\b/i;
const CONCERT_RX=/\b(?:concert|gig|live[\s-]?music|live[\s-]?band|live[\s-]?performance|music[\s-]?show|recital|symphony|orchestra|chamber[\s-]?music|opera|tour[\s-]?dates?)\b/i;
const MUSIC_RX=/\b(?:jazz|blues|hip[\s-]?hop|rap(?:pers?|ping)?|emcees?|boom[\s-]?bap|r\s*&\s*b|rnb|soul|neo[\s-]?soul|funk|disco|afrobeat|folk|acoustic|bluegrass|americana|country|reggae|ska|world[\s-]?music|electronic|techno|ambient|house[\s-]?music|pop|rock|concert|gig|live[\s-]?music|band|artist|tickets?)\b/i;
// Explicit music-style labels are sufficient scene evidence for secondary discovery.
// Avoid generic words such as "house", "world", "roots", or "experimental" alone.
const STYLE_RX=/\b(?:classical[\s-]?music|chamber[\s-]?music|orchestral[\s-]?music|rock[\s-]?music|pop[\s-]?music|indie[\s-]?pop|power[\s-]?pop|k-pop|j-pop|country[\s-]?music|jazz|blues|funk|soul|neo[\s-]?soul|gospel|afrobeat|afro[\s-]?fusion|highlife|soukous|cumbia|salsa|bachata|reggae|dub|ska|bluegrass|americana|folk[\s-]?music|folk[\s-]?concert|traditional[\s-]?music|global[\s-]?music|world[\s-]?music|electronic[\s-]?music|experimental[\s-]?music|noise[\s-]?music|ambient[\s-]?music|techno|drum[\s-]?(?:and|&)\s*bass|dnb|jungle[\s-]?music|breakcore|footwork[\s-]?music)\b/i;
const RUNWAY_RX=/\b(?:fashion[\s-]+(?:show|week|presentation)|runway|catwalk|collection[\s-]+(?:showcase|presentation))\b/i;
const NON_RUNWAY_RX=/\b(?:apply|application|audition|casting|call\s+for|designer\s+package|vendor|class(?:es)?|workshop|sale|market|shopping|boutique|after[\s-]*party|recap|profile|portfolio|sponsor|press|volunteering)\b/i;
const FALSE_URL=/\.(?:jpg|jpeg|png|webp|gif|svg|pdf|woff|css|js|mp3|mp4|ics)(?:$|[?#])/i;
const TRACKING=/^(?:utm_.+|fbclid|gclid|mc_cid|mc_eid)$/i;
const LIMIT=2_600_000,MAX_ANCHORS=1800,MAX_PER_SEED=20,MAX_NEW=100;
const statePath=path.join(root,"discovery/scene-scout-leads.json");
const reportPath=path.join(root,"discovery/scene-scout-review.md");
const plain=s=>String(s||"").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ")
 .replace(/<[^>]*>/g," ").replace(/&(?:nbsp|#160);/gi," ").replace(/&(?:amp|#38);/gi,"&")
 .replace(/&(?:quot|#34);/gi,'"').replace(/&#(?:39|x27);|&apos;/gi,"'").replace(/\s+/g," ").trim();
const short=s=>plain(s).replace(/[|\r\n]/g,"/").slice(0,160);
function canon(raw,base){
 try{
  const u=new URL(String(raw||"").replace(/&amp;/g,"&"),base);
  if(u.protocol!=="https:"||u.username||u.password||u.port||u.href.length>1000||
     FALSE_URL.test(u.pathname)||/^(?:localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|169\.254\.)/i.test(u.hostname))return null;
  if(/(?:^|\.)instagram\.com$/i.test(u.hostname))u.search=""; // Social permalink, not tracking or private API state.
  else for(const key of [...u.searchParams.keys()])if(TRACKING.test(key))u.searchParams.delete(key);
  u.hash="";
  // Calendar export and category/filter navigation are not individual event leads.
  if(/^(?:ical|ics)$/i.test(u.searchParams.get("format")||"")||u.searchParams.has("category"))return null;
  if(/^\/(?:tag|tags|category|categories|author|login|wp-admin|cart|checkout|privacy|terms|about|contact|subscribe|search)\b/i.test(u.pathname))return null;
  return u.href;
 }catch{return null;}
}
function anchors(html){
 const visible=String(html).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ");
 const rows=[];
 for(const m of visible.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  if(rows.length>=MAX_ANCHORS)break;
  rows.push({rawUrl:m[1],label:short(m[2]),context:short(visible.slice(Math.max(0,m.index-240),m.index+m[0].length+140))});
 }
 return rows;
}
function inspect(seed,html,knownUrls=new Set(),datedRecords){
 const results=new Map(),seedUrl=canon(seed.url,seed.url);
 // An independently documented first-party event page is a research lead itself.
 // The scouting PR merely records its original URL; year/time still need review.
 if(seed.kind.startsWith("original-")&&seedUrl&&!knownUrls.has(seedUrl))
  results.set(seedUrl,{url:seedUrl,titleHint:seed.label,source:seed.id,from:seed.url,
   type:seed.kind==="original-event"?"original-event-page":seed.kind==="original-venue"?"original-venue-calendar":"original-organizer-or-vendor-source",
   confidence:"research-only",why:short(seed.focus)});
 // EventON cards have href="#"; their occurrence schema holds the original
 // permalink. Scope to the exact already-watched venue page, not arbitrary
 // JSON-LD from other sites. A dated lead remains research-only.
 const parser=seed.kind==="original-venue"?datedParser(seed.url):null;
 const originalCards=parser?(datedRecords||parser.parse(html)):[];
 const cardUrls=new Set(originalCards.map(r=>r.url).filter(Boolean));
 if(originalCards.length){
  const knownOccurrences=new Set([...knownUrls].map(datedUrl).filter(Boolean));
  for(const record of originalCards){
   if(record.disposition!=="lead"||knownOccurrences.has(record.url))continue;
   results.set(record.url,{url:record.url,titleHint:short(record.title),source:seed.id,from:seed.url,
    type:"possible-original-music-event-link",confidence:"research-only",dateHint:record.dateHint,
    clockHint:record.clockHint,why:short(record.dateHint+" "+record.clockHint+" · "+record.reason),rank:16});
  }
 }
 for(const a of anchors(html)){
  let url=canon(a.rawUrl,seed.url);
  const artCollection=seed.url==="https://www.eventbrite.com/cc/live-music-artichoke-4657563/";
  if(artCollection&&url){const u=new URL(url);if(u.origin==="https://www.eventbrite.com"&&/^\/e\/[^/]+-tickets-\d+\/?$/.test(u.pathname)){u.searchParams.delete("aff");url=u.href;}}
  if(!url||url===seedUrl||knownUrls.has(url)||cardUrls.has(datedUrl(url)))continue;
  // Marketing, rental and application forms are not event announcements.
  if(/\b(?:apply to|vendor application|vendor sign.?up|host your event|rent (?:our|a) space|venue rental|photo (?:credit|courtesy)|courtesy |recap)\b/i.test(a.label))continue;
  if(/(?:hello\.dubsado\.com|forms\.gle|typeform\.com|form\.jotform\.com|google\.com\/forms|\/producers\/|\/pam-venues\/|\/event-recap\/)/i.test(url))continue;
  const parsed=new URL(url),origin=new URL(seed.url),external=parsed.hostname!==origin.hostname;
  const title=a.label||new URL(url).pathname.split("/").filter(Boolean).pop()?.replace(/[-_]/g," ")||"";
  const hint=(title+" "+parsed.pathname.replace(/[-_/]/g," ")).slice(0,500);
  if(seed.discoveryFocus==="fashion-runway"){
   if(external||/^\/(?:home|upnxt)?\/?$/i.test(parsed.pathname)||!RUNWAY_RX.test(hint)||NON_RUNWAY_RX.test(hint)||
      /(?:^|\/)(?:products?|collections?|shop|applications?|designers?|about|gallery|sponsors?)(?:\/|$)/i.test(parsed.pathname))continue;
   results.set(url,{url,titleHint:short(title),source:seed.id,from:seed.url,
    type:"possible-public-runway",confidence:"research-only",why:short(a.context),rank:5});
   continue;
  }
  const spareMonth=seed.url==="https://spareroomrestaurantandlounge.com/events.htm"&&!external&&/^\/(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)20\d{2}\.htm$/i.test(parsed.pathname)&&!parsed.search;
  if(spareMonth){
   results.set(url,{url,titleHint:short(title),source:seed.id,from:seed.url,type:"original-month-calendar",confidence:"research-only",why:"Original venue monthly calendar; inspect its explicit month/year and event rows; not an individual event",rank:15});
   continue;
  }
  const e=EVENT_RX.test(hint),scene=STRONG_RX.test(hint)||STYLE_RX.test(hint);
  const near=SCENE_RX.test(a.context)||STYLE_RX.test(a.context);
  const music=MUSIC_RX.test(hint)||STYLE_RX.test(hint),nearMusic=MUSIC_RX.test(a.context)||STYLE_RX.test(a.context);
  const vendor=seed.kind==="original-vendor-directory"||seed.kind==="original-vendor";
  const curated=seed.kind==="original-organizer"||seed.kind==="original-event";
  const venue=seed.kind==="original-venue";
  const directory=seed.kind==="secondary-discovery";
  // On specifically watched original music calendars, event-specific provider
  // paths are useful leads even if an artist name has no genre keywords.
  const eventPath=seedFocus(seed)==="music"&&venue&&!external&&
   (/^(?:\/events?\/[^/]+(?:\/.*)?|\/groups\/[^/]+\/events\/[^/]+|\/productions\/\d+\/[^/]+)\/?$/i.test(parsed.pathname)||artCollection&&/^\/e\/[^/]+-tickets-\d+\/?$/.test(parsed.pathname));
  // Secondary indexes contain ordinary shopping/holiday advertisements:
  // restrict them to independently scene-signaling anchor/URL text.
  if(directory&&!(CONCERT_RX.test(hint)||e&&scene))continue;
  if(vendor&&!(external&&near&&(scene||/\b(?:website|organizer|publisher|press|artist)\b/i.test(a.label))))continue;
  if(curated&&!(CONCERT_RX.test(hint)||e&&(scene||near||music||nearMusic)||external&&(scene||music)))continue;
  if(venue&&!(eventPath||CONCERT_RX.test(hint)||e||music||(external&&nearMusic)))continue;
  if(!(directory||vendor||curated||venue))continue;
  if(/^(?:home|about|shop|contact|privacy|terms|menu|instagram|facebook|tiktok|subscribe|sign up|learn more)$/i.test(a.label)&&!scene&&!vendor)continue;
  const rank=(eventPath?12:0)+(CONCERT_RX.test(hint)?4:0)+(scene?3:0)+(e?2:0)+(near?1:0)+(curated?1:0)+(vendor&&external&&near?2:0)+(music?3:0)+(venue&&nearMusic?2:0);
  if(rank<3)continue;
  const type=eventPath?"possible-original-music-event-link":e?"possible-event-or-market-link":venue?"possible-music-ticket-or-organizer-source":"possible-organizer-source";
  const row={url,titleHint:short(title),source:seed.id,from:seed.url,
   type,confidence:"research-only",why:short(a.context),rank};
  if(!results.has(url)||rank>results.get(url).rank)results.set(url,row);
 }
 return [...results.values()].sort((a,b)=>(b.rank||0)-(a.rank||0)||a.url.localeCompare(b.url)).slice(0,MAX_PER_SEED);
}
// The canonical registry, not ad-hoc URL guesses, drives extra original venue
// watches. Newly discovered links remain unverified leads and are never fetched
// in this phase, enabled as importers, or directly published.
function registryVenueSeeds(sources=sourceRegistry,venues=venueRegistry,curated=seeds.seeds){
 const statuses=new Set(["adapter-needed","source-blocked","source-empty","reopening-watch"]);
 const groups=venues.editorialPreferenceGroups||{};
 const ids=[...new Set([...(groups.preferred||[]),...(groups.scene||[]),...(groups.secondary||[])])];
 const byVenue=new Map((venues.venues||[]).map(v=>[v.id,v]));
 const bySource=new Map((sources.sources||[]).filter(x=>x.venueRegistryId).map(x=>[x.venueRegistryId,x]));
 const existing=new Set(curated.map(x=>canon(x.url,x.url)).filter(Boolean));
 const visited=new Set(),next=[],withoutUrl=[],blocked=[];
 for(const id of ids){
  const v=byVenue.get(id);if(!v)throw Error("Unknown editorial venue "+id);
  const src=bySource.get(id);
  if(src?.status==="pilot-enabled")continue;
  if(src?.scoutWatch===false&&src.status==="source-blocked"){blocked.push({id:src.id,name:src.name,status:src.status});continue;}
  if(!statuses.has(src?.status||v.ingestionStatus))continue;
  const url=src?.url||v.calendarUrl,verified=canon(url,url);
  if(!verified||verified!==url){
   withoutUrl.push({id,name:v.name,status:src?.status||v.ingestionStatus});
   continue;
  }
  if(existing.has(verified)||visited.has(verified))continue;
  visited.add(verified);
  next.push({id:"registry-"+id,label:v.name+" — official source watch",url:verified,
   kind:"original-venue",focus:"Editorially registered original venue source. Date/year, show clock, venue, promoter and room require independent event-specific review. "+
   (src?.status==="reopening-watch"?"Reopening unconfirmed.":"No complete active original importer.")});
 }
 // Explicitly reviewed standalone music sources (e.g. record shops or DIY
 // producers) need not have a registered physical venue to enter research.
 // A denied connection is not retried or worked around by the scout.
 for(const src of sources.sources||[]){
  if(src.venueRegistryId)continue;
  if(src.scoutWatch===false&&src.status==="source-blocked"){blocked.push({id:src.id,name:src.name,status:src.status});continue;}
  if(src.scoutWatch!==true||src.status!=="adapter-needed")continue;
  const url=canon(src.url,src.url);
  if(!url||url!==src.url){withoutUrl.push({id:src.id,name:src.name,status:src.status});continue;}
  if(existing.has(url)||visited.has(url))continue;
  visited.add(url);
  next.push({id:"registry-source-"+src.id,label:src.name+" — original music source watch",url,
   kind:"original-venue",focus:"Explicitly reviewed original music calendar; event year, time, venue and identity still require verification."});
 }
 if(next.length>MAX_REGISTRY_PAGES)throw Error("Too many registered original venue watches; review source scope before increasing bound");
 return {seeds:next,withoutUrl,blocked};
}
function rosterHint(seed,html){
 if(seed.id!=="registry-source-my-vinyl-underground")return null;
 const text=plain(html),start=text.search(/\bUPCOMING SHOWS\b/i);
 if(start<0)return null;
 const after=text.slice(start).replace(/^UPCOMING SHOWS\s*/i,"");
 const boundary=after.search(/\b(?:Here are our past shows|PAST SHOWS|Flyers coming soon)\b/i);
 if(boundary<0||boundary>550)return null;
 const hint=after.slice(0,boundary).trim();
 return hint||null;
}
function seedFocus(s){return /^(?:music-|registry-)/.test(s.id)?"music":"selective-culture";}
function orderedSeeds(curated,registry){return [...curated,...registry].sort((a,b)=>Number(seedFocus(b)==="music")-Number(seedFocus(a)==="music"));}
function localDay(now=new Date()){
 const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).map(x=>[x.type,x.value]));
 return p.year+"-"+p.month+"-"+p.day;
}
function readState(file){
 if(!file||!fs.existsSync(file))return {schemaVersion:1,leads:[]};
 const j=JSON.parse(fs.readFileSync(file,"utf8"));
 if(j.schemaVersion!==1||!Array.isArray(j.leads))throw Error("Invalid source-scout review state");
 return j;
}
function baselineKnown(datedOccurrences=new Map()){
 const urls=new Set(),add=u=>{const c=canon(u,"https://example.org/");if(c)urls.add(c);};
 const events=fs.readFileSync(path.join(root,"events.js"),"utf8").match(/window\.SHOWS_EVENTS\s*=\s*(\[[\s\S]*?\]);\s*$/);
 if(!events)throw Error("Canonical SHOWS event data is unreadable");
 for(const e of JSON.parse(events[1])){
  add(e.url);
  if(["Laurelthirst Public House","The Blue Diamond","Havalina"].includes(e.venue)){
   const u=datedUrl(e.url);
   if(u){const rows=datedOccurrences.get(u)||[];rows.push({id:e.id,date:String(e.startsAt||"").slice(0,10)});datedOccurrences.set(u,rows);}
  }
 }
 const canonical=require("../discovery/sources.json");
 for(const s of canonical.sources){add(s.url);add(s.baseUrl);}
 const backlog=require("../discovery/scene-source-backlog.json");
 for(const s of backlog.sources)add(s.officialSourceUrl);
 // Don't reintroduce URLs already designated as canonical events, source leads or review records.
 return urls;
}
async function retrieve(seed,request=fetch){
 const u=canon(seed.url,seed.url);
 if(!u||u!==seed.url)throw Error("Unapproved or non-canonical seed URL");
 const r=await request(u,{headers:{Accept:"text/html","User-Agent":"SHOWS-scene-source-research/0.1"},
  redirect:"error",signal:AbortSignal.timeout(15000)});
 if(!r.ok||!String(r.headers?.get("content-type")||"").includes("text/html"))throw Error("Seed source returned non-HTML or HTTP "+r.status);
 const text=await r.text();
 if(text.length>LIMIT)throw Error("Seed source exceeded size cap");
 if(text.length<300)throw Error("Seed source is empty/incomplete");
 return text;
}
function render({checked,failures,newLeads,allLeads,day,registry={seeds:[],withoutUrl:[]}}){
 const out=["# Portland music & independent culture source scout — "+day,"",
  "**Research leads only.** Links in this report are NOT approved SHOWS events, proof of a future date, a verified Portland location, permission to use images or a full inventory of any organizer. Venue and date-specific evidence must be checked separately before any canonical event proposal.","",
  "This scout checks music sources and unconnected active-scene venue watches first; selective culture sources follow. It reads a bounded, editorially selected mix of original music venues, original organizers, original vendors and secondary Portland listing pages. It never automatically visits new outbound URLs, accesses Instagram private endpoints, or edits the public calendar.","",
  "**"+checked.length+" source pages attempted; "+failures.length+" inaccessible/changed; "+newLeads.length+" newly discovered links; "+allLeads.length+" total recorded research leads.**","",
  "## Source health","",
  "| Page | Result | Candidate links |","| --- | --- | ---: |"];
 for(const s of checked)out.push("| "+short(s.label)+" | "+(s.error?"Error — "+short(s.error):"Read-only check succeeded")+" | "+s.count+" |");
 for(const source of checked.filter(s=>s.datedRecords)){
  out.push("","### "+short(source.label)+" — dated original calendar cards","",
   "Only the currently rendered homepage occurrences are measured; not the full monthly calendar. A known URL is not proof of date parity.");
  for(const r of source.datedRecords)out.push("- "+short(r.dateHint||"Date held")+" · "+short(r.clockHint||"Clock held")+" · "+short(r.title||"Unknown title")+" · "+r.disposition+" — "+short(r.reason)+" · "+short(r.comparison)+(r.url?" · "+r.url:""));
 }
 const musicPages=checked.filter(s=>s.focus==="music");
 out.push("","Music sources: "+musicPages.length+" attempted, "+musicPages.filter(s=>s.error).length+" failed, "+musicPages.reduce((n,s)=>n+s.count,0)+" candidate links. Remaining pages are selective culture.");
 const noLinks=musicPages.filter(s=>!s.error&&s.count===0);
 if(noLinks.length)out.push("","**Music sources with no new links — coverage not established:** "+noLinks.map(s=>short(s.label)).join("; ")+". Check actual upcoming calendar/known events before treating a successful read as coverage.");
 const hints=checked.filter(s=>s.rosterHint);
 if(hints.length){out.push("","### Text-only original music rosters (unverified; check year and clock)","");for(const s of hints)out.push("- ["+short(s.label)+"]("+s.url+") · "+short(s.rosterHint)+" — original event identity/date/time still need review.");}
 out.push("","## Newly surfaced unverified music and culture leads","",
  "| Found at | Page or possible organizer | Type | Context |","| --- | --- | --- | --- |");
 if(!newLeads.length)out.push("| — | No new unverified URLs beyond previously recorded sources | — | — |");
 for(const x of newLeads.slice(0,65))
  out.push("| "+short(x.source)+" | ["+short(x.titleHint||"Open source")+"]("+x.url+") | "+short(x.type)+" | "+short(x.why)+" |");
 if(newLeads.length>65)out.push("","**"+(newLeads.length-65)+" additional links omitted from brief view; consult the JSON research queue.**");
 out.push("","## First-party venue connection watches","",
  "**"+registry.seeds.length+"** additional official pages for unconnected venues or explicitly reviewed music sources were inspected; some are already included in the curated scout seeds. "+
  "**"+registry.withoutUrl.length+"** venues still lack an original URL in the registry. Neither count proves there are any or no future shows.","");
 if(registry.withoutUrl.length){
  out.push("| Venue | Registry status | Next step |","| --- | --- | --- |");
  for(const v of registry.withoutUrl)out.push("| "+short(v.name)+" | "+short(v.status)+" | Find and independently verify a first-party source; do not infer dates |");
 }
 if(registry.blocked?.length){out.push("","Blocked original music connections — not retried or bypassed:");for(const src of registry.blocked)out.push("- "+short(src.name)+" — seek permitted source feed or independently verified original announcement.");}
 out.push("","## Research requirements","",
 "- Determine if the linked page is the original organizer/venue announcement or a secondary directory/vendor mention.",
 "- Confirm Portland city/room, future local date with **explicit year**, actual event time semantics, event category and cancellation status. Inaccessible sources do not imply zero upcoming events.",
 "- Distinguish one-time announcements and repeating market series; do not turn a posted date or a vendor application deadline into an event date.",
 "- Deduplicate against canonical SHOWS by exact event permalink, venue/date and identity. Keep multiple independent events when genuinely separate.",
 "- Don't scrape private Instagram, bypass blocks, mirror flyers without rights, or automatically enable new event source adapters.",
 "- Prioritize actual concerts across genres, independent venues and organizers, public fashion runway shows, music-specific posters, zines and unusual DIY markets. Generic farmers markets and routine bazaars are not the goal.",
 "");
 return out.join("\n")+"\n";
}
async function run({request=fetch,now=new Date(),write=true,pendingFile=process.env.SCOUT_PENDING_FILE}={}){
 const datedOccurrences=new Map();
 const approved=baselineKnown(datedOccurrences),existing=readState(statePath),pending=readState(pendingFile);
 const known=new Map([...existing.leads,...pending.leads].map(x=>[x.url,x]));
 const registry=registryVenueSeeds();
 const checked=[],found=new Map();
 for(const seed of orderedSeeds(seeds.seeds,registry.seeds)){
  try{
   const html=await retrieve(seed,request);
   const parser=seed.kind==="original-venue"?datedParser(seed.url):null;
   const datedRecords=parser?parser.parse(html).map(r=>{
    const known=datedOccurrences.get(r.url)||[];
    return {...r,comparison:r.disposition==="hold"?"original evidence held":known.some(e=>e.date===r.dateHint)?"exact occurrence URL/local date matched":known.length?"URL reused or date changed — manual recheck":"no exact occurrence URL/date match — review candidates, not confirmed missing"};
   }):null;
   const leads=inspect(seed,html,new Set([...approved,...known.keys(),...found.keys()]),datedRecords);
   checked.push({id:seed.id,label:seed.label,focus:seedFocus(seed),url:seed.url,count:leads.length,rosterHint:rosterHint(seed,html),
    ...(datedRecords?{datedRecords}: {})});
   for(const x of leads)if(!known.has(x.url)&&!found.has(x.url))found.set(x.url,x);
  }catch(e){checked.push({id:seed.id,label:seed.label,focus:seedFocus(seed),count:0,error:String(e.message||e)});}
 }
 const day=localDay(now),newLeads=[...found.values()].slice(0,MAX_NEW).map(x=>({...x,firstSeenOn:day}));
 if(found.size>MAX_NEW)throw Error("Unexpectedly many source-scout leads; review changing source HTML before storing");
 const allLeads=[...known.values(),...newLeads].sort((a,b)=>a.url.localeCompare(b.url));
 if(allLeads.length>700)throw Error("Research queue cap exceeded; consolidate reviewed or stale leads");
 const report=render({checked,failures:checked.filter(x=>x.error),newLeads,allLeads,day,registry});
 if(write){fs.writeFileSync(statePath,JSON.stringify({schemaVersion:1,leads:allLeads},null,2)+"\n");fs.writeFileSync(reportPath,report);}
 if(checked.every(x=>x.error))throw Error("Every curated scene-discovery source failed: report retained; do not infer there are no events");
 console.log("SCENE SCOUT "+JSON.stringify({checked:checked.length,failed:checked.filter(x=>x.error).length,new:newLeads.length,total:allLeads.length,bySource:Object.fromEntries(checked.map(x=>[x.id,x.count]))}));
 for(const x of newLeads.slice(0,30))console.log("SCENE LEAD "+x.source+" | "+x.type+" | "+x.titleHint+" | "+x.url);
 return {checked,newLeads,allLeads,report,registry};
}
if(require.main===module)run().catch(e=>{console.error("SCENE SOURCE SCOUT FAILED: "+e.message);process.exitCode=1});
module.exports={canon,anchors,inspect,registryVenueSeeds,rosterHint,seedFocus,orderedSeeds,localDay,readState,baselineKnown,retrieve,render,run};
