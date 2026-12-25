"use strict";
const assert=require("node:assert/strict");
const program=require("../program");
const now=new Date("2026-12-14T12:00:00-08:00");
const make=(id,styles,more={})=>({
 id,title:"Bill "+id,venue:"Venue "+id,category:"Music",musicStyles:styles,eventFormat:"live",
 startsAt:"2026-12-18T19:00:00-08:00",startTimeKind:"show",sourceCheckedAt:"2026-12-09",
 url:"https://example.invalid/"+id,sources:[{kind:"organizer",url:"https://example.invalid/"+id}],
 artwork:{url:"https://example.invalid/"+id+".jpg",sourceUrl:"https://example.invalid/"+id,origin:"official-event-page",usageApproved:true},...more
});
assert.deepEqual(program.weekBounds(now),["2026-12-14","2026-12-20"]);
assert.deepEqual(program.weekBounds(new Date("2026-12-21T07:59:00Z")),["2026-12-14","2026-12-20"]);
const rows=[make("metal",["Metal"]),make("punk",["Punk"]),make("hardcore",["Hardcore"]),make("goth",["Goth"]),make("jazz",["Jazz"]),make("rock",["Rock"]),make("noise",["Noise & experimental"]),
 make("blocked",["Metal"],{statusReview:"Unknown"}),make("stale",["Metal"],{sourceCheckedAt:"2026-11-01"}),make("noart",["Metal"],{artwork:null}),
 make("dj",["Metal"],{eventFormat:"dj"}),make("canceled",["Metal"],{status:"EventCancelled"}),make("old",["Metal"],{startsAt:"2026-12-13T19:00:00-08:00"})];
let chosen=program.selectFeatured(rows,now);
assert.equal(chosen.length,5);
assert.equal(chosen.filter(e=>e.musicStyles.some(t=>["Metal","Punk","Hardcore","Goth"].includes(t))).length,4);
assert(!chosen.some(e=>["blocked","stale","noart","dj","canceled","old","jazz","rock"].includes(e.id)));
assert.deepEqual(chosen,program.selectFeatured([...rows].reverse(),now));
assert.equal(program.selectFeatured(rows,new Date("2026-12-19T12:00:00-08:00")).length,0);
// Genre comes first; preferred/alias venues win within the same genre.
const preferred=make("preferred",["Metal"],{venue:"Coffin Club"});
const newVenue=make("new",["Metal"],{venue:"New independent room"});
const secondary=make("secondary",["Metal"],{venue:"No Fun"});
const preferredBroad=make("preferred-broad",["Jazz"],{venue:"Black Water"});
const preferredAdjacent=make("preferred-adjacent",["Noise & experimental"],{venue:"Black Water"});
assert.deepEqual(program.selectFeatured([preferredBroad,secondary,newVenue,preferredAdjacent,preferred],now).map(e=>e.id),
 ["preferred","new","secondary","preferred-adjacent"]);
assert.equal(program.featureVenue(preferred).id,program.featureVenue({...preferred,venue:"The Coffin Club"}).id);
assert.equal(program.featureVenue(newVenue).group,"unregistered");
assert.deepEqual(program.featuredFailures(preferredBroad,now),["editorial-review"]);
const dance=make("goth-dance",["Goth & darkwave"],{eventFormat:"dj",eventTypes:["DJ sets"],venue:"The Coffin Club"});
const reviewed={...dance,tagReview:{title:dance.title,venue:dance.venue,date:dance.startsAt.slice(0,10),eventUrl:dance.url,url:dance.url,basis:"Original dated organizer program",types:["DJ sets"],styles:dance.musicStyles}};
assert.deepEqual(program.featuredFailures(reviewed,now),[]);
for(const changed of [{title:"Changed bill"},{tagReview:{...reviewed.tagReview,date:"2026-12-19"}},{tagReview:{...reviewed.tagReview,url:"https://example.invalid/other"}},{tagReview:{...reviewed.tagReview,styles:["Goth & darkwave","Pop"]}},{eventTypes:["Karaoke"]}]){
 assert(program.featuredFailures({...reviewed,...changed},now).length);
}
assert(program.featuredFailures({...reviewed,artwork:null},now).includes("artwork-review"));
const submitted={...newVenue,discovery:{method:"submitted"}};
assert.deepEqual(program.featuredFailures(submitted,now),program.featuredFailures(newVenue,now));
assert(program.featuredFailures({...submitted,sources:[]},now).includes("original-source"));
const requested=program.prepare([make("auto-black-water-2026-12-18-b020152f227a",[],{venue:"Black Water",startsAt:"2026-12-18T00:00:00-08:00",url:"https://bar.blackwaterpdx.com/"})])[0];
assert.equal(requested.startsAt,"2026-12-18T19:00:00-08:00");
assert.equal(requested.startTimeKind,"listed");
assert(requested.artwork.url.includes("fg9vm5yq9yrm3ywau4lj.jpg"));
assert.equal(program.selectFeatured([requested,...rows],now)[0].id,requested.id);

