"use strict";
const assert=require("node:assert/strict");
const {coverage,proposeRechecks,recheckReview}=require("../scripts/featured-coverage");
const program=require("../program");
const sources=require("../discovery/sources.json").sources;
const today="2026-12-21",now=new Date("2026-12-21T19:00:00Z");
const make=(srcId,id,url,extra={})=>{
 const src=sources.find(s=>s.id===srcId),venue=src.venue||"Mississippi Studios";
 return {id,title:"Original distinct bill "+id,venue,address:src.addresses?.[venue]||src.address,source:src.name,
  url,sources:[{kind:"organizer",url,checkedAt:"2026-11-04"}],sourceCheckedAt:"2026-11-04",
  category:"Music",musicStyles:["Metal"],eventFormat:"live",startTimeKind:"listed",
  startsAt:"2026-12-23T20:00:00-08:00",endsAt:null,price:"$20",age:"21+",
  tags:["Metal"],artwork:{url:"https://example.invalid/image.jpg",sourceUrl:url,origin:"official-event-page",usageApproved:true},
  discovery:{sourceId:srcId,method:"primary-source-collection"},...extra};
};
const old=make("jack-london-revue","one","https://www.jacklondonrevue.com/tm-event/a-distinct-bill/");
const observed=e=>({event:{...e,sourceCheckedAt:today,sources:e.sources.map(s=>({...s,checkedAt:today})),
 discovery:{...e.discovery,verifiedOriginalShowTime:true}}});
const propose=(rows,found)=>proposeRechecks(rows,found,{today,now,sources});
let c=coverage([old],now);
assert.equal(c.current.shortfall,5);
assert.deepEqual(c.current.blockers[0].failures,["source-recheck"]);
const r=propose([old],[observed(old)]);
assert.equal(r.proposals.length,1);
assert.equal(r.events[0].sourceCheckedAt,today);
assert.equal(r.events[0].startsAt,old.startsAt);
assert.equal(r.events[0].price,old.price);
assert.deepEqual(r.events[0].musicStyles,old.musicStyles);
assert.equal(r.events[0].sources[0].checkedAt,today);
assert(recheckReview(r).includes(old.url));
assert.equal(propose(r.events,[observed(old)]).proposals.length,0,"No refresh churn when current evidence is sufficient");
c=coverage(r.events,now);
assert.equal(c.current.shortfall,4);
assert.deepEqual(c.current.selected.map(e=>e.id),program.selectFeatured(program.prepare(r.events),now).map(e=>e.id));
const bad=(change)=>assert.equal(propose([old],[{event:{...observed(old).event,...change}}]).proposals.length,0);
bad({title:"Another bill"});bad({id:"different"});bad({address:"Elsewhere"});
bad({startsAt:"2026-12-23T19:00:00-08:00"});bad({status:"canceled"});
bad({sourceCheckedAt:"2026-12-20"});bad({startTimeKind:"date-only"});
bad({discovery:old.discovery});bad({sources:[]});
assert.equal(propose([old],[observed(old),observed(old)]).proposals.length,0);
assert.equal(propose([old],[observed(old),{hold:"schedule disagreement",url:old.url}]).proposals.length,0);
assert.equal(propose([old,{...old,id:"other"}],[observed(old)]).proposals.length,0);
assert.equal(propose([{...old,statusReview:"unconfirmed"}],[observed(old)]).proposals.length,0);
assert.equal(propose([{...old,artwork:null}],[observed(old)]).proposals.length,0,"Freshness alone cannot invent artwork");
assert.equal(propose([{...old,eventFormat:"dj"}],[observed(old)]).proposals.length,0);
const next=make("jack-london-revue","next","https://www.jacklondonrevue.com/tm-event/next-bill/",{startsAt:"2026-12-31T20:00:00-08:00"});
assert.equal(coverage([next],now).next.shortfall,5);
assert.equal(propose([next],[observed(next)]).proposals.length,1);
const expiry={...next,sourceCheckedAt:"2026-12-15"};
assert.equal(coverage([expiry],now).next.expiryRisks.length,1,"Monday-ready evidence may expire before its show");
assert.equal(propose([expiry],[observed(expiry)]).proposals.length,1);
for(const [id,url] of [
 ["the-off-beat","https://calendar.friendsofnoise.org/shows/a-distinct-bill-december-23-2026-123456"],
 ["turn-turn-turn","https://app.opendate.io/e/a-distinct-bill-december-23-2026-123456"],
 ["showdown","https://www.showdownpdx.com/tm-event/a-distinct-bill/"]
]){
 const extra=make(id,id,url);
 assert.equal(propose([extra],[observed(extra)]).proposals.length,1,id+" exact official event recheck");
 assert.equal(propose([extra],[{event:{...observed(extra).event,discovery:extra.discovery}}]).proposals.length,0);
}
const fwiw=make("alberta-street-pub","auto-alberta-street-pub-2026-12-22-f6cb9aae5a00","https://www.albertastreetpub.com/music/2026/12/22/fwiw",{
 title:"FWIW",startsAt:"2026-12-22T19:00:00-08:00",musicStyles:[],category:"Unclassified",eventFormat:"unverified"
});
const cully=program.prepare([fwiw])[0];
assert.equal(cully.title,"Cully Crossroads");
assert.equal(cully.id,fwiw.id);
assert.equal(cully.url,fwiw.url);
assert.equal(cully.startTimeKind,"listed");
assert.equal(cully.eventFormat,"unverified");
assert.equal(cully.artwork,undefined);
assert.equal(program.prepare([{...fwiw,sourceCheckedAt:"2026-12-22"}])[0].title,"FWIW");
const good=make("alberta-street-pub","auto-alberta-street-pub-2026-12-21-e62c07123865","https://www.albertastreetpub.com/music/2026/12/21/good-in-the-hood",{
 title:"GOOD IN THE HOOD",startsAt:"2026-12-21T19:00:00-08:00"
});
const unresolved=program.prepare([good])[0];
assert.match(unresolved.statusReview,/Status unconfirmed/);
assert.equal(unresolved.sourceCheckedAt,good.sourceCheckedAt);
assert(!unresolved.eventStatus);
assert.equal(program.prepare([{...good,sourceCheckedAt:"2026-12-21"}])[0].statusReview,undefined);
const current=coverage([old,next],now);
assert.deepEqual([current.current.start,current.next.start],["2026-12-21","2026-12-28"]);
const broad=make("jack-london-revue","broad","https://www.jacklondonrevue.com/tm-event/broad/",{musicStyles:["Jazz"],tags:["Jazz"],sourceCheckedAt:today});
const broadReport=coverage([broad],now).current;
assert.equal(broadReport.selected.length,0);
assert.equal(broadReport.blockers.length,0);
assert.equal(broadReport.editorialOptions.length,1);
assert.equal(broadReport.editorialOptions[0].editorialTier,"broader");
console.log("PASS — shared feature selection gates, next-Monday preflight, expiry risks, original-source freshness and ambiguity guards");

