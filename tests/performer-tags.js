"use strict";
const assert = require("node:assert/strict");
const {performerTags,collect} = require("../scripts/collect-performer-tags");
const {coverage} = require("../scripts/report-tag-coverage");
const event = {id:"test",title:"Headliner, Support",startsAt:"2026-12-12T19:00:00-08:00",category:"Unclassified",
  url:"https://www.treetix.com/event/123456/highwatermark",venue:"High Water Mark Lounge",tags:[]};
const page = '<title>Headliner, Support - Saturday, December 12, 2026 at High Water Mark Lounge (Portland)</title>';
function card(name, terms) {
  return '<div class="grid-cell-box mobile-pad"><p class="event-header text-center">'+name+'</p>'+
    '<p class="text-center text-balance">Portland, Oregon<br>'+terms+'</p>'+
    '<p class="PerformerLink text-center"><a href="https://support.bandcamp.com/">Artist</a></p></div>';
}
const html = page + card("Support","punk, post-punk, portland") + card("Unrelated","jazz");
assert.deepEqual(performerTags(html,event).map(a=>[a.name,a.styles]),[["Support",["Punk","Post-punk"]]]);
for (const changed of [html.replace("December 12","December 13"),html.replace("Mark Lounge","Other Venue"),
  html.replace("Headliner, Support -","Another bill -"), html.replace("punk, post-punk, portland","Portland")])
  assert.deepEqual(performerTags(changed,event),[]);
(async () => {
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
