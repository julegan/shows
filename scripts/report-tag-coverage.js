"use strict";
// Same effective records and eligibility rules as the public calendar.
const fs = require("node:fs");
const path = require("node:path");
const program = require("../program");
const {eligible} = require("../listing-tags");
const editorial=require("./editorial-research");

function coverage(records, from, through) {
  const listings = program.prepare(records).filter(e => {
    const day = e.startsAt.slice(0,10);
    return eligible(e) && day >= from && (!through || day <= through);
  }).sort((a,b) => a.startsAt.localeCompare(b.startsAt));
  const missing = [], needStyle = [], incompleteBills = [], coreSceneReview = [], musicEvidenceReview = [];
  // Core-scene research is evidence-led; active venues may be music leads, not genre evidence.
  const byVenue = new Map(), byGenre = new Map();
  const genreAccuracyQueue = [];
  let genreReviewed=0, genrePartiallyReviewed=0, genreHolds=0;
  let withStyle = 0, musicWithArtistEvidence = 0, structuredMusic = 0;
  for (const e of listings) {
    const accuracy=e.genreAccuracy;
    const checked=new Set(accuracy?.checks.flatMap(c=>c.styles)||[]);
    const unchecked=e.musicStyles.filter(style=>!checked.has(style));
    const holds=accuracy?.holds||[];
    if(e.musicStyles.length&&unchecked.length===0)genreReviewed++;
    else if(e.musicStyles.some(style=>checked.has(style)))genrePartiallyReviewed++;
    if(holds.length)genreHolds++;
    if((e.musicStyles.length&&unchecked.length)||holds.length)genreAccuracyQueue.push({id:e.id,date:e.startsAt.slice(0,10),startsAt:e.startsAt,startTimeKind:e.startTimeKind,venue:e.venue,title:e.title,url:e.url,editorialFocus:editorial.focus(e),visibleStyles:e.musicStyles,uncheckedStyles:unchecked,holds});
    const knownMusic = e.musicStyles.length > 0 || e.eventTypes.some(t => ["Music","Live music","DJ sets","Acoustic sets","Singalongs"].includes(t));
    const v = byVenue.get(e.venue) || {venue:e.venue,listings:0,knownMusic:0,withGenre:0,unresolvedType:0,incompleteRoster:0,coreReview:0};
    v.listings++;
    if (e.category === "Unclassified" && !knownMusic) v.unresolvedType++;
    if (knownMusic) {
      v.knownMusic++;
      if(e.musicStyles.length)v.withGenre++;
      if(e.artistGenreEvidence?.length)musicWithArtistEvidence++;
      if(e.sourcePerformers?.length)structuredMusic++;
    }
    if(e.unreviewedArtists?.length)v.incompleteRoster++;
    byVenue.set(e.venue,v);
    const live=e.eventTypes.includes("Live music")||e.eventTypes.includes("Acoustic sets");
    const dj=e.eventTypes.includes("DJ sets");
    const format=live&&dj?"mixed":live?"live":dj?"dj":"unverifiedOrOther";
    for(const genre of new Set(e.musicStyles)){
      const g=byGenre.get(genre)||{genre,occurrences:0,bills:new Set(),live:0,dj:0,mixed:0,unverifiedOrOther:0};
      g.occurrences++;
      g.bills.add(JSON.stringify([e.venue,e.title]));
      g[format]++;
      byGenre.set(genre,g);
    }
  }
  for (const e of listings) {
    if (e.unreviewedArtists?.length) incompleteBills.push(e);
    const musicCandidate = e.category === "Music" || e.category === "Unclassified" ||
      e.eventTypes.includes("Live music") || e.musicStyles.length > 0;
    // A tagged bill may still be missing genres. This is a candidate queue, not
    // a claim that all acts at a core venue are underground music.
    if (editorial.music(e) && (!e.artistGenreEvidence?.length || e.unreviewedArtists?.length)) musicEvidenceReview.push(e);
    if (musicCandidate && (editorial.group(e.venue)==="preferred" || editorial.coreStyle(e)) &&
        (!e.artistGenreEvidence?.length || e.unreviewedArtists?.length)) coreSceneReview.push(e);
    if (e.musicStyles.length) { withStyle++; continue; }
    // A broad imported category alone is not evidence of someone's interests.
    if (!e.eventTypes.some(type => !["Music","Live music","Performance"].includes(type))) missing.push(e);
    if (e.eventTypes.some(type => ["Music","Live music","DJ sets","Acoustic sets","Singalongs"].includes(type))) needStyle.push(e);
  }
  for(const e of coreSceneReview)byVenue.get(e.venue).coreReview++;
  const venues=[...byVenue.values()].sort((a,b)=>(b.knownMusic-b.withGenre)-(a.knownMusic-a.withGenre)||a.venue.localeCompare(b.venue));
  const genres=[...byGenre.values()].map(g=>({...g,bills:g.bills.size})).sort((a,b)=>a.genre.localeCompare(b.genre));
  return {listings: listings.length, withStyle, withInterest:listings.length-missing.length, missing, needStyle, incompleteBills, coreSceneReview,musicEvidenceReview,venues,genres,musicWithArtistEvidence,structuredMusic,genreAccuracyQueue:genreAccuracyQueue.sort(editorial.compare),genreReviewed,genrePartiallyReviewed,genreHolds};
}
// One chronological occurrence queue across both overlapping gap types.
function researchQueue(c) {
  const rows = new Map();
  const coreIds = new Set(c.coreSceneReview.map(e => e.id));
  for (const [gap, occurrences] of [["missingInterest",c.missing],["missingMusicGenre",c.needStyle]]) {
    for (const e of occurrences) {
      if (!rows.has(e.id)) rows.set(e.id,{id:e.id,date:e.startsAt.slice(0,10),startsAt:e.startsAt,
        startTimeKind:e.startTimeKind ?? null,venue:e.venue,title:e.title,url:e.url,
        editorialFocus:editorial.focus(e),coreSceneCandidate:coreIds.has(e.id),missingInterest:false,missingMusicGenre:false});
      rows.get(e.id)[gap]=true;
    }
  }
  // Date is primary, music focus precedes lower-priority work on that date.
  return [...rows.values()].sort(editorial.compare);
}
// Inclusive Portland-local date boundaries; UTC noon arithmetic avoids DST shifts.
function addLocalDays(from,n) {
  const date=new Date(from+"T12:00:00Z");
  if(!/^\d{4}-\d{2}-\d{2}$/.test(from)||!Number.isFinite(date.valueOf())||date.toISOString().slice(0,10)!==from)throw Error("Invalid local date: "+from);
  date.setUTCDate(date.getUTCDate()+n);
  return date.toISOString().slice(0,10);
}
function priorityWindows(from) {
  return [{priority:"P0",from,through:addLocalDays(from,1)},
    {priority:"P1",from:addLocalDays(from,2),through:addLocalDays(from,6)},
    {priority:"P2",from:addLocalDays(from,7),through:addLocalDays(from,18)},
    {priority:"remaining",from:addLocalDays(from,19),through:null}];
}
function priorityFor(date,windows) {
  return windows.find(w=>date>=w.from&&(!w.through||date<=w.through))?.priority??null;
}
function queueReport(records,from) {
  const date=new Date(from+"T12:00:00Z");
  date.setUTCDate(date.getUTCDate()+7);
  const through=date.toISOString().slice(0,10);
  const full=coverage(records,from);
  const near=coverage(records,from,through);
  const windows=priorityWindows(from);
  const queue=researchQueue(full).map(row=>({...row,priority:priorityFor(row.date,windows)}));
  // Separate evidence/roster review from actual missing classifications: a
  // tagged bill in any genre may still have supporting artists without evidence.
  const rosterMap=new Map([...full.incompleteBills,...full.musicEvidenceReview].map(e=>[e.id,e]));
  const artistEvidenceQueue=[...rosterMap.values()].map(e=>({id:e.id,date:e.startsAt.slice(0,10),startsAt:e.startsAt,startTimeKind:e.startTimeKind,venue:e.venue,title:e.title,url:e.url,editorialFocus:editorial.focus(e),priority:priorityFor(e.startsAt.slice(0,10),windows),incompleteRoster:!!e.unreviewedArtists?.length,coreEvidenceReview:editorial.coreStyle(e)})).sort(editorial.compare);
  const priorities=windows.map(w=>({...w,...metrics(coverage(records,w.from,w.through),w.from),
    distinctQueued:queue.filter(row=>row.priority===w.priority).length,
    artistEvidenceReview:artistEvidenceQueue.filter(row=>row.priority===w.priority).length,
    focusCounts:Object.fromEntries(editorial.order.map(lane=>[lane,queue.filter(row=>row.priority===w.priority&&row.editorialFocus===lane).length])),
    sourceCompleteness:null,classificationCorrectness:null}));
  const genreAccuracyQueue=full.genreAccuracyQueue.map(row=>({...row,priority:priorityFor(row.date,windows)}));
  // Legacy near/full observations retained for comparable historical metrics.
  return {from,nearThrough:through,near:metrics(near,from),full:metrics(full,from),priorities,queue,artistEvidenceQueue,genreAccuracyQueue};
}
function metrics(c,from) {
  const confirmedMusic=c.withStyle+c.needStyle.length;
  return {from,listings:c.listings,withInterest:c.withInterest,missingInterest:c.missing.length,withStyle:c.withStyle,confirmedMusic,missingMusicGenre:c.needStyle.length,
    incompleteRosterOccurrences:c.incompleteBills?.length??0,coreReviewOccurrences:c.coreSceneReview?.length??0,
    genreAccuracy:{allVisibleStylesReviewed:c.genreReviewed??0,someVisibleStylesReviewed:c.genrePartiallyReviewed??0,explicitHolds:c.genreHolds??0,needsReviewOccurrences:c.genreAccuracyQueue?.length??0},
    musicWithArtistEvidence:c.musicWithArtistEvidence??0,structuredMusic:c.structuredMusic??0,venues:c.venues??[],genres:c.genres??[]};
}
function report(c, from) {
  const lines = ["# SHOWS discovery tag coverage", "",
    "Portland dates from "+from+". "+c.withInterest+" of "+c.listings+" listings have a specific event type or a music style.",
    c.withStyle+" listings have a genre. "+c.needStyle.length+" confirmed music listings still need genre evidence.",""];
  const queue=researchQueue(c);
  lines.push("## Music-first review queue","","Within each date, core music, all other music and unresolved music leads precede nonmusic research. Music at every venue enters the same coverage queue; featured preferences never exclude a lead.","", "| Research focus | Occurrences |","| --- | ---: |",...editorial.order.map(lane=>"| "+lane+" | "+queue.filter(r=>r.editorialFocus===lane).length+" |"),"","### Next 20 actionable classification gaps","",...queue.slice(0,20).map(r=>"- "+r.date+" · "+r.editorialFocus+" · "+r.venue+" · "+r.title.replace(/[\r\n]/g," ")+" · "+r.url),"");
  lines.push("## Existing genre accuracy — original-evidence review","",""+c.genreReviewed+" occurrences have exact review evidence for every displayed genre; "+c.genrePartiallyReviewed+" have partial review; "+c.genreHolds+" have explicit holds. These counts are not an accuracy percentage or a complete roster audit.","","### Next 20 existing-tag review candidates (not confirmed errors)","",...c.genreAccuracyQueue.slice(0,20).map(r=>"- "+r.date+" · "+r.venue+" · "+r.title.replace(/[\r\n]/g," ")+" · "+(r.uncheckedStyles.length?"Review "+r.uncheckedStyles.join(", "):"Remaining evidence hold")+(r.holds.length?" · "+r.holds.join(" / "):"")+" · "+r.url),"");
  for (const [heading,rows] of [["Missing a specific interest tag",c.missing],["Music needing genre research",c.needStyle],["Explicitly incomplete artist rosters (including already tagged bills)",c.incompleteBills],["Music artist-evidence review candidates across genres (not confirmed missing genres)",c.musicEvidenceReview],["Core-scene review candidates (not confirmed missing genres)",c.coreSceneReview]]) {
    const groups = new Map();
    for (const e of [...rows].sort(editorial.compare)) {
      const key = JSON.stringify([e.venue,e.title]);
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(e);
    }
    lines.push("## "+heading,"",rows.length+" dates across "+groups.size+" distinct venue and bill titles. Earliest date first; music priorities within each date.","");
    for (const dates of groups.values()) {
      const e = dates[0];
      lines.push("- "+e.startsAt.slice(0,10)+" · "+e.venue+" · "+e.title.replace(/[\r\n]/g," ")+" · "+dates.length+" date(s) · "+e.url+(e.unreviewedArtists?.length?" · Remaining artists: "+e.unreviewedArtists.join(", "):""));
    }
    lines.push("");
  }
  return lines.join("\n");
}
if (require.main === module) {
  const {parseFile}=require('./discover-events');
  const {pacificDay}=require('./report-calendar-horizon');
  const args=process.argv.slice(2).filter(a=>a!=="--json"&&a!=="--queue-json");
  const from = args[0] || pacificDay();
  const data = parseFile(fs.readFileSync(path.resolve(__dirname,"../events.js"),"utf8"));
  if(process.argv.includes("--queue-json")) {
    process.stdout.write(JSON.stringify(queueReport(data.events,from),null,2)+"\n");
  } else {
  const c=coverage(data.events,from,args[1]);
  process.stdout.write((process.argv.includes("--json")?JSON.stringify(metrics(c,from),null,2):report(c,from))+"\n");
  }
}
module.exports = {coverage,metrics,researchQueue,queueReport,priorityWindows,priorityFor};
