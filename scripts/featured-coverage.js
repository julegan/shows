"use strict";
// Use the same prepared data and exact selection gates as the public carousel.
// An empty selection is a signal for investigation, not permission to relax gates.
const fs=require("node:fs");
const vm=require("node:vm");
const program=require("../program");
const listingTags=require("../listing-tags");
const {normalizeUrl}=require("./source-change-review");
const {sourceOf}=require("./verified-corrections");
const offbeat=require("./offbeat-importer"),turn=require("./turnturnturn-opendate"),showdown=require("./showdown-importer");
const target=5;
const shift=(day,n)=>{const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
const morning=day=>new Date(day+"T12:00:00Z"); // 4/5 AM Pacific, before most shows
const status=/cancel|postpon|reschedul|withdrawn|unconfirmed|moved\s+to|venue\s+change|date\s+change/i;
const held=e=>e.statusReview||status.test(String(e.status||e.eventStatus||""))||status.test(String(e.title||""));
const stamp=/^20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d-0[78]:00$/;
const exactSource=(e,day)=>(e.sources||[]).some(s=>s.kind==="organizer"&&s.url===e.url&&(!day||s.checkedAt===day));
const row=e=>({id:e.id,title:e.title,date:e.startsAt.slice(0,10),venue:e.venue,url:e.url,checkedAt:e.sourceCheckedAt||null,styles:e.musicStyles||[],venuePreference:program.featureVenue(e).group,priorityArtists:program.priorityArtists(e).map(a=>a.name),editorialTier:program.featureOverride(e)?"owner-approved":!e.musicStyles?.length?"unknown":["core","adjacent","broader"][program.featureTier(e)]});
function coverage(records,now=new Date()){
 const prepared=program.prepare(records),[start,end]=program.weekBounds(now);
 function week(ref){
  const [first,last]=program.weekBounds(ref),selected=program.selectFeatured(prepared,ref),ids=new Set(selected.map(e=>e.id));
  const candidates=prepared.filter(e=>e.startsAt?.slice(0,10)>=first&&e.startsAt.slice(0,10)<=last).map(e=>({e,failures:program.featuredFailures(e,ref)}));
  const relevant=candidates.filter(({failures})=>!failures.some(f=>["outside-remaining-week","not-calendar-eligible","dj-or-karaoke"].includes(f)));
  const editorialOptions=relevant.filter(({failures})=>failures.length===1&&failures[0]==="editorial-review").map(({e})=>row(e));
  const priority=e=>program.featureOverride(e)?-1:program.featureTier(e)<2?program.featureTier(e):!e.musicStyles?.length&&program.featureVenue(e).group==="preferred"?2:3;
  const venuePriority=e=>({preferred:0,secondary:2})[program.featureVenue(e).group]??1;
  const blockers=relevant.filter(({failures})=>failures.length&&!failures.includes("editorial-review")).sort((a,b)=>
   priority(a.e)-priority(b.e)||venuePriority(a.e)-venuePriority(b.e)||
   Number(a.failures.includes("status-review"))-Number(b.failures.includes("status-review"))||
   a.failures.length-b.failures.length||a.e.startsAt.localeCompare(b.e.startsAt))
   .map(({e,failures})=>({...row(e),failures,tier:program.featureTier(e)}));
  const expiryRisks=relevant.filter(({e,failures})=>!failures.length&&program.featuredFailures(e,morning(e.startsAt.slice(0,10))).includes("source-recheck"))
   .map(({e})=>row(e));
  return {start:first,end:last,asOf:ref.toISOString(),selected:selected.map(row),shortfall:Math.max(0,target-selected.length),
   eligibleOccurrences:relevant.filter(({failures})=>!failures.length).length,
   reserves:relevant.filter(({e,failures})=>!failures.length&&!ids.has(e.id)).map(({e})=>row(e)),
   expiryRisks,blockers,editorialOptions,
   priorityIdentityLeads:relevant.flatMap(({e})=>{const leads=listingTags.priorityArtistLeads(e);return leads.length?[{...row(e),leads:leads.map(a=>a.name)}]:[]}),
   priorityOmissions:candidates.filter(({e,failures})=>!failures.includes("outside-remaining-week")&&program.priorityArtists(e).length&&!ids.has(e.id)).map(({e,failures})=>({...row(e),reason:failures.length?failures.join(", "):"Featured capacity or repeated bill"})),
   broaderNotReady:relevant.filter(({failures})=>failures.includes("editorial-review")&&failures.length>1).length};
 }
 return {asOf:now.toISOString(),timezone:"America/Los_Angeles",target,current:week(now),next:week(morning(shift(end,1)))};
}
// Additional exact first-party adapters verified independently of the narrower
// schedule-correction allowlist. This path never changes the clock or the title.
const extras={
 "the-off-beat":{adapter:"offbeat-official-html",check:offbeat.eventUrl},
 "turn-turn-turn":{adapter:"turnturnturn-opendate",check:turn.officialEventUrl},
 "showdown":{adapter:"showdown-original-html",check:showdown.eventUrl}
};
function verifiedSource(e,sources){
 const existing=sourceOf(e,sources);if(existing)return existing.id;
 const id=e.discovery?.sourceId,spec=extras[id],source=sources.find(s=>s.id===id);
 if(!spec||!source||source.status!=="pilot-enabled"||source.adapter!==spec.adapter||
    e.source!==source.name||e.venue!==source.venue||!source.address||e.address!==source.address)return null;
 const url=spec.check(e.url);
 return url&&normalizeUrl(url)===normalizeUrl(e.url)?id:null;
}
function proposeRechecks(approved,observations,{today,now=new Date(),sources}){
 const end=shift(program.weekBounds(now)[1],7),prepared=new Map(program.prepare(approved).map(e=>[e.id,e]));
 const prior=new Map(),seen=new Map();
 function add(map,e){const url=normalizeUrl(e?.url);if(url)map.set(url,[...(map.get(url)||[]),e]);}
 approved.forEach(e=>add(prior,e)); observations.forEach(o=>add(seen,o?.event||o));
 const proposals=[];
 for(const [url,found] of seen){
  if(found.length!==1||prior.get(url)?.length!==1)continue;
  const old=prior.get(url)[0],incoming=found[0],effective=prepared.get(old.id);
  if(!effective||!incoming.id||held(old)||held(effective)||held(incoming)||old.url!==incoming.url||
     old.title!==incoming.title||old.venue!==incoming.venue||old.address!==incoming.address||
     old.id!==incoming.id||!stamp.test(old.startsAt)||old.startsAt!==incoming.startsAt||
     !["listed","show"].includes(old.startTimeKind)||incoming.startTimeKind!=="listed"||
     incoming.discovery?.verifiedOriginalShowTime!==true||incoming.discovery?.method!=="primary-source-collection"||
     incoming.sourceCheckedAt!==today||!(old.sourceCheckedAt<today)||!exactSource(old)||!exactSource(incoming,today))continue;
  const id=verifiedSource(old,sources);
  if(!id||id!==verifiedSource(incoming,sources))continue;
  const date=old.startsAt.slice(0,10);
  if(date<today||date>end)continue;
  const projected=date===today?now:morning(date);
  const failures=program.featuredFailures(effective,projected);
  if(failures.length!==1||failures[0]!=="source-recheck")continue;
  const event={...old,startTimeKind:"show",sourceCheckedAt:today,
   sources:(old.sources||[]).map(s=>s.url===old.url&&s.kind==="organizer"?{...s,checkedAt:today}:s),
   verificationMethod:"Proposed fresh original-source recheck: unique event ID, venue, date, bill and unchanged verified SHOW clock",
   featureSourceRecheck:{sourceId:id,url:old.url,previousCheckedAt:old.sourceCheckedAt,checkedAt:today}};
  proposals.push({...row(old),tier:program.featureTier(effective),event});
 }
 proposals.sort((a,b)=>a.date.localeCompare(b.date)||a.tier-b.tier||a.id.localeCompare(b.id));
 const chosen=proposals.slice(0,12),patched=new Map(chosen.map(p=>[p.id,p.event]));
 return {events:approved.map(e=>patched.get(e.id)||e),proposals:chosen,heldBatch:proposals.length-chosen.length};
}
const safe=v=>String(v||"").replace(/[\r\n|]/g," ");
function recheckReview(result){
 return ["","## Featured freshness rechecks (review-only)","",
  result.proposals.length+" exact original-event freshness proposals; "+result.heldBatch+" deferred by the bounded batch.",
  "Unchanged URL, event ID, bill, room, date and separately verified show clock required. No source freshness inferred from feed presence; existing editorial fields preserved.","",
  ...result.proposals.map(p=>"- "+p.date+" · "+safe(p.title)+" · "+p.url+" · "+p.checkedAt+" → "+p.event.sourceCheckedAt),""].join("\n");
}
function summary(report){
 const line=(name,w)=>"- "+name+" ("+w.start+" to "+w.end+"): **"+w.selected.length+"/"+report.target+"** selected · "+w.eligibleOccurrences+" eligible occurrences · "+w.expiryRisks.length+" freshness risks before show day · "+w.blockers.length+" source follow-ups · "+w.editorialOptions.length+" broader options for explicit editorial review."+((w.priorityOmissions.length||w.priorityIdentityLeads.length)?" **Standing priority follow-up:** "+w.priorityOmissions.length+" not selected; "+w.priorityIdentityLeads.length+" identity leads.":"");
 return ["## Featured event readiness","",line("Current week",report.current),line("Next Monday preflight",report.next),
  "An underfilled week is investigated against original organizer sources; genuine calendar scarcity does not lower the selection standard. Counts are prepared snapshot predictions, not live publication or availability checks.",""].join("\n");
}
function markdown(report){
 const result=[summary(report)];
 for(const [label,w] of [["Current week",report.current],["Next week",report.next]]){
  result.push("### "+label+" — selected and reserve occurrences","");
  for(const e of w.selected)result.push("- Selected: "+e.date+" · "+safe(e.title)+" · "+safe(e.venue)+" · "+e.url+(e.priorityArtists?.length?" · standing priority: "+e.priorityArtists.map(safe).join(", "):""));
  for(const e of w.reserves)result.push("- Unselected eligible: "+e.date+" · "+safe(e.title)+" · "+safe(e.venue)+" · "+e.url);
  result.push("","### Standing artist priorities — identity or eligibility follow-up","");
  for(const e of w.priorityIdentityLeads)result.push("- Verify billed identity: "+e.date+" · "+safe(e.title)+" · "+e.url+" · "+e.leads.map(safe).join(", "));
  for(const e of w.priorityOmissions)result.push("- Standing priority not selected: "+e.date+" · "+safe(e.title)+" · "+e.url+" · "+safe(e.reason));
  result.push("","### Freshness risks before event day","");
  for(const e of w.expiryRisks)result.push("- "+e.date+" · "+safe(e.title)+" · "+e.url+" · last checked "+e.checkedAt);
  result.push("","### Original-source follow-up queue","");
  for(const e of w.blockers)result.push("- "+e.date+" · "+safe(e.title)+" · "+safe(e.venue)+" · "+e.url+" · "+e.editorialTier+" / "+e.venuePreference+" · "+e.failures.join(", ")+" · last checked "+(e.checkedAt||"unknown"));
  result.push("","### Broader music — editorial options, not automatic fills","");
  for(const e of w.editorialOptions)result.push("- "+e.date+" · "+safe(e.title)+" · "+safe(e.venue)+" · "+e.url+" · "+e.styles.join(", "));
  result.push("");
 }
 return result.join("\n");
}
if(require.main===module){
 const args=process.argv.slice(2),path=args.find(a=>a.endsWith(".js"))||require("node:path").resolve(__dirname,"../events.js");
 const at=args.find(a=>a.startsWith("--at=")),now=at?new Date(at.slice(5)):new Date();
 const context={window:{}};vm.runInNewContext(fs.readFileSync(path,"utf8"),context);
 const r=coverage(context.window.SHOWS_EVENTS,now);
 console.log(args.includes("--json")?JSON.stringify(r,null,2):args.includes("--summary")?summary(r):markdown(r));
}
module.exports={coverage,proposeRechecks,recheckReview,summary,markdown};
