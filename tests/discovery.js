"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {localTime,discoveryEndDay,DISCOVERY_HORIZON_DAYS,parseFile,itemsOf,urlOf,music,extract,reconcile,run}=require("../scripts/discover-events");
const root=path.resolve(__dirname,"..");
const source=JSON.parse(fs.readFileSync(path.join(root,"discovery/sources.json"),"utf8")).sources.find(x=>x.id==="no-fun");
const now=new Date("2026-10-17T21:00:00-07:00");
assert.equal(localTime("2026-10-26T03:00:00Z"),"2026-10-25T20:00:00-07:00");
assert.equal(localTime("2026-11-03T04:00:00Z"),"2026-11-02T20:00:00-08:00");
assert.equal(localTime(Date.parse("2026-11-03T04:00:00Z")),"2026-11-02T20:00:00-08:00");
assert.equal(DISCOVERY_HORIZON_DAYS,400);
assert.equal(discoveryEndDay(now),"2027-11-21");
assert.deepEqual(itemsOf({upcoming:[{title:"Concert"}]}),[{title:"Concert"}]);
assert.throws(()=>itemsOf({unknown:[]}),/No supported/);
assert.equal(urlOf({urlId:"test-gig"},source),"https://www.nofunportland.com/events/test-gig");
assert.equal(urlOf({fullUrl:"https://attacker.invalid/events/evil"},source),null);
assert(!music({title:"Tuesday Trivia and Karaoke"}));
assert(music({title:"Metal bands live music at No Fun"}));
const item={title:"Underground metal band live concert",urlId:"fixture-live-show",startDate:Date.parse("2026-11-03T04:00:00Z"),excerpt:"Band performance 8pm"};
assert.equal(extract({...item,title:"Independent Karaoke Night",sourceVerifiedMusic:false},source,now).event?.category,"Karaoke");
assert.equal(extract({...item,title:"Screenprinting Workshop",sourceVerifiedMusic:false},source,now).event?.category,"Workshops");
const candidate=extract(item,source,now);
assert(candidate.event);
assert(extract({...item,startDate:Date.parse("2027-04-16T03:00:00Z")},source,now).event,"Future-year event within 400 days is eligible");
assert.equal(extract({...item,startDate:Date.parse("2027-12-16T04:00:00Z")},source,now).skip,"Outside review period");
assert.equal(extract({...item,startDate:"2025-10-16T20:00:00-07:00"},source,now).skip,
  "Historical event outside review period",
  "Valid old venue calendar entries are skipped instead of inflating invalid future holds");
