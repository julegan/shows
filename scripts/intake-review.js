"use strict";
// Operator-facing triage. These are separate measures, not a completeness
// score. A source observation or a proposed row is not proof of live coverage.
const {priorityWindows}=require("./report-tag-coverage");
const {normalizeUrl,coffinIdentity}=require("./source-change-review");
const date=value=>{
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const d=new Date(value+"T12:00:00Z");
 return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===value?value:null;
};
const day=e=>date(e?.startsAt?.slice(0,10));
const norm=s=>String(s||"").trim().toLowerCase().replace(/\s+/g," ");
const cell=s=>String(s??"").replace(/[\r\n|]/g," ");
const excerpt=s=>s?" — Source description (unverified room/admission): "+cell(s).replace(/[<>\[\]`]/g,"").slice(0,400):"";
const inWindow=(d,w)=>d&&d>=w.from&&(!w.through||d<=w.through);

// Review-only clue: a separate verified Coffin DJ listing may belong to an
// already-approved bill that actually names that DJ. This is NOT an event ID
// match, and never alters the reconciler's hold or permits admission/removal.
// Recognize one adjacent letter transposition in a longer word (e.g. the
// observed Corspe/Corpse typo); no general fuzzy name or title matching.
const words=s=>String(s||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").match(/[a-z0-9]+/g)||[];
function adjacentSwap(a,b){
 if(a.length!==b.length||a.length<5||a===b)return false;
 const mismatches=[...a].map((c,i)=>c!==b[i]?i:-1).filter(i=>i>=0);
 return mismatches.length===2&&mismatches[1]===mismatches[0]+1&&a[mismatches[0]]===b[mismatches[1]]&&a[mismatches[1]]===b[mismatches[0]];
}
function componentClue(hold,approved){
 if(hold.sourceId!=="coffin-club"||hold.hold!=="Same venue/date; different existing bill; manual comparison"||
    !date(hold.date)||!coffinIdentity(hold))return null;
 const name=words(hold.title);
 if(name[0]!=="dj"||name.length<2||name.length>6||name.slice(1).join("").length<4||
    /^(?:dj (?:set|sets|night|nights|dance|music|party|tba|guest|guests))$/.test(name.join(" ")))return null;
 const possible=[];
 for(const e of approved){
  if(!coffinIdentity(e)||e.venue!==hold.venue||day(e)!==hold.date||coffinIdentity(e)===coffinIdentity(hold))continue;
  const wordsInBill=words(e.description);
  let basis=null;
  for(let i=0;i<=wordsInBill.length-name.length;i++){
   if(wordsInBill[i]!=="dj")continue;
   const observed=wordsInBill.slice(i,i+name.length);
   const differences=name.map((w,j)=>w===observed[j]?-1:j).filter(j=>j>=0);
   if(!differences.length){basis="exact DJ name mentioned";break;}
   if(differences.length===1&&adjacentSwap(name[differences[0]],observed[differences[0]]))basis="DJ name mentioned with one adjacent-letter spelling difference";
  }
  if(basis)possible.push({id:e.id,title:e.title,date:day(e),venue:e.venue,basis});
 }
 return possible.length===1?possible[0]:null;
}
function analyze({today,approved=[],accepted=[],held=[],validation={rows:[]},sourceRuns=[],sourceRegistry=[]}){
 const windows=priorityWindows(today);
 const ids=new Map(),urls=new Map();
 for(const e of approved){
  if(!ids.has(e.id))ids.set(e.id,[]);
  ids.get(e.id).push(e);
  const u=normalizeUrl(e.url);
  if(u){if(!urls.has(u))urls.set(u,[]);urls.get(u).push(e);}
 }
 const related=h=>{
  // A unique relationship assigned by the reconciler from a provider ID
  // is evidence of an existing listing, including a potential reschedule.
  const linked=h.approvedMatchId&&ids.get(h.approvedMatchId);
  if(linked?.length===1)return linked[0];
  // Exact unique original URL and title can link a lower-level hold for
  // priority review. If the source date is missing, require the same
  // original adapter as well; the APPROVED date is a review hint, not a
  // confirmation that the live source established a date. Never infer a
  // relationship from a shared URL, conflicting date or foreign source.
  const u=normalizeUrl(h.url),d=date(h.date);
  const candidates=u?urls.get(u)||[]:[];
  if(candidates.length!==1)return null;
  const e=candidates[0];
  if(h.date!=null&&(!d||day(e)!==d))return null;
  if(!d&&(!h.sourceId||h.sourceId!==e.discovery?.sourceId))return null;
  if(h.venue&&norm(h.venue)!==norm(e.venue))return null;
  if(!h.title||norm(h.title)!==norm(e.title))return null;
  return e;
 };
 const rows=held.map(h=>{
  const existing=related(h),sourceDate=date(h.date);
  const component=existing?null:componentClue(h,approved);
  // An existing approved date is useful for urgency, not a claim the
  // source confirmed the date. Choose the earlier date for a possible move.
  const approvedDate=day(existing);
  const dates=[sourceDate,approvedDate].filter(Boolean).sort();
  const reviewDate=dates.find(d=>d>=today)||dates[0]||null;
  return {...h,sourceDate,approvedDate,reviewDate:reviewDate||null,
   match:existing?{id:existing.id,title:existing.title,date:approvedDate,venue:existing.venue}:null,componentMatch:component};
 }).sort((a,b)=>(a.reviewDate||"9999-99-99").localeCompare(b.reviewDate||"9999-99-99")||
   String(a.sourceId||"").localeCompare(String(b.sourceId||""))||String(a.title||"").localeCompare(String(b.title||"")));
 const unresolved=validation.rows.filter(r=>r.status!=="observed");
 const metrics=windows.map(w=>{
  const existing=approved.filter(e=>inWindow(day(e),w));
  const proposals=accepted.filter(e=>inWindow(day(e),w));
  const pending=rows.filter(e=>inWindow(e.reviewDate,w));
  const uncertain=unresolved.filter(e=>inWindow(date(e.date),w));
  return {...w,approved:existing.length,newProposals:proposals.length,
   relatedHolds:pending.filter(e=>e.match).length,possibleComponentHolds:pending.filter(e=>e.componentMatch).length,unresolvedHolds:pending.filter(e=>!e.match&&!e.componentMatch).length,
   approvedUnresolved:uncertain.length,
   dateOnly:existing.filter(e=>e.startTimeKind==="date-only").length,
   listedOrDoors:existing.filter(e=>["listed","doors"].includes(e.startTimeKind)).length,
   unclassified:existing.filter(e=>e.category==="Unclassified").length,
   musicWithoutStyles:existing.filter(e=>e.category==="Music"&&!(e.musicStyles||[]).length).length};
 });
 const ran=new Map(sourceRuns.map(r=>[r.id,r.status]));
 const unavailable=sourceRegistry.filter(s=>s.status==="pilot-enabled"&&ran.get(s.id)!=="checked")
  .map(s=>({name:s.name,status:ran.get(s.id)||"not-run"}));
 const unknownDate=rows.filter(r=>!r.reviewDate);
 const past=rows.filter(r=>r.reviewDate&&r.reviewDate<today);
 const p0=windows[0];
 const immediate={proposals:accepted.filter(e=>inWindow(day(e),p0)).sort((a,b)=>a.startsAt.localeCompare(b.startsAt)),
  held:rows.filter(e=>inWindow(e.reviewDate,p0)),
  approvedRechecks:unresolved.filter(e=>inWindow(date(e.date),p0))};
 return {today,metrics,rows,unavailable,unknownDate,past,immediate,
  totalHolds:rows.length,relatedHolds:rows.filter(r=>r.match).length,possibleComponentHolds:rows.filter(r=>r.componentMatch).length};
}
function renderSummary(r){
 if(!r)return "";
 const out=["## Calendar trust: review priorities","",
  "Counts describe the approved dataset at the start of collection and the current source observations—not the deployed calendar or every booking. New candidates are not published yet.",
  "A hold connected to an approved listing needs detail/status review; a possible component needs confirmation that it is part of an existing bill rather than a separately attendable event. An unmatched hold may be a missing event, a duplicate, or a non-event. Neither is proof of a missing show. All holds remain visible; the approved-source recheck and hold columns can overlap.","",
  "| Window | Approved events | New candidates | Holds tied to approved events | Possible components of existing bills | Holds needing identity/date review | Approved source rechecks unresolved |",
  "| --- | ---: | ---: | ---: | ---: | ---: | ---: |"];
 for(const w of r.metrics)out.push("| "+[w.priority+" ("+w.from+" – "+(w.through||"horizon")+")",w.approved,w.newProposals,w.relatedHolds,w.possibleComponentHolds,w.unresolvedHolds,w.approvedUnresolved].join(" | ")+" |");
 out.push("","**"+r.unknownDate.length+" holds lack a usable review date** (inspect separately; don't assume they are far away). "+
  r.past.length+" holds relate to an earlier date. "+r.unavailable.length+" enabled sources returned empty, failed, or were not checked; their inventory is unknown.",
  "","### Known listing details (not missing events)","",
  "| Window | Date only / time TBA | Doors or listed time, not confirmed showtime | Type unclassified | Music with no style evidence |",
  "| --- | ---: | ---: | ---: | ---: |");
 for(const w of r.metrics)out.push("| "+[w.priority,w.dateOnly,w.listedOrDoors,w.unclassified,w.musicWithoutStyles].join(" | ")+" |");
 out.push("","These detail categories can overlap. Unknown optional fields such as price, end time or artwork do not themselves indicate a missing event. No coverage percentage is inferred from this run.","");
 return out.join("\n");
}
function renderImmediate(r){
 if(!r)return "";
 const {proposals,held,approvedRechecks}=r.immediate;
 const groups=[
  ["New candidates awaiting approval",proposals,e=>day(e)+" · "+cell(e.venue)+" · "+cell(e.title)+" — "+e.url],
  ["Source holds to investigate",held,e=>(e.sourceDate||("source date unknown"+(e.approvedDate?"; approved "+e.approvedDate:""))) +" · "+cell(e.title)+" — "+(e.match?"Review existing listing":e.componentMatch?"Review possible component of "+cell(e.componentMatch.title)+" ("+cell(e.componentMatch.basis)+"); independent listing not ruled out":"Check identity / possible gap")+"; "+cell(e.hold)+(e.dateEvidence?" ("+cell(e.dateEvidence)+")":"")+" "+(e.url||"")+excerpt(e.sourceContext)],
  ["Previously approved listings needing source recheck",approvedRechecks,e=>e.date+" · "+cell(e.venue)+" · "+cell(e.title)+" — "+cell(e.reason)+" "+e.url]
 ];
 const out=["### Today and tomorrow — review first","","Review original links and resolve urgent records first. These examples are capped; see the full candidate, hold, and published-validation reports for all records.",""];
 for(const [label,items,format] of groups){
  out.push("**"+label+" ("+items.length+")**");
  for(const row of items.slice(0,5))out.push("- "+format(row));
  if(items.length>5)out.push("- "+(items.length-5)+" more in the full report.");
  out.push("");
 }
 return out.join("\n");
}
function renderHeld(r){
 if(!r)return [];
 return r.rows.map(h=>"- "+(h.sourceId?"["+cell(h.sourceId)+"] ":"")+
  (h.sourceDate?"("+h.sourceDate+") ":h.approvedDate?"(source date unknown; approved "+h.approvedDate+") ":"(date unknown) ")+
  cell(h.title||"Untitled")+" — "+cell(h.hold)+(h.dateEvidence?" ("+cell(h.dateEvidence)+")":"")+
  (h.match?" [Related approved listing: "+cell(h.match.title)+", "+h.match.date+"; review details]":h.componentMatch?" [Possible component of "+cell(h.componentMatch.title)+": "+cell(h.componentMatch.basis)+"; separate event not ruled out]":" [No unique approved match established; check identity]")+
  " "+(h.url||"")+excerpt(h.sourceContext));
}
module.exports={analyze,renderSummary,renderImmediate,renderHeld};
