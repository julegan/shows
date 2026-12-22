"use strict";
// Advisory only: compare already-approved events with uniquely matching, observed source records.
// Absence from a calendar feed does not prove cancellation or rescheduling.
const normalizeUrl=(value)=>{
 try{
  const u=new URL(value);
  if(u.protocol!=="https:"||u.username||u.password||u.hash)return null;
  // A venue homepage or undated calendar is never a stable individual event identity.
  if(["/","/events","/events/","/shows","/shows/","/calendar","/calendar/"].includes(u.pathname))return null;
  if(u.pathname==="/calendar/event"&&!u.searchParams.get("eid"))return null;
  return u.href;
 }catch(_){return null;}
};
const {ROOM,validatedTicket}=require("./revolution-importer");
const field=record=>record?.event||record;
const idOf=record=>field(record)?.discovery?.sourceId||record?.sourceId||null;
// Opendate keeps the numeric event ID when an organizer edits the billing slug.
 // Require the original Friends of Noise adapter, HTTPS event permalink, same
 // Portland occurrence date and exact room. Never use an ID from another host.
function offbeatIdentity(record){
 const e=field(record);
 if(idOf(record)!=="the-off-beat")return null;
 try{
  const u=new URL(e?.url);
  if(u.origin!=="https://calendar.friendsofnoise.org"||u.username||u.password||u.search||u.hash)return null;
  return u.pathname.match(/^\/shows\/[a-z0-9-]+-(20\d{2})-(\d{5,12})\/?$/)?.[2]||null;
 }catch(_){return null;}
}
function offbeatOccurrence(record){
 const e=field(record),id=offbeatIdentity(record),date=e?.startsAt?.slice(0,10);
 return id&&date&&e.venue?JSON.stringify([id,date,e.venue]):null;
}
// VenuePilot retains the six-character event suffix when a Coffin ticket
// title changes. Scope this to the exact Portland Coffin permalink shape and
// room, including manually curated entries with no discovery metadata.
// A shared suffix is identity evidence, never approval to edit a published bill.
function coffinIdentity(record){
 const e=field(record),source=idOf(record);
 if(e?.venue!=="The Coffin Club"||source&&source!=="coffin-club")return null;
 try{
  const u=new URL(e.url);
  if(u.origin!=="https://tickets.venuepilot.com"||u.username||u.password||u.search||u.hash)return null;
  return u.pathname.match(/^\/e\/[a-z0-9-]+-20\d\d-\d\d-\d\d-the-coffin-portland-([0-9a-f]{6})$/i)?.[1]?.toLowerCase()||null;
 }catch(_){return null;}
}
// Original Turn! Turn! Turn! OpenDate links carry the provider's numeric
// event ID. A changed readable title segment is not a different event.
// Only trust identity from the exact verified venue adapter and room.
function turnIdentity(record){
 const e=field(record);
 if(idOf(record)!=="turn-turn-turn"||e?.venue!=="Turn! Turn! Turn!")return null;
 try{
  const u=new URL(e.url);
  if(u.origin!=="https://app.opendate.io"||u.username||u.password||u.search||u.hash)return null;
  return u.pathname.match(/^\/e\/[a-z0-9][a-z0-9-]*-20\d{2}-(\d{5,12})$/i)?.[1]||null;
 }catch(_){return null;}
}
// Etix ticket IDs survive title/status changes on Revolution Hall's public
// roster. The room-specific URL and exact adapter are mandatory; the numeric
// ID alone never establishes a match to another room/date or provider.
function revolutionIdentity(record){
 const e=field(record),source=idOf(record);
 if(source&&source!=="revolution-hall")return null;
 const room=Object.keys(ROOM).find(k=>ROOM[k].venue===e?.venue);
 return room?validatedTicket(e.url,room)?.eventId||null:null;
}
function revolutionOccurrence(record){
 const e=field(record),id=revolutionIdentity(record),date=e?.startsAt?.slice(0,10);
 return id&&/^\d{4}-\d{2}-\d{2}$/.test(date||"")?JSON.stringify([id,date,e.venue]):null;
}
const soldOutLabel=title=>/^sold\s+out\s*[:—–-]/i.test(String(title||"").trim());
const nowDate=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
function uniqueMatches(items,get){
 const counts=new Map();
 for(const x of items){
  const k=get(x);
  if(k)counts.set(k,(counts.get(k)||[]).concat([x]));
 }
 return counts;
}
function detectPublishedChanges(approved,observations,{today=nowDate()}={}){
 const old=uniqueMatches(approved.filter(e=>e.startsAt?.slice(0,10)>=today),e=>normalizeUrl(e.url));
 const live=uniqueMatches(observations,x=>normalizeUrl(field(x)?.url));
 const changes=[],ambiguous=[];
 const oldEtix=uniqueMatches(approved.filter(e=>e.startsAt?.slice(0,10)>=today),revolutionIdentity);
 const newEtix=uniqueMatches(observations.filter(x=>x.event&&idOf(x)==="revolution-hall"),revolutionIdentity);
 for(const [url,matched] of old){
  if(!live.has(url))continue; // Missing from a feed is NOT an event cancellation.
  const incoming=live.get(url);
  if(matched.length!==1||incoming.length!==1){
   ambiguous.push({url,reason:"Same source URL represents multiple approved or observed events"});
   continue;
  }
  const previous=matched[0],found=incoming[0],entry=field(found),sourceId=idOf(found);
  const etixId=revolutionIdentity(previous);
  if(etixId&&newEtix.has(etixId)&&(oldEtix.get(etixId)?.length!==1||newEtix.get(etixId).length!==1||revolutionOccurrence(previous)!==revolutionOccurrence(newEtix.get(etixId)[0])))continue;
  const oldVenue=String(previous.venue||"").trim().toLowerCase();
  const newVenue=String(entry.venue||"").trim().toLowerCase();
  const oldDate=previous.startsAt?.slice(0,10);
  const newDate=entry.startsAt?.slice(0,10);
  const hold=String(found.hold||"");
  let change=null;
  // A specific official cancellation/postponement hold is review evidence,
  // not authorization to remove or change a published event.
  if(/cancel(?:led|ed|ation)?|postponed|rescheduled/i.test(hold)){
   change={kind:"Official status requires review",detail:hold};
  }else if(found.event&&newVenue&&oldVenue&&newVenue!==oldVenue){
   change={kind:"Venue changed",detail:previous.venue+" → "+entry.venue};
  }else if(found.event&&oldDate&&newDate&&oldDate!==newDate){
   change={kind:"Date changed",detail:oldDate+" → "+newDate};
  }else if(found.event&&sourceId==="the-off-beat"&&oldDate===newDate&&previous.startTimeKind!=="date-only"&&entry.startTimeKind==="date-only"){
   change={kind:"Performance clock unconfirmed",detail:"Source date still matches; original performance clock is missing or contradictory. Review existing time."};
  }else if(found.event&&oldDate===newDate&&previous.startsAt!==entry.startsAt&&
   ((previous.startTimeKind==="listed"&&entry.startTimeKind==="listed")||
    (previous.startTimeKind==="show"&&entry.discovery?.verifiedOriginalShowTime===true))){
   change={kind:previous.startTimeKind==="show"?"Source-confirmed SHOW time changed":"Listed time changed",
    detail:previous.startsAt.slice(11,16)+" → "+entry.startsAt.slice(11,16)};
  }
  // Metadata improvement is advisory, scoped to uniquely matched exact
  // original venue event URLs; no absence implies removal of an artist.
  if(!change&&found.event&&["no-fun","mississippi-polaris","the-off-beat"].includes(sourceId)&&oldDate===newDate&&oldVenue===newVenue){
   const detail=[];
   if(entry.discovery?.verifiedOriginalShowTime&&previous.startTimeKind!=="show")detail.push("explicit performance time now available");
   if(entry.doorsAt&&entry.doorsAt!==previous.doorsAt)detail.push("doors "+(previous.doorsAt?.slice(11,16)||"unconfirmed")+" → "+entry.doorsAt.slice(11,16));
   if(entry.age&&entry.age!=="Not published"&&entry.age!==previous.age)detail.push("age "+entry.age);
   if(entry.sourceBilling&&entry.sourceBilling!==previous.sourceBilling)detail.push("billing: "+entry.sourceBilling);
   if(entry.sourcePerformers?.length){
    const a=new Set((previous.sourcePerformers||[]).flatMap(p=>[p.name,...(p.urls||[]).map(u=>p.name+"|"+u)]));
    const b=entry.sourcePerformers.flatMap(p=>[p.name,...(p.urls||[]).map(u=>p.name+"|"+u)]);
    if(b.some(v=>!a.has(v)))detail.push("new source-billed artists or artist links");
   }
   if(detail.length)change={kind:"Original listing details require review",detail:detail.join("; ")};
  }
  if(change)changes.push({sourceId,venue:previous.venue,title:previous.title,url,kind:change.kind,detail:change.detail,approvedStartsAt:previous.startsAt,observedStartsAt:entry.startsAt||null});
 }
 // The venue may rename a TBA placeholder's readable Squarespace slug.
 // A uniquely matching same-day venue bill that retains one exact named
 // artist is an identity *lead*, not permission to edit or add an event.
 const noFunUrl=e=>{try{const u=new URL(e.url);return e.venue==="No Fun"&&u.origin==="https://www.nofunportland.com"&&/^\/events\/[a-z0-9-]+$/.test(u.pathname)&&!u.search&&!u.hash}catch(_){return false}};
 const noFunDay=e=>noFunUrl(e)&&e.startsAt?.slice(0,10);
 const oldNoFun=uniqueMatches(approved.filter(e=>e.startsAt?.slice(0,10)>=today&&/\bTBA\b/i.test(e.title)),noFunDay);
 const newNoFun=uniqueMatches(observations.filter(x=>x.event&&idOf(x)==="no-fun"),x=>noFunDay(field(x)));
 const billNames=e=>new Set(String(e.title||"").split(/\s*•\s*/).map(n=>n.trim().toLowerCase()).filter(n=>n&&n!=="tba"));
 for(const [date,prior] of oldNoFun){
  const next=newNoFun.get(date);if(!next)continue;
  if(prior.length!==1||next.length!==1)continue;
  const a=prior[0],b=field(next[0]);
  if(a.url===b.url||![...billNames(a)].some(n=>billNames(b).has(n)))continue;
  changes.push({sourceId:"no-fun",venue:a.venue,title:a.title,url:b.url,kind:"No Fun placeholder billing / permalink review",
   detail:a.title+" → "+b.title+" (same dated venue and named artist; verify occurrence identity)",approvedStartsAt:a.startsAt,observedStartsAt:b.startsAt});
 }
 // Renamed Off Beat permalinks are not fresh shows. Report, do not edit.
 const oldOffbeat=uniqueMatches(approved.filter(e=>e.startsAt?.slice(0,10)>=today),offbeatOccurrence);
 const newOffbeat=uniqueMatches(observations,offbeatOccurrence);
 for(const [key,previous] of oldOffbeat){
  const incoming=newOffbeat.get(key);
  if(!incoming)continue;
  if(previous.length!==1||incoming.length!==1){
   ambiguous.push({url:previous[0].url,reason:"Reused Off Beat provider occurrence ID"});continue;
  }
  const a=previous[0],b=field(incoming[0]);
  if(!incoming[0].event||a.title===b.title&&a.url===b.url)continue;
  changes.push({sourceId:"the-off-beat",venue:a.venue,title:a.title,url:b.url,kind:"Billing / permalink changed",
   detail:a.title+" → "+b.title+(a.url!==b.url?" (original event ID retained; updated permalink)":"")+(b.startTimeKind==="date-only"&&a.startTimeKind!=="date-only"?"; performance clock unconfirmed":""),approvedStartsAt:a.startsAt,observedStartsAt:b.startsAt});
 }
 // Match the old and new Coffin slug by its original provider suffix. Only
 // a unique source observation qualifies; preserve old titles and times for
 // editorial review rather than treating a rename as a new show.
 const oldCoffin=uniqueMatches(approved.filter(e=>e.startsAt?.slice(0,10)>=today),coffinIdentity);
 const newCoffin=uniqueMatches(observations.filter(x=>idOf(x)==="coffin-club"&&x.event),coffinIdentity);
 for(const [key,previous] of oldCoffin){
  const incoming=newCoffin.get(key);
  if(!incoming)continue;
  if(previous.length!==1||incoming.length!==1){
   ambiguous.push({url:previous[0].url,reason:"Reused Coffin VenuePilot event suffix"});continue;
  }
  const a=previous[0],b=field(incoming[0]);
  if(a.url===b.url)continue;
  changes.push({sourceId:"coffin-club",venue:a.venue,title:a.title,url:b.url,kind:"Original Coffin ticket link changed",
   detail:a.title+" → "+b.title+" (same VenuePilot event suffix; review billing, date and time)",approvedStartsAt:a.startsAt,observedStartsAt:b.startsAt});
 }
 // The same original Turn event can have a new billing slug. An ID
 // collision is review evidence, never authority to edit or remove.
 const oldTurn=uniqueMatches(approved.filter(e=>e.startsAt?.slice(0,10)>=today),turnIdentity);
 const newTurn=uniqueMatches(observations.filter(x=>x.event),turnIdentity);
 for(const [key,previous] of oldTurn){
  const incoming=newTurn.get(key);
  if(!incoming)continue;
  if(previous.length!==1||incoming.length!==1){
   ambiguous.push({url:previous[0].url,reason:"Reused Turn OpenDate event ID"});continue;
  }
  const a=previous[0],b=field(incoming[0]);
  if(a.title===b.title&&a.url===b.url)continue;
  changes.push({sourceId:"turn-turn-turn",venue:a.venue,title:a.title,url:b.url,kind:"Original Turn billing / ticket link changed",
   detail:a.title+" → "+b.title+" (same OpenDate event ID; review billing, date and time)",approvedStartsAt:a.startsAt,observedStartsAt:b.startsAt});
 }
 // A renamed Etix slug (including a sold-out prefix) may describe the
 // same approved occurrence. Keep availability, date and clock for review.
 for(const [id,previous] of oldEtix){
  const incoming=newEtix.get(id);
  if(!incoming)continue;
  if(previous.length!==1||incoming.length!==1){
   ambiguous.push({url:previous[0].url,reason:"Reused Revolution Hall Etix event ID"});continue;
  }
  const a=previous[0],b=field(incoming[0]);
  if(revolutionOccurrence(a)!==revolutionOccurrence(b)){
   ambiguous.push({url:b.url,reason:"Same Etix ID, but date or room differs; review identity"});continue;
  }
  if(a.url===b.url&&a.title===b.title)continue;
  changes.push({sourceId:"revolution-hall",venue:a.venue,title:a.title,url:b.url,
   kind:"Original Revolution Hall ticket title / link changed",
   detail:a.title+" → "+b.title+" (same Etix event ID, date and room; review details)"+
    (soldOutLabel(b.title)&&!soldOutLabel(a.title)?"; sold-out label observed, verify current availability":""),
   approvedStartsAt:a.startsAt,observedStartsAt:b.startsAt});
 }
 return {changes,ambiguous};
}
function renderChangeReview(review){
 const items=review?.changes||[],ambiguous=review?.ambiguous||[];
 const lines=["## Changes to previously published events (review only)","",
  "Compared only **uniquely matched event-specific primary URLs** or the same verified Off Beat provider occurrence (ID, date, room) or original Coffin VenuePilot event suffix or Turn OpenDate event ID or Revolution Hall Etix ID (same room/date) found again in this run. An event absent from a source feed is not proof of cancellation. Different labels for doors and showtime are not treated as changes. **Nothing is edited or deleted automatically.**","",
  "**Potential changes: "+items.length+"** · Ambiguous matching source URLs: "+ambiguous.length+".",""];
 if(items.length){
  lines.push("| Change | Venue and event | Approved → observed | Official event evidence |","| --- | --- | --- | --- |");
  for(const x of items)lines.push("| "+x.kind+" | "+String(x.venue+" — "+x.title).replace(/\|/g,"/")+" | "+String(x.detail).replace(/\|/g,"/")+" | "+x.url+" |");
 }else lines.push("No changed published events were confirmed by uniquely matching source records in this run.");
 if(ambiguous.length)lines.push("","The "+ambiguous.length+" ambiguous URLs were not classified as changes. Investigate duplicated or reused event links before updating any approved listing.");
 return lines.join("\n")+"\n";
}

