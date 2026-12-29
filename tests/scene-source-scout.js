"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const scout=require("../scripts/scene-source-scout");
const seeds=require("../discovery/scene-scout-seeds.json");
const state=require("../discovery/scene-scout-leads.json");
const sourceRegistry=require("../discovery/sources.json");
const venueRegistry=require("../discovery/venues.json");
assert.equal(seeds.schemaVersion,1);
assert.equal(state.schemaVersion,1);
assert(seeds.seeds.length>=7,"Independent market research must span multiple organizers and discovery surfaces");
assert(seeds.seeds.some(s=>s.kind==="original-vendor-directory"),"Artist/vendor cross-links reveal otherwise unknown organizers");
assert(seeds.seeds.some(s=>s.kind==="secondary-discovery"),"New unknown sources can emerge from independently curated indexes");
assert(seeds.seeds.some(s=>s.id==="nopo-creatives"),"Small local DIY maker organizers deserve coverage");
for(const id of ["music-the-1905","music-jack-london","music-goodfoot","music-alberta-street","music-alberta-rose","music-keys","music-the-thesis"])
 assert(seeds.seeds.some(s=>s.id===id),"Original music discovery seed: "+id);
for(const id of ["music-mississippi-pizza-atlantis","music-a-beat-happening","music-late-lyrics","music-pdx-hip-hop-week","music-latelier-yaffe"])
 assert(seeds.seeds.some(s=>s.id===id),"Original music discovery seed: "+id);
assert(seeds.seeds.every(s=>s.url.startsWith("https://")&&s.url===scout.canon(s.url,s.url)),"Only explicitly canonical HTTPS seed pages");
assert.equal(scout.canon("javascript:alert(1)","https://example.com/"),null);
assert.equal(scout.canon("https://localhost/admin","https://example.com/"),null);
assert.equal(scout.canon("https://example.com/poster.png","https://example.com/"),null);
assert.equal(scout.canon("https://example.com/market/?utm_source=ig#photos","https://example.com/"),"https://example.com/market/");
assert.equal(scout.canon("https://example.com/?event_id=0123","https://example.com/"),"https://example.com/?event_id=0123",
  "Event identity query parameters must not be dropped");
const registryWatch=scout.registryVenueSeeds(sourceRegistry,venueRegistry,seeds.seeds);
assert(!registryWatch.seeds.some(x=>x.id==="registry-coffin-club"),"Daily Coffin Club VenuePilot intake must not be duplicated by the gap scout");
const coffinBeforeActivation={...sourceRegistry,sources:sourceRegistry.sources.map(s=>s.id==="coffin-club"?{...s,status:"adapter-needed"}:s)};
const venueBeforeActivation={...venueRegistry,venues:venueRegistry.venues.map(v=>v.id==="coffin-club"?{...v,ingestionStatus:"adapter-needed"}:v)};
assert(scout.registryVenueSeeds(coffinBeforeActivation,venueBeforeActivation,seeds.seeds).seeds.some(x=>x.id==="registry-coffin-club"),
 "The official site remains a gap-scout fallback if the Coffin Club feed is disabled");
assert(registryWatch.seeds.some(x=>x.id==="registry-high-limit-room"),"High Limit's official show URL should be auto-checked");
assert(registryWatch.seeds.some(x=>x.id==="registry-moda-center"),"Preferred arena is not excluded from venue watch");
assert(!registryWatch.seeds.some(x=>x.id==="registry-doug-fir"),"Connected Doug Fir must not be duplicated by research-only watches");
assert(!registryWatch.seeds.some(x=>x.id==="registry-the-goodfoot"),"Curated seed covers the Goodfoot; don't duplicate network requests");
assert(registryWatch.seeds.some(x=>x.id==="registry-the-fixin-to"),"Unconnected secondary venue is a research watch, never automatic publishing or preferred status");
assert(registryWatch.withoutUrl.some(x=>x.id==="b-side"),"Missing B-Side source URL becomes an actionable research gap");
assert(registryWatch.withoutUrl.some(x=>x.id==="wyrd-hut"),"Missing Wyrd source is not silently counted as a working importer");
assert(registryWatch.seeds.every(x=>x.url===scout.canon(x.url,x.url)&&x.kind==="original-venue"),
 "Registry watches use exact canonical original HTTPS pages only");
