"use strict";
const assert=require("node:assert/strict");
const {safeDantesUrl,parseDantesLinks,parseDantesDetail,proposeBilling}=require("../scripts/dantes-importer");
const {extract,reconcile}=require("../scripts/discover-events");
const src=require("../discovery/sources.json").sources.find(x=>x.id==="dantes");
assert(src);
const url="https://www.danteslive.com/tm-event/metal-church-armored-saint-with-livekill/";
assert.equal(safeDantesUrl(url,src),url);
assert.equal(safeDantesUrl("https://attacker.invalid/tm-event/fake/",src),null);
assert.equal(safeDantesUrl(url+"?utm_source=unsafe",src),null);
assert.equal(safeDantesUrl("https://www.danteslive.com/tm-venue/",src),null);
const listing='<a href="/tm-event/metal-church-armored-saint-with-livekill/">Metal Church</a><a href="'+url+'">Duplicate</a><a href="https://bad.invalid/tm-event/evil/">Bad</a>';
assert.deepEqual(parseDantesLinks(listing,src),[url]);
assert.throws(()=>parseDantesLinks("<p>Loading...</p>",src),/source layout needs review/);
const page='<html><head></head><body><h1>METAL CHURCH / ARMORED SAINT with Livekill</h1>'+
 '<div>Dante&#39;s , 350 West Burnside Street, Portland, 97209, OR, US</div>'+
 '<div>Fri November 13, 2026</div><span>Doors: 06:30 pm / Show: 07:30 pm PST</span></body></html>';
const e=parseDantesDetail(page,url,src);
assert.equal(e.title,"METAL CHURCH / ARMORED SAINT with Livekill");
assert.equal(e.venue,"Dante's");
assert.equal(e.startDate,"2026-11-14T03:30:00.000Z");
assert.equal(e.fullUrl,url);
assert.equal(e.artwork,undefined);
const metaPage=page.replace("<h1>METAL CHURCH / ARMORED SAINT with Livekill</h1>",'<meta property="og:title" content="Metal Church &amp; Armored Saint - Dante\'s Live">');
assert.equal(parseDantesDetail(metaPage,url,src).title,"Metal Church & Armored Saint","Strip website title suffix when using official metadata");
assert.match(parseDantesDetail(page.replace("Fri November 13, 2026","Fri November 13"),url,src).hold,/full year/);
assert.match(parseDantesDetail(page.replace("PST","PDT"),url,src).hold,/timezone contradicts/);
assert.match(parseDantesDetail(page.replace("Show: 07:30 pm","Show: 07:30"),url,src).hold,/show time/);
assert.match(parseDantesDetail(page.replace("METAL CHURCH / ARMORED SAINT with Livekill","MOVED TO ANOTHER VENUE"),url,src).hold,/canceled\/moved/);
assert.match(parseDantesDetail(page.replace("Dante&#39;s","Different Venue"),url,src).hold,/identify Dante/);
const billUrl="https://www.danteslive.com/tm-event/the-drowns-with-guests/";
const billPage=page.replace(/<h1>.*?<\/h1>/,'<h1>THE DROWNS with Guests</h1>'+
 '<div class="tw-name event-title">THE DROWNS</div><div class="tw-attractions">with MY LIFE IN BLACK &amp; WHITE</div>');
const detail=parseDantesDetail(billPage,billUrl,src);
assert.equal(detail.title,"THE DROWNS with MY LIFE IN BLACK & WHITE");
const now=new Date("2026-11-01T20:00:00Z");
const record=extract(detail,src,now);
const existing={...record.event,id:"stable-drowns-id",title:"THE DROWNS with Guests",description:"Reviewed listing"};
const today="2026-11-01";
const revised=proposeBilling([existing],[record],today);
assert.equal(revised.events[0].id,existing.id);
assert.equal(revised.events[0].description,existing.description);
assert.equal(revised.events[0].title,detail.title);
assert.equal(revised.edits.length,1);
assert.equal(proposeBilling(revised.events,[record],today).edits.length,0);
assert.equal(proposeBilling([existing],[record,record],today).edits.length,0);
assert.equal(proposeBilling([{...existing,startsAt:"2026-11-15T19:30:00-08:00"}],[record],today).edits.length,0);
assert.equal(proposeBilling([{...existing,title:"THE DROWNS with Curated Support"}],[record],today).edits.length,0);
assert.equal(parseDantesDetail(billPage.replace("MY LIFE IN BLACK &amp; WHITE","Special Guests"),billUrl,src).sourceBilling,undefined);
console.log("PASS — Dante's official primary event links, year and Pacific showtime safeguards, source verification and changes");

 // Same official permalink is not proof the bill or time is unchanged.
 const dalaranUrl="https://www.danteslive.com/tm-event/dalaran-with-stunt-drummer-the-misery-science-the-grenades/";
 const pg=billPage.replace("Fri November 13, 2026","Thu January 07, 2027")
  .replace("Doors: 06:30 pm / Show: 07:30 pm","Doors: 08:00 pm / Show: 08:30 pm")
  .replace("THE DROWNS","DALARAN").replace("THE DROWNS","DALARAN")
  .replace("with MY LIFE IN BLACK &amp; WHITE","with Stunt Drummer, The Misery Science");
 const observed=extract(parseDantesDetail(pg,dalaranUrl,src),src,new Date("2026-12-27T20:00:00Z"));
 assert(observed.event?.sourceBilling);
 const current=observed.event;
 const stale={...current,id:"stable-dalaran",title:"DALARAN with Stunt Drummer, The Misery Science, & The Grenades",startsAt:"2027-01-07T20:00:00-08:00",sourceBilling:undefined};
 for(const prior of [stale,{...current,id:stale.id,startsAt:stale.startsAt},{...current,id:stale.id,sourceBilling:{...current.sourceBilling,support:current.sourceBilling.support+", The Grenades"}}]){
  const result=reconcile([prior],[observed]);
  assert.equal(result.accepted.length,0);
  assert.equal(result.skipped.length,0);
  assert.equal(result.held.length,1);
  assert.equal(result.held[0].approvedMatchId,stale.id);
  assert.match(result.held[0].hold,/review changed billing or showtime/);
 }
 const unchanged=reconcile([{...current,id:"stable-dalaran",title:"Owner-reviewed display title"}],[observed]);
 assert.equal(unchanged.held.length,0);
 assert.equal(unchanged.skipped.length,1);
 assert.equal(reconcile([],[observed]).accepted.length,1);