// Every upcoming approved occurrence gets a disposition, including source
// failure, missing rows, shared calendar URLs and changed source identities.
// Observed means found again; it does NOT verify every detail or authorize edits.
function validatePublished(approved,observations,sourceRuns,{today=nowDate()}={}){
 const end=new Date(today+"T12:00:00Z");end.setUTCDate(end.getUTCDate()+6);
 const through=end.toISOString().slice(0,10);
 const sourceStatus=new Map(sourceRuns.map(r=>[r.id,r.status]));
 const key=e=>[e.venue,e.title,e.startsAt?.slice(0,10)].map(v=>String(v||"").trim().toLowerCase()).join("|");
 const byId=uniqueMatches(observations,x=>field(x)?.id);
 const byUrl=uniqueMatches(observations,x=>normalizeUrl(field(x)?.url));
 const byOffbeat=uniqueMatches(observations,offbeatOccurrence);
 const byTurn=uniqueMatches(observations.filter(x=>x.event),turnIdentity);
 const byCoffin=uniqueMatches(observations.filter(x=>idOf(x)==="coffin-club"&&x.event),coffinIdentity);
 const byEtix=uniqueMatches(observations.filter(x=>idOf(x)==="revolution-hall"&&x.event),revolutionIdentity);
 const byBill=uniqueMatches(observations,x=>field(x)?.title&&field(x)?.venue&&field(x)?.startsAt?key(field(x)):null);
 const upcoming=approved.filter(e=>e.startsAt?.slice(0,10)>=today);
 const approvedUrls=uniqueMatches(upcoming,e=>normalizeUrl(e.url));
 const approvedOffbeat=uniqueMatches(upcoming,offbeatOccurrence);
 const approvedTurn=uniqueMatches(upcoming,turnIdentity);
 const approvedCoffin=uniqueMatches(upcoming,coffinIdentity);
 const approvedEtix=uniqueMatches(upcoming,revolutionIdentity);
 const rows=upcoming.map(e=>{
  const sourceId=e.discovery?.sourceId||null;
  const url=normalizeUrl(e.url);
  const sameSource=xs=>(xs||[]).filter(x=>!sourceId||idOf(x)===sourceId);
  let matches=sameSource(byId.get(e.id));
  if(!matches.length&&url&&approvedUrls.get(url)?.length===1)matches=sameSource(byUrl.get(url));
  const offbeatKey=offbeatOccurrence(e);
  if(!matches.length&&offbeatKey&&approvedOffbeat.get(offbeatKey)?.length===1)matches=sameSource(byOffbeat.get(offbeatKey));
  const coffinKey=coffinIdentity(e);
  if(!matches.length&&coffinKey&&approvedCoffin.get(coffinKey)?.length===1)matches=sameSource(byCoffin.get(coffinKey));
  const turnKey=turnIdentity(e);
  if(!matches.length&&turnKey&&approvedTurn.get(turnKey)?.length===1)matches=sameSource(byTurn.get(turnKey));
  const etixKey=revolutionIdentity(e);
  if(!matches.length&&etixKey&&approvedEtix.get(etixKey)?.length===1)matches=sameSource(byEtix.get(etixKey));
  if(!matches.length&&!etixKey)matches=sameSource(byBill.get(key(e)));
  const run=sourceStatus.get(sourceId)||"not-run";
  let status,reason;
  if(offbeatKey&&((approvedOffbeat.get(offbeatKey)?.length||0)>1||(byOffbeat.get(offbeatKey)?.length||0)>1)){status="ambiguous";reason="Reused Off Beat provider occurrence ID";}
  else if(coffinKey&&((approvedCoffin.get(coffinKey)?.length||0)>1||(byCoffin.get(coffinKey)?.length||0)>1)){status="ambiguous";reason="Reused Coffin VenuePilot event suffix";}
  else if(turnKey&&((approvedTurn.get(turnKey)?.length||0)>1||(byTurn.get(turnKey)?.length||0)>1)){status="ambiguous";reason="Reused Turn OpenDate event ID";}
  else if(etixKey&&((approvedEtix.get(etixKey)?.length||0)>1||(byEtix.get(etixKey)?.length||0)>1)){status="ambiguous";reason="Reused Revolution Hall Etix event ID";}
  else if(etixKey&&byEtix.get(etixKey)?.length===1&&revolutionOccurrence(byEtix.get(etixKey)[0])!==revolutionOccurrence(e)){status="ambiguous";reason="Same Etix ID, but date or room differs; review identity";}
  else if(matches.length>1){status="ambiguous";reason="Multiple matching source observations";}
  else if(matches.length===1){
   const m=matches[0],v=field(m);
   if(m.hold||m.skip){status="held";reason=String(m.hold||m.skip);}
   else if(v.venue!==e.venue||v.startsAt?.slice(0,10)!==e.startsAt.slice(0,10)){status="changed";reason="Venue or date differs from published occurrence";}
   else if(etixKey&&revolutionOccurrence(m)===revolutionOccurrence(e)&&(v.url!==e.url||v.title!==e.title)){status="changed";reason="Original Revolution Hall ticket title or link changed; review billing, time and availability";}
   else if(turnKey&&turnIdentity(m)===turnKey&&(v.url!==e.url||v.title!==e.title)){status="changed";reason="Original Turn billing or ticket link changed; review date and time";}
   else if(coffinKey&&coffinIdentity(m)===coffinKey&&v.url!==e.url){status="changed";reason="Original Coffin ticket link changed; review billing, date and time";}
   else if(offbeatKey&&offbeatOccurrence(m)===offbeatKey&&e.startTimeKind!=="date-only"&&v.startTimeKind==="date-only"){status="held";reason="Original Off Beat date remains verified; published performance clock is now unconfirmed";}
   else if(offbeatKey&&offbeatOccurrence(m)===offbeatKey&&(v.title!==e.title||v.url!==e.url)){status="changed";reason="Original Off Beat provider occurrence billing or permalink differs";}
   else if(v.startTimeKind===e.startTimeKind&&v.startsAt!==e.startsAt){status="changed";reason="Same-labeled clock differs from published occurrence";}
   else {status="observed";reason="Matching source occurrence seen; other fields not independently verified";}
  }else if(run==="checked"){status="missing";reason="Source returned listings but this occurrence was not matched";}
  else if(run==="empty"||run==="failed"){status="source-unavailable";reason="Source returned "+run+"; event status unknown";}
  else{status="not-covered";reason="No active source observation for this occurrence";}
  return {id:e.id,title:e.title,venue:e.venue,date:e.startsAt.slice(0,10),url:e.url,sourceId,status,reason,urgent:e.startsAt.slice(0,10)<=through};
 }).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 const counts={};for(const r of rows)counts[r.status]=(counts[r.status]||0)+1;
 return {today,through,total:rows.length,counts,urgent:rows.filter(r=>r.urgent&&r.status!=="observed"),rows};
}
function renderValidation(review){
 const cell=s=>String(s||"").replace(/[|\r\n]/g," ").replace(/[<>]/g,"").slice(0,240);
 const rows=review.rows.filter(x=>x.status!=="observed");
 return ["## Published-calendar revalidation (review only)","",
  "**"+review.total+"** upcoming occurrences examined against this run's source observations; "+Object.entries(review.counts).map(([k,v])=>k+": "+v).join(" · ")+".",
  "**"+review.urgent.length+"** unresolved occurrences within "+review.today+"–"+review.through+". Missing is not canceled; observed is not full field-level verification.","",
  "| Date | Event | Source result | Reason | Original link |","| --- | --- | --- | --- | --- |",
  ...rows.map(r=>"| "+[r.date,r.title+" — "+r.venue,r.status,r.reason,r.url].map(cell).join(" | ")+" |")].join("\n")+"\n";
}
module.exports={revolutionIdentity,revolutionOccurrence,soldOutLabel,turnIdentity,coffinIdentity,offbeatIdentity,offbeatOccurrence,normalizeUrl,detectPublishedChanges,renderChangeReview,validatePublished,renderValidation};