for(const id of ["get-down-tixr","oregon-symphony"]){
 assert(registryWatch.seeds.some(x=>x.id==="registry-source-"+id),"New original music source needs a daily research watch: "+id);
}
for(const id of ["white-eagle-saloon","als-den"]){
 assert.equal(sourceRegistry.sources.find(s=>s.id===id).status,"pilot-enabled");
 assert(!registryWatch.seeds.some(x=>x.id==="registry-source-"+id),"Live room intake replaces duplicate source scout request");
}
const orchestra={id:"registry-source-oregon-symphony",label:"Oregon Symphony",url:"https://orsymphony.org/calendar",kind:"original-venue"};
const orchestraLeads=scout.inspect(orchestra,'<a href="/productions/2627/rhapsody-in-blue">Details</a><a href="/calendar?category=Pops">Pops</a><a href="/events/party?format=ical">ICS</a>');
assert(orchestraLeads.some(x=>x.url.endsWith("/rhapsody-in-blue")&&x.type==="possible-original-music-event-link"),"Original production paths remain candidates even if anchor has no music keywords");
assert(!orchestraLeads.some(x=>x.url.includes("category=")||x.url.includes("format=ical")),"Filter navigation and calendar export are not event leads");
const venueCalendar={id:"registry-source-white-eagle-saloon",label:"White Eagle",url:"https://www.mcmenamins.com/white-eagle-saloon-hotel/white-eagle",kind:"original-venue"};
const venueLeads=scout.inspect(venueCalendar,'<a href="/events/279799-talks-to-plants">Details</a><a href="https://artist.example.org/artist-review/">Artist review</a>');
assert(venueLeads[0].url.endsWith("/279799-talks-to-plants"),"Event-specific venue card beats unrelated artist review links");
const ticketCalendar={id:"registry-source-get-down-tixr",label:"The Get Down",url:"https://www.tixr.com/groups/thegetdownpdx",kind:"original-venue"};
assert(scout.inspect(ticketCalendar,'<a href="/groups/thegetdownpdx/events/one-way-out-218422">Details</a>').some(x=>x.type==="possible-original-music-event-link"));
const syntheticSources={sources:[
 {id:"a",venueRegistryId:"a",status:"adapter-needed",url:"https://safe.example.org/events"},
 {id:"b",venueRegistryId:"b",status:"pilot-enabled",url:"https://working.example.org/"},
 {id:"c",venueRegistryId:"c",status:"adapter-needed",url:"http://insecure.example/"}]};
const syntheticVenues={editorialPreferenceGroups:{preferred:["a","b","c"],scene:[]},
 venues:[{id:"a",name:"Unconnected",ingestionStatus:"adapter-needed"},
 {id:"b",name:"Connected",ingestionStatus:"active-adapter"},
 {id:"c",name:"Insecure",ingestionStatus:"adapter-needed"}]};
const synthetic=scout.registryVenueSeeds(syntheticSources,syntheticVenues,[]);
assert.deepEqual(synthetic.seeds.map(x=>x.id),["registry-a"]);
assert(synthetic.withoutUrl.some(x=>x.id==="c"),"Reject HTTP and malformed source URLs rather than fetching them");
const original={id:"tiny-diy",label:"Portland Tiny DIY Market",url:"https://tiny.example.org/event/2026/november",kind:"original-event",
 focus:"Independent queer DIY zine market",relevance:"high"};
let results=scout.inspect(original,"<html><body>"+"x".repeat(400)+"</body></html>");
assert.equal(results.length,1,"Original event page is a review lead even when no outbound event links exist");
assert.equal(results[0].type,"original-event-page");
const secondary={id:"secondary",label:"Secondary listings",url:"https://guides.example.org/markets",kind:"secondary-discovery"};
const html='<a href="https://events.example.org/generic-holiday-market">Generic Holiday Market</a>'+
 '<a href="https://events.example.org/goth-oddities-market">Goth Oddities Market</a>'+
 '<a href="https://events.example.org/punk-record-fair">Punk Record Fair</a>'+
 '<a href="https://events.example.org/2025-school-craft-bazaar">School Craft Bazaar</a>';
