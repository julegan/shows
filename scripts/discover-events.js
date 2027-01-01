#!/usr/bin/env node
"use strict";
/* Discovery stages all candidates; only the separately guarded, owner-approved trusted-original policy can automatically publish additive verified events. */
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");
const adapters=require("./priority-importers");
const hosted=require("./hosted-venue-importers");
const dantes=require("./dantes-importer");
const coffin=require("./coffin-venuepilot");
const nova=require("./nova-importer");
const wonder=require("./wonder-importer");
const revolution=require("./revolution-importer");
const crystal=require("./crystal-importer");
const indie=require("./mississippi-polaris-importer");
const holocene=require("./holocene-importer");
const starday=require("./starday-importer");
const kenton=require("./kenton-importer");
const turn=require("./turnturnturn-opendate");
const lonely=require("./lonely-god-importer");
const extradition=require("./extradition-importer");
const turnBilling=require("./turn-billing-review");
const offbeat=require("./offbeat-importer");
const aladdin=require("./aladdin-importer");
const alberta=require("./alberta-street-pub-importer");
const rose=require("./alberta-rose-importer");
const doug=require("./doug-fir-importer");
const promoter=require("./monqui-stumptown-importer");
const six=require("./six-importer");
const jlr=require("./jack-london-importer");
const atlantis=require("./atlantis-importer");
const abh=require("./a-beat-happening-importer");
const mission=require("./mission-importer");
const lola=require("./lolas-importer");
const mcRooms=require("./mcmenamins-room-importer");
const showdown=require("./showdown-importer");
const redcube=require("./45east-redcube-importer");
const treetix=require("./treetix-importer");
const treetixCoverage=require("./treetix-coverage");
const independentMusicCoverage=require("./independent-music-coverage");
const mammoth=require("./mammoth-importer");
const the1905=require("./the-1905-importer");
const sceneCalendars=require("./scene-calendar-importers");
const sceneAdapters=["realm-calendar","occ-calendar","sos-booking-calendar"];
const {classifyEvent,STYLE_LABELS}=require("./event-classification");
const {sourceArtistReview,diagnoseSourceArtist}=require("../listing-tags");
const {collapsedLineup}=require("./lineup-candidates");
const {reclassifyKaraoke}=require("./karaoke-format-review");
const reviewed=require("./reviewed-classifications");
const {sourceHealthSummary}=require("./source-health");
const intakeReview=require("./intake-review");
const {errorCode,DetailBatchError}=require("./source-diagnostics");
const {revolutionIdentity,revolutionOccurrence,soldOutLabel,turnIdentity,coffinIdentity,offbeatIdentity,offbeatOccurrence,detectPublishedChanges,renderChangeReview,validatePublished,renderValidation}=require("./source-change-review");
const {proposeCorrections,renderReview:renderVerifiedCorrections}=require("./verified-corrections");
const featuredCoverage=require("./featured-coverage");
const {analyze:analyzeVenueGap,report:reportVenueGap}=require("./report-venue-gap");
const root=path.resolve(__dirname,"..");
const zone="America/Los_Angeles";
const fmt=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
const tz=new Intl.DateTimeFormat("en-US",{timeZone:zone,timeZoneName:"shortOffset"});
const tidy=(v,max=280)=>String(v??"").replace(/<[^>]+>/g," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&nbsp;/gi," ").replace(/\s+/g," ").trim().slice(0,max);
const norm=v=>tidy(v).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
function localTime(value){
  let n=value;
  if(typeof n==="string"&&/^\d{10,13}$/.test(n))n=Number(n);
  if(typeof n==="number"&&n<100000000000)n*=1000;
  const d=new Date(n);
  if(!Number.isFinite(d.valueOf())||d.getUTCFullYear()<2026||d.getUTCFullYear()>2035)throw Error("Invalid source date");
  const p=Object.fromEntries(fmt.formatToParts(d).map(x=>[x.type,x.value]));
  const z=tz.formatToParts(d).find(x=>x.type==="timeZoneName")?.value||"";
  const m=/GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(z);
  if(!m)throw Error("Unknown Pacific offset");
  return [p.year,p.month,p.day].join("-")+"T"+[p.hour,p.minute,p.second].join(":")+m[1]+m[2].padStart(2,"0")+":"+(m[3]||"00");
}
const localDay=v=>localTime(v).slice(0,10);
const DISCOVERY_HORIZON_DAYS=400;
function discoveryEndDay(now,days=DISCOVERY_HORIZON_DAYS){
 const end=new Date(localDay(now)+"T12:00:00Z");
 end.setUTCDate(end.getUTCDate()+days);
 return end.toISOString().slice(0,10);
}
function parseFile(src){
 const m=src.match(/window\.SHOWS_DATASET\s*=\s*(\{[\s\S]*?\});\s*window\.SHOWS_EVENTS\s*=\s*(\[[\s\S]*?\]);\s*$/);
 if(!m)throw Error("Cannot parse existing events; refusing overwrite");
 return {prefix:src.slice(0,m.index),meta:JSON.parse(m[1]),events:JSON.parse(m[2])};
}
function itemsOf(x){
 if(!x||typeof x!=="object")throw Error("Nonobject feed");
 for(const k of ["upcoming","items"]){if(Array.isArray(x[k]))return x[k];}
 if(Array.isArray(x.collection?.items))return x.collection.items;
 throw Error("No supported Squarespace event array; adapter needs review");
}
function urlOf(item,src){
 let candidate=typeof item.fullUrl==="string"?item.fullUrl:typeof item.urlId==="string"?"/events/"+item.urlId.replace(/^\/?(events\/)?/,""):null;
 if(!candidate)return null;
 try {
  const u=new URL(candidate,src.baseUrl);
  // The shared venue calendar platform also hosts other venues and add-on offers.
  // Revalidate event-specific paths and room identity for every discovered URL.
  if(src.adapter==="hosted-venue-html")return hosted.safeEventUrl(u.href,src);
  if(src.adapter==="dantes-live-html")return dantes.safeDantesUrl(u.href,src);
  if(src.adapter==="kenton-official-html")return u.href===kenton.SOURCE_URL?u.href:null;
  if(src.adapter==="turnturnturn-opendate")return turn.officialEventUrl(u.href);
  if(src.adapter==="lonely-god-original")return lonely.ticketUrl(u.href);
  if(src.adapter==="extradition-original")return extradition.eventUrl(u.href);
  if(src.adapter==="offbeat-official-html")return offbeat.eventUrl(u.href);
  if(src.adapter==="aladdin-official-html")return aladdin.ticketUrl(u.href);
  if(src.adapter==="alberta-squarespace-json")return alberta.eventUrl(u.href);
  if(src.adapter==="alberta-rose-original-html")return rose.eventUrl(u.href)||rose.ticketUrl(u.href)?.url||null;
  if(src.adapter==="doug-fir-original-html")return doug.eventUrl(u.href);
  if(src.adapter==="monqui-promoter-html")return promoter.monquiEventUrl(u.href);
  if(src.adapter==="six-original-html")return six.eventUrl(u.href);
  if(src.adapter==="stumptown-axs-html")return promoter.axsEvent(u.href)?.url||null;
  if(src.adapter==="jack-london-original-html")return jlr.eventUrl(u.href);
  if(src.adapter==="atlantis-original-html")return atlantis.eventUrl(u.href);
  if(src.adapter==="a-beat-happening-squarespace")return abh.eventUrl(u.href);
  if(src.adapter==="mission-official-html")return mission.eventUrl(u.href);
  if(src.adapter==="lolas-mcmenamins-html")return mission.eventUrl(u.href);
  if(src.adapter==="mcmenamins-room-html")return mcRooms.identity(u.href,src.id)?.url||null;
  if(src.adapter==="showdown-original-html")return showdown.eventUrl(u.href);
  if(src.adapter==="45east-redcube-original")return redcube.ticketUrl(u.href);
  if(src.adapter==="mammoth-original-promoter")return mammoth.safeUrl(u.href);
  if(src.adapter==="turntable-1905-ssr")return the1905.showUrl(u.href);
  if(src.adapter==="treetix-public-json"){
    const identity=treetix.eventCalendar(u.href);
    return identity&&identity.id===item.originalEventId&&identity.calendar===item.originalCalendar?identity.url:null;
  }
  if(src.adapter==="venuepilot-public-api")return coffin.primaryTicketUrl(u.href);
  if(src.adapter==="nova-official-schema")return nova.tixrUrl(u.href);
  if(src.adapter==="wonder-ballroom-html")return wonder.safeWonderUrl(u.href,src);
  if(src.adapter==="crystal-official-html")return crystal.safeCrystalUrl(u.href);
  if(src.adapter==="mississippi-polaris-html")return indie.ticketUrl(u.href,item.venue);
  if(src.adapter==="holocene-event-html")return holocene.safeUrl(u.href);
  if(src.adapter==="starday-google-html")return starday.sourceUrl(u.href,item.google_event_id);
  if(src.adapter==="revolution-events-html"){
   const room=item.venue==="Revolution Hall"?"revolution-hall":item.venue==="Show Bar at Revolution Hall"?"show-bar-at-revolution-hall":null;
   return room?revolution.validatedTicket(u.href,room)?.url||null:null;
  }
  if(sceneAdapters.includes(src.adapter))return sceneCalendars.eventUrl(u.href,src.adapter);
  const primaryHost=u.hostname===new URL(src.baseUrl).hostname;
  const validPath=src.adapter==="squarespace-json"?u.pathname.startsWith("/events/"):src.adapter==="twilight-html"?u.pathname.startsWith("/event/"):src.adapter==="star-theater-html"?u.pathname.startsWith("/tm-event/"):false;
  const promoterLink=src.adapter==="promoter-list-html"&&u.hostname==="www.treetix.com"&&u.pathname==="/event"&&u.searchParams.get("cal")==="soundcontrol";
  if(u.protocol!=="https:")return null;
  if(src.adapter==="black-water-ics"&&u.href===new URL(src.baseUrl+"/").href)return u.href;
  if(!((primaryHost&&validPath)||promoterLink))return null;
  if(!promoterLink)u.search="";u.hash="";return u.href;
 }catch(_){return null;}
}
// Source-specific: only copy labeled clocks and Bandcamp links tied to a named
// artist in a single original source paragraph. Unmatched names remain leads.
function normalizeNoFun(item){
 const raw=String(item.body||item.description||"");
 const decode=v=>String(v||"").replace(/&amp;/gi,"&").replace(/&(?:nbsp|#160);/gi," ").replace(/&#39;|&apos;|&#8217;|&rsquo;/gi,"'").replace(/&bull;|&#8226;/gi,"•").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
 const body=decode(raw),title=decode(item.title);
 if(/\b(cancelled|canceled|postponed|rescheduled)\b/i.test(title))return {...item,noFunHold:"Original title indicates status change"};
 let date;try{date=localTime(item.startDate??item.startTime??item.start).slice(0,10).split("-").map(Number)}catch(_){return item;}
 const clock=(re)=>{const m=body.match(re);return m?adapters.wallToPacific(...date,adapters.time24(m[1])):null};
 const doorsDate=clock(/\b(\d{1,2}(?::\d{2})?\s*[ap]m)\s*doors\b/i)||clock(/\bdoors\s*:?\s*(\d{1,2}(?::\d{2})?\s*[ap]m)\b/i);
 const show=clock(/\b(\d{1,2}(?::\d{2})?\s*[ap]m)\s*(?:music|show)\b/i)||clock(/\b(?:music|show)\s*(?:at|:)?\s*(\d{1,2}(?::\d{2})?\s*[ap]m)\b/i);
 const names=title.split(/\s*[•]\s*/).filter(n=>n&&!/^TBA$/i.test(n));
 const paras=[...raw.matchAll(/<(p|h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map(m=>m[2]);
 const paragraphs=paras.map(decode);
 const sourcePerformers=names.map(name=>{
  const key=name.toLowerCase(),urls=new Set();
  for(let i=0;i<paras.length;i++){
   // A name-only heading followed by its link-only paragraphs is also a
   // valid source card; stop as soon as prose or another name begins.
   const label=paragraphs[i].toLowerCase();
   if(!label.includes(key)||names.filter(n=>label.includes(n.toLowerCase())).length!==1)continue;
   let p=paras[i];
   if(label===key)for(let j=i+1;j<Math.min(i+5,paras.length);j++){
    if(!/^https?:\/\/\S+$/i.test(paragraphs[j])&&!/^(?:bandcamp|instagram|facebook|website|linktree|soundcloud|youtube)$/i.test(paragraphs[j]))break;
    p+=" "+paras[j];
   }
   for(const m of p.matchAll(/<a\b[^>]*href=["']([^"']+)["']/gi)){
    try{const u=new URL(m[1].replace(/&amp;/gi,"&"));
     if(u.protocol==="https:"&&/^[a-z0-9-]+\.bandcamp\.com$/i.test(u.hostname)&&!u.username&&!u.password&&!u.port)urls.add(u.origin+u.pathname);
    }catch(_){}
   }
  }
  return {name,urls:urls.size===1?[...urls]:[]};
 });
 const live=!!show&&(title.includes("•")||/\blive (?:electronic )?music\b/i.test(body))&&!/\b(?:karaoke|trivia|DJ|disco night)\b/i.test(title);
 const exact=!!show&&(!doorsDate||Date.parse(doorsDate)<=Date.parse(show));
 const price=body.match(/\$\d+(?:\.\d{2})?\s*(?:at the door\s*)?(?:cash(?: only)?)/i)?.[0];
 return {...item,...(exact?{startDate:show,verifiedOriginalShowTime:true,doorsDate,timeEvidence:"Original event explicitly labels music/show time"}:{}),
  sourceVerifiedMusic:live,sourceFormat:live?"live":undefined,sourceAge:/\b21\s*\+/.test(body)?"21+":undefined,sourcePrice:price,
  ...(live&&title.includes("•")?{sourcePerformers,sourceBilling:names.join(" • ")}:{})};
}
function music(item){return classifyEvent(item).category==="Music";}
function categoryOf(item){return classifyEvent(item).category;}
function extract(item,src,now){
 if(!item||typeof item!=="object")return {hold:"Unusable source object"};
 const title=tidy(item.title),url=urlOf(item,src);
 if(src.id==="no-fun"&&item.noFunHold)return {hold:item.noFunHold,title,url};
 if(src.id==="no-fun"&&/^closed$/i.test(title))return {skip:"Venue closure, not an event",title,url};
 if(!title||!url)return {hold:"Missing title or primary event permalink",title};
 // Every dated venue event is eligible; classify rather than discard unrelated categories.
 const stamp=item.startDate??item.startTime??item.start;
 const dateOnly=["black-water-ics","kenton-official-html","nova-official-schema","45east-redcube-original","starday-google-html","realm-calendar","occ-calendar","offbeat-official-html"].includes(src.adapter)&&item.sourceDateOnly===true&&/^\d{4}-\d{2}-\d{2}$/.test(item.dateOnly||"");
 if(stamp==null&&!dateOnly)return {hold:item.dateOnly?"Verified date "+item.dateOnly+" but no performance start or doors time"+(item.detailHold?"; "+item.detailHold:""):"Event time missing",title,url,date:item.dateOnly,venue:item.venue||src.venue};
 let start;
 if(dateOnly){
   try {
    const [y,m,d]=item.dateOnly.split("-").map(Number);
    const anchor=adapters.wallToPacific(y,m,d,"00:00");
    if(!anchor)throw Error("Invalid source date");
    start=localTime(anchor); // Sorting anchor only. The event has no reported start time.
   }catch(_){return {hold:"Bad date-only event",title,url};}
 }else{
   try{start=localTime(stamp);}catch(_){
    // Some historical venue archives contain thousands of valid pre-2026
    // timestamps. They are out of scope, not broken future events.
    const raw=typeof stamp==="number"&&stamp<100000000000?stamp*1000:stamp;
    const parsed=new Date(raw);
    if(Number.isFinite(parsed.valueOf())&&parsed.getUTCFullYear()>=2000&&parsed.getUTCFullYear()<2026&&parsed<now)
      return {skip:"Historical event outside review period",title,url};
    return {hold:"Bad event timestamp",title,url};
   }
 }
 if(src.type==="promoter"){
  // TreeTix promoter location is checked against curated first-party venues
  // in the importer; retain the existing map for other promoter adapters.
  const verified=src.adapter==="treetix-public-json"?treetix.verifiedVenue(item.venue):null;
  const locationEvidence=item.venueLocationEvidence;
  const sourceLocation=locationEvidence&&locationEvidence.city==="Portland"&&locationEvidence.region==="OR"&&item.venue?{venue:item.venue,address:item.address??null,neighborhood:item.neighborhood||"Not confirmed"}:null;
  const mapped=sourceLocation||verified||{
   "high water mark lounge":{venue:"High Water Mark Lounge",address:"6800 NE Martin Luther King Jr Blvd, Portland, OR 97211",neighborhood:"Woodlawn"},
   "twilight cafe and bar":{venue:"Twilight Cafe and Bar",address:"832 SE Grand Ave, Portland, OR 97214",neighborhood:"Central Eastside"},
   "star theater":{venue:"Star Theater",address:"13 NW Sixth Avenue, Portland, OR 97209",neighborhood:"Old Town"},
    "dante's":{venue:"Dante's",address:"350 W Burnside St, Portland, OR 97209",neighborhood:"Old Town"},
    "wonder ballroom":{venue:"Wonder Ballroom",address:"128 NE Russell St, Portland, OR 97212",neighborhood:"Eliot"},
    "hawthorne theatre lounge":{venue:"Hawthorne Lounge",address:"1507 SE 39th Ave, Portland, OR 97214",neighborhood:"Sunnyside"},
    "hawthorne lounge":{venue:"Hawthorne Lounge",address:"1507 SE 39th Ave, Portland, OR 97214",neighborhood:"Sunnyside"},
    "high limit room":{venue:"High Limit Room",address:"720 SE Hawthorne Blvd, Portland, OR 97214",neighborhood:"Buckman"}
  }[String(item.venue||"").toLowerCase()];
  if(!mapped)return {hold:"Promoter venue location must be verified inside Portland",title,url,date:start.slice(0,10),venue:item.venue};
  item={...item,...mapped};
 }
 const date=start.slice(0,10);
 if(date<localDay(now)||date>discoveryEndDay(now))return {skip:"Outside review period",title,url};
 const blocked=src.blockedDates?.find(x=>x.date===date);
 if(blocked)return {hold:"Historical source conflict: "+blocked.reason,title,url,date};
 const sourceMatch=reviewed.forEvent({url,title,venue:item.venue||src.venue,date});
 const verifiedTicket=src.adapter==="stumptown-axs-html"||src.adapter==="monqui-promoter-html";
 // AXS broad categories (e.g. "Alternative / Punk") are not specific artist
 // genre assertions. Preserve them as source categories, not inferred tags.
 const classification=sourceMatch||classifyEvent({...item,...(verifiedTicket?{categories:item.sourceVerifiedMusic?["Music"]:[]}:{}),sourceId:src.id}),category=classification.category;
 if(src.adapter==="stumptown-axs-html"&&!sourceMatch&&category==="Music"&&item.sourceGenre){
  classification.musicStyles=[...new Set([...classification.musicStyles,item.sourceGenre])];
  classification.evidence="Explicit primary genre category from the exact authorized AXS event listing";
  classification.evidenceUrl=url;
 }
 if(src.adapter==="six-original-html"&&!sourceMatch&&category==="Music"){
  classification.musicStyles=[...new Set([...classification.musicStyles,...(item.sourceMusicStyles||[]).filter(s=>STYLE_LABELS.includes(s))])];
  classification.evidence="Original dated event-specific genre wording";classification.evidenceUrl=url;
 }
 // Preserve direct event-specific performer links from supported original
 // source parsers. These links never by themselves establish a player ID.
 const sourcePerformers=["twilight-html","stumptown-axs-html","squarespace-json","six-original-html"].includes(src.adapter)&&category==="Music"&&Array.isArray(item.sourcePerformers)?item.sourcePerformers:null;
 const artistReview=sourceArtistReview(sourcePerformers);
 const artistStyles=artistReview?.evidence.flatMap(a=>a.styles)||[];
 const musicStyles=[...new Set([...classification.musicStyles,...artistStyles])];
 const asof=localDay(now);
 const identity=src.adapter==="stumptown-axs-html"?"axs:"+promoter.axsEvent(url).id:src.adapter==="turntable-1905-ssr"?url+"|performance:"+String(item.sourcePerformanceId||""):src.adapter==="black-water-ics"?String(item.uid||url)+"|"+date:src.adapter==="kenton-official-html"?url+"|"+norm(title):url;
 const id="auto-"+src.id+"-"+date+"-"+crypto.createHash("sha256").update(identity).digest("hex").slice(0,12);
 const cat=Array.isArray(item.categories)?item.categories.filter(x=>typeof x==="string").slice(0,8):[];
 const dj=sourceMatch?.eventFormat==="dj"||(!sourceMatch?.eventFormat&&["realm-calendar","six-original-html","squarespace-json"].includes(src.adapter)&&item.sourceFormat==="dj");
 const live=sourceMatch?.eventFormat==="live"||(!sourceMatch?.eventFormat&&["six-original-html","squarespace-json","lonely-god-original","extradition-original"].includes(src.adapter)&&item.sourceFormat==="live");
 const exactShow=(verifiedTicket||["six-original-html","mississippi-polaris-html","squarespace-json","offbeat-official-html","lonely-god-original","aladdin-official-html"].includes(src.adapter))&&item.verifiedOriginalShowTime===true;
 return {event:{
  id,title,subtitle:["stumptown-axs-html","mississippi-polaris-html","squarespace-json"].includes(src.adapter)&&item.sourceBilling?tidy(item.sourceBilling,500):"Source-discovered venue event · details need review",category,
  tags:[category==="Unclassified"?"Category needs review":"Source-listed "+category,...classification.musicStyles.map(style=>"Source-mentioned "+style),...artistStyles.filter(style=>!classification.musicStyles.includes(style)).map(style=>"Artist-evidenced "+style),exactShow?"Source-confirmed show time":"Time needs confirmation",dj?"Source-listed DJ set":live?"Source-listed live music":"Format needs confirmation"],
  musicStyles,eventFormat:dj?"dj":live?"live":"unverified",
  ...(sourcePerformers?.length?{sourcePerformers}:{}),
  ...(artistReview?.evidence.length?{artistGenreEvidence:artistReview.evidence}:{}),
  classificationEvidence:classification.evidence,
  ...(classification.evidenceUrl?{classificationSourceUrl:classification.evidenceUrl}:{}),
  startTimeKind:dateOnly?"date-only":exactShow?"show":"listed",startsAt:start,endsAt:null,
  ...(exactShow&&item.doorsDate?{doorsAt:localTime(item.doorsDate)}:{}),venue:item.venue||src.venue,address:item.address===undefined?src.address:item.address,neighborhood:item.neighborhood||src.neighborhood||"Not confirmed",
  price:(src.id==="no-fun"||(src.id==="the-off-beat"&&src.adapter==="offbeat-official-html"&&exactShow))&&item.sourcePrice?item.sourcePrice:"See organizer for current admission",free:null,age:exactShow&&item.sourceAge?tidy(item.sourceAge,100):"Not published",
  ...(exactShow&&item.sourceTicket?{sourceTicketProvider:item.sourceTicket.provider,sourceTicketId:item.sourceTicket.id,sourceTicketUrl:item.sourceTicket.url}:{}),
  ...(["stumptown-axs-html","mississippi-polaris-html","squarespace-json","aladdin-official-html","treetix-public-json"].includes(src.adapter)&&item.sourceBilling?{sourceBilling:tidy(item.sourceBilling,500)}:{}),
  description:"Automatically discovered from a primary venue or promoter listing. "+tidy(item.timeEvidence||"The listed time may mean doors instead of performance; confirm with organizer.")+" "+tidy(item.description||item.excerpt||item.body||""),
  source:src.name,url,icon:category==="Music"?"♫":"◇",sourceCheckedAt:asof,verificationMethod:"Automated venue data; editorial date, time, event type and cancellation verification required",
  ...(item.venueLocationEvidence?{venueLocationEvidence:item.venueLocationEvidence}:{}),
  ...(src.adapter==="jack-london-original-html"&&item.verifiedOriginalCancellation===true?{eventStatus:"canceled",sourceCancellationEvidence:"Exact original venue detail TicketWeb link marked Cancelled"}:{}),
  sourceCategories:cat,sources:[{name:src.name,url,kind:"organizer",checkedAt:asof,originalCategories:cat},...(src.adapter==="lonely-god-original"&&lonely.eventUrl(item.organizerUrl)?[{name:"Lonely God original promoter detail",url:lonely.eventUrl(item.organizerUrl),kind:"promoter",checkedAt:asof,originalCategories:cat}]:[])],
  ...(item.artwork?{artwork:item.artwork}:{}),
   ...(item.sourceArtworkUrl?{sourceArtworkUrl:item.sourceArtworkUrl}:{}),
   ...(item.originalEventId?{sourceEventId:item.originalEventId,sourceCalendar:item.originalCalendar}:{}),
  ...(src.id==="dantes"&&item.sourceBilling?{sourceBilling:item.sourceBilling}:{}),
   ...(src.adapter==="turntable-1905-ssr"?{sourcePerformanceId:item.sourcePerformanceId,sourceShowId:item.sourceShowId}:{}),
   ...(src.adapter==="alberta-rose-original-html"&&item.sourceTicketId?{sourceTicketId:item.sourceTicketId}:{}) ,
  addedIn:"auto-discovery-"+asof,discovery:{sourceId:src.id,method:"primary-source-collection",
    ...(["jack-london-original-html","alberta-rose-original-html","aladdin-official-html","mississippi-polaris-html","offbeat-official-html","turnturnturn-opendate","showdown-original-html","stumptown-axs-html","monqui-promoter-html","six-original-html","squarespace-json","lonely-god-original"].includes(src.adapter)&&item.verifiedOriginalShowTime===true?
       {verifiedOriginalShowTime:true}:{})}
 },...(item.sourceDates?{sourceDates:item.sourceDates}:{}),
 ...(src.id==="coffin-club"&&item.description?{sourceContext:tidy(item.description,400)}:{})};
}
function reconcile(existing,records){
 const accepted=[],held=[],skipped=[],seen=new Set();
 // Reused Etix IDs should never make either observation a clean candidate.
 const observedEtix=new Map();
 for(const record of records){
  if(!record.event||record.event.discovery?.sourceId!=="revolution-hall")continue;
  const id=revolutionIdentity(record.event);
  if(id)observedEtix.set(id,(observedEtix.get(id)||0)+1);
 }
 const mcRoomId=(v)=>mcRooms.identity(v.url,"als-den")?.id||null;
 const observedRooms=new Map();
 for(const {event:e} of records){if(e&&mcRooms.ROOMS[e.discovery?.sourceId]){const id=mcRoomId(e);if(id)observedRooms.set(id,(observedRooms.get(id)||0)+1);}}
 const sameDay=(a,b)=>a.venue.toLowerCase()===b.venue.toLowerCase()&&a.startsAt.slice(0,10)===b.startsAt.slice(0,10);
 // Only a uniquely identifiable original event link counts as a bill ID.
 // Shared venue calendars, generic homepages and offsite links do not qualify.
 const eventIdentity=(event,sourceId)=>{
  try{
   const u=new URL(event.url||"");
   if(u.protocol!=="https:"||u.username||u.password||u.port||u.search||u.hash)return null;
   const host=u.hostname.replace(/^www\./,"").toLowerCase(),p=u.pathname;
   let valid=false;
   if(sourceId==="coffin-club"){
    const suffix=coffinIdentity(event);
    if(suffix)return host+"|coffin:"+suffix;
    valid=event.venue==="The Coffin Club"&&!!coffin.primaryTicketUrl(u.href);
   }
   if(sourceId==="twilight")valid=host==="twilightcafeandbar.com"&&/^\/event\/\d{4,}(?:\/[^/]+)?\/?$/i.test(p);
   if(sourceId==="star-theater")valid=host==="startheaterportland.com"&&/^\/tm-event\/[a-z0-9][a-z0-9-]*\/?$/i.test(p);
   if(sourceId==="monqui-presents")valid=!!promoter.monquiEventUrl(u.href);
   if(sourceId==="extradition")valid=event.venue==="Leaven Community"&&!!extradition.eventUrl(u.href);
   if(sourceId==="the-six")valid=[six.ROOM,six.COMPLEX].includes(event.venue)&&!!six.eventUrl(u.href);
   if(sourceId==="stumptown-music-hall"){const t=promoter.axsEvent(u.href);return event.venue==="Stumptown Music Hall"&&t?"axs:"+t.id:null;}
   if(sourceId==="doug-fir")valid=event.venue==="Doug Fir Lounge"&&!!doug.eventUrl(u.href);
   if(sourceId==="dantes")valid=host==="danteslive.com"&&/^\/tm-event\/[a-z0-9][a-z0-9-]*\/?$/i.test(p);
   if(sourceId==="realm-pdx")valid=event.venue==="REALM PDX"&&!!sceneCalendars.eventUrl(u.href,"realm-calendar");
   if(sourceId==="oregon-convention-center")valid=event.venue==="Oregon Convention Center"&&!!sceneCalendars.eventUrl(u.href,"occ-calendar");
   if(sourceId==="sos-booking")valid=!!sceneCalendars.eventUrl(u.href,"sos-booking-calendar");
   if(sourceId==="showdown")valid=host==="showdownpdx.com"&&/^\/tm-event\/[a-z0-9][a-z0-9-]*\/?$/i.test(p);
   if(sourceId==="roseland")valid=host==="roselandpdx.com"&&/^\/event\/[^/]+\/roseland-theater\/portland-oregon\/?$/i.test(p)&&event.venue==="Roseland Theater";
   if(sourceId==="hawthorne-theatre")valid=host==="hawthornetheatre.com"&&/^\/event\/[^/]+\/hawthorne-theatre\/portland-oregon\/?$/i.test(p)&&event.venue==="Hawthorne Theatre";
   if(sourceId==="the-1905")valid=host==="the1905.turntabletickets.com"&&/^\/shows\/[1-9]\d{2,8}\/20\d\d-\d\d-\d\d$/.test(p)&&event.venue==="The 1905"&&/^\d+$/.test(String(event.sourcePerformanceId||""));
   if(sourceId==="atlantis-lounge")valid=!!atlantis.eventUrl(u.href)&&event.venue==="Mississippi Pizza / Atlantis Lounge";
    if(sourceId==="jack-london-revue")valid=host==="jacklondonrevue.com"&&/^\/tm-event\/[a-z0-9][a-z0-9-]{1,180}\/?$/i.test(p)&&event.venue==="Jack London Revue";
   if(sourceId==="alberta-rose-theatre")valid=event.venue==="Alberta Rose Theatre"&&((host==="albertarosetheatre.com"&&/^\/event\/[a-z0-9][a-z0-9-]{1,220}\/alberta-rose-theatre\/portland-oregon\/?$/i.test(p))||(host==="etix.com"&&/^\/ticket\/p\/\d{5,12}\/[a-z0-9-]+-portland-alberta-rose-theatre\/?$/i.test(p)));
   if(sourceId==="alberta-street-pub")valid=host==="albertastreetpub.com"&&/^\/music\/20\d\d\/(?:[1-9]|1[0-2])\/(?:[1-9]|[12]\d|3[01])\/[a-z0-9][a-z0-9-]{1,220}\/?$/i.test(p)&&event.venue==="Alberta Street Pub";
   if(sourceId==="revolution-hall"){
    const id=revolutionIdentity(event);
    return id?host+"|etix:"+id:null;
   }
   return valid?host+p.toLowerCase().replace(/\/$/,"")+(sourceId==="the-1905"?"|performance:"+String(event.sourcePerformanceId):""):null;
  }catch(_){return null;}
 };
 const terms=title=>new Set(String(title||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
  .split(/[^a-z0-9]+/).filter(word=>word.length>=4&&!/^(?:with|show|night|early|late|ages|presented|sold|free|tour|guests|special|only|doors)$/.test(word)));
 const distinctTitles=(a,b)=>{
  const aa=terms(a),bb=terms(b);
  if(!aa.size||!bb.size)return false;
  return [...aa].filter(word=>bb.has(word)).length/Math.min(aa.size,bb.size)<0.4;
 };
 const separateShowSession=(a,b)=>/\b(?:early|late|matinee|second)\s+(?:show|set|performance)\b/i.test(a+" "+b);
 const distinctTimedVenueShows=(a,b)=>{
  // JLR's two Storyville NYE sessions are separately listed and cross-described
  // as early/late shows in the original detail pages. Allow them into manual
  // review, never into the trusted append lane merely because clocks differ.
  const storyvilleSession=v=>{
    if(v.venue!=="Jack London Revue"||v.discovery?.sourceId!=="jack-london-revue"||
       v.discovery?.verifiedOriginalShowTime!==true||!["show","listed"].includes(v.startTimeKind)||
       !v.sources?.some(s=>s.kind==="organizer"&&s.url===v.url)||
       v.statusReview||/cancel|postpon|reschedul|withdrawn/i.test([v.status,v.eventStatus].join(" ")))return null;
    const match=v.title.match(/^STORYVILLE CONFIDENTIAL "(EAST|WEST) COAST" NYE$/i);
    if(!match)return null;
    const side=match[1].toLowerCase(),session=side==="east"?"Early":"Late";
    const expected="storyville-confidential-"+side+"-coast-nye";
    if(jlr.eventUrl(v.url)!=="https://www.jacklondonrevue.com/tm-event/"+expected+"/"||
       !new RegExp(side+" Coast NYE show \\(aka the "+session+" Show\\)","i").test(v.description||""))return null;
    return side;
  };
  const sessionA=storyvilleSession(a),sessionB=storyvilleSession(b);
  if(sessionA&&sessionB&&sessionA!==sessionB&&sameDay(a,b)&&
     Math.abs(Date.parse(a.startsAt)-Date.parse(b.startsAt))>=120*60000&&
     (sessionA==="east"?Date.parse(a.startsAt)<Date.parse(b.startsAt):Date.parse(b.startsAt)<Date.parse(a.startsAt)))return true;
  const is1905Session=b.discovery?.sourceId==="the-1905"&&a.venue==="The 1905"&&b.venue==="The 1905"&&
   /^\d+$/.test(String(a.sourcePerformanceId||""))&&/^\d+$/.test(String(b.sourcePerformanceId||""))&&
   String(a.sourcePerformanceId)!==String(b.sourcePerformanceId);
  const confirmedAladdin=[a,b].every(e=>e.discovery?.sourceId==="aladdin-theater"&&e.venue==="Aladdin Theater"&&e.startTimeKind==="show"&&e.discovery?.verifiedOriginalShowTime===true&&!!aladdin.ticketUrl(e.url)&&e.sources?.some(s=>s.kind==="organizer"&&s.url===e.url));
  // Separate original Etix IDs and independently verified performance clocks
  // remain distinct even after the Aladdin adapter marks them as showtimes.
  if(confirmedAladdin&&sameDay(a,b)&&new URL(a.url).pathname.split('/')[3]!==new URL(b.url).pathname.split('/')[3]&&a.startsAt!==b.startsAt)return true;
  const confirmedMississippi=[a,b].every(e=>e.discovery?.sourceId==="mississippi-polaris"&&e.startTimeKind==="show"&&e.discovery?.verifiedOriginalShowTime===true);
  if(a.venue!==b.venue||(!confirmedMississippi&&(a.startTimeKind!=="listed"||b.startTimeKind!=="listed"))||a.startsAt===b.startsAt||(a.url===b.url&&!is1905Session))return false;
  if(a.venue==="Holocene"&&b.discovery?.sourceId==="holocene"){
   const official=url=>/^https:\/\/www\.holocene\.org\/(?:events\/20\d\d-\d\d-\d\d-[^?#/]+|event\/[^?#]+\/holocene\/portland\/?)(?:[?#].*)?$/i.test(url||"");
   const minutes=Math.abs(Date.parse(a.startsAt)-Date.parse(b.startsAt))/60000;
   if(official(a.url)&&official(b.url)&&Number.isFinite(minutes)&&minutes>=150&&distinctTitles(a.title,b.title))return true;
  }
  // Two distinct first-party ticket/event IDs with separately reported times
  // and distinguishable sessions can reach the owner-review PR. No direct publish.
  const source=b.discovery?.sourceId;
  const idA=eventIdentity(a,source),idB=eventIdentity(b,source);
  const minutes=Math.abs(Date.parse(a.startsAt)-Date.parse(b.startsAt))/60000;
  if(idA&&idB&&idA!==idB&&Number.isFinite(minutes)&&minutes>=90&&
     (distinctTitles(a.title,b.title)||separateShowSession(a.title,b.title)||
      (source==="revolution-hall"&&minutes>=120&&norm(a.title)===norm(b.title))||
      (source==="atlantis-lounge"&&minutes>=90&&distinctTitles(a.title,b.title))||
       (source==="alberta-rose-theatre"&&minutes>=120&&a.venue==="Alberta Rose Theatre"&&b.venue==="Alberta Rose Theatre"&&/^\d{5,12}$/.test(String(a.sourceTicketId||""))&&/^\d{5,12}$/.test(String(b.sourceTicketId||""))&&a.sourceTicketId!==b.sourceTicketId)||
      (source==="the-1905"&&is1905Session)))return true;
  // Retain previous independent-show exceptions for already verified venue IDs.
  const legacySource=a.discovery?.sourceId;
  return legacySource===b.discovery?.sourceId&&["wonder-ballroom","mississippi-polaris","starday-tavern","turn-turn-turn","the-off-beat","aladdin-theater","mission-theater"].includes(legacySource)
    &&(legacySource!=="mississippi-polaris"||[a.url,b.url].every(url=>/^https:\/\/www\.etix\.com\/ticket\/p\/\d{5,12}\//.test(url)))
    &&(legacySource!=="starday-tavern"||[a.url,b.url].every(url=>/^https:\/\/www\.google\.com\/calendar\/event\?eid=/.test(url)));
 };
 for(let x of records){
  if(!x.event){
   if(x.sourceId==="monqui-presents"&&x.venue==="Doug Fir Lounge"&&x.hold?.startsWith("Original Monqui address conflicts")){
    const candidates=existing.filter(e=>e.venue===x.venue&&e.startsAt.slice(0,10)===x.date&&norm(e.title)===norm(x.title));
    if(candidates.length===1)x={...x,approvedMatchId:candidates[0].id};
   }
   (x.hold?held:skipped).push(x);continue;
  }
  const e=x.event,day=e.startsAt.slice(0,10),source=e.discovery?.sourceId;
  const identity=eventIdentity(e,source);
  if(e.sourceCancellationEvidence){held.push({sourceId:source,hold:"Explicit original cancellation; existing occurrence review only",title:e.title,url:e.url,date:day,venue:e.venue});continue;}
  if(mcRooms.ROOMS[source]){
   const id=mcRoomId(e),matches=id?[...existing,...accepted].filter(v=>mcRoomId(v)===id):[];
   if(observedRooms.get(id)>1||matches.length){
    const prior=matches.length===1?matches[0]:null;
    const rec={sourceId:source,title:e.title,url:e.url,date:day,venue:e.venue,...(prior&&existing.includes(prior)?{approvedMatchId:prior.id}:{})};
    if(observedRooms.get(id)===1&&prior&&sameDay(prior,e)&&Date.parse(prior.startsAt)===Date.parse(e.startsAt)&&
     (norm(prior.title)===norm(e.title)||prior.sources?.some(s=>s.kind==="organizer"&&mcRooms.identity(s.url,"als-den")?.id===id&&norm(s.originalTitle)===norm(e.title))))
     skipped.push({...rec,skip:"Already present (same original McMenamins ID, room, date, billing and clock)"});
    else held.push({...rec,hold:"Original McMenamins event ID overlaps another occurrence; review room, dates, billing and clock before changing"});
    continue;
   }
  }
  if(source==="lonely-god"){
   const matches=[...existing,...accepted].filter(v=>lonely.ticketUrl(v.url)===lonely.ticketUrl(e.url));
   if(matches.length){
    const prior=matches.length===1?matches[0]:null,record={sourceId:source,title:e.title,url:e.url,date:day,venue:e.venue,...(prior&&existing.includes(prior)?{approvedMatchId:prior.id}:{})};
    if(prior&&sameDay(prior,e)&&Date.parse(prior.startsAt)===Date.parse(e.startsAt)&&(norm(prior.title)===norm(e.title)||prior.seriesId&&prior.sources?.some(s=>s.kind==="promoter"&&lonely.eventUrl(s.url)&&e.sources?.some(t=>t.url===s.url)))){
     skipped.push({...record,skip:"Already present (same original promoter ticket, room and clock)"});
    }else held.push({...record,hold:"Original promoter ticket matches an existing occurrence; review bill, venue and clock"});
    continue;
   }
  }
  // Compare the official promoter's event-specific original ticket identity
  // against existing room/date occurrences. Do not create a second copy,
  // silently refresh a venue's date, or reinterpret Monqui's doors/show label.
  if(source==="monqui-presents"||source==="stumptown-music-hall"){
   const all=[...existing,...accepted];
   const tid=v=>{const t=promoter.ticket(v.sourceTicketUrl||v.url);return t?t.provider+":"+t.id:null;};
   const current=tid(e),idMatches=current?all.filter(v=>tid(v)===current):[];
   const roomMatches=all.filter(v=>sameDay(v,e)&&norm(v.title)===norm(e.title));
   const matches=idMatches.length?idMatches:roomMatches;
   const match=matches.length===1?matches[0]:null;
   const record={sourceId:source,title:e.title,url:e.url,date:day,venue:e.venue,...(match&&existing.includes(match)?{approvedMatchId:match.id}:{})};
   if(source==="monqui-presents"&&e.venue==="Stumptown Music Hall"){
    if(match&&current&&tid(match)===current&&sameDay(match,e)&&
       (Date.parse(match.startsAt)===Date.parse(e.startsAt)||Date.parse(match.doorsAt)===Date.parse(e.startsAt))){
     skipped.push({...record,skip:"Already present (authorized Stumptown ticket ID, date and show/doors clock match)","clockComparison":Date.parse(match.startsAt)===Date.parse(e.startsAt)?"show":"Monqui-labeled show matches authorized doors clock"});continue;
    }
    held.push({...record,hold:"Monqui Stumptown listing needs matching authorized AXS occurrence/clock; do not duplicate or substitute the promoter clock"});continue;
   }
   if(matches.length){
    const reviewedAlias=source==="monqui-presents"&&match&&current&&tid(match)===current&&
     (match.sources||[]).some(s=>s.kind==="organizer"&&s.url===e.url&&norm(s.originalTitle)===norm(e.title));
    if(match&&sameDay(match,e)&&(norm(match.title)===norm(e.title)||reviewedAlias)&&Date.parse(match.startsAt)===Date.parse(e.startsAt)){
     skipped.push({...record,skip:reviewedAlias?"Already present (original promoter title crosschecked against identical venue ticket ID, room, date and clock)":"Already present (same exact room/date/bill and clock)"});continue;
    }
    held.push({...record,hold:"Original promoter/ticket occurrence overlaps an existing event; compare identity, bill, room and clock before editing"});continue;
   }
  }

  if(source==="coffin-club"&&e.sourceCalendar===coffin.SOURCE_CALENDAR){
   const previous=[...existing,...accepted].filter(v=>v.venue===e.venue&&(
    (v.sourceCalendar===coffin.SOURCE_CALENDAR&&v.sourceEventId===e.sourceEventId)||
    (identity&&eventIdentity(v,source)===identity)));
   if(previous.length){
    const same=previous.length===1&&(!previous[0].sourceEventId||previous[0].sourceEventId===e.sourceEventId)&&Date.parse(previous[0].startsAt)===Date.parse(e.startsAt)&&norm(previous[0].title)===norm(e.title)&&previous[0].url===e.url&&eventIdentity(previous[0],source)===identity;
    if(same)skipped.push({sourceId:source,skip:"Already present (same Coffin Club occurrence)",title:e.title,url:e.url,date:day,venue:e.venue});
    else held.push({sourceId:source,hold:"Coffin Club provider ID or ticket link matches an existing event; review the billing, link and time before changing that listing",title:e.title,url:e.url,date:day,venue:e.venue,...(previous.length===1&&existing.includes(previous[0])?{approvedMatchId:previous[0].id}:{})});
    continue;
   }
  }
  const etixId=source==="revolution-hall"?revolutionIdentity(e):null;
  if(etixId){
   const previous=[...existing,...accepted].filter(v=>revolutionIdentity(v)===etixId);
   const sameOccurrence=previous.length===1&&revolutionOccurrence(previous[0])===revolutionOccurrence(e);
   if(observedEtix.get(etixId)>1||previous.length>1||previous.length&&!sameOccurrence){
    held.push({sourceId:source,hold:"Etix event ID reused or date/room differs; review identity",title:e.title,url:e.url,date:day,venue:e.venue});continue;
   }
   if(sameOccurrence){
    const a=previous[0];
    if(a.url===e.url&&a.title===e.title&&Date.parse(a.startsAt)===Date.parse(e.startsAt)){
     skipped.push({sourceId:source,skip:"Already present (same original Revolution Hall Etix occurrence)",title:e.title,url:e.url,date:day,venue:e.venue});
    }else{
     held.push({sourceId:source,hold:"Original Revolution Hall Etix ID, date and room match an existing listing; review title, link, time and availability"+
      (soldOutLabel(e.title)&&!soldOutLabel(a.title)?"; sold-out label observed; verify current availability":""),
      title:e.title,url:e.url,date:day,venue:e.venue,...(existing.includes(a)?{approvedMatchId:a.id}:{})});
    }
    continue;
   }
  }
  const turnId=turnIdentity(e);
  if(turnId){
   const previous=[...existing,...accepted].filter(v=>turnIdentity(v)===turnId);
   if(previous.length){
    const same=previous.length===1&&Date.parse(previous[0].startsAt)===Date.parse(e.startsAt)&&
      previous[0].title===e.title&&previous[0].url===e.url;
    if(same)skipped.push({sourceId:source,skip:"Already present (same original Turn OpenDate event)",title:e.title,url:e.url,date:day,venue:e.venue});
    else held.push({sourceId:source,hold:"Original Turn OpenDate event ID matches an existing listing; review billing, link, date and time",
     title:e.title,url:e.url,date:day,venue:e.venue,...(previous.length===1&&existing.includes(previous[0])?{approvedMatchId:previous[0].id}:{})});
    continue;
   }
  }
  const offbeatId=offbeatIdentity(e);
  if(offbeatId){
   const previous=[...existing,...accepted].filter(v=>offbeatIdentity(v)===offbeatId);
   if(previous.length){
    const same=previous.length===1&&offbeatOccurrence(previous[0])===offbeatOccurrence(e);
    if(same&&previous[0].title===e.title&&previous[0].url===e.url){
     skipped.push({sourceId:source,skip:"Already present (same original Off Beat event)",title:e.title,url:e.url,date:day,venue:e.venue});continue;
    }
    held.push({sourceId:source,hold:same?"Original Off Beat provider ID matches published occurrence; billing/permalink changed; review existing listing":"Off Beat provider ID reused or date/room differs; review identity",title:e.title,url:e.url,date:day,venue:e.venue,...(previous.length===1&&existing.includes(previous[0])?{approvedMatchId:previous[0].id}:{})});continue;
   }
  }
  // A reworded lineup at the SAME original event URL is an existing bill,
  // rather than a mystery duplicate that stalls review on every refresh.
  if(source==="the-six"&&identity){
   const prior=[...existing,...accepted].filter(v=>v.startsAt.slice(0,10)===day&&eventIdentity(v,source)===identity);
   if(prior.length&&(prior.length!==1||prior[0].venue!==e.venue||Date.parse(prior[0].startsAt)!==Date.parse(e.startsAt))){
    held.push({sourceId:source,hold:"Original Six permalink/date matches but the room or listed start changed; review the existing occurrence",title:e.title,url:e.url,date:day,venue:e.venue,...(prior.length===1?{approvedMatchId:prior[0].id}:{})});continue;
   }
  }
  if(source==="extradition"&&identity){
   const prior=[...existing,...accepted].filter(v=>eventIdentity(v,source)===identity);
   if(prior.length){
    if(prior.length===1&&sameDay(prior[0],e)&&Date.parse(prior[0].startsAt)===Date.parse(e.startsAt)&&norm(prior[0].title)===norm(e.title))skipped.push({sourceId:source,skip:"Already present (same Extradition occurrence)",title:e.title,url:e.url,date:day,venue:e.venue});
    else held.push({sourceId:source,hold:"Original Extradition permalink matches a changed date, clock or billing; review existing listing",title:e.title,url:e.url,date:day,venue:e.venue,...(prior.length===1&&existing.includes(prior[0])?{approvedMatchId:prior[0].id}:{})});
    continue;
   }
  }
  // A Dante's ticket permalink identifies the occurrence, not an immutable
  // lineup or time. Do not silently skip a changed original dated bill.
  // Only report review proposals; existing canonical data is never replaced here.
  if(source==="dantes"&&identity&&e.venue==="Dante's"){
   const prior=[...existing,...accepted].filter(v=>sameDay(v,e)&&eventIdentity(v,source)===identity);
   if(prior.length){
    const a=prior[0], originalBilling=v=>v.sourceBilling&&typeof v.sourceBilling==="object"&&
     v.sourceBilling.headliner&&v.sourceBilling.support ? [norm(v.sourceBilling.headliner),norm(v.sourceBilling.support)].join("|"):null;
    const oldBill=originalBilling(a),newBill=originalBilling(e);
    const sameBill=oldBill&&newBill?oldBill===newBill:!oldBill&&norm(a.title)===norm(e.title);
    const sameClock=Date.parse(a.startsAt)===Date.parse(e.startsAt);
    if(prior.length===1&&sameClock&&sameBill){
     skipped.push({sourceId:source,skip:"Already present (same Dante's original dated bill and clock)",title:e.title,url:e.url,date:day,venue:e.venue});
    }else{
     held.push({sourceId:source,hold:"Original Dante's permalink matches an existing occurrence; review changed billing or showtime",title:e.title,url:e.url,date:day,venue:e.venue,
      ...(prior.length===1&&existing.includes(a)?{approvedMatchId:a.id}:{})});
    }
    continue;
   }
  }
  if(identity&&[...existing,...accepted].some(v=>sameDay(v,e)&&eventIdentity(v,source)===identity)){
   skipped.push({sourceId:source,skip:"Already present (same original event permalink)",title:e.title,url:e.url,date:day,venue:e.venue});continue;
  }
  if(existing.some(v=>v.url===e.url&&v.startsAt.slice(0,10)!==day&&(new URL(v.url).pathname.includes("/events/")||source==="atlantis-lounge"||source==="realm-pdx")&&
   !(["realm-pdx","oregon-convention-center"].includes(source)&&x.sourceDates?.includes(v.startsAt.slice(0,10))))){
   held.push({sourceId:source,hold:"Potential reschedule of an existing event URL",title:e.title,url:e.url,date:day,venue:e.venue});continue;
  }
  // Per-event original identity takes precedence over same-title/date batching;
  // two independent sessions with the same headliner must reach comparison.
  const key=identity?e.venue.toLowerCase()+"|"+day+"|"+identity:
    e.venue.toLowerCase()+"|"+day+"|"+norm(e.title)+"|"+(["wonder-ballroom","mississippi-polaris","starday-tavern","turn-turn-turn","the-off-beat","aladdin-theater","mission-theater"].includes(source)?e.startsAt.slice(11,16):"");
  if(seen.has(key)||existing.some(v=>(((source==="aladdin-theater"&&aladdin.ticketUrl(e.url))||(source==="mission-theater"&&mission.eventUrl(e.url)))&&v.url===e.url&&v.venue===e.venue&&Date.parse(v.startsAt)===Date.parse(e.startsAt))||v.id===e.id||(sameDay(v,e)&&norm(v.title)===norm(e.title)&&!distinctTimedVenueShows(v,e)&&
    !(identity&&eventIdentity(v,source)&&identity!==eventIdentity(v,source))))){
   skipped.push({sourceId:source,skip:"Already present",title:e.title,url:e.url,date:day,venue:e.venue});continue;
  }
  const others=[...existing,...accepted].filter(v=>sameDay(v,e));
  if(source==="kenton-club"&&e.url===kenton.SOURCE_URL&&others.length){
   held.push({sourceId:source,hold:"Kenton roster already has a bill on this date; check for a lineup update or a separate event",title:e.title,url:e.url,date:day,venue:e.venue});continue;
  }
  // Preserve prior date-only handling: distinct official untimed venue entries
  // are separately reviewed, never manufactured into a fake shared clock.
  // A separately announced Coffin dance party can be independently
  // attendable even if an earlier curated show includes it. The observed
  // original description explicitly offers an alternative cover (not inferred
  // from a second DJ name or a different clock). Keep this narrowly scoped
  // to a distinct verified provider identity and one earlier same-room bill;
  // no price/status assertion or trusted auto-publication is introduced.
  const prior=others.length===1?others[0]:null;
  const separateCoffinAdmission=source==="coffin-club"&&e.sourceCalendar===coffin.SOURCE_CALENDAR&&
   !!coffin.providerId(e.sourceEventId)&&!!coffinIdentity(e)&&e.startTimeKind==="listed"&&
   /^dj\s+\S/i.test(e.title)&&prior&&!!coffinIdentity(prior)&&coffinIdentity(prior)!==coffinIdentity(e)&&
   Date.parse(e.startsAt)-Date.parse(prior.startsAt)>=60*60000&&
   /\bticket\s+includes\s+(?:the\s+)?dance\s+party\s*[!.;,–—-]*\s*or\s+\$\d{1,3}(?:\.\d{2})?\s+cover\b/i.test(x.sourceContext||"");
  // Alberta's recurring patio trivia has a separate original event page and
  // explicitly describes the space and host, even when an unrelated bill
  // starts at the same time. Do not waive overlapping venue/date holds for
  // arbitrary events or for two patio/trivia records. Only propose for review.
  const patioTrivia=v=>v.venue==="Alberta Street Pub"&&v.category==="Other"&&
   /^Bridgetown Trivia on the Heated Patio!?$/i.test(v.title)&&
   /\bfree event on our heated patio hosted by bridgetown trivia\b/i.test(v.description||"")&&
   !!eventIdentity(v,"alberta-street-pub")&&v.sources?.some(s=>s.kind==="organizer"&&s.url===v.url);
  const separateAlbertaTrivia=(a,b)=>source==="alberta-street-pub"&&a.venue===b.venue&&
   a.startTimeKind==="listed"&&b.startTimeKind==="listed"&&
   !!eventIdentity(a,source)&&!!eventIdentity(b,source)&&eventIdentity(a,source)!==eventIdentity(b,source)&&
   a.sources?.some(s=>s.kind==="organizer"&&s.url===a.url)&&b.sources?.some(s=>s.kind==="organizer"&&s.url===b.url)&&
   distinctTitles(a.title,b.title)&&(!!patioTrivia(a)!==!!patioTrivia(b))&&
   !/\b(?:patio|trivia)\b/i.test(patioTrivia(a)?[b.title,b.description].join(" "):[a.title,a.description].join(" "));
  if(others.some(v=>!(v.startTimeKind==="date-only"&&e.startTimeKind==="date-only")&&!distinctTimedVenueShows(v,e)&&!separateAlbertaTrivia(v,e))&&!separateCoffinAdmission){
   held.push({sourceId:source,hold:"Same venue/date; different existing bill; manual comparison",title:e.title,url:e.url,date:day,venue:e.venue,
    ...(source==="coffin-club"&&x.sourceContext?{sourceContext:x.sourceContext}:{})});continue;
  }
  if(separateCoffinAdmission)e.tags=[...new Set([...(e.tags||[]),"Separate admission described by source; review combined versus separate bill"])];
  if(others.some(v=>separateAlbertaTrivia(v,e)))e.tags=[...new Set([...(e.tags||[]),"Original venue explicitly lists separate heated-patio trivia; review room and bill"])];
  if(others.length){
   e.tags=[...new Set([...(e.tags||[]),"Separate same-day source listing; review bill and room"])];
  }
  accepted.push(e);seen.add(key);
 }
 return {accepted,held,skipped};
}
async function fetchItems(source){
 if(source.adapter==="lonely-god-original")return lonely.fetchEvents(source);
 if(source.adapter==="extradition-original")return extradition.fetchEvents(source);
 if(sceneAdapters.includes(source.adapter))return sceneCalendars.fetchEvents(source);
 if(source.adapter==="treetix-public-json")return treetix.fetchEvents(source);
 if(source.adapter==="mammoth-original-promoter")return mammoth.fetchEvents();
 if(source.adapter==="turntable-1905-ssr")return the1905.fetchEvents(source);
 if(source.adapter==="nova-official-schema")return nova.fetchNovaEvents();
 if(source.adapter==="mission-official-html")return mission.fetchEvents(source);
 if(source.adapter==="lolas-mcmenamins-html")return lola.fetchEvents(source);
 if(source.adapter==="mcmenamins-room-html")return mcRooms.fetchEvents(source);
 if(source.adapter==="showdown-original-html")return showdown.fetchEvents(source);
 if(source.adapter==="45east-redcube-original")return redcube.fetchEvents(source);
 if(source.adapter==="aladdin-official-html")return aladdin.fetchEvents(source);
 if(source.adapter==="alberta-squarespace-json")return alberta.fetchEvents(source);
 if(source.adapter==="a-beat-happening-squarespace")return abh.fetchEvents(source);
 if(source.adapter==="alberta-rose-original-html")return rose.fetchEvents(source);
 if(source.adapter==="doug-fir-original-html")return doug.fetchEvents(source);
 if(source.adapter==="monqui-promoter-html")return promoter.fetchMonqui(source);
 if(source.adapter==="six-original-html")return six.fetchEvents(source);
 if(source.adapter==="stumptown-axs-html")return promoter.fetchStumptown(source);
 if(source.adapter==="jack-london-original-html")return jlr.fetchEvents(source);
  if(source.adapter==="atlantis-original-html")return atlantis.fetchEvents(source);
 if(source.adapter==="offbeat-official-html")return offbeat.fetchEvents(source);
 if(source.adapter==="venuepilot-public-api")return coffin.fetchCoffinEvents();
 if(source.adapter==="starday-google-html")return starday.fetchOfficialStarday(source);
 if(source.adapter==="turnturnturn-opendate"){
  if(source.url!==turn.CALENDAR_URL||source.baseUrl!=="https://turnturnturnpdx.com")throw Error("Unapproved venue calendar host");
  const check=async url=>{
   const u=new URL(url);
   if(u.protocol!=="https:"||u.hostname!=="app.opendate.io"||u.username||u.password)throw Error("Unapproved OpenDate host");
   const response=await fetch(url,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},
    signal:AbortSignal.timeout(14000),redirect:"error"});
   if(!response.ok||!response.headers.get("content-type")?.includes("text/html"))throw Error("OpenDate public event page returned "+response.status);
   const body=await response.text();
   if(body.length>1400000)throw Error("OpenDate public document too large");
   return body;
  };
  const official=turn.parseRoster(await check(source.url)),reviewed=[];
  for(let i=0;i<official.length;i+=4){
   const batch=await Promise.all(official.slice(i,i+4).map(async item=>{
    if(item.hold)return item;
    try{return turn.parseDetail(await check(item.fullUrl),item);}
    catch(e){return {hold:"Official event page unavailable: "+String(e.message||e),url:item.fullUrl,title:item.title};}
   }));
   reviewed.push(...batch);
  }
  if(!reviewed.some(x=>x.startDate))throw Error("No valid original OpenDate event-detail records");
  return reviewed;
 }

 const u=new URL(source.url),home=new URL(source.baseUrl);
 const blackWaterIcs=source.adapter==="black-water-ics" && u.href==="https://calendar.google.com/calendar/ical/blackwater.venue.calendar%40gmail.com/public/basic.ics"
   && home.origin==="https://bar.blackwaterpdx.com";
 if(u.protocol!=="https:"||(!blackWaterIcs&&u.hostname!==home.hostname)||!["squarespace-json","twilight-html","star-theater-html","promoter-list-html","black-water-ics","hosted-venue-html","dantes-live-html","wonder-ballroom-html","revolution-events-html","crystal-official-html","mississippi-polaris-html","holocene-event-html","starday-google-html","kenton-official-html"].includes(source.adapter))throw Error("Unsafe or unsupported source adapter");
 const response=await fetch(u,{headers:{"Accept":source.adapter==="squarespace-json"?"application/json":blackWaterIcs?"text/calendar":"text/html","User-Agent":"SHOWS-event-review/0.1"},signal:AbortSignal.timeout(18000),redirect:blackWaterIcs?"follow":"error"});
 if(blackWaterIcs&&new URL(response.url).hostname!=="calendar.google.com")throw Error("Public calendar redirected outside approved Google host");
 if(!response.ok)throw Error("HTTP "+response.status);
 const body=await response.text();
 if(body.length>3000000)throw Error("Feed exceeds size limit");
 if(source.adapter==="black-water-ics")return adapters.parseBlackWaterIcs(body,source,localDay(new Date()));
 if(source.adapter==="kenton-official-html")return kenton.parseKenton(body);
 if(source.adapter==="mississippi-polaris-html"){
  const visited=new Set([u.href]),queue=indie.pages(body),rows=[...indie.parseMississippi(body,source)];
  while(queue.length){
   const link=queue.shift();
   if(visited.has(link))continue;
   if(visited.size>=12)throw Error("Mississippi / Polaris pagination exceeds bounded 12-page coverage");
   visited.add(link);
   const res=await fetch(link,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},signal:AbortSignal.timeout(16000),redirect:"error"});
   if(!res.ok||!res.headers.get("content-type")?.includes("text/html"))throw Error("Mississippi / Polaris pagination returned invalid response");
   const html=await res.text();
   if(html.length>3000000)throw Error("Mississippi / Polaris paginated page exceeds size limit");
   rows.push(...indie.parseMississippi(html,source));
   for(const next of indie.pages(html))if(!visited.has(next)&&!queue.includes(next))queue.push(next);
  }
  const seen=new Set();
  return rows.filter(x=>{if(!x.fullUrl)return true;if(seen.has(x.fullUrl))return false;seen.add(x.fullUrl);return true;});
 }
 if(source.adapter==="starday-google-html")return starday.parseStarday(body,source);
 if(source.adapter==="holocene-event-html"){
  const original=holocene.links(body),rows=[];
  for(let i=0;i<original.length;i+=4){
   const found=await Promise.all(original.slice(i,i+4).map(async link=>{
    try{
     const response=await fetch(link,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},redirect:"error",signal:AbortSignal.timeout(14000)});
     if(!response.ok)return {hold:"Original Holocene detail HTTP "+response.status,url:link};
     if(!response.headers.get("content-type")?.includes("text/html"))return {hold:"Original Holocene page is not HTML",url:link};
     const html=await response.text();if(html.length>1300000)return {hold:"Holocene event detail too large",url:link};
     return holocene.parseDetail(html,link);
    }catch(e){return {hold:"Official Holocene detail fetch failed: "+String(e.message||e),url:link};}
   }));
   rows.push(...found);
  }
  if(!rows.some(x=>x.startDate))throw Error("Holocene venue events lack verified Pacific dated source schema");
  return rows;
 }
 if(source.adapter==="crystal-official-html"){
  const visited=new Set(),queue=[{url:source.url,html:body}],eventLinks=new Set();
  // McMenamins' independent Crystal site, not the multivenue corporate calendar.
  while(queue.length){
   const current=queue.shift();
   if(visited.has(current.url))continue;
   visited.add(current.url);
   const next=crystal.pages(current.html);
   if(/\/events\/page\/(?:1[3-9]|[2-9]\d+)\//i.test(current.html))throw Error("Crystal primary archive exceeds the bounded 12-page coverage; review pagination before importing");
   for(const url of crystal.links(current.html))eventLinks.add(url);
   for(const link of next){
    if(visited.has(link)||queue.some(v=>v.url===link))continue;
    if(visited.size+queue.length>=12)throw Error("Crystal event pagination exceeds 12 pages; manual coverage audit required");
    const res=await fetch(link,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},signal:AbortSignal.timeout(16000),redirect:"error"});
    if(!res.ok||!res.headers.get("content-type")?.includes("text/html"))throw Error("Crystal archive pagination returned invalid response");
    const text=await res.text();if(text.length>2500000)throw Error("Crystal archive exceeds 2.5MB page limit");
    queue.push({url:link,html:text});
   }
  }
  if(eventLinks.size>144)throw Error("Crystal official archive too large; hold for source audit");
  const original=[...eventLinks],rows=[];
  for(let i=0;i<original.length;i+=4){
   const found=await Promise.all(original.slice(i,i+4).map(async link=>{
    try{
     const response=await fetch(link,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},signal:AbortSignal.timeout(16000),redirect:"error"});
     if(!response.ok)return {hold:"Crystal first-party event detail HTTP "+response.status,url:link};
     if(!response.headers.get("content-type")?.includes("text/html"))return {hold:"Crystal event detail is not HTML",url:link};
     const html=await response.text();if(html.length>1500000)return {hold:"Crystal event detail exceeds 1.5MB",url:link};
     return crystal.parseDetail(html,link);
    }catch(e){return {hold:"Crystal official detail unavailable: "+String(e.message||e),url:link};}
   }));
   rows.push(...found);
  }
  if(!rows.some(x=>x.startDate))throw Error("Crystal venue archive yielded no confirmed dated events");
  return rows;
 }
 if(source.adapter==="revolution-events-html"){
  const rows=revolution.parseRevolution(body,source);
  if(!rows.some(x=>x.startDate))throw Error("Revolution Hall official calendar returned no verified full-date show cards");
  return rows;
 }
 if(source.adapter==="twilight-html"){
  const links=adapters.parseTwilightLinks(body,source);
  if(!links.length)throw Error("Twilight calendar has no event detail links");
  const rows=[];
  for(const link of links){
   try{
    const detail=await fetch(link,{headers:{"Accept":"text/html","User-Agent":"SHOWS-event-review/0.1"},signal:AbortSignal.timeout(18000),redirect:"error"});
    if(!detail.ok){rows.push({hold:"Twilight event page HTTP "+detail.status,url:link});continue;}
    rows.push(adapters.parseTwilightDetail((await detail.text()).slice(0,450000),link,source));
   }catch(e){rows.push({hold:"Twilight event fetch failed: "+String(e.message||e),url:link});}
  }
  return rows;
 }
 if(source.adapter==="wonder-ballroom-html"){
  const {links,evidence}=wonder.parseWonderCalendar(body,source),rows=[];
  for(let i=0;i<links.length;i+=4){
   const group=await Promise.all(links.slice(i,i+4).map(async link=>{
    try{
     const detail=await fetch(link,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},signal:AbortSignal.timeout(14000),redirect:"error"});
     if(!detail.ok)return {hold:"Wonder Ballroom detail HTTP "+detail.status,url:link};
     if(!detail.headers.get("content-type")?.includes("text/html"))return {hold:"Wonder Ballroom detail did not return HTML",url:link};
     const page=await detail.text();
     if(page.length>1000000)return {hold:"Wonder Ballroom detail exceeds size limit",url:link};
     return wonder.parseWonderDetail(page,link,source,evidence.get(link));
    }catch(e){return {hold:"Wonder Ballroom detail unavailable: "+String(e.message||e),url:link};}
   }));
   rows.push(...group);
  }
  if(!rows.some(x=>x.startDate))throw new DetailBatchError("Wonder Ballroom calendar returned no year-confirmed dated shows",rows);
  return rows;
 }
 if(source.adapter==="dantes-live-html"){
  const links=dantes.parseDantesLinks(body,source);
  const rows=[];
  for(let i=0;i<links.length;i+=4){
   const group=await Promise.all(links.slice(i,i+4).map(async link=>{
    try{
     const detail=await fetch(link,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},signal:AbortSignal.timeout(14000),redirect:"error"});
     if(!detail.ok)return {hold:"Dante's detail HTTP "+detail.status,url:link};
     if(!detail.headers.get("content-type")?.includes("text/html"))return {hold:"Dante's detail did not return HTML",url:link};
     const html=await detail.text();
     if(html.length>1000000)return {hold:"Dante's detail exceeds size limit",url:link};
     return dantes.parseDantesDetail(html,link,source);
    }catch(e){return {hold:"Dante's detail unavailable: "+String(e.message||e),url:link};}
   }));
   rows.push(...group);
  }
  if(!rows.some(x=>x.startDate))throw Error("Dante's calendar returned no verified event dates and showtimes");
  return rows;
 }
 if(source.adapter==="hosted-venue-html"){
  const pages=[{url:source.url,html:body}],visited=new Set(),eventLinks=new Set();
  while(pages.length){
   const current=pages.shift();
   if(visited.has(current.url))continue;
   visited.add(current.url);
   for(const link of hosted.parseHostedLinks(current.html,source))eventLinks.add(link);
   for(const pageUrl of hosted.parseHostedPages(current.html,source)){
    if(visited.has(pageUrl)||pages.some(x=>x.url===pageUrl))continue;
    if(visited.size+pages.length>=12)throw Error(source.name+" event pagination exceeds 12 pages; audit coverage rather than truncate");
    const pageResponse=await fetch(pageUrl,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},signal:AbortSignal.timeout(14000),redirect:"error"});
    if(!pageResponse.ok||!pageResponse.headers.get("content-type")?.includes("text/html"))throw Error(source.name+" event pagination returned invalid response");
    const pageHtml=await pageResponse.text();
    if(pageHtml.length>1600000)throw Error(source.name+" event archive page exceeds size limit");
    pages.push({url:pageUrl,html:pageHtml});
   }
  }
  const links=[...eventLinks];
  if(!links.length)throw Error(source.name+" calendar yielded no first-party event links across pagination");
  if(links.length>240)throw Error(source.name+" calendar exceeds bounded event-link coverage; audit pagination");
  const rows=[];
  // Bound parallelism and stop on unparseable primary source changes.
  for(let i=0;i<links.length;i+=4){
   const group=await Promise.all(links.slice(i,i+4).map(async link=>{
    try{
     const detail=await fetch(link,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},signal:AbortSignal.timeout(14000),redirect:"error"});
     if(!detail.ok)return {hold:"Official detail returned HTTP "+detail.status,url:link};
     if(!detail.headers.get("content-type")?.includes("text/html"))return {hold:"Official detail is not HTML",url:link};
     const page=await detail.text();
     if(page.length>1000000)return {hold:"Venue detail exceeds size limit",url:link};
     return hosted.parseHostedDetail(page,link,source);
    }catch(e){return {hold:"Official detail fetch failed: "+String(e.message||e),url:link};}
   }));
   rows.push(...group);
  }
  if(!rows.some(x=>x.startDate))throw Error("No verified time-bearing show details from official venue");
  return rows;
 }
 if(source.adapter==="star-theater-html"){
  const items=adapters.parseStar(body,source);
  if(!items.length)throw Error("Star Theater layout changed; no dated events parsed");
  for(const item of items){
    try{
      const response=await fetch(item.fullUrl,{headers:{Accept:"text/html","User-Agent":"SHOWS-artwork-review/0.1"},signal:AbortSignal.timeout(14000),redirect:"error"});
      if(response.ok){
        const html=(await response.text()).slice(0,550000);
        item.artwork=adapters.eventArtworkFromHtml(html,item.fullUrl)||item.artwork;
      }
    }catch(_){}
  }
  return items;
 }
 if(source.adapter==="promoter-list-html"){
  const items=adapters.parseSoundcontrol(body,source);
  if(!items.length)throw Error("Soundcontrol roster unavailable or changed");
  const verified=[];
  for(const item of items){
   if(item.hold||!item.fullUrl){verified.push(item);continue;}
   try{
    const u=new URL(item.fullUrl);
    if(u.protocol!=="https:"||u.hostname!=="www.treetix.com"||u.pathname!=="/event"||u.searchParams.get("cal")!=="soundcontrol")throw Error("Ticket URL outside approved provider");
    const response=await fetch(u,{headers:{"Accept":"text/html","User-Agent":"SHOWS-event-review/0.1"},signal:AbortSignal.timeout(15000),redirect:"error"});
    if(!response.ok){verified.push({...item,detailHold:"Ticket page HTTP "+response.status+"; date-only staging"});continue;}
    verified.push(adapters.parseSoundcontrolDetail((await response.text()).slice(0,500000),item));
   }catch(e){verified.push({...item,detailHold:"Ticket data unavailable; stage date-only: "+String(e.message||e)});}
  }
  return verified;
 }
 let json;try{json=JSON.parse(body)}catch(_){throw Error("Venue returned non-JSON response");}
 return itemsOf(json).map(item=>{
  if(source.id==="no-fun")item=normalizeNoFun(item);
  const raw=item.assetUrl||item.image?.assetUrl||item.image?.url||item.thumbnailUrl;
  const url=adapters.artworkCandidate(raw,source.url);
  return url?{...item,artwork:{url,sourceUrl:source.url,origin:"official-event-page",credit:"Venue event listing",usageApproved:null}}:item;
 });
}
// Measure every valid source observation before reconciliation, not just new
// proposals. Already-published bills still provide useful metadata evidence.
// Previously approved event-specific performer cards are useful cross-source
// identity research leads, not proof that a same-name artist is on a new bill.
function priorPerformerEvidence(approved=[]){
 const index=new Map();
 for(const e of approved){
  if(!e.performerTags?.length)continue;
  const original=treetix.eventCalendar(e.url);
  if(!original||!["highwatermark","soundcontrol"].includes(original.calendar)||e.venue!=="High Water Mark Lounge")continue;
  for(const p of e.performerTags){
   if(typeof p.name!=="string"||!/^https:\/\/[a-z0-9-]+\.bandcamp\.com\/?$/i.test(p.url||"")||!p.styles?.length)continue;
   const key=p.name.normalize("NFC").trim().replace(/\s+/g," ").toLowerCase();
   if(!key)continue;
   const rows=index.get(key)||[];
   if(!rows.some(row=>row.artistUrl===p.url&&row.eventUrl===e.url))rows.push({name:p.name,artistUrl:p.url,eventUrl:e.url,date:e.startsAt.slice(0,10),styles:[...p.styles]});
   index.set(key,rows);
  }
 }
 return index;
}
function artistPilotMetrics(found,sourceRuns,sourceRegistry,approved=[]){
 const prior=priorPerformerEvidence(approved);
 const rows=[];
 for(const src of sourceRegistry.filter(s=>s.status==="pilot-enabled"&&s.adapter==="twilight-html")){
  const run=sourceRuns.find(r=>r.id===src.id);
  const observed=[...new Map(found.filter(r=>r.event?.discovery?.sourceId===src.id)
   .map(r=>[r.event.id,r.event])).values()];
  const music=observed.filter(e=>e.category==="Music");
  const structured=music.filter(e=>e.sourcePerformers?.length);
  let performers=0,matched=0,unmatched=0,genreAddedBills=0,matchedBills=0;
  const unresolved=[],lineupResearch=[];
  for(const e of structured){
   const lineup=collapsedLineup(e);
   if(lineup)lineupResearch.push({eventId:e.id,title:e.title,date:e.startsAt?.slice(0,10)||"",eventUrl:e.url,status:lineup.status,
    candidates:lineup.candidates.map(name=>({name,registryNameCandidates:diagnoseSourceArtist({name,urls:[]}).nameCandidates,priorEvidence:prior.get(name.normalize("NFC").trim().replace(/\s+/g," ").toLowerCase())||[]}))});
   // Count individual source performer records, not deduplicated artist names.
   for(const p of e.sourcePerformers){
    performers++;
    const d=diagnoseSourceArtist(p);
    if(d.reason==="matched")matched++;
    else {
     unmatched++;
     unresolved.push({...d,eventId:e.id,title:e.title,date:e.startsAt?.slice(0,10)||"",eventUrl:e.url});
    }
   }
   if(e.artistGenreEvidence?.length)matchedBills++;
   if(e.tags.some(t=>t.startsWith("Artist-evidenced ")))genreAddedBills++;
  }
  rows.push({sourceId:src.id,status:run?.status||"not-run",observed:observed.length,
   music:music.length,structured:structured.length,matchedBills,performers,matched,unmatched,genreAddedBills,
   lineupUnverified:structured.length,unresolved,lineupResearch});
 }
 return rows;
}
function renderArtistPilot(rows){
 const lines=["## Artist evidence ingestion pilot (this run)","",
  "Distinct valid source occurrences before reconciliation, including already-published events. Structured rosters do not establish full lineup completeness. Unclassified event types are excluded from the known-music denominator. No source support is inferred from a failed or empty run.","",
  "| Source | Status | Observed | Known music | Structured roster | Matched bills | Performer records | Matched | Unmatched | New genre on bill | Lineup unverified |",
  "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |"];
 for(const r of rows)lines.push("| "+[r.sourceId,r.status,r.observed,r.music,r.structured,r.matchedBills,r.performers,r.matched,r.unmatched,r.genreAddedBills,r.lineupUnverified].join(" | ")+" |");
 const cell=value=>String(value??"").replace(/[|\r\n]/g," ").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\x60/g,"'").slice(0,1200);
 lines.push("","### Unmatched artist identity diagnostics","",
  "Reasons are evidence gaps, not genre assertions. Name and URL candidate counts are separate: a missing link can also coincide with a registry gap. Only uniquely matched name-and-link pairs qualify for reuse.","",
  "| Source | Reason | Performer observations |","| --- | --- | ---: |");
 for(const r of rows){
  const counts=new Map();
  for(const d of r.unresolved||[])counts.set(d.reason,(counts.get(d.reason)||0)+1);
  for(const [reason,count] of [...counts].sort((a,b)=>a[0].localeCompare(b[0])))lines.push("| "+[r.sourceId,reason,count].map(cell).join(" | ")+" |");
 }
 for(const r of rows){
  if(!r.unresolved?.length)continue;
  lines.push("","#### "+cell(r.sourceId)+" — individual unresolved performers","",
   "| Date | Event | Performer | Reason | Registry name candidates | Registry URL candidates | Source identity links | Original listing |",
   "| --- | --- | --- | --- | ---: | ---: | --- | --- |");
  for(const d of r.unresolved)lines.push("| "+[d.date,d.title,d.name||"(missing)",d.reason,d.nameCandidates,d.linkCandidates,d.links.join(", ")||"(none)",d.eventUrl].map(cell).join(" | ")+" |");
 }

 lines.push("","### Collapsed lineup research (candidates only)","",
  "These names are parsed from a source field that repeats the full event title without identity links. They are leads, not verified artist identities or genre claims. Registry name candidates never authorize reuse. Program and ambiguous titles may require manual interpretation.","",
  "| Source | Collapsed fields | Fields with candidates | Artist candidate observations | Unparsed fields |",
  "| --- | ---: | ---: | ---: | ---: |");
 for(const r of rows){
  const research=r.lineupResearch||[];
  lines.push("| "+[r.sourceId,research.length,research.filter(x=>x.candidates.length).length,research.reduce((n,x)=>n+x.candidates.length,0),research.filter(x=>!x.candidates.length).length].map(cell).join(" | ")+" |");
 }
 lines.push("","| Date | Original event title | Parsing status | Artist candidates (registry name candidates in parentheses) | Original listing |",
  "| --- | --- | --- | --- | --- |");
 for(const r of rows)for(const row of r.lineupResearch||[])lines.push("| "+[row.date,row.title,row.status,row.candidates.map(a=>a.name+" ("+a.registryNameCandidates+")").join("; ")||"(manual review)",row.eventUrl].map(cell).join(" | ")+" |");
 lines.push("","### Prior approved performer evidence (identity research leads only)","",
  "These records connect an extracted name to artist-specific Bandcamp evidence from a different approved original event. They do not establish that the same artist plays the current event. Review identity before binding or transferring genres.","",
  "| Current event | Candidate | Prior artist profile | Prior original listing | Prior genre evidence |",
  "| --- | --- | --- | --- | --- |");
 for(const r of rows)for(const row of r.lineupResearch||[])for(const a of row.candidates)for(const p of a.priorEvidence||[])lines.push("| "+[row.title,a.name,p.artistUrl,p.eventUrl,p.styles.join(", ")].map(cell).join(" | ")+" |");
 return lines.join("\n")+"\n";
}
function report(r,errors,now,sourceRuns=[],sourceRegistry=[],changeReview=null,artistPilot=[],triage=null){
 const lines=["# SHOWS automated discovery review — "+localDay(now),"",
  "Proposed entries **must be approved before publishing**. Source-listed times are NOT verified as show times.","",
  intakeReview.renderSummary(triage),
  intakeReview.renderImmediate(triage),
  sourceHealthSummary({sourceRuns,sourceRegistry,accepted:r.accepted,held:r.held,skipped:r.skipped,errors}),
  renderChangeReview(changeReview),
  renderArtistPilot(artistPilot),
  "## New candidates: "+r.accepted.length,"",
  ...[...new Set(r.accepted.map(e=>e.discovery?.sourceId).filter(Boolean))].map(id=>"- "+id+": "+r.accepted.filter(e=>e.discovery?.sourceId===id).length+" proposals"),"" ,
  "| Date | Event | Venue | Listed time | Primary listing |",
  "| --- | --- | --- | --- | --- |"];
 for(const e of r.accepted)lines.push("| "+e.startsAt.slice(0,10)+" | "+e.title.replace(/\|/g,"/")+" | "+e.venue+" | "+e.startsAt.slice(11,16)+" (doors/show unverified) | "+e.url+" |");
 lines.push("","## Held for review: "+r.held.length,"");
 for(const line of intakeReview.renderHeld(triage))lines.push(line);
 lines.push("","## Source errors: "+errors.length,"");
 for(const x of errors)lines.push("- "+x.source+": "+x.error);
 lines.push("","## Required editorial checks","",
  "- Verify event type, actual performers and classify musical events as live, DJ or another format before approval.",
  "- Distinguish doors from showtime before merging; change the listed-time label if verified.",
  "- Check duplicates, source permalink, venue/date, ticket status, age, and cancellation information.",
  "- Leave genre, cost, accessibility and end times unknown without evidence.",
  "- After approving and merging this PR, review the corresponding portfolio sync PR.");
 return lines.join("\n")+"\n";
}
const {orderedSources}=require("./editorial-research");
// Archive rows are not useful daily discovery work. Keep any undated row or
// schedule/status hold whose date cannot be established; do not hide future holds.
function scopeStarday(items,now){
 const today=localDay(now),max=discoveryEndDay(now);
 const active=[];let outside=0;
 for(const item of items){
  let day=item.dateOnly||item.date;
  if(!day&&item.startDate)try{const d=new Date(item.startDate);if(Number.isFinite(+d))day=new Intl.DateTimeFormat("en-CA",{timeZone:zone,year:"numeric",month:"2-digit",day:"2-digit"}).format(d);}catch{}
  if(/^20\d\d-\d\d-\d\d$/.test(day||"")&&Number.isFinite(Date.parse(day+"T12:00:00Z"))&&new Date(day+"T12:00:00Z").toISOString().slice(0,10)===day&&(day<today||day>max)){outside++;continue;}
  active.push(item);
 }
 return {active,outside};
}
async function run(opts={}){
 const registry=JSON.parse(fs.readFileSync(path.join(root,"discovery/sources.json"),"utf8"));
 const parsed=parseFile(fs.readFileSync(path.join(root,"events.js"),"utf8"));
 // Apply only source-title-confirmed karaoke category corrections to the local
 // reviewed proposal; the published main dataset is unchanged until PR merge.
 const approvedEvents=parsed.events;
 const karaoke=reclassifyKaraoke(parsed.events);
 parsed.events=karaoke.events;
 const sources=orderedSources(registry.sources);
 if(!sources.length)throw Error("No active sources");
 const now=opts.now||new Date(),found=[],errors=[],sourceRuns=[];
 const fetchTreeTixSnapshot=opts.fetchTreeTixSnapshot||(!opts.load&&treetix.fetchSnapshot);
 const treetixSourceIds=new Set(sources.filter(s=>s.adapter==="treetix-public-json").map(s=>s.id));
 let treetixSnapshot;
 for(const src of sources){
  try{
   let items;
   if(fetchTreeTixSnapshot&&treetixSourceIds.has(src.id)){
    treetixSnapshot??=Promise.resolve().then(()=>fetchTreeTixSnapshot());
    items=treetix.parse(await treetixSnapshot,src);
   }else{
    items=opts.load?await opts.load(src):await fetchItems(src);
   }
   if(!Array.isArray(items))throw Error("Source did not return an array");
   let archived=0;
   if(src.id==="starday-tavern"){const scoped=scopeStarday(items,now);items=scoped.active;archived=scoped.outside;}
   const partial=["showdown","monqui-presents","stumptown-music-hall","the-six","lonely-god","extradition","the-off-beat"].includes(src.id)&&typeof items.partialError==="string"&&items.partialError;
   if(partial){
    errors.push({source:src.id,error:partial});
    sourceRuns.push({id:src.id,status:"failed",partial:true,examined:items.length,...(archived?{outsideReviewWindow:archived}:{}),errorCode:errorCode(partial)});
    console.error(src.id+": "+partial+"; retaining independently validated observations for review");
   }else sourceRuns.push({id:src.id,status:items.length?"checked":"empty",examined:items.length,...(archived?{outsideReviewWindow:archived}:{})});
   if(process.env.SHOWS_DISCOVERY_DEBUG==="1")console.log("SOURCE SAMPLE "+JSON.stringify(items.slice(0,7).map(i=>({title:tidy(i.title),urlId:i.urlId,fields:Object.keys(i).slice(0,20),tags:i.tags,categories:i.categories,excerpt:tidy(i.excerpt,120),body:tidy(i.body,160)}))));
   for(const item of items){
    if(item?.skip){found.push({...item,sourceId:src.id});continue;}
    if(item?.hold){found.push({...item,sourceId:src.id});continue;}
    const record=extract(item,src,now);
    found.push(record.event?record:{...record,sourceId:src.id});
   }
   console.log(src.id+": "+items.length+" source items examined"+(archived?"; "+archived+" outside review window":""));
   }catch(e){
   // An all-held detail batch is still a failed source, but dropping its
   // individual observations hides actionable failures and existing matches.
   if(e instanceof DetailBatchError)for(const row of e.held)found.push({...row,sourceId:src.id});
   errors.push({source:src.id,error:String(e.message||e)});
   sourceRuns.push({id:src.id,status:"failed",examined:e instanceof DetailBatchError?e.examined:0,errorCode:errorCode(e.message||e)});
   console.error(src.id+": "+String(e.message||e));
  }
 }
 if(opts.write!==false && process.env.GITHUB_RUN_ID)fs.writeFileSync(path.join(root,"discovery/source-health-current.json"),JSON.stringify({runId:process.env.GITHUB_RUN_ID,observedAt:now.toISOString(),sources:sourceRuns},null,2)+"\n");
 if(errors.length===sources.length)throw Error("Every source failed; no silent success");
 const changes=detectPublishedChanges(parsed.events,found,{today:localDay(now)});
 const validation=validatePublished(parsed.events,found,sourceRuns,{today:localDay(now)});
 if(opts.write!==false){
  fs.writeFileSync(path.join(root,"discovery/published-validation.json"),JSON.stringify(validation,null,2)+"\n");
  fs.writeFileSync(path.join(root,"discovery/published-validation.md"),renderValidation(validation));
 }
 console.log("CALENDAR REVALIDATION: "+validation.total+" published occurrences; "+validation.urgent.length+" unresolved in the next seven days; "+JSON.stringify(validation.counts));
 // An already-published bill can change even when there are no *new* bills.
 // Give changes their own review document so a routine no-new-events run
 // can still produce an editorial PR rather than silently discarding evidence.
 if(opts.write!==false)fs.writeFileSync(path.join(root,"discovery/published-change-review.md"),renderChangeReview(changes));
 console.log("PUBLISHED EVENT CHANGE WATCH: "+changes.changes.length+" unique source-backed changes; "+changes.ambiguous.length+" ambiguous event URL identities; no published data updated automatically.");
 const result=reconcile(parsed.events,found);
 const triage=intakeReview.analyze({today:localDay(now),approved:approvedEvents,accepted:result.accepted,held:result.held,validation,sourceRuns,sourceRegistry:registry.sources});
 // Source-evidence verification proposes only small, same-day edits to
 // existing bills. The corrections enter the normal owner-review dataset.
 const corrections=proposeCorrections(parsed.events,found,{today:localDay(now),sources:registry.sources});
 const billing=dantes.proposeBilling(corrections.events,found,localDay(now));
 const turnUpdates=turnBilling.propose(billing.events,found,localDay(now));
 const featureUpdates=featuredCoverage.proposeRechecks(turnUpdates.events,found,{today:localDay(now),now,sources:registry.sources});
 if(opts.write!==false)fs.writeFileSync(path.join(root,"discovery/verified-corrections-review.md"),renderVerifiedCorrections(corrections)+featuredCoverage.recheckReview(featureUpdates));
 console.log("FEATURED FRESHNESS: "+featureUpdates.proposals.length+" exact source rechecks prepared; "+featureUpdates.heldBatch+" deferred by bounded batch. Review-only.");
 console.log("VERIFIED CORRECTIONS: "+corrections.proposals.length+" source-confirmed clock edits and "+corrections.details.length+" same-clock detail edits prepared; "+
  corrections.heldBatch+" held as source drift. No historical data auto-published.");
 // Compare the source's valid future candidates to the *approved* dataset;
 // never count newly proposed bills as published coverage.
 const venues=JSON.parse(fs.readFileSync(path.join(root,"discovery/venues.json"),"utf8"));
 const treetixReview=fetchTreeTixSnapshot?await treetixCoverage.review({
  feed:treetixSnapshot??Promise.resolve().then(()=>fetchTreeTixSnapshot()),
  approved:parsed.events,proposed:result.accepted,sources,venueRegistry:venues,
  intakeOutcomes:[...result.held,...result.skipped].filter(record=>treetixSourceIds.has(record.sourceId)),
  now,horizonDays:DISCOVERY_HORIZON_DAYS,write:opts.write!==false
 }):undefined;
 const independentMusicReview=independentMusicCoverage.analyze({
  sources:registry.sources,approved:parsed.events,found,reconciled:result,sourceRuns,today:localDay(now)
 });
 if(opts.write!==false)fs.writeFileSync(path.join(root,"discovery/independent-music-coverage.md"),independentMusicCoverage.report(independentMusicReview));
 const venueGap=analyzeVenueGap({events:parsed.events,sourceRegistry:registry,venueRegistry:venues,
  found,reconciled:result,sourceRuns,today:localDay(now)});
 if(opts.write!==false)fs.writeFileSync(path.join(root,"discovery/priority-venue-gap-audit.md"),reportVenueGap(venueGap));
 console.log("KARAOKE FORMAT REVIEW: "+karaoke.changed.length+" existing source-confirmed listings recategorized; canonical main unchanged until review PR merge.");
 console.log("VENUE GAP 56-DAY: "+JSON.stringify({through:venueGap.end,priorityVenues:venueGap.rows.length,
  parsedFirstParty:venueGap.sourceCandidateCount,notYetMatched:venueGap.totalUnrepresented}));
 console.log(JSON.stringify({proposed:result.accepted.length,bySource:Object.fromEntries(sources.map(s=>[s.id,result.accepted.filter(e=>e.discovery?.sourceId===s.id).length])),held:result.held.length,skipped:result.skipped.length,errors}));
 if(process.env.SHOWS_DISCOVERY_DEBUG==="1")console.log("SAMPLE HELDS "+JSON.stringify(result.held.slice(0,14)));
 if(process.env.SHOWS_DISCOVERY_DEBUG==="1")console.log("PROPOSED TITLES "+JSON.stringify(result.accepted.map(e=>({date:e.startsAt.slice(0,10),title:e.title,url:e.url}))));
 const artistPilot=artistPilotMetrics(found,sourceRuns,registry.sources,parsed.events);
 if(opts.write!==false)fs.writeFileSync(path.join(root,"discovery/latest-review.md"),report(result,errors,now,sourceRuns,registry.sources,changes,artistPilot,triage)+
  (billing.edits.length?"\n## Original Dante's billing updates for review\n\n"+billing.edits.map(e=>"- "+e.title.replace(/[\r\n|]/g," ")+" — "+e.url).join("\n")+"\n":"")+
  "\n## Original Turn OpenDate billing updates for review\n\n"+turnUpdates.edits.length+" prepared corrections; "+turnUpdates.heldBatch+" held as bulk drift. Same provider ID, room, date and clock required; curated/ambiguous changes stay held.\n"+turnUpdates.edits.map(e=>"- "+(e.previousTitle+" → "+e.title).replace(/[\r\n|]/g," ")+" — "+e.url).join("\n")+"\n");
 const reviewResult={...result,errors,sourceRuns,changes,triage,corrections,billingEdits:billing.edits,turnBillingEdits:turnUpdates.edits,featuredRechecks:featureUpdates.proposals,treetixReview,independentMusicReview,artistPilot};
 if(!result.accepted.length&&!karaoke.changed.length&&!corrections.proposals.length&&!corrections.details.length&&!billing.edits.length&&!turnUpdates.edits.length&&!featureUpdates.proposals.length)return reviewResult;
 const newEvents=[...featureUpdates.events,...result.accepted].sort((a,b)=>a.startsAt.localeCompare(b.startsAt)||a.title.localeCompare(b.title));
 const batch="auto-discovery-"+localDay(now)+"-"+(process.env.GITHUB_RUN_NUMBER||"local"),prev=[...(parsed.meta.previousBatches||[])];
 if(parsed.meta.batchId!==batch)prev.push({batchId:parsed.meta.batchId,addedOccurrences:parsed.meta.addedOccurrences});
 const meta={...parsed.meta,sourceCheckedAt:localDay(now),coverageThrough:newEvents.reduce((m,e)=>e.startsAt.slice(0,10)>m?e.startsAt.slice(0,10):m,""),
  totalOccurrences:newEvents.length,addedOccurrences:result.accepted.length,batchId:batch,previousBatches:prev,
  newLiveBills:0,newDjNights:0,musicOccurrences:newEvents.filter(e=>e.category==="Music").length,
  editorialReview:"Automatically discovered candidates require explicit human PR approval"};
 const output=parsed.prefix+"window.SHOWS_DATASET = "+JSON.stringify(meta,null,2)+";\nwindow.SHOWS_EVENTS = "+JSON.stringify(newEvents,null,2)+";\n";
 if(opts.write!==false){
  fs.writeFileSync(path.join(root,"events.js"),output);
 }
 return {...reviewResult,karaokeReclassified:karaoke.changed,output};
}
if(require.main===module)run().catch(e=>{console.error("Discovery failed: "+e.message);process.exitCode=1;});
module.exports={orderedSources,scopeStarday,normalizeNoFun,localTime,localDay,discoveryEndDay,DISCOVERY_HORIZON_DAYS,parseFile,itemsOf,urlOf,music,categoryOf,extract,reconcile,fetchItems,run,artistPilotMetrics,renderArtistPilot};
