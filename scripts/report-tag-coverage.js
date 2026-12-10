"use strict";
// Same effective records and eligibility rules as the public calendar.
const fs = require("node:fs");
const path = require("node:path");
const program = require("../program");
const {eligible} = require("../listing-tags");

function coverage(records, from, through) {
  const listings = program.prepare(records).filter(e => {
    const day = e.startsAt.slice(0,10);
    return eligible(e) && day >= from && (!through || day <= through);
  }).sort((a,b) => a.startsAt.localeCompare(b.startsAt));
  const missing = [], needStyle = [], incompleteBills = [], coreSceneReview = [];
  // Research priority only: venue identity never supplies a genre.
  const coreVenues = new Set(["Black Water","Twilight Cafe and Bar","High Water Mark Lounge",
    "Hawthorne Theatre","Star Theater","Coffin Club","The Coffin Club","Dante's","Roseland Theater",
    "Wonder Ballroom","Sound Control","Doug Fir Lounge"]);
  const coreStyles = new Set(["Metal","Punk","Hardcore","Goth & darkwave","Post-punk",
    "Industrial & EBM","Noise & experimental","Emo"]);
  const byVenue = new Map(), byGenre = new Map();
  let withStyle = 0, musicWithArtistEvidence = 0, structuredMusic = 0;
  for (const e of listings) {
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
    if (musicCandidate && (coreVenues.has(e.venue) || e.musicStyles.some(g => coreStyles.has(g))) &&
        (!e.artistGenreEvidence || e.unreviewedArtists?.length)) coreSceneReview.push(e);
    if (e.musicStyles.length) { withStyle++; continue; }
    // A broad imported category alone is not evidence of someone's interests.
    if (!e.eventTypes.some(type => !["Music","Live music","Performance"].includes(type))) missing.push(e);
    if (e.eventTypes.some(type => ["Music","Live music","DJ sets","Acoustic sets","Singalongs"].includes(type))) needStyle.push(e);
  }
  for(const e of coreSceneReview)byVenue.get(e.venue).coreReview++;
  const venues=[...byVenue.values()].sort((a,b)=>(b.knownMusic-b.withGenre)-(a.knownMusic-a.withGenre)||a.venue.localeCompare(b.venue));
  const genres=[...byGenre.values()].map(g=>({...g,bills:g.bills.size})).sort((a,b)=>a.genre.localeCompare(b.genre));
  return {listings: listings.length, withStyle, withInterest:listings.length-missing.length, missing, needStyle, incompleteBills, coreSceneReview,venues,genres,musicWithArtistEvidence,structuredMusic};
}
// One chronological occurrence queue across both overlapping gap types.
function researchQueue(c) {
  const rows = new Map();
  const coreIds = new Set(c.coreSceneReview.map(e => e.id));
  for (const [gap, occurrences] of [["missingInterest",c.missing],["missingMusicGenre",c.needStyle]]) {
    for (const e of occurrences) {
      if (!rows.has(e.id)) rows.set(e.id,{id:e.id,date:e.startsAt.slice(0,10),startsAt:e.startsAt,
        startTimeKind:e.startTimeKind ?? null,venue:e.venue,title:e.title,url:e.url,
        coreSceneCandidate:coreIds.has(e.id),missingInterest:false,missingMusicGenre:false});
      rows.get(e.id)[gap]=true;
    }
  }
  // Unknown clocks (including midnight placeholders) must not outrank known times.
  const clockKnown=e=>["show","doors","listed"].includes(e.startTimeKind) &&
    !e.startsAt.slice(11,16).startsWith("00:00");
  return [...rows.values()].sort((a,b)=>a.date.localeCompare(b.date)||
    Number(clockKnown(b))-Number(clockKnown(a))||
    (clockKnown(a)&&clockKnown(b)?a.startsAt.localeCompare(b.startsAt):0)||
    Number(b.coreSceneCandidate)-Number(a.coreSceneCandidate)||
    a.venue.localeCompare(b.venue)||a.id.localeCompare(b.id));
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
  const priorities=windows.map(w=>({...w,...metrics(coverage(records,w.from,w.through),w.from),
    distinctQueued:queue.filter(row=>row.priority===w.priority).length,
    sourceCompleteness:null,classificationCorrectness:null}));
  // Legacy near/full observations retained for comparable historical metrics.
  return {from,nearThrough:through,near:metrics(near,from),full:metrics(full,from),priorities,queue};
}
function metrics(c,from) {
  const confirmedMusic=c.withStyle+c.needStyle.length;
  return {from,listings:c.listings,withInterest:c.withInterest,missingInterest:c.missing.length,withStyle:c.withStyle,confirmedMusic,missingMusicGenre:c.needStyle.length,
    incompleteRosterOccurrences:c.incompleteBills?.length??0,coreReviewOccurrences:c.coreSceneReview?.length??0,
    musicWithArtistEvidence:c.musicWithArtistEvidence??0,structuredMusic:c.structuredMusic??0,venues:c.venues??[],genres:c.genres??[]};
}
function report(c, from) {
  const lines = ["# SHOWS discovery tag coverage", "",
    "Portland dates from "+from+". "+c.withInterest+" of "+c.listings+" listings have a specific event type or a music style.",
    c.withStyle+" listings have a genre. "+c.needStyle.length+" confirmed music listings still need genre evidence.",""];
  for (const [heading,rows] of [["Missing a specific interest tag",c.missing],["Music needing genre research",c.needStyle],["Explicitly incomplete artist rosters (including already tagged bills)",c.incompleteBills],["Core-scene review candidates (not confirmed missing genres)",c.coreSceneReview]]) {
    const groups = new Map();
    for (const e of rows) {
      const key = JSON.stringify([e.venue,e.title]);
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(e);
    }
    lines.push("## "+heading,"",rows.length+" dates across "+groups.size+" distinct venue and bill titles. Earliest date first.","");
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
