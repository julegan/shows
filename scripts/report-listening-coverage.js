"use strict";
// The same effective artist matches as the public calendar, including DJs.
// No network requests. A missing reference is not evidence of absence.
const fs = require("node:fs");
const path = require("node:path");
const program = require("../program");
const {eligible,reviewedArtistBill} = require("../listing-tags");
const offset = (from,day) => Math.round((Date.parse(day+"T12:00:00Z")-Date.parse(from+"T12:00:00Z"))/86400000);
const priority = days => days <= 1 ? "P0" : days <= 6 ? "P1" : days <= 18 ? "P2" : "P3+";
function coverage(records, from) {
  const rows = program.prepare(records).filter(e => eligible(e) && program.isMusicEvent(e) &&
    e.startsAt.slice(0,10) >= from && !/cancel|postpon|withdrawn/i.test(e.status || e.eventStatus || ""))
    .sort((a,b) => a.startsAt.localeCompare(b.startsAt) || a.id.localeCompare(b.id));
  const events = rows.map(e => {
    const {identities,unresolved} = program.listeningEvidence(e);
    const lineup = e.musicLineup || [];
    const playable = lineup.filter(program.playerType).map(a => ({artistId:a.artistId,name:a.name,url:a.url}));
    const linkOnly = lineup.filter(a => !program.playerType(a)).map(a => ({artistId:a.artistId,name:a.name,url:a.url}));
    const needsBandcamp = identities.filter(a => !lineup.some(l=>l.artistId===a.artistId)).map(a=>({artistId:a.artistId,name:a.name,url:a.url}));
    const exact = reviewedArtistBill(e);
    return {id:e.id,date:e.startsAt.slice(0,10),title:e.title,venue:e.venue,url:e.url,
      priority:priority(offset(from,e.startsAt.slice(0,10))),playable,linkOnly,needsBandcamp,
      rosterUnverified:!exact || !!unresolved.length,unresolved};
  });
  const quantify = group => ({occurrences:group.length,withPlayer:group.filter(e=>e.playable.length).length,
    withBandcamp:group.filter(e=>e.playable.length||e.linkOnly.length).length,
    playableArtistOccurrences:group.reduce((n,e)=>n+e.playable.length,0),
    linkOnlyArtistOccurrences:group.reduce((n,e)=>n+e.linkOnly.length,0),
    unresolvedArtistOccurrences:group.reduce((n,e)=>n+e.needsBandcamp.length,0),
    unverifiedRosters:group.filter(e=>e.rosterUnverified).length});
  return {from,totals:quantify(events),windows:Object.fromEntries(["P0","P1","P2","P3+"].map(w=>[w,quantify(events.filter(e=>e.priority===w))])),
    distinctLinkedArtists:new Set(events.flatMap(e=>[...e.playable,...e.linkOnly].map(a=>a.artistId))).size,
    distinctPlayableArtists:new Set(events.flatMap(e=>e.playable.map(a=>a.artistId))).size,events};
}
const safe = value => String(value || "").replace(/[\r\n|]/g," ");
function report(c) {
  const t=c.totals;
  const lines=["# Artist listening coverage","",
    "From "+c.from+" (Portland local dates); proposed working dataset, not deployment.",
    t.withPlayer+" / "+t.occurrences+" music/DJ occurrences offer at least one player; "+t.withBandcamp+" offer a player or verified Bandcamp link.",
    c.distinctPlayableArtists+" distinct matched playable artist IDs; "+c.distinctLinkedArtists+" distinct linked artist IDs (partial identity coverage).",
    t.linkOnlyArtistOccurrences+" linked artist appearances lack a verified embed; "+t.unresolvedArtistOccurrences+" reviewed artist appearances still need Bandcamp evidence; "+t.unverifiedRosters+" occurrences have unverified/incomplete rosters.",
    "These are partial-roster counts, not the percentage of all Bandcamp artists served. No absence of Bandcamp or current playback availability is inferred.","",
    "| Date priority | Music/DJ occurrences | With player | With Bandcamp link or player | Linked appearances needing embed | Unverified rosters |",
    "|---|---:|---:|---:|---:|---:|"];
  for (const [w,v] of Object.entries(c.windows)) lines.push("| "+w+" | "+v.occurrences+" | "+v.withPlayer+" | "+v.withBandcamp+" | "+v.linkOnlyArtistOccurrences+" | "+v.unverifiedRosters+" |");
  lines.push("","## Review queue — earliest first","");
  for (const e of c.events.filter(e=>e.rosterUnverified||e.linkOnly.length||e.needsBandcamp.length)) {
    lines.push("- "+e.date+" · "+safe(e.venue)+" · "+safe(e.title)+" · "+e.url+
      (e.linkOnly.length?" · embed needed: "+e.linkOnly.map(a=>safe(a.name)+" ("+a.url+")").join(", "):"")+
      (e.needsBandcamp.length?" · Bandcamp identity/availability unverified: "+e.needsBandcamp.map(a=>safe(a.name)).join(", "):"")+
      (e.rosterUnverified?" · roster incomplete/unverified"+(e.unresolved.length?": "+e.unresolved.map(safe).join(", "):""):""));
  }
  return lines.join("\n");
}
if (require.main === module) {
  const {parseFile}=require("./discover-events");
  const {pacificDay}=require("./report-calendar-horizon");
  const date=process.argv.find(a=>/^\d{4}-\d{2}-\d{2}$/.test(a))||pacificDay();
  const data=parseFile(fs.readFileSync(path.resolve(__dirname,"../events.js"),"utf8"));
  const result=coverage(data.events,date);
  process.stdout.write((process.argv.includes("--json")?JSON.stringify(result,null,2):report(result))+"\n");
}
module.exports={coverage,report};