results=scout.inspect(secondary,html);
assert.equal(results.length,2,"A secondary index must not elevate every routine holiday market");
assert(results.some(x=>x.url.endsWith("/goth-oddities-market")));
assert(results.some(x=>x.url.endsWith("/punk-record-fair")));
const primary={id:"venue",label:"Original indie market",url:"https://makers.example.org/",kind:"original-organizer",
 focus:"Queer DIY makers"};
results=scout.inspect(primary,'<a href="/events/goth-record-market">Goth Record Market</a>'+
 '<a href="/contact">Contact</a>'+
 '<a href="https://instagram.com/dotspdx/">Instagram</a>'+
 '<a href="/events/goth-record-market?utm_campaign=test">duplicate</a>');
assert(results.some(x=>x.url==="https://makers.example.org/events/goth-record-market"));
assert(!results.some(x=>x.url.includes("/contact")),"Do not treat informational navigation as event discovery");
const musicVenue={id:"jazz-original",label:"Jazz original tickets",url:"https://jazz.example.org/calendar/",
 kind:"original-venue",focus:"Jazz and improvised music"};
results=scout.inspect(musicVenue,'<a href="/events/2026-11-15-jazz-trio">Original Jazz Trio Tickets</a>'+
 '<a href="/contact">Contact</a><a href="/events/2026-11-16-blues-quintet">Live Blues Quintet</a>');
assert(results.some(x=>x.url==="https://jazz.example.org/events/2026-11-15-jazz-trio"),
 "Original music venue event-specific links are now scouted without requiring punk or market language");
assert(!results.some(x=>x.url==="https://jazz.example.org/contact"),"Routine venue navigation is not a show lead");
assert(results.some(x=>x.type==="original-venue-calendar"),"Original music calendar itself is retained for review");

const wilfsSeed=seeds.seeds.find(s=>s.id==="music-wilfs");
assert(wilfsSeed,"Original local jazz and blues calendar stays in scheduled research");
assert.equal(wilfsSeed.kind,"original-venue");
assert.equal(wilfsSeed.url,"https://wilfsrestaurant.com/events/");
const wilfsFixture='<h2>December 2026 jazz concerts</h2>'+
 '<a href="/event/big-band-holiday-third-thursday-concert-series-featuring-linda-lee-michelet-john-gilmore-and-a-8-piece-band/">Big Band Holiday! Featuring Linda Lee Michelet &amp; John Gilmore</a>'+
 '<a href="/event/swing-in-the-holidays-with-linda-lee-michelet-john-gilmore-2/">Swing in the Holidays with Linda Lee Michelet &amp; John Gilmore</a>'+
 '<a href="/event/norman-sylvester-band-w-lenanne-miller/">Norman Sylvester Band w/ Lenanne Miller</a>'+
 '<a href="/contact/">Contact</a>'+
 '<a href="/poster.jpg">Poster</a>';
const wilfsLeads=scout.inspect(wilfsSeed,wilfsFixture);
assert.equal(wilfsLeads.filter(x=>x.url.startsWith("https://wilfsrestaurant.com/event/")).length,3,
 "Original venue links for local jazz and blues survive genre-neutral discovery; two separate dates are not collapsed");
assert(wilfsLeads.every(x=>x.confidence==="research-only"&&!x.startsAt&&!x.venue&&!x.artwork),
 "A source lead is not a verified timed event or artwork permission");
assert(!wilfsLeads.some(x=>/contact|poster\.jpg/.test(x.url)));
assert(!scout.inspect(wilfsSeed,wilfsFixture,new Set([wilfsLeads.find(x=>x.url.includes("norman-sylvester")).url]))
 .some(x=>x.url.includes("norman-sylvester")),"Do not repeat already known original event URLs");

const hipHopVenue={id:"underground-hip-hop-original",label:"Hip-hop tickets",url:"https://scene.example.org/events/",
 kind:"original-venue",focus:"Original rap and R&B show announcements"};
