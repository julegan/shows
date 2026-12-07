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
  const missing = [], needStyle = [];
  let withStyle = 0;
  for (const e of listings) {
    if (e.musicStyles.length) { withStyle++; continue; }
    // A broad imported category alone is not evidence of someone's interests.
    if (!e.eventTypes.some(type => !["Music","Live music","Performance"].includes(type))) missing.push(e);
    if (e.eventTypes.some(type => ["Music","Live music","DJ sets","Acoustic sets","Singalongs"].includes(type))) needStyle.push(e);
  }
  return {listings: listings.length, withStyle, withInterest:listings.length-missing.length, missing, needStyle};
}
function report(c, from) {
  const lines = ["# SHOWS discovery tag coverage", "",
    "Portland dates from "+from+". "+c.withInterest+" of "+c.listings+" listings have a specific event type or a music style.",
    c.withStyle+" listings have a genre. "+c.needStyle.length+" confirmed music listings still need genre evidence.",""];
  for (const [heading,rows] of [["Missing a specific interest tag",c.missing],["Music needing genre research",c.needStyle]]) {
    const groups = new Map();
    for (const e of rows) {
      const key = JSON.stringify([e.venue,e.title]);
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(e);
    }
    lines.push("## "+heading,"",rows.length+" dates across "+groups.size+" distinct venue and bill titles. Earliest date first.","");
    for (const dates of groups.values()) {
      const e = dates[0];
      lines.push("- "+e.startsAt.slice(0,10)+" · "+e.venue+" · "+e.title.replace(/[\r\n]/g," ")+" · "+dates.length+" date(s) · "+e.url);
    }
    lines.push("");
  }
  return lines.join("\n");
}
if (require.main === module) {
  const from = process.argv[2] || pacificDay();
  const data = parseFile(fs.readFileSync(path.resolve(__dirname,"../events.js"),"utf8"));
  process.stdout.write(report(coverage(data.events,from,process.argv[3]),from)+"\n");
}
module.exports = {coverage};
