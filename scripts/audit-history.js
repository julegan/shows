// Read-only history audit. Never fetch artwork or infer that an event occurred.
const fs = require("node:fs");
const {execFileSync} = require("node:child_process");
const assert = require("node:assert/strict");

function readSnapshot(text) {
  // Canonical events.js is a data assignment, not executable input.
  const marker = "window.SHOWS_EVENTS = ";
  const offset = text.indexOf(marker);
  assert(offset >= 0, "Missing canonical event assignment");
  const records = JSON.parse(text.slice(offset + marker.length).trim().replace(/;$/, ""));
  assert(Array.isArray(records), "Expected event array");
  const ids = new Set();
  for (const e of records) {
    assert(e && typeof e.id === "string" && e.id && !ids.has(e.id), "Missing or duplicate occurrence ID");
    assert(typeof e.startsAt === "string" && Number.isFinite(Date.parse(e.startsAt)), "Invalid occurrence date: " + e.id);
    ids.add(e.id);
  }
  return records;
}

const dayFormatter = new Intl.DateTimeFormat("en-US", {timeZone:"America/Los_Angeles", year:"numeric", month:"2-digit", day:"2-digit"});
function pacificDay(date = new Date()) {
  const parts = dayFormatter.formatToParts(date);
  const part = key => parts.find(x => x.type === key).value;
  return part("year") + "-" + part("month") + "-" + part("day");
}
function count(records) {
  const images = records.filter(e => e.artwork?.url);
  return {
    occurrences: records.length,
    withArtwork: images.length,
    withoutArtwork: records.length - images.length,
    remoteArtwork: images.filter(e => /^https?:\/\//i.test(e.artwork.url)).length,
    localArtwork: images.filter(e => !/^https?:\/\//i.test(e.artwork.url)).length,
    usageApproved: images.filter(e => e.artwork.usageApproved === true).length,
    uniqueArtworkUrls: new Set(images.map(e => e.artwork.url)).size
  };
}
function audit(current, baseline = [], today = pacificDay()) {
  const day = e => pacificDay(new Date(e.startsAt));
  const past = current.filter(e => day(e) < today);
  const byId = new Map(current.map(e => [e.id, e]));
  const missing = [], artworkChanges = [], pastChanges = [];
  for (const before of baseline) {
    const after = byId.get(before.id);
    if (!after) { missing.push({id:before.id, date:day(before), hadArtwork:!!before.artwork?.url}); continue; }
    // Check artwork on all approved occurrences, even those not yet past.
    if (before.artwork?.url && before.artwork.url !== after.artwork?.url)
      artworkChanges.push({id:before.id, date:day(before), type:after.artwork?.url ? "replaced" : "removed"});
    if (day(before) < today || day(after) < today) {
      const fields = ["title","startsAt","endsAt","venue","address","subtitle","sourcePerformers","status","eventStatus","statusReview","url","sources","artwork"]
        .filter(key => JSON.stringify(before[key]) !== JSON.stringify(after[key]));
      if (fields.length) pastChanges.push({id:before.id,date:day(before),fields});
    }
  }
  return {today, full:count(current), past:count(past), missing, artworkChanges, pastChanges};
}
function render(r) {
  const lines = ["## Historical retention review", "",
    "Portland date: " + r.today + ". Past = dates strictly before today; not proof of attendance or performance.",
    "", "| Canonical raw records | All | Past |", "| --- | ---: | ---: |"];
  for (const [key,label] of Object.entries({occurrences:"Dated occurrences",withArtwork:"With image reference",withoutArtwork:"Without image reference",remoteArtwork:"Remote image references",localArtwork:"Local image references",usageApproved:"Explicit artwork usage approval",uniqueArtworkUrls:"Distinct image URLs"}))
    lines.push("| " + label + " | " + r.full[key] + " | " + r.past[key] + " |");
  lines.push("", "Remote references are not preserved image files. Artwork approval is not necessarily archival permission. Counts include raw held/excluded occurrences and are not a count of actual shows.",
    "", "### Changes compared with PR base", "",
    "- Previously approved IDs absent: " + r.missing.length,
    "- Previously referenced artwork removed/replaced: " + r.artworkChanges.length,
    "- Past occurrences with changed historical fields: " + r.pastChanges.length, "",
    "Review and preserve evidence as appropriate; legitimate corrections, rights removals and duplicate reconciliation must not be undone automatically.");
  const safe = value => String(value).replace(/[^a-zA-Z0-9_.: -]/g, "?");
  for (const [label,items,details] of [
    ["Absent records",r.missing,x=>x.hadArtwork?"had artwork":"no artwork"],
    ["Artwork changes",r.artworkChanges,x=>x.type],
    ["Changed historical fields",r.pastChanges,x=>x.fields.join(", ")]
  ]) {
    if (!items.length) continue;
    lines.push("", "#### " + label, ...items.map(x=>"- " + safe(x.date) + " · `" + safe(x.id) + "` · " + safe(details(x))));
  }
  return lines.join("\n") + "\n";
}
if (require.main === module) {
  const args = process.argv.slice(2);
  assert(args.length === 0 || (args.length === 2 && args[0] === "--baseline-ref" && /^[0-9a-f]{40}$/.test(args[1])), "Usage: node scripts/audit-history.js [--baseline-ref FULL_COMMIT_SHA]");
  const current = readSnapshot(fs.readFileSync("events.js", "utf8"));
  const baseline = args.length ? readSnapshot(execFileSync("git", ["show",args[1]+":events.js"], {encoding:"utf8",maxBuffer:64*1024*1024})) : current;
  const report = audit(current, baseline);
  process.stdout.write(render(report));
  if (report.missing.length || report.artworkChanges.length)
    console.error("::warning::Historical retention review: previously approved event IDs or artwork references changed; inspect the job summary before merging.");
}
module.exports = {readSnapshot, pacificDay, count, audit, render};