const yobId="auto-revolution-hall-2026-12-17-30c067f000a2";
const yobUrl="https://www.etix.com/ticket/p/50454498/yob-portland-revolution-hall";
const yob=make(yobId,[],{
 title:"YOB",venue:"Revolution Hall",category:"Unclassified",eventFormat:"unverified",startTimeKind:"listed",
 startsAt:"2026-12-17T20:00:00-08:00",sourceCheckedAt:"2026-11-15",url:yobUrl,
 sources:[{kind:"organizer",url:yobUrl,checkedAt:"2026-11-15"}]
});
const wizzerd=make("auto-twilight-2026-12-17-0e8fa286da6f",["Metal"],{startsAt:"2026-12-17T19:00:00-08:00"});
const nasalrod=make("auto-mississippi-polaris-2026-12-18-2e5d18953a3c",["Punk"],{venue:"Mississippi Studios"});
const curated=program.prepare([nasalrod,yob,requested,wizzerd,...rows]);
const featured=program.selectFeatured(curated,now);
assert.equal(featured.length,5);
assert.deepEqual(featured.slice(0,4).map(e=>e.id),[requested.id,wizzerd.id,yobId,nasalrod.id]);
assert.deepEqual(featured[2].musicStyles,["Metal"]);
assert.equal(featured[2].subtitle,"With Wayfarer");
assert.equal(featured[2].doorsAt,"2026-12-17T19:00:00-08:00");
assert.equal(featured[2].startTimeKind,"show");
assert.deepEqual(featured[2].musicLineup.map(({artistId,provider,albumId})=>[artistId,provider,albumId]),[
 ["yob-eugene","bandcamp","3416817803"],
 ["wayfarer-denver","bandcamp","4154533619"]
]);
assert(!program.selectFeatured(curated,new Date("2026-12-17T20:01:00-08:00")).some(e=>e.id===yobId));
assert(!program.selectFeatured(program.prepare([{...yob,eventStatus:"cancelled"}]),now).length);
assert.equal(program.prepare([{...yob,startsAt:"2026-12-18T20:00:00-08:00"}])[0].startTimeKind,"listed");
const calendarUrl="https://www.google.com/calendar/event?eid=example";
const starday=make("starday",[],{venue:"Starday Tavern",url:calendarUrl,discovery:{sourceId:"starday-tavern"}});
assert.deepEqual(program.listingDestination(starday),{url:"https://stardaytavern.com/",label:"Venue calendar"});
assert.equal(starday.url,calendarUrl);
assert.deepEqual(program.listingDestination(starday,"https://stardaytavern.com/special"),{url:"https://stardaytavern.com/special",label:"Official listing"});
assert.equal(program.listingDestination({...starday,venue:"Another venue"}).url,calendarUrl);
assert.equal(program.listingDestination({...starday,url:"https://www.google.com.evil.invalid/calendar/event?eid=example"}).label,"Official listing");
const flyerUrl="https://www.treetix.com/templates/highwatermark/images/events/2026-12-26-204966-1000019487.png";
const hwm=make("auto-high-water-2026-12-26-5a7a8812c07a",[],{title:"DJ Autism Kitty",venue:"High Water Mark Lounge",
 startsAt:"2026-12-26T19:00:00-08:00",url:"https://www.treetix.com/event/204966/highwatermark",
 sourceEventId:204966,sourceCalendar:"highwatermark",sourceArtworkUrl:flyerUrl,artwork:undefined});
const withFlyer=program.prepare([hwm])[0];
assert.equal(withFlyer.artwork.url,flyerUrl);
assert.equal(withFlyer.artwork.sourceUrl,hwm.url);
assert.equal(withFlyer.artwork.usageApproved,null);
assert.equal(withFlyer.sourceCheckedAt,hwm.sourceCheckedAt);
assert.equal(program.prepare([{...hwm,title:"Another event"}])[0].artwork,undefined);
assert.equal(program.prepare([{...hwm,sourceArtworkUrl:"https://www.treetix.com/changed.png"}])[0].artwork,undefined);
assert.deepEqual(program.prepare([{...hwm,artwork:{usageApproved:false}}])[0].artwork,{usageApproved:false});
console.log("PASS — weekly selection, ordered editorial picks, featured artist recordings, source evidence and expiration");