assert.equal(extract({...item,startDate:"not-a-date"},source,now).hold,"Bad event timestamp");
const e=candidate.event;
assert.equal(e.startsAt,"2026-11-02T20:00:00-08:00");
assert.equal(e.startTimeKind,"listed");
assert.equal(e.free,null);
assert.equal(e.age,"Not published");
assert.deepEqual(e.musicStyles,["Metal"],"Explicit metal wording in the original event title is valid source evidence");
assert(!e.artwork);
const blocked=extract({...item,title:"A live concert bill",startDate:Date.parse("2026-11-14T04:00:00Z")},source,now);
assert.equal(blocked.hold?.startsWith("Historical source conflict"),true);
assert.match(e.verificationMethod,/editorial/i);
const venueBill= require("../scripts/discover-events").normalizeNoFun({title:"Artist One • Artist Two • TBA",urlId:"artist-one-artist-two",startDate:"2026-11-03T03:00:00Z",body:' <p>7pm doors / 8pm music / $10 cash / 21+</p><p>Artist One <a href="https://artist-one.bandcamp.com/">Bandcamp</a></p><p>Artist Two <a href="https://artist-two.bandcamp.com/">Bandcamp</a></p>'});
const enriched=extract(venueBill,source,now).event;
assert.equal(enriched.startsAt,"2026-11-02T20:00:00-08:00");
assert.equal(enriched.startTimeKind,"show");
assert.equal(enriched.doorsAt,"2026-11-02T19:00:00-08:00");
assert.equal(enriched.age,"21+");
assert.equal(enriched.category,"Music");
assert.deepEqual(enriched.sourcePerformers.map(x=>x.urls),[["https://artist-one.bandcamp.com/"],["https://artist-two.bandcamp.com/"]]);
assert.equal(extract({...venueBill,title:"CLOSED"},source,now).skip,"Venue closure, not an event");
const original=parseFile(fs.readFileSync(path.join(root,"events.js"),"utf8"));
assert(Array.isArray(original.events));
// Test duplicate handling in isolation: live discovery can add another No Fun bill
// on this fixture date, which should not invalidate a deterministic unit test.
const pair=reconcile([],[candidate,candidate]);
assert.equal(pair.accepted.length,1);
assert.equal(pair.skipped.length,1);
const sameDay=reconcile([{...e,id:"existing",title:"Different show",url:"https://www.nofunportland.com/events/else"}],[candidate]);
assert.equal(sameDay.accepted.length,0);
assert.equal(sameDay.held.length,1);
// Different original first-party permalinks can establish separate same-day
// events without requiring any genre classification.
const officialEarly={...e,id:"dantes-official-early",title:"Iron Forest with guests",
 venue:"Dante's",startsAt:"2026-11-07T18:00:00-08:00",startTimeKind:"listed",
 url:"https://www.danteslive.com/tm-event/iron-forest-with-guests/",
 discovery:{sourceId:"dantes"}};
const officialLate={...officialEarly,id:"dantes-official-late",title:"Static Press Noise Night",
 startsAt:"2026-11-07T21:00:00-08:00",
 url:"https://www.danteslive.com/tm-event/static-press-noise-night/"};
const separateDantes=reconcile([officialEarly],[{event:officialLate}]);
assert.equal(separateDantes.accepted.length,1,"Two distinct source-linked bills at different times reach editorial review");
assert.equal(separateDantes.held.length,0);
assert(separateDantes.accepted[0].tags.includes("Separate same-day source listing; review bill and room"));
const renamed={...officialLate,id:"dantes-renamed",title:"Iron Forest, special guests",
 url:officialEarly.url};
const originalIdentity=reconcile([officialEarly],[{event:renamed}]);
// A reused Dante's original permalink still deduplicates, but a changed
// dated clock or bill must reach review, not be silently skipped.
assert.equal(originalIdentity.accepted.length,0,"Changed original event must never duplicate calendar occurrence");
assert.equal(originalIdentity.skipped.length,0);
assert.equal(originalIdentity.held.length,1);
assert.match(originalIdentity.held[0].hold,/review changed billing or showtime/);
assert.equal(originalIdentity.held[0].approvedMatchId,officialEarly.id);
const sameDantes=reconcile([officialEarly],[{event:{...officialEarly,id:"same-event-new-candidate"}}]);
assert.equal(sameDantes.accepted.length,0);
assert.equal(sameDantes.held.length,0);
assert.equal(sameDantes.skipped.length,1);
const similarHeadliner={...officialLate,id:"dantes-similar-headliner",title:"Iron Forest w Special Guest"};
assert.equal(reconcile([officialEarly],[{event:similarHeadliner}]).held.length,1,
 "Different original URL but substantially same bill without a separate session stays in review");
const nearTime={...officialLate,id:"dantes-near",startsAt:"2026-11-07T18:45:00-08:00"};
assert.equal(reconcile([officialEarly],[{event:nearTime}]).held.length,1,
 "Near times might be doors/show or competing room listings");
const unsafeLink={...officialLate,id:"dantes-unsafe",url:"https://example.invalid/tm-event/fake-show/"};
assert.equal(reconcile([officialEarly],[{event:unsafeLink}]).held.length,1,
 "Arbitrary domains do not establish independently ticketed shows");
const sharedCalendar={...officialEarly,url:"https://www.danteslive.com/"};
assert.equal(reconcile([sharedCalendar],[{event:officialLate}]).held.length,1,
 "Generic venue homepage does not provide a unique competing event ID");
