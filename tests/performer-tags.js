"use strict";
const assert = require("node:assert/strict");
const {performerTags,performerEvidence,collect} = require("../scripts/collect-performer-tags");
const {coverage} = require("../scripts/report-tag-coverage");
// Reviewed December 18 occurrences: source identity is exact, including the
// date, room, bill title and original source URL. A changed bill is re-reviewed.
const reviewedTags = require("../listing-tags");
const program = require("../program");
const reviewedOccurrence = (id,title,venue,startsAt,url) => ({id,title,venue,startsAt,url,category:"Unclassified",tags:[],musicStyles:[],eventFormat:"unverified",sourceCheckedAt:"2026-12-18"});
const nightCreatures = reviewedOccurrence("auto-coffin-club-2026-12-23-369e4655b1a5","NIGHT CREATURES","The Coffin Club","2026-12-23T22:00:00-08:00","https://tickets.venuepilot.com/e/night-creatures-2026-12-23-the-coffin-portland-85d804");
assert.deepEqual(reviewedTags.apply(nightCreatures).musicStyles,["Goth & darkwave","Industrial & EBM","Post-punk"]);
assert(reviewedTags.apply(nightCreatures).eventTypes.includes("DJ sets"));
for(const changed of [{title:"New bill"},{venue:"Other Room"},{startsAt:"2026-12-24T22:00:00-08:00"},{url:"https://example.org/new"}]){
  assert.deepEqual(reviewedTags.apply({...nightCreatures,...changed}).musicStyles,[]);
}
const buddy = reviewedOccurrence("auto-turn-turn-turn-2026-12-19-ed5bbdbcd0f6","Buddy Wynkoop + The Neon Prairie Dogs + Black Shelton","Turn! Turn! Turn!","2026-12-19T20:00:00-08:00","https://app.opendate.io/e/buddy-wynkoop-the-neon-prairie-dogs-black-shelton-december-19-2026-814224");
assert.deepEqual(reviewedTags.apply(buddy).musicStyles,["Punk","Country"]);
const sagal = reviewedOccurrence("auto-revolution-hall-2026-12-21-5527a62d0366","An Evening with Peter Sagal - Host of Wait Wait Don't Tell me","Revolution Hall","2026-12-21T20:00:00-08:00","https://www.etix.com/ticket/p/58804940/an-evening-with-peter-sagal-host-of-wait-wait-dont-tell-me-portland-revolution-hall");
const [movedSagal] = program.prepare([sagal]);
assert.equal(movedSagal.startsAt,"2027-04-11T20:00:00-07:00");
assert.equal(movedSagal.doorsAt,"2027-04-11T19:00:00-07:00");
assert.equal(movedSagal.id,sagal.id);
assert.equal(program.prepare([{...sagal,title:"Another event"}])[0].startsAt,sagal.startsAt);
assert.equal(program.prepare([{...sagal,sourceCheckedAt:"2026-12-19"}])[0].startsAt,sagal.startsAt);
const destination = {...sagal,id:"future-destination",startsAt:movedSagal.startsAt};
assert.deepEqual(program.prepare([sagal,destination]).map(e=>e.id),[destination.id]);
assert.equal(program.resolveId(sagal.id,[sagal,destination]),destination.id);
const nightBefore = reviewedOccurrence("auto-coffin-club-2026-12-24-92e744026f44","The Night Before","The Coffin Club","2026-12-24T22:00:00-08:00","https://tickets.venuepilot.com/e/the-night-before-2026-12-24-the-coffin-portland-d1ffd9");
// The former closure and current official party listing share the provider
// permalink identifier. An outdated aggregator is not cancellation evidence.
const [currentParty] = program.prepare([nightBefore]);
assert.equal(currentParty.eventStatus,undefined);
assert.equal(currentParty.statusReview,undefined);
assert.equal(currentParty.startsAt,nightBefore.startsAt);
assert.equal(currentParty.url,nightBefore.url);
assert.equal(currentParty.sourceCheckedAt,nightBefore.sourceCheckedAt);
// A future source-backed cancellation is not overridden by the correction.
const cancelledParty = {...nightBefore,eventStatus:"cancelled",statusReview:"Organizer confirms cancellation"};
assert.deepEqual(program.prepare([cancelledParty]),[],"A confirmed cancellation remains excluded rather than revived by a correction");
assert.equal(cancelledParty.eventStatus,"cancelled");
assert.equal(cancelledParty.statusReview,"Organizer confirms cancellation");
const event = {id:"test",title:"Headliner, Support",startsAt:"2026-12-12T19:00:00-08:00",category:"Unclassified",
  url:"https://www.treetix.com/event/123456/highwatermark",venue:"High Water Mark Lounge",tags:[]};