results=scout.inspect(hipHopVenue,
 '<a href="/events/rap-showcase">Local Rap Showcase Tickets</a>'+
 '<a href="/events/rnb-soul-showcase">Independent RNB Soul Showcase</a>'+
 '<a href="/contact">Contact</a>');
assert(results.some(x=>x.url==="https://scene.example.org/events/rap-showcase"),
 "Standalone rap must be a viable source-scout signal");
assert(results.some(x=>x.url==="https://scene.example.org/events/rnb-soul-showcase"),
 "RNB spelling must be discoverable in original venue links");
assert(!results.some(x=>x.url==="https://scene.example.org/contact"));
const hipHopDirectory={id:"hiphop-independent-index",label:"Local scene index",
 url:"https://listings.example.org/",kind:"secondary-discovery",focus:"Independent music"};
results=scout.inspect(hipHopDirectory,
 '<a href="https://local.example.org/2026/11/rap-showcase">Rap Showcase</a>'+
 '<a href="https://local.example.org/2026/11/rnb-open-mic">RNB Open Mic</a>'+
 '<a href="https://local.example.org/2026/11/holiday-sale">Holiday Sale</a>');
assert(results.some(x=>x.url.includes("/rap-showcase")),"Secondary rap showcase is a research lead");
assert(results.some(x=>x.url.includes("/rnb-open-mic")),"Secondary R&B open mic is a research lead");
assert(!results.some(x=>x.url.includes("/holiday-sale")),"Do not increase generic listings");
const musicIndex={id:"independent-music-index",label:"Local independent music index",
 url:"https://community.example.org/calendar",kind:"secondary-discovery",focus:"Local independent music"};
const musicLinks=[
 ["jazz-trio-showcase","Jazz Trio Showcase"],["soul-night-show","Soul Night Show"],
 ["cumbia-live-concert","Cumbia Live Concert"],["afrobeat-show","Afrobeat Show"],
 ["bluegrass-concert","Bluegrass Concert"],["experimental-music-show","Experimental Music Show"],
 ["ambient-music-show","Ambient Music Show"],["drum-and-bass-show","Drum and Bass Show"],
 ["local-house-rental","Local House Rental"],["world-food-market","World Food Market"],
 ["roots-hair-show","Roots Hair Show"]
];
results=scout.inspect(musicIndex,musicLinks.map(([slug,label])=>
 '<a href="https://artists.example.org/'+slug+'">'+label+'</a>').join(""));
for(const [slug] of musicLinks.slice(0,8))
 assert(results.some(x=>x.url.endsWith("/"+slug)),"Genre-diverse event link must be scouted: "+slug);
for(const [slug] of musicLinks.slice(8))
 assert(!results.some(x=>x.url.endsWith("/"+slug)),"Ambiguous nonmusic word must not be a scene signal: "+slug);
assert(results.every(x=>x.confidence==="research-only"),
 "New genre signals produce research leads only, never approved event records");
const vendor={id:"vendor",label:"Oddities vendor",url:"https://vendor.example.org/2026-tour",
 kind:"original-vendor",focus:"Oddities and zine events"};
results=scout.inspect(vendor,"<p>Independent zine press and oddities market organizers</p>"+
 '<a href="https://unknownpublisher.example.org/">Website</a>');
assert(results.some(x=>x.url==="https://unknownpublisher.example.org/"),
  "Artist/vendor outbound sources become research leads, not published events");
const known=new Set(["https://events.example.org/goth-oddities-market"]);
assert(!scout.inspect(secondary,html,known).some(x=>known.has(x.url)),"Previously approved events/sources are excluded");
const report=scout.render({checked:[{label:"Dot's Cafe",error:"HTTP 403",count:0}],
 failures:[{error:"HTTP 403"}],newLeads:results,allLeads:results,day:"2026-11-03"});