const revEarly={...officialEarly,id:"revolution-early",title:"Ron Funches",
 venue:"Revolution Hall",startsAt:"2026-11-15T19:00:00-08:00",url:"https://www.etix.com/ticket/p/46185869/ron-funches-portland-revolution-hall",
 discovery:{sourceId:"revolution-hall"}};
const revLate={...revEarly,id:"revolution-late",title:"Ron Funches (Late Show)",
 startsAt:"2026-11-15T22:00:00-08:00",
 url:"https://www.etix.com/ticket/p/95442431/ron-funches-late-show-portland-revolution-hall"};
assert.equal(reconcile([revEarly],[{event:revLate}]).accepted.length,1,
 "Distinct original Etix event IDs and an explicitly late performance deserve review");
const sameTitleOtherTicket={...revLate,title:"Ron Funches"};
assert.equal(reconcile([revEarly],[{event:sameTitleOtherTicket}]).accepted.length,1,
 "Separately timed Etix show IDs at the same verified room are not silently removed as title duplicates");
const sameBatchSessions=reconcile([],[{event:revEarly},{event:sameTitleOtherTicket}]);
assert.equal(sameBatchSessions.accepted.length,2,
 "Independently ticketed same-headliner sessions from one discovery batch are not collapsed by title/date");
const sameTitleNear={...sameTitleOtherTicket,startsAt:"2026-11-15T19:30:00-08:00"};
const nearCollision=reconcile([revEarly],[{event:sameTitleNear}]);
assert.equal(nearCollision.skipped.length,0,"Different official show IDs are not silently skipped on matching titles");
assert.equal(nearCollision.held.length,1,"Near-time same-headliner shows still require manual comparison");
const wrongRoomTicket={...revLate,url:"https://www.etix.com/ticket/p/95442431/ron-funches-late-show-portland-show-bar-at-revolution-hall"};
assert.equal(reconcile([revEarly],[{event:wrongRoomTicket}]).held.length,1,
 "Distinct Show Bar tickets cannot be silently attributed to the main hall");
const holoceneEarly={...e,id:"holocene-early",title:"Shanghai Qiutian with Dabda",
  venue:"Holocene",startsAt:"2026-11-06T18:00:00-08:00",
  url:"https://www.holocene.org/event/shanghai-qiutian-with-dabda/holocene/portland/",
  discovery:{sourceId:"holocene"}};
const holoceneLate={...e,id:"holocene-late",title:"Emo Nite at Holocene",
  venue:"Holocene",startsAt:"2026-11-06T21:00:00-08:00",
  url:"https://www.holocene.org/events/2026-11-06-emo-nite-at-holocene",
  discovery:{sourceId:"holocene"}};
const separateHolocene=reconcile([holoceneEarly],[{event:holoceneLate}]);
assert.equal(separateHolocene.accepted.length,1,
  "Distinct official Holocene early/late bills must reach editorial review");
assert.equal(separateHolocene.held.length,0);
const alternateTitle={...holoceneLate,id:"holocene-alternate",title:"Shanghai Qiutian w Dabda"};
assert.equal(reconcile([holoceneEarly],[{event:alternateTitle}]).held.length,1,
  "A title variant of the same bill must not become a second show");
const overlappingTime={...holoceneLate,startsAt:"2026-11-06T19:00:00-08:00"};
assert.equal(reconcile([holoceneEarly],[{event:overlappingTime}]).held.length,1,
  "Nearby start times could mean doors vs showtime and must remain held");
const unsupportedUrl={...holoceneLate,url:"https://example.invalid/events/another-show"};
assert.equal(reconcile([holoceneEarly],[{event:unsupportedUrl}]).held.length,1,
  "Unverified event-specific domains cannot bypass the same-night hold");
const jazzEarly={...e,id:"jazz-early",title:"Nicole McCabe — 6:30 PM show",venue:"The 1905",
 startsAt:"2026-11-07T18:30:00-08:00",startTimeKind:"listed",
 url:"https://the1905.turntabletickets.com/shows/13202/2026-11-07",
 sourcePerformanceId:"48287",discovery:{sourceId:"the-1905"}};
