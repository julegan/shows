"use strict";
// Review-only: verified official SHOW time corrections, never auto-publish.
// Missing events in a source feed are not cancellations.
const {normalizeUrl}=require("./source-change-review");
const registry=require("../discovery/sources.json").sources;
const miss=require("./mississippi-polaris-importer"),jlr=require("./jack-london-importer"),rose=require("./alberta-rose-importer"),offbeat=require("./offbeat-importer");
const turn=require("./turnturnturn-opendate");
const specs={
 "turn-turn-turn":{adapter:"turnturnturn-opendate",check:(url,room)=>room===turn.VENUE?turn.officialEventUrl(url):null},
 "the-off-beat":{adapter:"offbeat-official-html",check:(url,room)=>room==="The Off Beat"?offbeat.eventUrl(url):null},
 "mississippi-polaris":{adapter:"mississippi-polaris-html",check:miss.ticketUrl},
 "jack-london-revue":{adapter:"jack-london-original-html",check:(url,room)=>room==="Jack London Revue"?jlr.eventUrl(url):null},
 "alberta-rose-theatre":{adapter:"alberta-rose-original-html",check:(url,room)=>room==="Alberta Rose Theatre"?rose.eventUrl(url):null}
};
const norm=s=>String(s||"").normalize("NFKC").replace(/\s+/g," ").trim().toLowerCase();
const status=/\b(?:cancelled|canceled|postponed|rescheduled|moved\s+to|venue\s+change|date\s+change|vip\s+upgrade)\b/i;
const stamp=/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d-0[78]:00$/;
function sourceOf(e,sources=registry){
 const id=e?.discovery?.sourceId,spec=specs[id],source=sources.find(s=>s.id===id);
 if(!spec||!source||source.status!=="pilot-enabled"||source.adapter!==spec.adapter||
  e.source!==source.name||!e.venue)return null;
 const address=source.addresses?.[e.venue]||source.address;
 const url=spec.check(e.url,e.venue);
 return address&&e.address===address&&url&&normalizeUrl(url)===normalizeUrl(e.url)?{id,source}:null;
}
// Only Lonely God's two independently checked original scheduled pages may
// propose a same-ticket room relocation. No inferred cancellation, new ID, or
// transfer of former-room artwork. Unknown latest data remains unknown.
const lonely=require("./lonely-god-importer");
function roomRelocation(previous,incoming,today,sources){
 const source=sources.find(s=>s.id==="lonely-god");
 const exact=lonely.ticketUrl(previous.url),next=lonely.ticketUrl(incoming.url);
 if(source?.status!=="pilot-enabled"||source.adapter!=="lonely-god-original"||!exact||exact!==next||previous.venue===incoming.venue||!previous.id||previous.source!==source.name||incoming.source!==source.name||previous.discovery?.sourceId!==source.id||incoming.discovery?.sourceId!==source.id||incoming.discovery?.method!=="primary-source-collection"||incoming.discovery?.verifiedOriginalShowTime!==true||incoming.sourceCheckedAt!==today||norm(incoming.title)!==norm(previous.title)||previous.statusReview||incoming.statusReview||status.test([previous.title,incoming.title,previous.eventStatus,incoming.eventStatus].join(" "))||!stamp.test(previous.startsAt)||!stamp.test(incoming.startsAt)||previous.startsAt!==incoming.startsAt||previous.startsAt.slice(0,10)<today||incoming.startTimeKind!=="show"||!stamp.test(incoming.doorsAt)||incoming.doorsAt.slice(0,10)!==incoming.startsAt.slice(0,10)||Date.parse(incoming.doorsAt)>Date.parse(incoming.startsAt)||previous.doorsAt&&previous.doorsAt!==incoming.doorsAt||incoming.venueLocationEvidence?.city!=="Portland"||incoming.venueLocationEvidence?.region!=="OR"||!incoming.address||incoming.address===previous.address||!incoming.venue)return null;
 const promoter=incoming.sources?.find(s=>s.kind==="promoter"&&lonely.eventUrl(s.url)&&s.checkedAt===today);
 const ticket=incoming.sources?.find(s=>s.kind==="organizer"&&lonely.ticketUrl(s.url)===next&&s.checkedAt===today);
 const prior=previous.sources?.find(s=>s.kind==="promoter"&&lonely.eventUrl(s.url)===lonely.eventUrl(promoter?.url));
 if(!promoter||!ticket||!prior)return null;
 const corrected={...previous,venue:incoming.venue,address:incoming.address,neighborhood:incoming.neighborhood,venueLocationEvidence:incoming.venueLocationEvidence,movedFrom:previous.venue,doorsAt:incoming.doorsAt,startTimeKind:"show",sources:incoming.sources,sourceCheckedAt:today,description:incoming.description,verificationMethod:"Review proposal: exact original promoter and same public scheduled OpenDate ticket independently confirm new Portland room and unchanged show clock",sourceDetailsReview:{status:"source-confirmed",sourceId:source.id,sourceUrl:next,checkedAt:today,fields:["venue","address","neighborhood","doorsAt","sources"],evidence:"Current original promoter and ticket confirm identical event, date and time at new Portland room"}};
 delete corrected.artwork;
 return corrected;
}
function proposeCorrections(approved,observations,{today,sources=registry}={}){
 if(!Array.isArray(approved)||!Array.isArray(observations)||!/^20\d\d-\d\d-\d\d$/.test(today||""))
  throw Error("Correction planning requires original records and current Pacific date");
 const approvedByUrl=new Map(),seen=new Map(),proposals=[],details=[],holds=[];
 for(const e of approved){const url=normalizeUrl(e.url);if(url)approvedByUrl.set(url,[...(approvedByUrl.get(url)||[]),e]);}
 for(const o of observations){const e=o?.event,url=normalizeUrl(e?.url);if(url)seen.set(url,[...(seen.get(url)||[]),o]);}
 for(const [url,rows] of seen){
  if(rows.length!==1||!rows[0].event||approvedByUrl.get(url)?.length!==1)continue;
  const previous=approvedByUrl.get(url)[0],incoming=rows[0].event;
  const oldSource=sourceOf(previous,sources),newSource=sourceOf(incoming,sources);
  // A canceled ticket link on an independently matched original JLR detail
  // marks only that exact existing venue occurrence, never another booking.
  if(oldSource?.id==="jack-london-revue"&&newSource?.id===oldSource.id&&previous.id&&previous.venue===incoming.venue&&previous.address===incoming.address&&norm(previous.title)===norm(incoming.title)&&incoming.sourceCheckedAt===today&&incoming.discovery?.verifiedOriginalShowTime===true&&incoming.discovery?.method==="primary-source-collection"&&incoming.eventStatus==="canceled"&&incoming.sourceCancellationEvidence==="Exact original venue detail TicketWeb link marked Cancelled"&&previous.eventStatus!=="canceled"&&previous.startsAt.slice(0,10)===incoming.startsAt.slice(0,10)&&previous.startsAt.slice(0,10)>=today){
   const event={...previous,eventStatus:"canceled",statusReview:"Exact original Jack London Revue event ticket is marked Cancelled; this affects this venue occurrence only.",sourceCheckedAt:today,verificationMethod:"Review-only exact original venue cancellation evidence",sources:incoming.sources};
   details.push({id:previous.id,title:previous.title,venue:previous.venue,url,fields:["eventStatus: canceled"],event});continue;
  }
  const moved=roomRelocation(previous,incoming,today,sources);
  if(moved){details.push({id:previous.id,title:previous.title,venue:previous.venue,url,fields:["venue → "+moved.venue,"address","doorsAt","original evidence"],event:moved});continue;}
  const changed=previous.startsAt!==incoming.startsAt||norm(previous.title)!==norm(incoming.title)||previous.venue!==incoming.venue;
  const hold=reason=>{if(changed)holds.push({id:previous.id,title:previous.title,venue:previous.venue,url,reason});};
  if(!oldSource||!newSource||oldSource.id!==newSource.id){hold("No supported exact original source/detail attestation; independently recheck original event and venue calendar");continue;}
  if(!previous.id||
   previous.venue!==incoming.venue||previous.address!==incoming.address||
   norm(previous.title)!==norm(incoming.title)||status.test([previous.title,incoming.title,previous.status,previous.eventStatus,incoming.status,incoming.eventStatus].join(" "))||
   previous.statusReview||incoming.statusReview||
   incoming.discovery?.verifiedOriginalShowTime!==true||
   incoming.discovery?.method!=="primary-source-collection"){hold("Billing, room, address or status changed, or detail SHOW evidence missing; review exact provider identity and both original pages");continue;}
  if(!["listed","show"].includes(previous.startTimeKind)||!["listed","show"].includes(incoming.startTimeKind)||
   (previous.endsAt!==null&&previous.endsAt!==undefined)||
   !stamp.test(previous.startsAt||"")||!stamp.test(incoming.startsAt||"")||
   previous.startsAt.slice(0,10)!==incoming.startsAt.slice(0,10)||
   previous.startsAt.slice(0,10)<today){hold("Date, end time or explicit clock boundary differs; confirm same occurrence before editing");continue;}
  const mins=Math.abs(Date.parse(previous.startsAt)-Date.parse(incoming.startsAt))/60000;
  if(!Number.isFinite(mins)||mins>120){hold("Clock difference exceeds reviewed 120-minute boundary");continue;}
  if(oldSource.id==="turn-turn-turn"&&(incoming.startTimeKind!=="show"||incoming.sourceCheckedAt!==today)){hold("Current independently labeled Turn showtime is required");continue;}
  // New Mississippi/Polaris observations already label an explicit SHOW
  // clock. Same-clock evidence can fill missing fields, not overwrite any
  // conflicting editorial data. This is review-only, separate from drift.
  if(mins===0){
   if(!["mississippi-polaris","the-off-beat"].includes(oldSource.id)||incoming.startTimeKind!=="show"||incoming.sourceCheckedAt!==today)continue;
   const patch={};
   if(previous.startTimeKind!=="show"){patch.startTimeKind="show";patch.tags=[...new Set([...(previous.tags||[]).filter(t=>t!=="Time needs confirmation"),"Source-confirmed show time"])];}
   if(incoming.doorsAt){
    if(!stamp.test(incoming.doorsAt)||incoming.doorsAt.slice(0,10)!==incoming.startsAt.slice(0,10)||Date.parse(incoming.doorsAt)>Date.parse(incoming.startsAt)||previous.doorsAt&&previous.doorsAt!==incoming.doorsAt)continue;
    if(!previous.doorsAt)patch.doorsAt=incoming.doorsAt;
   }
   if(["21+","All ages"].includes(incoming.age)){
    if(previous.age&&previous.age!=="Not published"&&previous.age!==incoming.age)continue;
    if(!previous.age||previous.age==="Not published")patch.age=incoming.age;
   }
   if(incoming.sourceBilling){
    if(typeof incoming.sourceBilling!=="string"||incoming.sourceBilling.length>500||previous.sourceBilling&&previous.sourceBilling!==incoming.sourceBilling)continue;
    if(!previous.sourceBilling){patch.sourceBilling=incoming.sourceBilling;if(previous.subtitle==="Source-discovered venue event · details need review")patch.subtitle=incoming.sourceBilling;}
   }
   if(!Object.keys(patch).length)continue;
   const corrected={...previous,...patch,sourceDetailsReview:{status:"source-confirmed",sourceId:oldSource.id,sourceUrl:url,checkedAt:today,fields:Object.keys(patch),evidence:"Original venue roster and exact dated room-specific ticket; same show clock"}};
   details.push({id:previous.id,title:previous.title,venue:previous.venue,url,fields:Object.keys(patch),event:corrected});
   continue;
  }
  if(oldSource.id==="the-off-beat")continue; // Changed clocks remain advisory for this adapter.
  const door=incoming.doorsAt;
  if(door&&(!stamp.test(door)||door.slice(0,10)!==incoming.startsAt.slice(0,10)||Date.parse(door)>Date.parse(incoming.startsAt))){hold("Original doors clock invalid; independently verify clocks");continue;}
  if(previous.doorsAt&&!door&&Date.parse(previous.doorsAt)>Date.parse(incoming.startsAt)){hold("Prior doors clock would follow corrected show; recheck both");continue;}
  const corrected={...previous,startsAt:incoming.startsAt,startTimeKind:"show",...(door?{doorsAt:door}:{}),
   sourceCheckedAt:incoming.sourceCheckedAt,
   verificationMethod:"Proposed original-source correction: uniquely matched ticket, room, date and explicitly labeled SHOW time",
   sourceCorrection:{status:"source-confirmed",sourceId:oldSource.id,sourceUrl:url,
    previousStartsAt:previous.startsAt,observedStartsAt:incoming.startsAt,
    checkedAt:incoming.sourceCheckedAt,
    evidence:"Original event ticket and venue calendar confirm a separately labeled SHOW time"}};
  proposals.push({id:previous.id,title:previous.title,venue:previous.venue,url,
   previousStartsAt:previous.startsAt,observedStartsAt:incoming.startsAt,event:corrected});
 }
 // Large source drift never becomes an unattended blanket correction proposal.
 if(proposals.length>8)return {events:approved,proposals:[],details:[],heldBatch:proposals.length,holds};
 const patched=new Map([...proposals,...details].map(p=>[p.id,p.event]));
 return {events:approved.map(e=>patched.get(e.id)||e),proposals,details,heldBatch:0,holds};
}
function renderReview(result){
 const lines=["# Verified original-source schedule correction proposals","",
  "**Proposed corrections: "+result.proposals.length+"** · Source-drift batch held: "+(result.heldBatch||0)+".","",
  "Only a uniquely matched first-party ticket and independently labeled SHOW time can propose a correction. No historical event is edited, removed or automatically published; unresolved changes require further automated investigation.","",
  "| Event | Earlier published time | New verified SHOW time | Original evidence |",
  "| --- | --- | --- | --- |"];
 for(const p of result.proposals)lines.push("| "+(p.venue+" — "+p.title).replace(/\|/g,"/")+" | "+p.previousStartsAt+" | "+p.observedStartsAt+" | "+p.url+" |");
 if(!result.proposals.length)lines.push("| No safe corrections this run | — | — | — |");
 lines.push("","## Same-clock original detail proposals","",
  "**Proposed detail enrichments: "+(result.details?.length||0)+"**. Missing metadata and strictly verified same-ticket room relocation proposals. Stable IDs; no automatic publication.","",
  "| Event | Newly confirmed details | Original evidence |","| --- | --- | --- |");
 for(const row of result.details||[])lines.push("| "+(row.venue+" — "+row.title).replace(/\|/g,"/")+" | "+row.fields.join(", ")+" | "+row.url+" |");
 lines.push("","## Held exact-link changes requiring review","","| Event | Next evidence needed | Original link |","| --- | --- | --- |");
 for(const p of result.holds||[])lines.push("| "+(p.venue+" — "+p.title).replace(/\|/g,"/")+" | "+p.reason+" | "+p.url+" |");
 lines.push("","## Strict boundaries","",
  "- Explicit original year/day, room, full showtime distinct from doors, and an official ticket permalink.",
  "- The source identity, title, venue and address must match the existing event exactly.",
  "- Same-day time changes up to 120 minutes only. Date changes and ambiguous cancellations/moves stay held. Only exact original Jack London venue-ticket cancellation evidence can propose canceled status. Only narrowly corroborated same-ticket Lonely God relocations may propose a venue change.",
  "- Preserve stable event IDs, descriptions, artist styles and all other approved editorial fields.",
  "- No assumption that an event absent from the original feed is canceled.",
  "- Unresolved source disagreements are retained in the uploaded source-change review report.","");
 return lines.join("\n");
}
module.exports={sourceOf,proposeCorrections,renderReview};