assert.match(report,/Research leads only/);
const coverageReport=scout.render({checked:[],failures:[],newLeads:[],allLeads:[],day:"2026-11-06",registry:registryWatch});
assert.match(coverageReport,/First-party venue connection watches/);
assert.match(coverageReport,/B-Side Tavern/);
assert.match(coverageReport,/lack an original URL/);
assert(!coverageReport.includes("0 future shows"),"A missing first-party URL must not imply a venue has no shows");
assert.match(report,/inaccessible\/changed/);
assert.match(report,/NOT approved SHOWS events/);
assert.match(report,/don't|Don.t automatically|Don't scrape/i);
const workflow=fs.readFileSync(path.join(__dirname,"../.github/workflows/scout-scene-sources.yml"),"utf8");
assert(workflow.includes("automation/source-scout-"),"Separate review queue for new sources rather than overwriting events.js");
assert(workflow.includes("gh pr create"),"New source discoveries prepare an editorial PR");
assert(workflow.includes("gh pr edit"),"One rolling review is maintained");
assert(workflow.includes("--force-with-lease"),"Bot only updates the current branch with a lease");
assert(!workflow.includes("gh pr merge")&&!workflow.includes("git push origin main"),"Source research cannot publish directly");
assert(workflow.includes("'discovery/sources.json'")&&workflow.includes("'discovery/venues.json'"),
 "A registry update triggers the research scout without manually editing venue seed lists");
assert(workflow.includes("SCOUT_PENDING_FILE"),"Keep unmerged new leads when the next scout runs");
assert(workflow.includes("actions/upload-artifact@"),"Retain a source-health report even when there are no new leads");
(async()=>{
 const attempted=[];
 const result=await scout.run({now:new Date("2026-11-06T12:00:00-08:00"),write:false,
  request:async url=>{
   attempted.push(url);
   return {ok:true,status:200,headers:{get:()=> "text/html; charset=UTF-8"},
    text:async()=>"<html><body>"+("Original event and venue news page. ".repeat(20))+"</body></html>"};
  }});
 assert.equal(result.checked.length,seeds.seeds.length+registryWatch.seeds.length,
  "The normal daily scout loops over curated AND automatically registered missing source URLs");
 assert.equal(attempted.length,result.checked.length,"Only registry and curated HTTPS seeds are fetched, not discovered outbound URLs");
 assert(result.registry.withoutUrl.some(x=>x.id==="b-side"),
  "Run result retains missing official-source URLs for independent research");
 assert(!fs.readFileSync(path.join(__dirname,"../discovery/scene-scout-review.md"),"utf8").includes("2026-11-06T12:00:00-08:00"),
  "Read-only test must not write an actual research report");
 console.log("PASS — end-to-end registry-backed daily source scout retains approval boundaries");
})().catch(e=>{console.error(e);process.exitCode=1});
console.log("PASS — seeded source scouting, niche filtering, vendor graph discovery, HTTPS safety, no event publication");

const fashionSeeds=seeds.seeds.filter(s=>s.discoveryFocus==="fashion-runway");
assert.deepEqual(fashionSeeds.map(x=>x.id),["fashion-muse-behavior","fashion-fashionxt","fashion-le-pasefika"]);
const runway={
 id:"fashion-fixture", label:"Independent runway", kind:"original-organizer",
 discoveryFocus:"fashion-runway", url:"https://example.org/calendar", focus:"Public runway shows"
};
const runwayResults=scout.inspect(runway,
 '<a href="/events/spring-runway-show">Spring Runway Show</a>'+
 '<a href="/events/fall-collection-presentation">Fall Collection Presentation</a>'+
 '<a href="/events/runway-application">Runway Designer Application</a>'+
 '<a href="/events/fashion-week-vendor-market">Fashion Week Vendor Market</a>'+
 '<a href="/events/runway-class">Runway Modeling Class</a>'+
 '<a href="/events/fashion-week-afterparty">Fashion Week Afterparty</a>'+
 '<a href="/shop/fashion-runway">Fashion Runway Merch</a>'+
 '<a href="https://social.example.net/company/fashion-runway">Fashion Runway Profile</a>'+
 '<a href="/upnxt/">UpNXT Runway</a>'+
 '<a href="/events/holiday-shopping">Holiday Shopping</a>');
