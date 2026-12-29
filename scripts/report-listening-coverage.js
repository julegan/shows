"use strict";
// The same effective artist matches as the public calendar, including DJs.
// No network requests. A missing reference is not evidence of absence.
const fs = require("node:fs");
const path = require("node:path");
const program = require("../program");
const {eligible,reviewedArtistBill,reviewedListeningBill,listeningIdentityLeads} = require("../listing-tags");
const {extractLineupCandidates} = require("./lineup-candidates");
const offset = (from,day) => Math.round((Date.parse(day+"T12:00:00Z")-Date.parse(from+"T12:00:00Z"))/86400000);
const nonActionable = status => ["player","embed-deferred","catalog-not-found"].includes(status);
const unresolvedArtist = status => !["player","embed-needed","embed-deferred","catalog-not-found"].includes(status);
const priority = days => days <= 1 ? "P0" : days <= 6 ? "P1" : days <= 18 ? "P2" : "P3+";
function coverage(records, from) {
  const rows = program.prepare(records).filter(e => eligible(e) &&
    e.startsAt.slice(0,10) >= from && !/cancel|postpon|withdrawn/i.test(e.status || e.eventStatus || ""))
    .sort((a,b) => a.startsAt.localeCompare(b.startsAt) || a.id.localeCompare(b.id));
  const p0Scope = rows.filter(e=>priority(offset(from,e.startsAt.slice(0,10)))==="P0").map(e=>{
    const review=reviewedListeningBill(e);
    return {id:e.id,title:e.title,venue:e.venue,url:e.url,scope:review?.scope||"unreviewed",checkedAt:review?.checkedAt,
      notes:review?.notes};
  });
  const events = rows.filter(e=>program.isMusicEvent(e)||reviewedListeningBill(e)?.scope==="hold").map(e => {
    const {identities,unresolved} = program.listeningEvidence(e);
    const lineup = e.musicLineup || [];
    const playable = lineup.filter(program.playerType).map(a => ({artistId:a.artistId,name:a.name,url:a.url}));
    const linkOnly = lineup.filter(a => !program.playerType(a)).map(a => ({artistId:a.artistId,name:a.name,url:a.url}));
    const needsBandcamp = identities.filter(a => !lineup.some(l=>l.artistId===a.artistId)).map(a=>({artistId:a.artistId,name:a.name,url:a.url}));
    const exact = reviewedArtistBill(e), review = reviewedListeningBill(e);
    const nameKey = n=>String(n||"").normalize("NFC").toLowerCase().trim().replace(/\s+/g," ");
    const acts = (review?.acts||[]).map(a=>{
      const match = lineup.find(l=>a.artistId ? a.artistId===l.artistId : nameKey(a.name)===nameKey(l.name));
      // Occurrence-specific owner deferrals are valid only while the preferred
      // ensemble/leader actually has a player on this exact reviewed bill.
      const deferred = match && a.deferEmbedTo && a.deferEmbedTo!==a.artistId &&
        playable.some(p=>p.artistId===a.deferEmbedTo);
      return {...a,status:match?(program.playerType(match)?"player":deferred?"embed-deferred":"embed-needed"):
        a.artistId&&!["identity-hold","searched-unverified"].includes(a.status)?"player-or-link-missing":a.status,url:match?.url};
    });
    const add = (a,status) => {
      if (!a.name || acts.some(x=>a.artistId&&x.artistId===a.artistId||nameKey(x.name)===nameKey(a.name)||(x.aliases||[]).some(n=>nameKey(n)===nameKey(a.name)))) return;
      acts.push({...a,status});
    };
    for(const a of playable) add(a,"player");
    for(const a of linkOnly) add(a,"embed-needed");
    for(const a of needsBandcamp) add(a,"research-needed");
    // Source-linked names are candidates even if no registry record matches.
    // A plus-delimited title is a research lead only, never identity evidence.
    for(const a of [...(e.sourcePerformers||[]),...(e.performerLinks||[])]) add({name:a.name},"research-needed");
    if(!review) {
      // Untyped support text is a research lead, not an identity assertion.
      if(e.discovery?.sourceId==="mississippi-polaris"&&e.sourceBilling){
        const bill=extractLineupCandidates(e.title+" with "+e.sourceBilling);
        for(const name of bill.candidates)add({name},"research-needed");
      }
      // Original provider billing is useful for finding support artists even
      // when a program title (birthday, promoter series) is not a performer.
      // This only creates research leads; exact identity remains mandatory.
      if(["aladdin-theater","high-water","soundcontrol-pdx"].includes(e.discovery?.sourceId)&&typeof e.sourceBilling==="string"&&e.sourceBilling){
        const bill=extractLineupCandidates("A benefit with "+e.sourceBilling);
        for(const name of bill.candidates)add({name},"research-needed");
      }
      for(const name of unresolved) add({name},"research-needed");
      if(e.title.includes(" + ")) for(const name of e.title.split(" + ")) add({name:name.trim()},"research-needed");
      else if(e.title.includes(",")) {
        // Off Beat and other original bills may list every artist separated
        // by commas with a date prefix. No parsed name establishes identity.
        const [,month,day] = e.startsAt.slice(0,10).split("-").map(Number);
        const title = e.title.replace(new RegExp(`^0?${month}/0?${day}\\s+`),"");
        const {candidates} = extractLineupCandidates(title);
        for(const name of candidates) add({name},"research-needed");
      }
    }
    // Negative research is reusable only for an exact established identity, and
    // never overrides a subsequently verified catalog link or player.
    for (const a of acts) {
      const identity = identities.find(i=>i.artistId===a.artistId);
      const research = identity?.bandcampResearch;
      if (!research || research.status!=="not-found" || lineup.some(l=>l.artistId===a.artistId) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(research.checkedAt||"") ||
          !/^\d{4}-\d{2}-\d{2}$/.test(research.recheckAfter||"") ||
          research.checkedAt>from || research.recheckAfter<=research.checkedAt) continue;
      a.status=from<research.recheckAfter?"catalog-not-found":"catalog-recheck-needed";
      a.bandcampResearch=research;
    }
    // Names in the queue may be homonyms. Prior research is a lead only;
    // the actual exact bill or verified profile link must establish continuity.
    for (const a of acts) {
      if (["player","embed-needed","embed-deferred"].includes(a.status)) continue;
      a.identityLeads = listeningIdentityLeads(a.name);
    }
    const unreviewedNames = acts.filter(a=>a.status==="research-needed"||a.status==="player-or-link-missing");
    const deferredEmbeds = linkOnly.filter(a=>acts.some(r=>r.artistId===a.artistId&&r.status==="embed-deferred"));
    const actionableEmbeds = linkOnly.filter(a=>!deferredEmbeds.some(r=>r.artistId===a.artistId));
    return {id:e.id,date:e.startsAt.slice(0,10),title:e.title,venue:e.venue,url:e.url,
      priority:priority(offset(from,e.startsAt.slice(0,10))),playable,linkOnly,deferredEmbeds,actionableEmbeds,needsBandcamp,
      reviewed:!!review,scope:review?.scope||"music",checkedAt:review?.checkedAt,sourceUrl:review?.sourceUrl,
      notes:review?.notes,acts,unreviewedNames,
      rosterUnverified:review?(!review.rosterComplete||!!unreviewedNames.length):(!exact || !!unresolved.length || !!unreviewedNames.length),unresolved};
  });
  // Demand first: no preference for an existing link, an easy search, or an available player.
  // Use the same editorial genre and venue preferences as featured selection, but
  // never let those jump ahead of an earlier Portland-local date. Unclassified
  // occurrences remain scope-review obligations rather than disappearing from the queue.
  const byId = new Map(rows.map(e=>[e.id,e]));
  const reviewedIds = new Set(events.map(e=>e.id));
  const scopeHolds = rows.filter(e=>!reviewedIds.has(e.id) && e.category==="Unclassified" &&
    !reviewedListeningBill(e)).map(e=>({id:e.id,date:e.startsAt.slice(0,10),title:e.title,venue:e.venue,url:e.url,
      priority:priority(offset(from,e.startsAt.slice(0,10))),scope:"unreviewed",acts:[],actionableEmbeds:[],deferredEmbeds:[],unresolved:[],rosterUnverified:true}));
  const reviewQueue = [...events.filter(e=>e.scope==="hold"||e.rosterUnverified||e.acts.some(a=>!nonActionable(a.status))),...scopeHolds]
    .map(e=>({...e,startsAt:byId.get(e.id).startsAt,genreTier:program.featureTier(byId.get(e.id)),venuePreference:program.featureVenue(byId.get(e.id)).group}));
  const venueRank=e=>({preferred:0,scene:1,unregistered:1,secondary:2})[e.venuePreference]??1;
  reviewQueue.sort((a,b)=>a.date.localeCompare(b.date)||a.genreTier-b.genreTier||venueRank(a)-venueRank(b)||
    a.startsAt.localeCompare(b.startsAt)||a.id.localeCompare(b.id));
  const quantify = group => ({occurrences:group.length,withPlayer:group.filter(e=>e.playable.length).length,
    withBandcamp:group.filter(e=>e.playable.length||e.linkOnly.length).length,
    playableArtistOccurrences:group.reduce((n,e)=>n+e.playable.length,0),
    linkOnlyArtistOccurrences:group.reduce((n,e)=>n+e.linkOnly.length,0),
    deferredEmbedArtistOccurrences:group.reduce((n,e)=>n+e.deferredEmbeds.length,0),
    actionableEmbedArtistOccurrences:group.reduce((n,e)=>n+e.actionableEmbeds.length,0),
    catalogResearchHoldArtistOccurrences:group.reduce((n,e)=>n+e.acts.filter(a=>a.status==="catalog-not-found").length,0),
    unresolvedArtistOccurrences:group.reduce((n,e)=>n+e.acts.filter(a=>unresolvedArtist(a.status)).length,0),
    unverifiedRosters:group.filter(e=>e.rosterUnverified).length});
  const p0=events.filter(e=>e.priority==="P0");
  const listingIdentityEvidence = (e,a) => {
    const review = e.acts.find(x=>x.artistId===a.artistId);
    const verified = listeningIdentityLeads(a.name).find(x=>x.artistId===a.artistId);
    return {checkedAt:review?.checkedAt||verified?.checkedAt,sourceUrl:e.sourceUrl||e.url,
      evidenceUrl:verified?.evidenceUrl||review?.researchUrl,basis:verified?.basis||review?.note};
  };
  const punch = new Map();
  for (const e of events) for (const a of e.actionableEmbeds) {
    // Include exact source-linked artists as research leads, not global identities.
    if (!a.artistId) continue;
    const item = punch.get(a.artistId) || {artistId:a.artistId,name:a.name,url:a.url,
      nearestDate:e.date,sourceOnly:a.artistId.startsWith("bandcamp-link-"),profileOnly:!/(?:\/album\/|\/track\/)/.test(a.url),
      identityEvidence:listingIdentityEvidence(e,a),appearances:0,events:[]};
    item.appearances += 1;
    item.events.push({id:e.id,date:e.date,title:e.title,venue:e.venue,url:e.url});
    punch.set(a.artistId,item);
  }
  const embedPunchList = [...punch.values()].sort((a,b)=>a.nearestDate.localeCompare(b.nearestDate) || a.name.localeCompare(b.name));
  const p0ReviewComplete=p0Scope.every(e=>e.scope!=="unreviewed") &&
    p0.every(e=>e.reviewed&&!e.unreviewedNames.length);
  const p0Resolved=p0ReviewComplete && p0.every(e=>e.scope==="music"&&!e.rosterUnverified&&
    e.acts.every(a=>nonActionable(a.status)));
  return {from,p0Scope,p0ReviewComplete,p0Resolved,reviewQueue,embedPunchList,totals:quantify(events),windows:Object.fromEntries(["P0","P1","P2","P3+"].map(w=>[w,quantify(events.filter(e=>e.priority===w))])),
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
    t.linkOnlyArtistOccurrences+" linked artist appearances lack a verified embed ("+t.actionableEmbedArtistOccurrences+" actionable; "+t.deferredEmbedArtistOccurrences+" owner-deferred on ensemble bills); "+t.unresolvedArtistOccurrences+" named artist research obligations still need Bandcamp evidence or identity resolution; "+t.unverifiedRosters+" occurrences have unverified/incomplete rosters.",
    t.catalogResearchHoldArtistOccurrences+" artist appearances have a current, date-limited no-catalog-found research outcome (not a claim of absence).",
    "These are partial-roster counts, not the percentage of all Bandcamp artists served. No absence of Bandcamp or current playback availability is inferred.","",
    "| Date priority | Music/DJ occurrences | With player | With Bandcamp link or player | Actionable embeds | Deferred embeds | Unverified rosters |",
    "|---|---:|---:|---:|---:|---:|---:|"];
  for (const [w,v] of Object.entries(c.windows)) lines.push("| "+w+" | "+v.occurrences+" | "+v.withPlayer+" | "+v.withBandcamp+" | "+v.actionableEmbedArtistOccurrences+" | "+v.deferredEmbedArtistOccurrences+" | "+v.unverifiedRosters+" |");
  lines.push("","## User-priority review queue — Portland-local date, then genre and venue","",
    "Work the earliest dates first, including unclear scope, incomplete rosters and difficult identities. Within a date prioritize core and adjacent music genres, then preferred venues. Existing links or readily available IDs do not determine priority.");
  for (const e of c.reviewQueue) {
    lines.push("- "+e.date+" · "+safe(e.venue)+" · "+safe(e.title)+" · "+e.url+
      (e.scope==="unreviewed"?" · scope unreviewed; establish whether music/DJ":"")+
      (e.actionableEmbeds.length?" · embed needed: "+e.actionableEmbeds.map(a=>safe(a.name)+" ("+a.url+")").join(", "):"")+
      (e.deferredEmbeds.length?" · deferred individual recordings: "+e.deferredEmbeds.map(a=>safe(a.name)+" ("+a.url+")").join(", "):"")+
      (e.acts.some(a=>unresolvedArtist(a.status))?" · Bandcamp/identity unverified: "+e.acts.filter(a=>unresolvedArtist(a.status)).map(a=>safe(a.name)+" ("+a.status+(a.checkedAt?", checked "+a.checkedAt:"")+(a.researchUrl?", evidence "+a.researchUrl:"")+(a.identityLeads?.length?", prior identity leads: "+a.identityLeads.map(x=>safe(x.artistId)+" "+x.url).join("; "):"")+")").join(", "):"")+
      (e.rosterUnverified?" · roster incomplete/unverified"+(e.unresolved.length?": "+e.unresolved.map(safe).join(", "):""):""));
  }
  lines.push("","## Dated catalog research outcomes — exact identity only","");
  for (const e of c.events) for (const a of e.acts.filter(a=>a.bandcampResearch)) {
    const r=a.bandcampResearch;
    lines.push("- "+e.date+" · "+safe(a.name)+" · "+a.status+" · checked "+r.checkedAt+
      " · recheck "+r.recheckAfter+" · "+safe(r.note)+" · "+r.evidenceUrls.join(" · "));
  }
  lines.push("","## P0 acceptance — every eligible occurrence","");
  lines.push("Scope decisions: "+c.p0Scope.filter(e=>e.scope!=="unreviewed").length+" / "+c.p0Scope.length+
    "; every named research obligation reviewed: "+(c.p0ReviewComplete?"yes":"no")+
    "; all actionable player/identity/roster gaps resolved: "+(c.p0Resolved?"yes":"no")+".");
  lines.push("A current no-catalog-found outcome defers repeated catalog research until its recheck date; it is not a player and does not resolve incomplete rosters.");
  lines.push("Owner-deferred individual recordings are still direct links, never counted as players or globally resolved identities.");
  lines.push("A hold is an explicit outstanding obligation, never a claim that the artist lacks Bandcamp. Resolve actionable P0 gaps first; retain explicitly blocked gaps and continue identity research in later windows without marking P0 resolved.");
  for (const item of c.p0Scope) {
    const e=c.events.find(e=>e.id===item.id);
    lines.push("", "- "+safe(item.venue)+" · "+safe(item.title)+" · "+item.scope+
      " · "+(item.checkedAt||"not reviewed")+" · "+item.url);
    if(item.notes) lines.push("  - "+safe(item.notes));
    if(e?.sourceUrl) lines.push("  - Roster evidence: "+e.sourceUrl);
    for(const a of e?.acts||[]) lines.push("  - "+safe(a.name)+": "+a.status+
      (a.url?" · "+a.url:"")+(a.researchUrl?" · evidence: "+a.researchUrl:"")+(a.note?" · "+safe(a.note):""));
  }
  lines.push("","## Verified links awaiting independently retrievable players","");
  if (!c.embedPunchList.length) lines.push("None.");
  for (const item of c.embedPunchList) lines.push("- "+safe(item.name)+" · "+item.url+" · nearest "+item.nearestDate+(item.sourceOnly?" · source-linked research lead":"")+(item.profileOnly?" · release selection also needed":"")+(item.identityEvidence?.evidenceUrl?" · identity evidence: "+item.identityEvidence.evidenceUrl:"")+
    " · "+item.appearances+" affected appearance"+(item.appearances===1?"":"s")+" · "+
    item.events.map(e=>safe(e.venue)+" / "+safe(e.title)+" ("+e.id+")").join("; "));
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

