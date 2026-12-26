"use strict";
// TreeTix embeds artist-supplied Bandcamp terms in individual performer cards.
const fs = require("node:fs");
const path = require("node:path");
const {eventCalendar} = require("./treetix-importer");
const {parseFile} = require("./discover-events");
const {pacificDay} = require("./report-calendar-horizon");
const {eligible} = require("../listing-tags");
const {compare}=require("./editorial-research");

const terms = {
  "Punk":["punk","punk rock","street punk","crust punk","pop punk","oi!"],
  "Post-punk":["post-punk"], "Hardcore":["hardcore","hardcore punk","post-hardcore","powerviolence","power violence"],
  "Metal":["metal","black metal","death metal","doom metal","heavy metal","thrash metal","grindcore","metalcore","deathcore","sludge metal","stoner metal","technical death metal","progressive metal","djent"],
  "Rock":["rock","hard rock","psychedelic rock","stoner rock","rock n roll","post-rock"],
  "Noise & experimental":["experimental","noise rock","noise"],
  "Goth & darkwave":["goth","gothic rock","dark wave","darkwave"],
  "Industrial & EBM":["industrial","ebm"], "Emo":["emo"],
  "Indie & alternative":["alternative","indie rock","shoegaze","dream pop"],
  "Electronic & dance":["electronic","techno","drum & bass","house","ambient"],
  "Pop":["pop","synthpop"], "Singer-songwriter":["singer-songwriter"],
  "Hip-hop & rap":["hip-hop","hip hop","rap"], "R&B & soul":["r&b","soul","neo-soul"],
  "Funk & disco":["funk","disco"], "Jazz":["jazz"], "Blues":["blues"],
  "Folk & bluegrass":["folk","indie folk","bluegrass"], "Country":["country"], "Americana":["americana"],
  "Reggae & ska":["reggae","ska"]
};
const stylesByTerm = new Map(Object.entries(terms).flatMap(([style, aliases]) => aliases.map(word => [word, style])));
function clean(s) {
  return s.replace(/<[^>]+>/g," ").replace(/&amp;/gi,"&").replace(/(?:&#39;|&apos;)/gi,"'")
    .replace(/&nbsp;/gi," ").replace(/\s+/g," ").trim();
}
function words(s) { return clean(s).normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g," ").trim(); }
const longDate = new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",weekday:"long",month:"long",day:"numeric",year:"numeric"});
// A separately named performer card may publish a profile without genre
// terms. Keep listening evidence independent of classification.
function originalEmbed(box, profile, event) {
  const embeds = [...box.matchAll(/<iframe\b[^>]*\bsrc=["'](https:\/\/bandcamp\.com\/EmbeddedPlayer\/(?:v=2\/)?(?:album|track)=\d+\/[^"']*)["'][^>]*>([\s\S]*?)<\/iframe>/gi)];
  if (embeds.length !== 1) return null;
  const [,src,body] = embeds[0];
  const id = src.match(/\/EmbeddedPlayer\/(?:v=2\/)?(album|track)=(\d+)\//);
  const links = [...body.matchAll(/<a\b[^>]*\bhref=["'](https:\/\/[a-z0-9-]+\.bandcamp\.com\/(?:album|track)\/[a-z0-9-]+)["'][^>]*>([\s\S]*?)<\/a>/gi)];
  if (!id || links.length !== 1 || new URL(links[0][1]).origin !== new URL(profile).origin ||
      !new URL(links[0][1]).pathname.startsWith("/"+id[1]+"/")) return null;
  return {url:links[0][1],release:clean(links[0][2]),[id[1]+"Id"]:id[2],evidenceUrl:event.url};
}
function performerEvidence(html, event) {
  const title = clean(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
  const expectedDate = longDate.format(new Date(event.startsAt));
  const separator = " - " + expectedDate + " at ";
  const parts = title.split(separator);
  if (parts.length !== 2 || words(parts[1]) !== words(event.venue + " (Portland)")) return [];
  const bill = words(parts[0]), expectedBill = words(event.title);
  if (!bill || !(bill === expectedBill || bill.startsWith(expectedBill + " "))) return [];
  if (/\b(cancelled|canceled|postponed|rescheduled)\b/i.test(title)) return [];
  const result = [];
  for (const card of html.split(/<div class="grid-cell-box mobile-pad">/i).slice(1)) {
    const box = card.split(/<\/div>/i)[0];
    const name = clean(box.match(/<p class="event-header text-center">([\s\S]*?)<\/p>/i)?.[1] || "");
    const profile = box.match(/<p class="PerformerLink text-center"><a href="(https:\/\/[a-z0-9-]+\.bandcamp\.com\/?)"/i)?.[1];
    const lines = (box.match(/<p class="text-center text-balance">([\s\S]*?)<\/p>/i)?.[1] || "").split(/<br\s*\/?\s*>/i);
    if (!name || !profile || !(" "+bill+" ").includes(" "+words(name)+" ")) continue;
    const matched = clean(lines.length === 2 ? lines[1] : "").toLowerCase().split(/\s*,\s*/).filter(term => stylesByTerm.has(term));
    const styles = [...new Set(matched.map(term => stylesByTerm.get(term)))];
    const recording = originalEmbed(box, profile, event);
    result.push({name,url:profile,terms:[...new Set(matched)],styles,...(recording ? {recording} : {})});
  }
  return result;
}
function performerTags(html, event) {
  return performerEvidence(html,event).filter(a => a.styles.length).map(({name,url,terms,styles}) => ({name,url,terms,styles}));
}
async function collect(events, today, getPage) {
  let changed = 0, unavailable = 0;
  const candidates = events.filter(e => e.startsAt.slice(0,10) >= today && eligible(e) &&
    ["Music","Unclassified"].includes(e.category) && !e.performerLinks?.length &&
    ["highwatermark","soundcontrol"].includes(eventCalendar(e.url)?.calendar) && e.venue === "High Water Mark Lounge");
  for (const e of candidates.sort(compare)) {
    let page;
    try { page = await getPage(e.url); } catch { unavailable++; continue; }
    const evidence = performerEvidence(page,e);
    if (!evidence.length) continue;
    e.performerLinks = evidence.map(({name,url,recording}) => ({name,url,sourceUrl:e.url,...(recording ? {recording:{...recording,checkedAt:today}} : {})}));
    const acts = evidence.filter(a => a.styles.length).map(({name,url,terms,styles}) => ({name,url,terms,styles}));
    changed++;
    if (!acts.length || e.performerTags?.length) continue;
    e.performerTags = acts;
    e.musicStyles = [...new Set([...(e.musicStyles || []), ...acts.flatMap(act => act.styles)])];
    e.category = "Music";
    e.icon = "♫";
    e.tags = [...new Set([...(e.tags || []).filter(t => t !== "Category needs review"),"Artist genre tags"])];
    if (!e.classificationSourceUrl) {
      e.classificationEvidence = "Named performers’ Bandcamp genre tags on the original TreeTix event page";
      e.classificationSourceUrl = e.url;
    }
  }
  return {checked:candidates.length,changed,unavailable};
}
async function main() {
  const file = path.join(__dirname,"..","events.js");
  const {prefix,meta,events} = parseFile(fs.readFileSync(file,"utf8"));
  const result = await collect(events,pacificDay(),async url => {
    const response = await fetch(url,{redirect:"error",signal:AbortSignal.timeout(10000)});
    if (!response.ok) throw Error("Source unavailable");
    const html = await response.text();
    if (html.length > 1000000) throw Error("Oversized page");
    return html;
  });
  if (result.changed) {
    meta.musicOccurrences = events.filter(e => e.category === "Music").length;
    fs.writeFileSync(file,prefix+"window.SHOWS_DATASET = "+JSON.stringify(meta,null,2)+";\nwindow.SHOWS_EVENTS = "+JSON.stringify(events,null,2)+";\n");
  }
  console.log("TreeTix performer tag review",result);
}
if (require.main === module) main().catch(err => { console.error(err); process.exitCode=1; });
module.exports = {performerTags, performerEvidence, collect};