// Exact reviewed holiday conflict: raw evidence remains, only the old occurrence is hidden.
const deerHoliday={
  "id": "auto-starday-tavern-2026-12-24-b6b74622aeef",
  "title": "Deer Lodge",
  "subtitle": "Source-discovered venue event · details need review",
  "category": "Unclassified",
  "tags": [
    "Category needs review",
    "Time needs confirmation",
    "Format needs confirmation"
  ],
  "musicStyles": [],
  "eventFormat": "unverified",
  "classificationEvidence": "No verified event type or genre",
  "startTimeKind": "listed",
  "startsAt": "2026-12-24T17:30:00-08:00",
  "endsAt": null,
  "venue": "Starday Tavern",
  "address": "6517 SE Foster Rd, Portland, OR 97206",
  "neighborhood": "Foster-Powell",
  "price": "See organizer for current admission",
  "free": null,
  "age": "Not published",
  "description": "Automatically discovered from a primary venue or promoter listing. Original Starday public Google calendar publishes the event start and timezone; verify whether this is doors or showtime Original venue calendar entry; lineup, genre, doors/show distinction and original event status require editorial verification",
  "source": "Starday Tavern",
  "url": "https://www.google.com/calendar/event?eid=NG8wMG9vODU5ZTdyZzg2YWJyamZkZHFtbWJfMjAyNjEyMjVUMDEzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn",
  "icon": "◇",
  "sourceCheckedAt": "2026-10-24",
  "verificationMethod": "Automated venue data; editorial date, time, event type and cancellation verification required",
  "sourceCategories": [],
  "sources": [
    {
      "name": "Starday Tavern",
      "url": "https://www.google.com/calendar/event?eid=NG8wMG9vODU5ZTdyZzg2YWJyamZkZHFtbWJfMjAyNjEyMjVUMDEzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn",
      "kind": "organizer",
      "checkedAt": "2026-10-24",
      "originalCategories": []
    },
    {
      "name": "Starday Tavern",
      "url": "https://stardaytavern.com/",
      "kind": "organizer",
      "checkedAt": "2026-12-21",
      "originalCategories": []
    }
  ],
  "addedIn": "auto-discovery-2026-10-24",
  "discovery": {
    "sourceId": "starday-tavern",
    "method": "primary-source-collection"
  },
  "statusReview": "Status unconfirmed — this earlier listing is absent from Starday’s current published calendar checked December 21. Check with the venue before making plans."
};
const elvisHoliday={
  "id": "review-starday-tavern-2026-12-24-01cd1a57e852",
  "title": "Elvis' Christmas Eve Special!",
  "subtitle": "Event details need review",
  "category": "Unclassified",
  "tags": [
    "Category needs review",
    "Time needs confirmation"
  ],
  "musicStyles": [],
  "eventFormat": "unverified",
  "startTimeKind": "listed",
  "startsAt": "2026-12-24T17:30:00-08:00",
  "endsAt": "2026-12-24T19:30:00-08:00",
  "venue": "Starday Tavern",
  "address": "6517 SE Foster Rd, Portland, OR 97206",
  "neighborhood": "Foster-Powell",
  "price": "See organizer for current admission",
  "free": null,
  "age": "Not published",
  "description": "The current official calendar lists this event from 5:30 to 7:30 PM; performer identity and format not specified.",
  "source": "Starday Tavern",
  "url": "https://www.google.com/calendar/event?eid=MWN1ZDNuanBqdGVqcmNzb3BkMjVzaG5xMW4gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw",
  "icon": "◇",
  "sourceCheckedAt": "2026-12-21",
  "verificationMethod": "Editorially rechecked dated original venue/promoter listing; specific details documented below.",
  "sources": [
    {
      "name": "Starday Tavern",
      "url": "https://www.google.com/calendar/event?eid=MWN1ZDNuanBqdGVqcmNzb3BkMjVzaG5xMW4gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw",
      "kind": "organizer",
      "checkedAt": "2026-12-21",
      "originalCategories": []
    }
  ],
  "addedIn": "review-2026-12-21-holiday-coverage",
  "sourceCategories": [],
  "classificationEvidence": "The current official calendar lists this event from 5:30 to 7:30 PM; performer identity and format not specified.",
  "classificationSourceUrl": "https://www.google.com/calendar/event?eid=MWN1ZDNuanBqdGVqcmNzb3BkMjVzaG5xMW4gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw"
};
assert.deepEqual(program.prepare([deerHoliday,elvisHoliday]).map(e=>e.id),[elvisHoliday.id]);
assert.equal(program.prepare([{...deerHoliday,sourceCheckedAt:"2026-12-24",statusReview:undefined}]).length,1);
assert.equal(program.prepare([{...deerHoliday,id:"another-occurrence",startsAt:"2026-11-26T17:30:00-08:00"}]).length,1);
assert.equal(program.prepare([{...deerHoliday,venue:"Different venue"}]).length,1);
