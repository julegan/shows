"use strict";
// Operator-facing triage. These are separate measures, not a completeness
// score. A source observation or a proposed row is not proof of live coverage.
const {priorityWindows}=require("./report-tag-coverage");
const {normalizeUrl}=require("./source-change-review");
const date=value=>{
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const d=new Date(value+"T12:00:00Z");
 return Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===value?value:null;
};
const day=e=>date(e?.startsAt?.slice(0,10));
const norm=s=>String(s||"").trim().toLowerCase().replace(/\s+/g," ");
const cell=s=>String(s??"").replace(/[\r\n|]/g," ");
const inWindow=(d,w)=>d&&d>=w.from&&(!w.through||d<=w.through);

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
  // For a lower-level adapter hold, exact date and unique original URL
  // are necessary. A shared calendar URL or repeated session is insufficient.
  const u=normalizeUrl(h.url),d=date(h.date);
  const candidates=u&&d?urls.get(u)||[]:[];
  if(candidates.length!==1)return null;
  const e=candidates[0];
  if(day(e)!==d)return null;
  if(h.venue&&norm(h.venue)!==norm(e.venue))return null;
  if(!h.venue&&(!h.title||norm(h.title)!==norm(e.title)))return null;
  // A unique URL/date with a different title is not enough to assume that
  // an otherwise unverified row is the same event. Keep it unresolved.
  if(norm(h.title)!==norm(e.title))return null;
  return e;
 };
 const rows=held.map(h=>{
  const existing=related(h),sourceDate=date(h.date);
  // An existing approved date is useful for urgency, not a claim the
  // source confirmed the date. Choose the earlier date for a possible move.
  const approvedDate=day(existing);
  const dates=[sourceDate,approvedDate].filter(Boolean).sort();
  const reviewDate=dates.find(d=>d>=today)||dates[0]||null;
  return {...h,sourceDate,approvedDate,reviewDate:reviewDate||null,
   match:existing?{id:existing.id,title:existing.title,date:approvedDate,venue:existing.venue}:null};
 }).sort((a,b)=>(a.reviewDate||"9999-99-99").localeCompare(b.reviewDate||"9999-99-99")||
   String(a.sourceId||"").localeCompare(String(b.sourceId||""))||String(a.title||"").localeCompare(String(b.title||"")));
 const unresolved=validation.rows.filter(r=>r.status!=="observed");
 const metrics=windows.map(w=>{
  const existing=approved.filter(e=>inWindow(day(e),w));
  const proposals=accepted.filter(e=>inWindow(day(e),w));
  const pending=rows.filter(e=>inWindow(e.reviewDate,w));
  const uncertain=unresolved.filter(e=>inWindow(date(e.date),w));
  return {...w,approved:existing.length,newProposals:proposals.length,
   relatedHolds:pending.filter(e=>e.match).length,unresolvedHolds:pending.filter(e=>!e.match).length,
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
  totalHolds:rows.length,relatedHolds:rows.filter(r=>r.match).length};
}
function renderSummary(r){
 if(!r)return "";
 const out=["## Calendar trust: review priorities","",
  "Counts describe the approved dataset at the start of collection and the current source observations—not the deployed calendar or every booking. New candidates are not published yet.",
  "A hold connected to an approved listing needs detail/status review; an unmatched hold may be a missing event, a duplicate, or a non-event. Neither is proof of a missing show. The approved-source recheck and hold columns can overlap.","",
  "| Window | Approved events | New candidates | Holds tied to approved events | Holds needing identity/date review | Approved source rechecks unresolved |",
  "| --- | ---: | ---: | ---: | ---: | ---: |"];
 for(const w of r.metrics)out.push("| "+[w.priority+" ("+w.from+" – "+(w.through||"horizon")+")",w.approved,w.newProposals,w.relatedHolds,w.unresolvedHolds,w.approvedUnresolved].join(" | ")+" |");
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
  ["Source holds to investigate",held,e=>(e.sourceDate||"source date unknown") +" · "+cell(e.title)+" — "+(e.match?"Review existing listing":"Check identity / possible gap")+"; "+cell(e.hold)+" "+(e.url||"")],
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
  cell(h.title||"Untitled")+" — "+cell(h.hold)+
  (h.match?" [Related approved listing: "+cell(h.match.title)+", "+h.match.date+"; review details]":" [No unique approved match established; check identity]")+
  " "+(h.url||""));
}
module.exports={analyze,renderSummary,renderImmediate,renderHeld};