// Owner-approved priority is reusable by verified artist identity, not by
// title/name resemblance, popularity, venue, or raw injected priority flags.
const tags=require("../listing-tags"),fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
const records=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
const high=records.find(e=>e.id==="auto-roseland-2026-12-30-e9b883896dc5");
const week=new Date("2026-12-28T15:00:00Z"),preparedHigh=program.prepare([high])[0];
assert.equal(program.priorityArtists(preparedHigh)[0].artistId,"high-on-fire");
assert.equal(program.priorityArtists(preparedHigh)[0].sceneProfile.formedIn,"Oakland, California");
assert.equal(program.priorityArtists(preparedHigh)[0].sceneProfile.portlandRelationship,"documented-member-connection");
const nyeId="the-coffin-club-new-years-eve-ball-2026-12-31";
const bloodyId="high-limit-room-bloody-new-year-s-eve-2026-12-31",showdownId="auto-showdown-2026-12-31-bc329fec9475",kentonId="review-kenton-club-2026-12-31-new-years-brawl";
const prepared=program.prepare(records);
const chosen=program.selectFeatured(prepared,week);
assert.equal(chosen.length,5);
assert.deepEqual(chosen.map(e=>e.id),[nyeId,bloodyId,showdownId,kentonId,high.id],"Four exact owner-picked NYE occurrences and standing High on Fire fill the week");
assert.equal(program.selectFeatured(prepared.filter(e=>![nyeId,bloodyId,showdownId,kentonId].includes(e.id)),week)[0].id,high.id,"Standing artist outranks ordinary genre/venue ranking without the explicit occurrence overrides");
const bloody=prepared.find(e=>e.id===bloodyId),showdown=prepared.find(e=>e.id===showdownId),kenton=prepared.find(e=>e.id===kentonId);
assert.deepEqual(program.featuredFailures(kenton,week),[]);
assert.equal(kenton.startTimeKind,"listed");
assert.equal(kenton.artwork.sourceUrl,kenton.url);
assert.equal(kenton.artwork.usageApproved,null);
const rawKenton=records.find(e=>e.id===kentonId);
for(const changed of [{title:"Different bill"},{url:"https://example.invalid/changed"},{sources:[]},{statusReview:"Unconfirmed"},{sourceCheckedAt:"2026-12-29"}])
 assert(!program.prepare([{...rawKenton,...changed}])[0].artwork);
