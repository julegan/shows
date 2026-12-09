"use strict";
// Same effective records and eligibility rules as the public calendar.
const fs = require("node:fs");
const path = require("node:path");
const {parseFile} = require("./discover-events");
const {pacificDay} = require("./report-calendar-horizon");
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
  let withStyle = 0;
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
  return {listings: listings.length, withStyle, withInterest:listings.length-missing.length, missing, needStyle, incompleteBills, coreSceneReview};
}
function metrics(c,from) {
  const confirmedMusic=c.withStyle+c.needStyle.length;
  return {from,listings:c.listings,withInterest:c.withInterest,missingInterest:c.missing.length,withStyle:c.withStyle,confirmedMusic,missingMusicGenre:c.needStyle.length};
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
  const args=process.argv.slice(2).filter(a=>a!=="--json");
  const from = args[0] || pacificDay();
  const data = parseFile(fs.readFileSync(path.resolve(__dirname,"../events.js"),"utf8"));
  const c=coverage(data.events,from,args[1]);
  process.stdout.write((process.argv.includes("--json")?JSON.stringify(metrics(c,from),null,2):report(c,from))+"\n");
}
module.exports = {coverage,metrics};