const jazzLate={...jazzEarly,id:"jazz-late",title:"Nicole McCabe — 8:30 PM show",
 startsAt:"2026-11-07T20:30:00-08:00",sourcePerformanceId:"48289"};
assert.equal(reconcile([jazzEarly],[{event:jazzLate}]).accepted.length,1,"Separate ticketed jazz sets can share a show URL");
assert.equal(reconcile([],[{event:jazzEarly},{event:jazzLate}]).accepted.length,2,"Both original ticket IDs survive one discovery batch");
assert.equal(reconcile([jazzEarly],[{event:jazzEarly}]).skipped.length,1,"Repeated performance ID is deduplicated");
assert.equal(reconcile([jazzEarly],[{event:{...jazzLate,sourcePerformanceId:"48287"}}]).skipped.length,1,"Duplicate source ID never creates a show");
assert.equal(reconcile([jazzEarly],[{event:{...jazzLate,sourcePerformanceId:null}}]).held.length,1,"Missing source performance ID must not bypass protections");
assert.equal(reconcile([jazzEarly],[{event:{...jazzLate,startsAt:"2026-11-07T19:00:00-08:00"}}]).held.length,1,"Ambiguous early/late clocks stay held");
const originalJazzSrc=JSON.parse(fs.readFileSync(path.join(root,"discovery/sources.json"),"utf8")).sources.find(s=>s.id==="the-1905");
assert.equal(urlOf({fullUrl:jazzEarly.url},originalJazzSrc),jazzEarly.url);
assert.equal(urlOf({fullUrl:"https://attacker.invalid/shows/13202/2026-11-07"},originalJazzSrc),null);
const jazzFound=extract({title:"Nicole McCabe — 6:30 PM show",fullUrl:jazzEarly.url,
 startDate:"2026-11-07T18:30:00-08:00",sourcePerformanceId:"48287",sourceShowId:"13202",
 categories:["Jazz"],sourceVerifiedMusic:true},originalJazzSrc,now);
assert.equal(jazzFound.event?.sourcePerformanceId,"48287");
assert.equal(jazzFound.event?.category,"Music");
assert.deepEqual(jazzFound.event?.musicStyles,["Jazz"]);

const moved=reconcile([{...e,id:"existing",startsAt:"2026-11-03T20:00:00-08:00"}],[candidate]);
assert.equal(moved.held.length,1);
(async()=>{
 // End-to-end fixture uses an enabled priority venue, rather than the secondary No Fun pilot.
 const twilightFixture={title:item.title,fullUrl:"https://www.twilightcafeandbar.com/event/987123/fixture-live-show",startDate:item.startDate};
 const result=await run({now,write:false,load:async src=>src.id==="twilight"?[twilightFixture]:[]});
 // A dated fixture may conflict with a previously approved venue bill; both outcomes are safe.
 assert.equal(result.accepted.length+result.held.length+result.skipped.length,1);
 const {DetailBatchError}=require("../scripts/source-diagnostics");
 const failedRows=[{hold:"Event detail HTTP 503",url:"https://mississippipizza.com/event/fixture-one/"},
  {hold:"Event detail lacks a verified start clock",url:"https://mississippipizza.com/event/fixture-two/"}];
 const degraded=await run({now,write:false,load:async src=>{
  if(src.id==="atlantis-lounge")throw new DetailBatchError("No verified original dated events",failedRows);
  if(src.id==="wonder-ballroom")throw new DetailBatchError("No year-confirmed dated shows",[
   {hold:"Primary event title does not publish a full dated year",url:"https://wonderballroom.com/event/fixture/wonder-ballroom/portland-oregon/"}
  ]);
  return [];
 }});
 assert.equal(degraded.accepted.length,0,"Failed evidence does not create listings");
 assert.deepEqual(degraded.sourceRuns.find(s=>s.id==="atlantis-lounge"),{id:"atlantis-lounge",status:"failed",examined:2,errorCode:"503"});
 assert.equal(degraded.held.filter(x=>x.sourceId==="atlantis-lounge").length,2,"Per-event failures survive all-held source batches");
 assert(degraded.errors.find(x=>x.source==="atlantis-lounge").error.includes("HTTP 503"));
 assert.equal(degraded.sourceRuns.find(s=>s.id==="wonder-ballroom").status,"failed");
 assert.equal(degraded.sourceRuns.find(s=>s.id==="wonder-ballroom").examined,1);
 assert.equal(degraded.held.filter(x=>x.sourceId==="wonder-ballroom").length,1);
 console.log("PASS — source discovery parsing, primary URL policy, music holds, exact Pacific/DST, duplicate safety and review statuses");
})().catch(e=>{console.error(e);process.exitCode=1});