assert.deepEqual(runwayResults.filter(row=>row.url!==runway.url).map(row=>row.url).sort(),[
 "https://example.org/events/fall-collection-presentation",
 "https://example.org/events/spring-runway-show"
]);
assert(runwayResults.every(row=>row.confidence==="research-only"&&!row.startsAt&&!row.artwork));
const snapshot=fs.readFileSync(path.join(__dirname,"../events.js"),"utf8");
const published=JSON.parse(snapshot.match(/window\.SHOWS_EVENTS\s*=\s*(\[[\s\S]*?\]);\s*$/)[1]);
const muse=published.find(e=>e.id==="muse-behavior-runway-2027-03-13");
assert.equal(muse?.category,"Arts & DIY");
assert.equal(muse?.startTimeKind,"date-only");
assert.equal(muse?.startsAt,"2027-03-13T00:00:00-08:00");
assert.equal(muse?.free,null);
assert.equal(muse?.venue,"Crystal Ballroom");

const broadMusic=scout.inspect(musicIndex,'<a href="/events/symphony-concert">Symphony Concert</a><a href="/events/artist-recital">Artist Recital</a><a href="/events/local-gig">Local Gig</a><a href="/events/holiday-shopping">Holiday Shopping</a>');
assert.equal(broadMusic.length,3,"Concerts and recitals do not require scene-specific genre keywords");
const crowded=Array.from({length:25},(_,i)=>'<a href="/events/concert-'+i+'">Concert '+i+'</a>').join("");
const initial=scout.inspect(musicIndex,crowded), next=scout.inspect(musicIndex,crowded,new Set(initial.map(x=>x.url)));
assert.equal(initial.length,20);assert.equal(next.length,5,"Previously recorded leads cannot monopolize the bounded next run");

// EventON publishes occurrence URLs in a schema beside its non-link calendar
// cards. Check both signals, preserve local date, and never infer recurrence.
{
 const lt=require("../scripts/laurelthirst-calendar-review");
 const seed=registryWatch.seeds.find(s=>s.url===lt.HOME);
 assert(seed,"The existing registered Laurelthirst watch must use this parser");
 const event={"@context":"https://schema.org","@type":"Event","@id":"event_13310_2",
  eventAttendanceMode:"https://schema.org/OfflineEventAttendanceMode",
  eventStatus:"https://schema.org/EventScheduled",name:"Rhapsody in Red",
  url:"https://laurelthirst.com/events/rhapsody-in-red-26/var/ri-2.l-L1/",
  startDate:"2026-12-30T18:00-8:00",endDate:"2026-12-30T21:00-8:00"};
 const card=(data=event,day="30",clock="6:00 pm",title="Rhapsody in Red")=>
  '<div class="evo_event_schema"><script type="application/ld+json">'+JSON.stringify(data)+'</script></div>'+
  '<p class="desc_trig_outter"><a id="evc_179867160013310" href="#"><span data-smon="December" data-syr="2026">'+
  '<em class="date">'+day+'</em><em class="time">'+clock+'</em><span itemprop="name">'+title+'</span></span></a></p>';
 const [record]=lt.parse(card());
 assert.equal(record.disposition,"lead");
 assert.equal(record.url,"https://laurelthirst.com/events/rhapsody-in-red-26/var/ri-2.l-l1/");
 assert.equal(record.dateHint,"2026-12-30");assert.equal(record.clockHint,"18:00");
 assert.equal(lt.occurrenceUrl(event.url.replace("ri-2","ri-3")),record.url.replace("ri-2","ri-3"));
 const lead=scout.inspect(seed,card(),new Set([lt.HOME])).find(x=>x.url===record.url);
 assert.equal(lead.confidence,"research-only"); assert.equal(lead.dateHint,"2026-12-30");
 assert(!lead.startsAt&&!lead.artwork);
 assert(!scout.inspect(seed,card(),new Set([event.url,lt.HOME])).some(x=>x.url===record.url));
 for(const html of [card(event,"31"),card(event,"30","7:00 pm"),card(event,"30","6:00 pm","Another act"),
  card({...event,url:event.url.replace("ri-2","ri-3")}),card({...event,startDate:"2026-12-30T18:00-07:00"}),
  card({...event,eventStatus:"https://schema.org/EventCancelled"}),card({...event,url:"https://other.example/events/fake/"}),
  card({...event,endDate:event.startDate}),card()+card()]){
  assert(lt.parse(html).every(r=>r.disposition==="hold"));
  for(const held of lt.parse(html).filter(r=>r.url)) assert(!scout.inspect(seed,html+'<a href="'+held.url+'">Rhapsody in Red</a>',new Set([lt.HOME])).some(x=>lt.occurrenceUrl(x.url)===held.url), "Held card cannot reappear as an ordinary anchor");
 }
 assert.throws(()=>lt.parse('<div>No dated cards</div>'),/coverage unknown/);
 assert.throws(()=>lt.parse("x".repeat(2600001)),/review bound/);
 const dated=new Map();scout.baselineKnown(dated);
 assert(dated.get(record.url).some(e=>e.date==="2026-12-30"));
 assert(dated.get("https://laurelthirst.com/events/the-resolectrics-26/var/ri-1.l-l1/").some(e=>e.date==="2027-01-02"));
 console.log("PASS — Laurelthirst dated source-card reconciliation, changed/canceled/duplicate holds and no automatic publication");
}