const page = '<title>Headliner, Support - Saturday, December 12, 2026 at High Water Mark Lounge (Portland)</title>';
function card(name, terms) {
  return '<div class="grid-cell-box mobile-pad"><p class="event-header text-center">'+name+'</p>'+
    '<p class="text-center text-balance">Portland, Oregon<br>'+terms+'</p>'+
    '<p class="PerformerLink text-center"><a href="https://support.bandcamp.com/">Artist</a></p></div>';
}
const html = page + card("Support","punk, post-punk, portland") + card("Unrelated","jazz");
const embed = '<iframe src="https://bandcamp.com/EmbeddedPlayer/track=1234567/size=large/"><a href="https://support.bandcamp.com/track/release">Release</a></iframe>';
const recordingCard=page+card("Support","unknown term").replace("</div>",embed+"</div>");
assert.equal(performerTags(recordingCard,event).length,0);
assert.equal(performerEvidence(recordingCard,event)[0].recording.trackId,"1234567");
assert.equal(performerEvidence(recordingCard.replace("https://support.bandcamp.com/track/release","https://wrong.bandcamp.com/track/release"),event)[0].recording,undefined);
assert.equal(performerEvidence(recordingCard.replace("track=1234567","album=1234567"),event)[0].recording,undefined);
assert.deepEqual(performerTags(html,event).map(a=>[a.name,a.styles]),[["Support",["Punk","Post-punk"]]]);
for (const changed of [html.replace("December 12","December 13"),html.replace("Mark Lounge","Other Venue"),
  html.replace("Headliner, Support -","Another bill -"), html.replace("punk, post-punk, portland","Portland")])
  assert.deepEqual(performerTags(changed,event),[]);
(async () => {
  const linkOnly = [{...event}];
  assert.equal((await collect(linkOnly,"2026-12-06",async()=>recordingCard)).changed,1);
  assert.equal(linkOnly[0].category,"Unclassified");
  assert.equal(linkOnly[0].performerLinks[0].recording.trackId,"1234567");
  assert.equal((await collect(linkOnly,"2026-12-06",async()=>recordingCard)).changed,0);
  const listings = [{...event,classificationSourceUrl:"https://example.org/reviewed-bill",classificationEvidence:"Earlier review"}];
  assert.equal((await collect(listings,"2026-12-06",async()=>html)).changed,1);
  assert.equal((await collect(listings,"2026-12-06",async()=>html)).changed,0);
  assert.equal(listings[0].classificationSourceUrl,"https://example.org/reviewed-bill");
  assert.equal(listings[0].classificationEvidence,"Earlier review");
  assert.equal(coverage(listings,"2026-12-06").withStyle,1);
  assert.equal(coverage([event],"2026-12-06").missing.length,1);
  assert.equal(coverage([{...event,category:"Music"}],"2026-12-06").needStyle.length,1);
  const promoter={...event,id:"promoter",url:"https://www.treetix.com/event/234567/soundcontrol"};
  const excluded=[
    {...promoter,id:"different-venue",venue:"Other Venue"},
    {...promoter,id:"different-calendar",url:"https://www.treetix.com/event/234567/otherpromoter"},
    {...promoter,id:"wrong-host",url:"https://example.org/event/234567/soundcontrol"}
  ];
  const promoterListings=[promoter,...excluded];
  let requests=0;
  const promoterResult=await collect(promoterListings,"2026-12-06",async url=>{
    requests++;assert.equal(url,promoter.url);return page+card("Support","metalcore, technical death metal, sludge metal, powerviolence");
  });
  assert.equal(requests,1);
  assert.equal(promoterResult.changed,1);
  assert.deepEqual(promoter.musicStyles,["Metal","Hardcore"]);
  assert(excluded.every(e=>!e.performerTags));
  assert.equal((await collect(promoterListings,"2026-12-06",async()=>html)).changed,0);
  const karaoke = coverage([{...event,category:"Karaoke"}],"2026-12-06");
  assert.equal(karaoke.withInterest,1);
  assert.equal(karaoke.needStyle.length,0);
  console.log("PASS — artist provenance, identity checks, idempotent collection and discovery coverage.");
})().catch(e=>{console.error(e);process.exitCode=1;});