/* Source performer evidence can be reused without guessing names or lineups. */
{
 const {parseTwilightDetail}=require("../scripts/priority-importers");
 const {apply,sourceArtistReview}=require("../listing-tags");
 const twilight=JSON.parse(fs.readFileSync(path.join(root,"discovery/sources.json"),"utf8")).sources.find(s=>s.id==="twilight");
 const url="https://www.twilightcafeandbar.com/event/987124/fixture-performer-evidence";
 const event={"@type":"MusicEvent",name:"Fixture mixed bill",startDate:"2026-11-10T20:00:00-08:00",
  location:{name:"Twilight Cafe and Bar"},performer:[
   {"@type":"MusicGroup",name:"High on Fire",url:"https://highonfireofficial.com/"},
   {"@type":"MusicGroup",name:"Unknown Support",url:"https://example.org/support"},
   {"@type":"Organization",name:"Unrelated organizer",url:"https://example.org/organizer"}
  ]};
 const parse=obj=>parseTwilightDetail('<script type="application/ld+json">'+JSON.stringify(obj)+'</script>',url,twilight);
 const result=parse(event);
 assert.equal(result.sourcePerformers.length,2,"Only event-linked musical performers retained");
 assert(result.sourcePerformers.some(p=>p.name==="Unknown Support"));
 const candidate=extract(result,twilight,now).event;
 assert(candidate,"Source performer fixture is eligible");
 assert(candidate.musicStyles.includes("Metal"),"Known artist with matching URL classified during ingestion");
 assert(candidate.tags.includes("Artist-evidenced Metal"));
 assert(candidate.artistGenreEvidence.some(a=>a.name==="High on Fire"));
 const prepared=apply(candidate);
 assert(prepared.unreviewedArtists.includes("Unknown Support"));
 assert(prepared.unreviewedArtists.includes("Full source lineup not independently verified"));
 for(const performer of [
  {"@type":"MusicGroup",name:"High on Fire"},
  {"@type":"MusicGroup",name:"High on Fire",url:"https://example.org/another-band"},
  {"@type":"MusicGroup",name:"Other artist",url:"https://highonfireofficial.com/"},
  {"@type":"Organization",name:"High on Fire",url:"https://highonfireofficial.com/"}
 ]){
  const other=extract(parse({...event,performer:[performer]}),twilight,now).event;
  assert(other&&!other.musicStyles.includes("Metal"),"No artist genre from name alone, mismatched URL/name, or nonperformer type");
 }
 const karaoke=extract(parse({...event,name:"Karaoke Night"}),twilight,now).event;
 assert.equal(karaoke.category,"Karaoke");
 assert(!karaoke.musicStyles.includes("Metal"),"Explicit nonmusic format takes precedence");
 assert(!sourceArtistReview([{name:"High on Fire",urls:["https://highonfireofficial.com/?other=1"]}]).evidence.length);
}

