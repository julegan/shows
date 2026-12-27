#!/usr/bin/env node
"use strict";
// Editorial preference is independent of source readiness; events listed here
// are a reviewed SHOWS subset, not proof of complete venue calendar coverage.
const {audit}=require("./audit-venue-coverage");
const venues=require("../discovery/venues.json");
const sources=require("../discovery/sources.json");
function reportPriorityCoverage(snapshot=audit()){
 const byVenue=new Map(snapshot.rows.map(v=>[v.id,v]));
 const bySource=new Map(sources.sources.filter(s=>s.venueRegistryId).map(s=>[s.venueRegistryId,s]));
 for(const [venueId,sourceId] of Object.entries(sources.sharedSourceCoverage||{})){
  const shared=sources.sources.find(s=>s.id===sourceId);
  if(shared)bySource.set(venueId,shared);
 }
 const status=source=>!source?"No registered importer"
  :source.status==="pilot-enabled"?"Enabled"
  :source.status==="source-blocked"?"Direct source blocked; review promoter leads"
  :source.status==="adapter-needed"?"Adapter needed"
  :source.status==="reopening-watch"?"Reopening watch; no published source"
  :source.status==="paused-secondary"?"Paused (secondary)":source.status;
 const out=[
  "# SHOWS editorial-first venue coverage — "+snapshot.date,
  "",
  "Both **preferred** and **additional relevant scene** venues receive **active research and coverage**. Programming evidence and unmet source gaps guide effort; neither popularity, source availability nor venue group automatically establishes genre. Importer availability is a separate engineering property. Counts are only future events approved in SHOWS—not all advertised shows.",
  "",
  "| Editorial group | Venue | SHOWS events | Music | Automated discovery |",
  "| --- | --- | ---: | ---: | --- |"
 ];
 const groups=venues.editorialPreferenceGroups;
 for(const [group,ids] of Object.entries(groups)){
  for(const id of ids){
   const venue=byVenue.get(id);
   if(!venue)throw Error("Missing venue in registry: "+id);
   out.push("| "+group+" | "+venue.name+" | "+venue.futureCount+" | "+venue.futureMusic+" | "+status(bySource.get(id))+" |");
  }
 }
 const secondary=sources.sources.find(s=>s.id==="no-fun");
 const starday=sources.sources.find(s=>s.id==="starday-tavern");
 out.push("","**No Fun:** "+secondary.status+" — secondary review-only collection; existing approved events stay in the calendar.","**Starday Tavern:** "+starday.status+" — secondary review-only; dated archive rows excluded from actionable counts.","",
  "**Research backlog:** Find first-party dated event lists at ALL active venues (preferred and scene) marked *Adapter needed* or *No registered importer*, with music and uncovered-source relevance leading research. Keep Doug Fir on reopening watch instead of generating shows.",
  "**Source health:** A blocked or inaccessible venue site is not a claim that it has zero upcoming events.",
  "**Approval:** Review is the default; the narrowly authorized append-only trusted source bot lane is unchanged.","");
 return out.join("\n");
}
if(require.main===module)process.stdout.write(reportPriorityCoverage());
module.exports={reportPriorityCoverage};