// Original dated sources: corroborate the displayed clock, not just the link,
// and hold conflicting, canceled, duplicate or malformed original evidence.
{
 const d=require("../scripts/dated-venue-calendar-review");
 const blueUrl="https://bluediamondpdx.net/event/blues-jam/2027-01-03/";
 const schema={"@type":"Event",name:"Blues Jam",url:blueUrl,startDate:"2027-01-03T17:00:00-08:00",endDate:"2027-01-03T20:00:00-08:00",eventStatus:"https://schema.org/EventScheduled",eventAttendanceMode:"https://schema.org/OfflineEventAttendanceMode",location:{url:d.BLUE,address:{addressLocality:"Portland",addressRegion:"OR"}}};
 const bcard='<article class="tribe-events-calendar-list__event"><a class="tribe-events-calendar-list__event-title-link" href="'+blueUrl+'">Blues Jam</a><time class="tribe-events-calendar-list__event-datetime" datetime="2027-01-03"><span>January 3 @ 5:00 pm</span> - <span>8:00 pm</span></time></article>';
 const blue=(json=schema,card=bcard)=>'<script type="application/ld+json">'+JSON.stringify([json])+'</script>'+card;
 const b=d.parser(d.BLUE);
 assert.equal(b.parse(blue())[0].disposition,"lead");
 assert.equal(b.parse(blue())[0].dateHint,"2027-01-03");
 assert.equal(b.parse(blue())[0].clockHint,"17:00");
 assert.equal(b.parse(blue({...schema,eventStatus:"https://schema.org/EventCancelled"}))[0].disposition,"hold");
 assert.equal(b.parse(blue(schema,bcard.replace("5:00 pm","6:00 pm")))[0].disposition,"hold");
 assert(b.parse(blue(schema,bcard+bcard)).every(x=>x.disposition==="hold"));
 assert.equal(b.parse(blue({...schema,location:{url:d.BLUE,address:{addressLocality:"Seattle",addressRegion:"WA"}}}))[0].disposition,"hold");
 assert.throws(()=>b.parse("nothing"));
 const havUrl="https://havalinapdx.com/events/nye-special";
 const hcard='<article class="eventlist-event eventlist-event--upcoming"><a href="/events/nye-special" class="eventlist-title-link">NYE bands</a><time class="event-date" datetime="2026-12-31">Thu, Dec 31, 2026</time><time class="event-time-localized" datetime="2026-12-31">9:00 PM</time><time class="event-date" datetime="2027-01-01">Fri, Jan 1, 2027</time><time class="event-time-localized" datetime="2027-01-01">1:00 AM</time><a href="http://www.google.com/calendar/event?action=TEMPLATE&amp;dates=20270101T050000Z/20270101T090000Z" class="eventlist-meta-export-google">Google Calendar</a></article>';
 const h=d.parser(d.HAVALINA);
 assert.equal(h.parse(hcard)[0].url,havUrl);
 assert.equal(h.parse(hcard)[0].disposition,"lead","Cross-midnight source clocks agree with export");
 assert.equal(h.parse(hcard)[0].clockHint,"21:00");
 assert.equal(h.parse(hcard.replace("050000Z","060000Z"))[0].disposition,"hold");
 assert.equal(h.parse(hcard.replace("NYE bands","NYE bands canceled"))[0].disposition,"hold");
 assert(h.parse(hcard+hcard).every(x=>x.disposition==="hold"));
 assert.throws(()=>h.parse("nothing"));
 const seed={id:"registry-havalina",label:"Havalina",url:d.HAVALINA,kind:"original-venue",focus:"original music calendar"};
 assert(scout.inspect(seed,hcard).some(x=>x.url===havUrl&&x.dateHint==="2026-12-31"));
 assert(!scout.inspect(seed,hcard.replace("050000Z","060000Z")).some(x=>x.url===havUrl),"Held original card cannot reappear as a generic link");
 assert(!scout.inspect(seed,hcard,new Set([havUrl])).some(x=>x.url===havUrl),"Known occurrence not proposed again");
 for(const id of ["blue-diamond","havalina","kellys-olympian"]){
  assert(registryWatch.seeds.some(x=>x.id==="registry-"+id));
  assert.equal(sourceRegistry.sources.find(x=>x.id===id).status,"adapter-needed");
 }
 console.log("PASS — Blue Diamond/Havalina dated cards, Pacific rollover, conflict holds, registry watches and review-only deduplication");
}