// Preserve explicit event-page artist links rather than discard them after
// reading the original bio. A linked performer can reuse a vetted recording;
// generic/unrelated links and conflicting links cannot establish identity.
{
 const six=require("../scripts/six-importer"),program=require("../program");
 const src=JSON.parse(fs.readFileSync(path.join(root,"discovery/sources.json"),"utf8")).sources.find(x=>x.id==="the-six");
 const title="MirrorEye Presents: Nick Normal w/ Rayon (7-inch Release) and Public Pleasure";
 const row={title,date:"2027-01-09",localClock:"20:30",url:"https://themidnightsocietypdx.net/the-sx/fixture-rayon"};
 const schema={ "@type":"Event",name:title,startDate:"2027-01-09T20:30:00-08:00",location:{name:"The Midnight Society",address:"3341 Southeast Belmont Street Portland, OR, 97214 United States"}};
 const page=b=>'<script type="application/ld+json">'+JSON.stringify(schema)+'</script><article><h1 class="eventitem-title">'+title+'</h1><div class="eventitem-column-content">'+b+'</div></article>';
 const body='<p><a href="https://nicknormal.bandcamp.com/">Nick Normal</a> - local art rock.</p><p><strong><a href="https://missrayon.bandcamp.com/album/shopping-b-w-running">Rayon</a></strong> - post-punk.</p><p><a href="https://publicpleasure.bandcamp.com.evil.test/">Public Pleasure</a> - punk.</p><p>Related label <a href="https://other.bandcamp.com/">Other</a></p><p><a href="https://unrelated.bandcamp.com/">Unbilled artist</a></p><p>DOORS 8:30 MUSIC 9</p>';
 const parsed=six.parseDetail(page(body),row);
 assert.deepEqual(parsed.sourcePerformers,[{name:"Nick Normal",urls:["https://nicknormal.bandcamp.com/"]},{name:"Rayon",urls:["https://missrayon.bandcamp.com/album/shopping-b-w-running"]}]);
 const event=extract(parsed,src,new Date("2026-12-27T12:00:00-08:00")).event;
 assert.deepEqual(event.sourcePerformers,parsed.sourcePerformers);
 assert.deepEqual(program.playerType(program.prepare([event])[0].musicLineup.find(a=>a.artistId==="rayon-pdx")),["album","2868014876"]);
 const conflict=six.parseDetail(page(body+'<p><a href="https://different.bandcamp.com/">Rayon</a></p>'),row);
 assert(!conflict.sourcePerformers.some(a=>a.name==="Rayon"));
 const duplicate=six.parseDetail(page(body+'<p><a href="https://nicknormal.bandcamp.com">Public Pleasure</a></p>'),row);
 assert(!duplicate.sourcePerformers.some(a=>a.name==="Nick Normal"||a.name==="Public Pleasure"),"Shared URL across distinct billed names is an identity hold");
 assert(duplicate.sourcePerformers.some(a=>a.name==="Rayon"));
 assert(six.parseDetail(page(body),{...row,date:"2027-01-10"}).hold);
 assert(!six.parseDetail(page(body.replace("DOORS 8:30 MUSIC 9","DJ Night")),row).sourcePerformers);
}
// Reviewed format is retained by the original Black Water calendar importer,
// but a bare title/date-only calendar entry never acquires inferred time.
{
 const src=JSON.parse(fs.readFileSync(path.join(root,"discovery/sources.json"),"utf8")).sources.find(x=>x.id==="black-water");
 const row={title:"OBEDIENT // FO/PO // MIRACLE MAX",uid:"fixture",fullUrl:"https://bar.blackwaterpdx.com/",dateOnly:"2027-01-03",sourceDateOnly:true,sourceVerifiedEvent:true,sourceVerifiedMusic:false};
 const now=new Date("2026-12-27T12:00:00-08:00");
 const e=extract(row,src,now).event;assert.equal(e.category,"Music");assert.equal(e.eventFormat,"live");assert.equal(e.startTimeKind,"date-only");
 const other=extract({...row,title:"OBEDIENT // DIFFERENT BILL"},src,now).event;
 assert.equal(other.category,"Unclassified");assert.equal(other.eventFormat,"unverified");assert.equal(other.startTimeKind,"date-only");
}
