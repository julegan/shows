#!/usr/bin/env node
"use strict";
/* PDX//SUBVERT is Black Water Records' revived public show directory.
 * Read-only original public HTML: bounded Next.js Flight show records.
 * Render the serialized instant in Portland's timezone for reconciliation.
 * These clocks are submitted by users and still need occurrence evidence.
 */
const fs=require("node:fs");
const path=require("node:path");
const {localTime,localDay,parseFile}=require("./discover-events");
const {stage}=require("./stage-reviewed-additions");
const {batchId,reviewedOccurrence}=require("./pdx-subvert-reviewed");
const SOURCE="https://subvert.blackwaterpdx.com/";
const REPORT=path.join(__dirname,"../discovery/pdx-subvert-leads-review.md");
const MAX_BYTES=400000;
const MAX_SHOWS=80;
const MAX_DAYS=240;
const MAX_FLIGHT=45;
function clean(s){return String(s||"").replace(/[<>\r\n|]/g," ").replace(/\s+/g," ").trim().slice(0,230);}
function getFlight(html){
 const re=/self\.__next_f\.push\(\[1,("(?:\\.|[^"\\])*")\]\)/g;
 const matches=[...html.matchAll(re)];
 const markers=[...html.matchAll(/self\.__next_f\.push\(\[1,/g)].length;
 if(markers!==matches.length)throw Error("PDX//SUBVERT malformed serialized Flight chunk");
 if(!matches.length||matches.length>MAX_FLIGHT)throw Error("PDX//SUBVERT Next.js show-data format not found or over bound");
 const data=[];
 for(const match of matches){try{data.push(JSON.parse(match[1]));}catch{throw Error("PDX//SUBVERT invalid serialized public show data");}}
 return data;
}
// Scan balanced JSON object with string/escape handling; do not evaluate JS.
function jsonObjectAfter(s,start){
 if(s[start]!=="{")return null;
 let inString=false,escaped=false,depth=0;
 for(let i=start;i<s.length&&i<start+10000;i++){
  const c=s[i];
  if(inString){if(escaped)escaped=false;else if(c==="\\")escaped=true;else if(c==='"')inString=false;}
  else{if(c==='"')inString=true;else if(c==="{")depth++;else if(c==="}"&&!--depth)return s.slice(start,i+1);}
 }
 return null;
}
function extractRecords(html){
 const fragment=getFlight(html).join("");
 if(fragment.length>MAX_BYTES)throw Error("PDX//SUBVERT decoded stream exceeds bound");
 const result=[],ids=new Map();
 {
  let index=0;
  for(;;){
   const p=fragment.indexOf('"show":{',index);if(p<0)break;
   const value=jsonObjectAfter(fragment,p+7);
   if(!value)throw Error("PDX//SUBVERT malformed original show object");
   const end=p+7+value.length;index=end;
   let item;try{item=JSON.parse(value);}catch{throw Error("PDX//SUBVERT invalid original show JSON");}
   if(!item||typeof item!=="object"||!/^[a-f0-9]{24}$/.test(String(item.id||"")))throw Error("PDX//SUBVERT original show has no stable id");
   if(ids.has(item.id)){if(JSON.stringify(ids.get(item.id))!==JSON.stringify(item))throw Error("PDX//SUBVERT conflicting duplicate original show id");continue;}
   ids.set(item.id,item);result.push(item);
  }
 }
 if(!result.length||result.length>MAX_SHOWS)throw Error("PDX//SUBVERT had no valid original show objects (NOT proof of zero upcoming concerts)");
 return result;
}
function status(record,now=new Date()){
 const id=String(record.id||"");
 const when=/^\$D(20\d{2})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)\.000Z$/.exec(String(record.dateOfShow||""));
 const bands=Array.isArray(record.bands)?record.bands.map(clean).filter(Boolean).slice(0,16):[];
 const venue=clean(record.location),notes=clean(record.notes),other=clean(record.other);
 if(!when||!venue||!bands.length)return {id,hold:"Original listing missing full date, venue or band/format identity"};
 const yr=+when[1],mo=+when[2],day=+when[3],hours=+when[4],mins=+when[5],seconds=+when[6];
 const dt=new Date(Date.UTC(yr,mo-1,day,hours,mins,seconds));
 if(dt.getUTCFullYear()!==yr||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==day||hours>23||mins>59||seconds!==0)
  return {id,hold:"Invalid show date or clock"};
 const delta=(dt.getTime()-now.getTime())/86400000;
 if(delta<-3||delta>MAX_DAYS)return {id,hold:"Listing date outside upcoming review horizon"};
 const localStartsAt=localTime(dt);
 const siteDate=localStartsAt.slice(0,10),siteClock=localStartsAt.slice(11,16);
 const image=String(record.imageUrl||"");
 const hasArt=/^https:\/\/res\.cloudinary\.com\/gksbz5nt\/image\/upload\/v\d+\/subvert\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/.test(image);
 const age=record.isAllAges===true?"All ages (source claim)":record.isAllAges===false?"Age policy not confirmed":"Age policy unavailable";
 const row={id,sourceUrl:SOURCE,date:siteDate,displayedClock:siteClock,localStartsAt,bands,venue,age,
  cost:clean(record.cost),notes,other,flyerReference:hasArt?image:null,
  artRights:"Not approved; original Cloudinary flyer URL is research provenance, not a reuse license",
  sourceNotCancelled:record.isCancelled===false,
  timeEvidence:"Submitted UTC instant rendered in America/Los_Angeles; event date and doors/show semantics are not independently confirmed",
  publishable:false};
 if(record.isCancelled===true)row.hold="Source marks this show canceled; do NOT publish";
 else if(siteClock<"08:00")row.hold="Unusual pre-8AM Portland clock; verify with the original flyer or organizer";
 else if(/\b(?:assum\w*|maybe|unconfirm\w*|guess\w*|unsure|tba|cancel\w*|reschedul\w*)\b/i.test(notes+" "+other))
  row.hold="Original listing has explicit uncertainty/status note; check original flyer and organizer";
 else if(/\b(?:record fair|market|bazaar)\b/i.test(bands.join(" ")))
  row.hold="Mixed record fair/DJ program: music-first editorial classification required";
 else row.hold=null;
 return row;
}
function parse(html,now=new Date()){
 if(typeof html!=="string"||html.length<1000||html.length>MAX_BYTES)throw Error("PDX//SUBVERT HTML missing or over source size limit");
 const raw=extractRecords(html);
 return {records:raw.map(v=>status(v,now)),total:raw.length};
}
// A scene-guide flyer is only a candidate for an already-listed Black Water
// bill when date, true venue and multiple named acts match uniquely.
// Never attach artwork automatically: usage and event identity need approval.
const validFlyer=url=>/^https:\/\/res\.cloudinary\.com\/gksbz5nt\/image\/upload\/v\d+\/subvert\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp)$/.test(String(url||""));
function exactFlyerEvidence(event,lead){
 return event.url===lead.flyerReference && (event.sources||[]).some(x=>x.kind==="organizer"&&x.url===lead.flyerReference);
}
function blackWaterIdentity(lead,event){
 if(event.venue!=="Black Water"||event.startsAt?.slice(0,10)!==lead.date)return false;
 const acts=[...new Set((lead.bands||[]).map(words).filter(x=>x.length>=4))];
 const title=" "+words(event.title)+" ";
 return exactFlyerEvidence(event,lead)||(acts.length>=2&&acts.filter(x=>title.includes(" "+x+" ")).length>=2);
}
function matchBlackWaterFlyers(records,events){
 const matches=[];
 for(const lead of records){
  if(venueKey(lead.venue)!=="black water"||lead.sourceNotCancelled!==true||!validFlyer(lead.flyerReference)||lead.hold||reviewedOccurrence(lead)?.hold||!lead.date)continue;
  const candidates=events.filter(e=>blackWaterIdentity(lead,e));
  if(candidates.length!==1)continue;
  const event=candidates[0];
  if(event.artwork||event.statusReview||/cancel|postpon|reschedul|withdrawn/i.test(String(event.eventStatus||event.status||"")))continue;
  matches.push({event,source:lead,matchBasis:exactFlyerEvidence(event,lead)?"Exact original event flyer already recorded for approved bill":"Same Black Water date and at least two distinct acts; still needs editorial review"});
 }
 // Conflicting source images or reuse on multiple occurrences stay held.
 return matches.filter(x=>matches.filter(y=>y.event.id===x.event.id||y.source.flyerReference===x.source.flyerReference).length===1);
}
function stageBlackWaterArtwork(records,input,today,baseline=input){
 const approved=parseFile(baseline).events;
 const pending=parseFile(input);
 const matches=matchBlackWaterFlyers(records,approved).filter(x=>x.source.date>=today);
 const proposed=[];
 for(const match of matches){
  const current=pending.events.find(e=>e.id===match.event.id);
  if(!current||current.artwork||current.statusReview||current.title!==match.event.title||
     current.venue!==match.event.venue||current.startsAt!==match.event.startsAt||current.url!==match.event.url||
     /cancel|postpon|reschedul|withdrawn/i.test(String(current.eventStatus||current.status||"")))continue;
  current.artwork={url:match.source.flyerReference,sourceUrl:SOURCE,origin:"official-venue-calendar",credit:"Original event flyer via PDX//SUBVERT / Black Water",usageApproved:null};
  proposed.push({event:current,source:match.source});
 }
 return {proposed,output:proposed.length?pending.prefix+"window.SHOWS_DATASET = "+JSON.stringify(pending.meta,null,2)+";\n\nwindow.SHOWS_EVENTS = "+JSON.stringify(pending.events,null,2)+";\n":input};
}
// High Limit Room is not covered by a full first-party feed. Reuse this
// already-fetched scene source rather than making a second network request.
// Never infer a show from a scene venue name, title similarity or a blocked ticket.
function highLimitWorklist(records,events,today){
 const {priorityWindows,priorityFor}=require("./report-tag-coverage");
 const windows=priorityWindows(today);
 const norm=v=>String(v||"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 const isVenue=v=>["high limit room","the high limit room","hlr"].includes(norm(v));
 const known=events.filter(e=>isVenue(e.venue));
 return records.filter(e=>isVenue(e.venue)&&e.date&&e.date>=today).map(e=>{
  const sameDate=known.filter(k=>String(k.startsAt||"").slice(0,10)===e.date);
  const names=(e.bands||[]).map(norm).filter(n=>n.length>=4);
  const matches=sameDate.filter(k=>names.filter(n=>norm(k.title).includes(n)).length>=2);
  const disposition=e.hold?"source hold":matches.length===1?"possible represented bill; verify":matches.length>1?"ambiguous matches":sameDate.length?"same-date conflict; reconcile":"no same-date approved listing; verify original";
  return {id:e.id,date:e.date,priority:priorityFor(e.date,windows),bands:e.bands,disposition,hold:e.hold,flyerReference:e.flyerReference,sourceUrl:SOURCE,matchedId:matches.length===1?matches[0].id:null,publishable:false};
 }).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
function highLimitLines(rows){
 if(rows===null)return ["","## High Limit Room — source reconciliation unavailable","","Approved snapshot could not be parsed; no coverage assertion."];
 const lines=["","## High Limit Room — integrated date-first lead queue","","Scene-source leads are not the venue roster. No coverage denominator or new approved event is inferred. All rows require first-party date/venue, current status, lineup and classification verification.","","| Priority | Date | Bill | Reconciliation |","| --- | --- | --- | --- |"];
 for(const e of rows)lines.push("| "+clean(e.priority)+" | "+clean(e.date)+" | "+clean((e.bands||[]).join(" / "))+" | "+clean(e.disposition)+(e.hold?"; "+clean(e.hold):"")+(e.flyerReference?"; [source flyer (rights unknown)]("+e.flyerReference+")":"")+" |");
 if(!rows.length)lines.push("No dated High Limit Room leads in this scene-source response; actual venue coverage remains unknown.");
 return lines;
}
function report(result,error,matches=[],highLimit=[],reconciled=[]){
 const lines=["# PDX//SUBVERT — Portland punk/metal original scene listings (review-only)","",
 "**Original source:** [PDX//SUBVERT](https://subvert.blackwaterpdx.com/), revived by Black Water Records in October 2026. These are **research leads**, not verified or approved SHOWS events. Source records are directly read from the public homepage's embedded show metadata; there is no login, private API or ticket checkout request.","",
 "Submitted UTC instants are shown below in America/Los_Angeles. The date and doors/show label require original corroboration; submitted dates and flyers can disagree. All-ages flags and possible locations remain source claims.",""];
 if(error){lines.push("**Source hold: FAILED — source health degraded.** "+clean(error)+". This is not zero events; no existing SHOWS events changed or deleted.","");return lines.join("\n")+"\n";}
 const held=result.records.filter(x=>x.hold),review=result.records.filter(x=>!x.hold);
 const blackWater=result.records.filter(x=>venueKey(x.venue)==="black water");
 const blackWithArt=blackWater.filter(x=>x.flyerReference);
 lines.push("**Black Water priority:** "+blackWater.length+" dated source leads; "+blackWithArt.length+" original flyer references available for rights and event-identity review. PDX//SUBVERT is a cross-venue scene guide, not the official calendar for every listed venue.","");
 lines.push("## Proposed Black Water matches to already listed SHOWS events","",
  "These links may be staged only in the rolling **review-only** PR, not automatically approved for embedding. Match checks compare the original source date, physical venue, and multiple named artists; the original poster, time and reuse terms still need human confirmation.","");
 if(!matches.length)lines.push("No unique two-artist Black Water matches without existing artwork in the approved calendar. Review the source leads below; do not infer a missing or duplicate event.","");
 for(const x of matches)lines.push("- **"+clean(x.event.title)+"** ("+clean(x.source.date)+") — SHOWS id `"+clean(x.event.id)+"`; [original PDX//SUBVERT source]("+SOURCE+"); [view source flyer]("+x.source.flyerReference+"). **Rights not yet approved.**");
 lines.push("");
 const outcomes=new Map(reconciled.map(x=>[x.id,x.disposition]));
 const proposed=reconciled.filter(x=>x.disposition==="Proposed in rolling calendar PR").length;
 lines.push("**"+result.total+" direct scene listings; "+review.length+" parsed leads, "+held.length+" source-field holds; "+proposed+" proposed additions; 0 automatically approved.**","","| Submitted Portland date and clock | Bands / format | Source venue | Age | Calendar reconciliation |","| --- | --- | --- | --- | --- |");
 for(const x of [...result.records].sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999"))){
  if(!x.date){lines.push("| Unverified | Source id "+clean(x.id)+" | — | — | "+clean(x.hold)+" |");continue;}
  const note=outcomes.get(x.id)||(x.hold?"**HOLD: "+clean(x.hold)+"**":"Verify date/year, lineup, actual venue and Pacific show/doors time on original bill");
  const details=[note,x.notes&&"Notes: "+clean(x.notes),x.flyerReference&&"Original source flyer for manual review (reuse rights unverified): "+x.flyerReference].filter(Boolean).join("; ");
  lines.push("| "+clean(x.date+" "+x.displayedClock)+" | "+clean(x.bands.join(" / "))+" | "+clean(x.venue)+" | "+clean(x.age)+" | "+details+" |");
 }
 lines.push(...highLimitLines(highLimit));
 lines.push("","Flyer links provide evidence for editorial review. This step stages original URLs only; it does not mirror images or approve rights. Event counts do not measure venue-feed completeness.","");
 return lines.join("\n")+"\n";
}
async function fetchLeads({request=fetch,now=new Date()}={}){
 const res=await request(SOURCE,{method:"GET",redirect:"error",headers:{Accept:"text/html","User-Agent":"SHOWS-review-only/0.1"},signal:AbortSignal.timeout(15000)});
 if(!res.ok||!String(res.headers.get("content-type")||"").toLowerCase().includes("text/html"))
  throw Error("Public PDX//SUBVERT source HTTP "+res.status+" (NOT evidence of zero shows)");
 const reader=res.body?.getReader();if(!reader)throw Error("PDX//SUBVERT response unreadable");
 let n=0;const chunks=[];
 for(;;){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;
  if(n>MAX_BYTES){await reader.cancel();throw Error("PDX//SUBVERT response exceeds bound");}chunks.push(Buffer.from(value));}
 return parse(Buffer.concat(chunks).toString("utf8"),now);
}
function venueKey(value){
 const key=clean(value).toLowerCase().replace(/[’‘]/g,"'").replace(/^the /,"");
 if(/^black\s*water(?: bar)?(?: 5115 ne sandy blvd\.?)?$/.test(key))return "black water";
 return key.split(",")[0];
}
const words=value=>clean(value).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
 .replace(/\([^)]*\)/g," ").replace(/[^a-z0-9]+/g," ").trim();
function overlaps(lead,event){
 if(venueKey(lead.venue)!==venueKey(event.venue)||lead.date!==event.startsAt?.slice(0,10))return false;
 const title=" "+words(event.title)+" ";
 const acts=[...new Set(lead.bands.map(words).filter(x=>x.length>=3))];
 return acts.length>0&&acts.filter(x=>title.includes(" "+x+" ")).length>=Math.min(2,acts.length);
}
function reconcile(records,input,today,baseline=input){
 const approved=parseFile(baseline).events;
 const pending=parseFile(input).events;
 const candidates=[];
 const rows=records.map(lead=>{
  const row={id:lead.id};
  const reviewed=reviewedOccurrence(lead);
  if(lead.hold)return {...row,disposition:"Hold: "+lead.hold};
  if(reviewed?.hold)return {...row,disposition:"Hold: "+reviewed.hold};
  if(lead.date<today)return {...row,disposition:"Past occurrence"};
  if(approved.some(e=>overlaps(lead,e)))return {...row,disposition:"Already in the approved calendar"};
  if(pending.some(e=>overlaps(lead,e)))return {...row,disposition:"Already proposed by another source"};
  if(reviewed?.event){
   candidates.push(reviewed.event);
   return {...row,eventId:reviewed.event.id};
  }
  return {...row,disposition:"Needs original flyer or venue confirmation before staging"};
 });
 const proposed=stage(input,today,baseline,{additions:candidates,batchId});
 const staged=new Set(proposed.accepted.map(e=>e.id));
 const blocked=new Map(proposed.held.map(e=>[e.id,e.reason]));
 return {...proposed,rows:rows.map(row=>row.eventId?{...row,disposition:staged.has(row.eventId)?
  "Proposed in rolling calendar PR":"Hold: "+blocked.get(row.eventId)}:row)};
}
async function main(){
 let result=null,error=null;try{result=await fetchLeads();}catch(e){error=e?.message||String(e);}
 let matches=[],highLimit=null,rows=[];
 if(result){
  const [file=path.join(__dirname,"../events.js"),reviewFile,baselineFile]=process.argv.slice(2);
  const input=fs.readFileSync(file,"utf8"),today=localDay(new Date());
  const baseline=baselineFile?fs.readFileSync(baselineFile,"utf8"):input;
  const events=parseFile(baseline).events;
  matches=matchBlackWaterFlyers(result.records,events);
  const staging=reconcile(result.records,input,today,baseline);
  rows=staging.rows;
  const artwork=stageBlackWaterArtwork(result.records,staging.output,today,baseline);
  if(reviewFile&&baselineFile&&artwork.proposed.length){
   fs.writeFileSync(file,artwork.output);
   fs.appendFileSync(reviewFile,"\n## Black Water — original flyer proposals for review\n\n"+artwork.proposed.map(x=>"- "+x.source.date+" · "+x.event.title+" — "+x.source.flyerReference+" (rights not approved)").join("\n")+"\n");
  }
  if(reviewFile&&baselineFile&&staging.accepted.length){
   if(!artwork.proposed.length)fs.writeFileSync(file,staging.output);
   fs.appendFileSync(reviewFile,"\n## PDX//SUBVERT — corroborated additions for review\n\n"+
    staging.accepted.map(e=>"- "+e.startsAt.slice(0,10)+" · "+e.title+" · "+e.venue+" — "+e.url).join("\n")+"\n");
  }else if(!reviewFile||!baselineFile){
   rows=rows.map(row=>row.disposition==="Proposed in rolling calendar PR"?{...row,disposition:"Verified candidate; run the review staging step"}:row);
  }
  highLimit=highLimitWorklist(result.records,events,today).map(lead=>({...lead,disposition:rows.find(row=>row.id===lead.id)?.disposition||lead.disposition}));
 }
 fs.writeFileSync(REPORT,report(result,error,matches,highLimit,rows));
 if(error)console.warn("::warning title=PDX//SUBVERT source health::"+clean(error)+"; no source data staged");
 console.log("PDX//SUBVERT: "+(result?.records.length||0)+" original show listings; "+
  rows.filter(x=>x.disposition==="Proposed in rolling calendar PR").length+" proposed; 0 published"+(error?" — source hold "+error:""));
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={SOURCE,MAX_BYTES,getFlight,jsonObjectAfter,extractRecords,status,parse,report,fetchLeads,matchBlackWaterFlyers,highLimitWorklist,highLimitLines,reconcile,stageBlackWaterArtwork};