// Three original venue watches, still research-only. Older recurring URL slugs
// are deliberately not used as dates; a monthly page is never one event.
{
 const d=require("../scripts/dated-venue-calendar-review");
 const seed={id:"registry-hostel-cafe",url:d.HOSTEL,kind:"original-venue",label:"Hostel Cafe",focus:"Original music calendar"};
 const url=d.HOSTEL+"/2025/12/18/old-time-jam-repeat";
 const card='<article class="eventlist-event eventlist-event--upcoming"><a class="eventlist-title-link" href="'+url+'">Old Time Jam</a><time class="event-date" datetime="2026-12-31">Thursday December 31 2026</time><time class="event-time-12hr-start" datetime="2026-12-31">7:00 PM</time><time class="event-time-12hr-end" datetime="2026-12-31">10:00 PM</time><a class="eventlist-meta-export-google" href="https://www.google.com/calendar/event?dates=20270101T030000Z/20270101T060000Z">Google</a></article>';
 const records=d.parser(d.HOSTEL).parse(card);
 assert.equal(records[0].disposition,"lead");assert.equal(records[0].dateHint,"2026-12-31");
 assert.equal(d.parser(d.HOSTEL).parse(card.replace("7:00 PM","8:00 PM"))[0].disposition,"hold");
 assert(!scout.inspect(seed,card,new Set([url])).some(x=>x.url===url));
 assert(scout.inspect(seed,card).some(x=>x.url===url&&x.confidence==="research-only"));
 const spare={id:"registry-spare-room",url:"https://spareroomrestaurantandlounge.com/events.htm",kind:"original-venue",label:"Spare Room",focus:"Original music calendar"};
 const month=scout.inspect(spare,'<a href="/jan2027.htm">January 2027</a><a href="https://example.org/jan2027.htm">January 2027</a>');
 assert(month.some(x=>x.type==="original-month-calendar"&&x.url.endsWith("/jan2027.htm")&&!x.dateHint));
 assert(!month.some(x=>x.type==="original-month-calendar"&&x.url.includes("example.org")));
 const art={id:"registry-artichoke-music",url:"https://www.eventbrite.com/cc/live-music-artichoke-4657563/",kind:"original-venue",label:"Artichoke",focus:"Original music collection"};
 const event="https://www.eventbrite.com/e/artists-tickets-123";
 const ticket='<a href="'+event+'?aff=odcleoeventsincollection">An artist</a>';
 assert(scout.inspect(art,ticket).some(x=>x.url===event&&x.confidence==="research-only"));
 assert(!scout.inspect(art,ticket,new Set([event])).some(x=>x.url===event));
 for(const id of ["spare-room","artichoke-music","hostel-cafe"])assert(registryWatch.seeds.some(x=>x.id==="registry-"+id));
 console.log("PASS — official concert collection canonical URLs, monthly research leads and dated Hostel Cafe cards");
}