assert.deepEqual(program.prepare([{...rawKenton,artwork:{usageApproved:false}}])[0].artwork,{usageApproved:false});
assert.deepEqual(program.featuredFailures(bloody,week),[]);
assert.deepEqual(program.featuredFailures(showdown,week),[]);
assert.equal(showdown.eventFormat,"unverified","No claim about Dreckig's exact set format");
for(const exact of [bloody,showdown,kenton]){
 assert(program.featureOverride(exact));
 for(const changed of [{id:"copy"},{title:"Changed bill"},{venue:"Different room"},{url:"https://example.invalid/changed"},{startsAt:"2027-01-01T21:00:00-08:00"}])
  assert(!program.featureOverride({...exact,...changed}));
 for(const changed of [{sourceCheckedAt:"2026-11-01"},{statusReview:"Unconfirmed"},{status:"canceled"},{artwork:null},{sources:[]},{musicStyles:[]}])
  assert(program.featuredFailures({...exact,...changed},week).length);
 assert(!program.selectFeatured([exact],new Date("2027-01-01T07:00:00Z")).length);
}
assert(program.featuredFailures({...bloody,sources:bloody.sources.filter(s=>s.url!=="https://highlimitroompdx.com/shows/")},week).includes("original-source"));
assert(program.featuredFailures({...bloody,sources:bloody.sources.map(s=>({...s,checkedAt:"2026-11-01"}))},week).includes("original-source"));
assert(program.featuredFailures({...showdown,id:"different-goth-crossover"},week).includes("dj-format-review"));
assert(program.featuredFailures({...showdown,tagReview:{...showdown.tagReview,styles:[...showdown.tagReview.styles,"Pop"]}},week).includes("dj-format-review"));
assert(program.selectFeatured(program.prepare(records),new Date("2026-12-30T19:00:00Z")).some(e=>e.id===high.id));
const future=make("jack-london-revue","verified-future-hof","https://www.jacklondonrevue.com/tm-event/future-high-on-fire/",{
 title:"Future performance",startsAt:"2026-12-31T20:00:00-08:00",sourceCheckedAt:today,category:"Music",
 sourcePerformers:[{name:"High on Fire",urls:["https://highonfire.bandcamp.com/"]}]
});
assert.equal(program.priorityArtists(program.prepare([future])[0])[0].artistId,"high-on-fire");
const ordinary=Array.from({length:7},(_,i)=>make("jack-london-revue","ordinary-"+i,"https://www.jacklondonrevue.com/tm-event/ordinary-"+i+"/",{startsAt:"2026-12-31T20:00:00-08:00",sourceCheckedAt:today}));
assert.equal(program.selectFeatured(program.prepare([...ordinary,future]),week)[0].id,future.id);
const nameOnly={...future,title:"High On Fire",sourcePerformers:[{name:"High on Fire",urls:[]}],featuredPriority:{level:"standing"}};
assert.equal(program.priorityArtists(program.prepare([nameOnly])[0]).length,0);
assert.equal(coverage([nameOnly],week).current.priorityIdentityLeads[0].leads[0],"High on Fire");
assert.equal(program.priorityArtists({...preparedHigh,id:"copy"}).length,0);
assert.equal(program.priorityArtists({...preparedHigh,title:"Another act"}).length,0);
assert.equal(program.priorityArtists({...preparedHigh,startsAt:"2027-01-02T19:50:00-08:00"}).length,0);
assert.equal(program.priorityArtists({...future,sourcePerformers:[{name:"High on Fire",urls:["https://other-band.example/"]}]}).length,0);
for(const unsafe of [
 {...future,sourceCheckedAt:"2026-11-01"},
 {...future,status:"canceled"},
 {...future,artwork:null},
 {...future,sources:[]},
 {...future,endsAt:null,startsAt:"2026-12-25T20:00:00-08:00"}
])assert.equal(program.selectFeatured(program.prepare([unsafe]),week).length,0);
assert(coverage([{...future,artwork:null}],week).current.priorityOmissions[0].reason.includes("artwork-review"));
const overflow=Array.from({length:6},(_,i)=>({...future,id:"priority-"+i,title:"Different bill "+i,url:"https://example.invalid/event/"+i,sources:[{kind:"organizer",url:"https://example.invalid/event/"+i,checkedAt:today}],artwork:{...future.artwork,sourceUrl:"https://example.invalid/event/"+i}}));
const overflowReport=coverage(overflow,week).current;
assert.equal(overflowReport.selected.length,5);
assert.equal(overflowReport.priorityOmissions.length,1);
assert.match(overflowReport.priorityOmissions[0].reason,/capacity/);
console.log("PASS — standing artist identity, future reuse, same-name holds, hard eligibility gates, and priority overflow");
