"use strict";
// Review-only corrections for uncurated, already-approved OpenDate listings.
// Never auto-publish changed billing, infer a new show, or overwrite editorial
// enrichment. A mismatched date, clock, room, or ambiguous ID stays held.
const {turnIdentity}=require("./source-change-review");
const {ADDRESS}=require("./turnturnturn-opendate");
const stopped=/\b(?:cancelled|canceled|postponed|rescheduled|moved\s+to|venue\s+change|date\s+change)\b/i;
const collect=(rows,get)=>{
 const m=new Map();
 for(const row of rows){const k=get(row);if(k)m.set(k,[...(m.get(k)||[]),row]);}
 return m;
};
function propose(approved,observations,today){
 const old=collect(approved,turnIdentity),live=collect(observations.filter(r=>r.event),turnIdentity),edits=[];
 for(const [id,prior] of old){
  const next=live.get(id);
  if(prior.length!==1||next?.length!==1)continue;
  const a=prior[0],b=next[0].event;
  if(a.title===b.title&&a.url===b.url)continue;
  if(!a.id?.startsWith("auto-turn-turn-turn-")||a.subtitle!=="Source-discovered venue event · details need review"||
   a.address!==ADDRESS||b.address!==ADDRESS||a.startsAt.slice(0,10)<today||
   a.startTimeKind!=="listed"||b.startTimeKind!=="listed"||a.startsAt!==b.startsAt||
   a.discovery?.method!=="primary-source-collection"||b.discovery?.method!=="primary-source-collection"||b.sourceCheckedAt!==today||
   stopped.test([a.title,b.title,a.status,a.eventStatus,a.statusReview,b.status,b.eventStatus,b.statusReview].join(" "))||
   a.eventFormat!=="unverified"||b.eventFormat!=="unverified"||b.category!==a.category||(a.musicStyles||[]).length||
   a.artistGenreEvidence?.length||a.sourcePerformers?.length||a.artists?.length||a.artistLinks?.length||a.artistProfiles?.length||
   a.price!=="See organizer for current admission"||a.age!=="Not published"||a.free!==null||
   a.endsAt!==null||a.doorsAt||a.artwork?.usageApproved===true||
   !a.description?.startsWith("Automatically discovered from a primary venue or promoter listing.")||
   !b.description?.startsWith("Automatically discovered from a primary venue or promoter listing.")||
   a.sources?.length!==1||a.sources[0].url!==a.url||b.sources?.length!==1||b.sources[0].url!==b.url)continue;
  const revised={...a,title:b.title,url:b.url,description:b.description,sources:b.sources,
   sourceCheckedAt:b.sourceCheckedAt,
   verificationMethod:"Proposed original Turn OpenDate billing correction: same event ID, verified Portland room, unchanged local date and listed start; other details remain subject to review."};
  // Old flyers can advertise the old bill. Use only incoming original art with
  // unchanged rights safeguards; if unavailable, leave artwork unknown.
  if(b.artwork?.sourceUrl===b.url&&b.artwork.usageApproved!==true)revised.artwork=b.artwork;
  else delete revised.artwork;
  edits.push({id:a.id,previousTitle:a.title,title:b.title,url:b.url,event:revised});
 }
 // Large unexpected drift is retained in the advisory change report, not
 // proposed as bulk editorial edits.
 if(edits.length>8)return {events:approved,edits:[],heldBatch:edits.length};
 const updates=new Map(edits.map(e=>[e.id,e.event]));
 return {events:approved.map(e=>updates.get(e.id)||e),edits,heldBatch:0};
}
module.exports={propose};
