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

// Christmas Day public program: canonical canceled records are retained in raw data,
// excluded from public event consumers; confirmed shows and uncertainty stay eligible.
const tagsApi=require("../listing-tags");
const christmasCanceled=[{"id":"auto-starday-tavern-2026-12-25-fb02c47dac2d","title":"Heather Christie & The Starlettes","subtitle":"Source-discovered venue event · details need review","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","classificationEvidence":"No verified event type or genre","startTimeKind":"listed","startsAt":"2026-12-25T18:00:00-08:00","endsAt":null,"venue":"Starday Tavern","address":"6517 SE Foster Rd, Portland, OR 97206","neighborhood":"Foster-Powell","price":"See organizer for current admission","free":null,"age":"Not published","description":"Automatically discovered from a primary venue or promoter listing. Original Starday public Google calendar publishes the event start and timezone; verify whether this is doors or showtime Original venue calendar entry; lineup, genre, doors/show distinction and original event status require editorial verification","source":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=OW92ZzFmMHJwM3ExbXJjYTJhZmFtdGRjb2NfMjAyNjEyMjZUMDIwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","icon":"◇","sourceCheckedAt":"2026-10-24","verificationMethod":"Automated venue data; editorial date, time, event type and cancellation verification required","sourceCategories":[],"sources":[{"name":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=OW92ZzFmMHJwM3ExbXJjYTJhZmFtdGRjb2NfMjAyNjEyMjZUMDIwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","kind":"organizer","checkedAt":"2026-10-24","originalCategories":[]},{"name":"Starday Tavern","url":"https://stardaytavern.com/","kind":"organizer","checkedAt":"2026-12-21","originalCategories":[]}],"addedIn":"auto-discovery-2026-10-24","discovery":{"sourceId":"starday-tavern","method":"primary-source-collection"},"statusReview":"Venue closed December 25 — the current official calendar explicitly states CLOSED FOR CHRISTMAS; this earlier event is not taking place at Starday as listed.","eventStatus":"canceled"},{"id":"auto-starday-tavern-2026-12-25-571306d2fd10","title":"Country Side Ride","subtitle":"Source-discovered venue event · details need review","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","classificationEvidence":"No verified event type or genre","startTimeKind":"listed","startsAt":"2026-12-25T21:00:00-08:00","endsAt":null,"venue":"Starday Tavern","address":"6517 SE Foster Rd, Portland, OR 97206","neighborhood":"Foster-Powell","price":"See organizer for current admission","free":null,"age":"Not published","description":"Automatically discovered from a primary venue or promoter listing. Original Starday public Google calendar publishes the event start and timezone; verify whether this is doors or showtime Original venue calendar entry; lineup, genre, doors/show distinction and original event status require editorial verification","source":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=MzVmajJxa2w1a2FxamExcHYxNjRjYmN0cDJfMjAyNjEyMjZUMDUwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","icon":"◇","sourceCheckedAt":"2026-10-24","verificationMethod":"Automated venue data; editorial date, time, event type and cancellation verification required","sourceCategories":[],"sources":[{"name":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=MzVmajJxa2w1a2FxamExcHYxNjRjYmN0cDJfMjAyNjEyMjZUMDUwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","kind":"organizer","checkedAt":"2026-10-24","originalCategories":[]},{"name":"Starday Tavern","url":"https://stardaytavern.com/","kind":"organizer","checkedAt":"2026-12-21","originalCategories":[]}],"addedIn":"auto-discovery-2026-10-24","discovery":{"sourceId":"starday-tavern","method":"primary-source-collection"},"statusReview":"Venue closed December 25 — the current official calendar explicitly states CLOSED FOR CHRISTMAS; this earlier event is not taking place at Starday as listed.","eventStatus":"canceled"}];
const christmasActive=[{"id":"auto-alberta-rose-theatre-2026-12-25-e2b918b90d12","title":"STREAMING ONLINE: White Album Xmas 2026 – Christmas Day Broadcast","subtitle":"Original venue listing · showtime verified","category":"Unclassified","tags":["Category needs review","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","classificationEvidence":"No verified event type or genre","startTimeKind":"show","startsAt":"2026-12-25T19:00:00-08:00","endsAt":null,"venue":"Alberta Rose Theatre","address":"3000 NE Alberta Street, Portland, OR 97211","neighborhood":"Concordia","price":"See organizer for current admission","free":null,"age":"Not published","description":"Automatically discovered from a primary venue or promoter listing. Original Alberta Rose dated calendar month/year, weekday, exact room and separately labeled SHOW time; doors not substituted. Original theatre calendar; music style and format require event-specific editorial assessment.","source":"Alberta Rose Theatre","url":"https://albertarosetheatre.com/event/streaming-online-white-album-xmas-2026-christmas-day-broadcast/alberta-rose-theatre/portland-oregon/","icon":"◇","sourceCheckedAt":"2026-12-08","verificationMethod":"SHOWS trusted original calendar plus independent schedule checks","sourceCategories":[],"sources":[{"name":"Alberta Rose Theatre","url":"https://albertarosetheatre.com/event/streaming-online-white-album-xmas-2026-christmas-day-broadcast/alberta-rose-theatre/portland-oregon/","kind":"organizer","checkedAt":"2026-12-08","originalCategories":[]}],"addedIn":"auto-discovery-2026-12-08","discovery":{"sourceId":"alberta-rose-theatre","method":"primary-source-collection","verifiedOriginalShowTime":true},"trustPublication":{"policyVersion":1,"mode":"trusted-original-addition","sourceId":"alberta-rose-theatre"}},{"id":"auto-jack-london-revue-2026-12-25-4a68019cb761","title":"Silent Night, Naughty Night - Holiday Burlesque","subtitle":"Original venue listing · showtime verified","category":"Performance","tags":["Source-listed Performance","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","classificationEvidence":"Event-specific source wording","startTimeKind":"show","startsAt":"2026-12-25T20:00:00-08:00","endsAt":null,"venue":"Jack London Revue","address":"529 SW 4th Ave, Portland, OR 97204","neighborhood":"Downtown","price":"See organizer for current admission","free":null,"age":"Not published","description":"Automatically discovered from a primary venue or promoter listing. Original JLR event detail verifies full date, venue and showtime separately from doors; the date and clocks match the first-party roster. Original venue event: Doors: 7pm Show: 8pm 21+ Santa's resting so now we indulge! After you've finished your holiday festivities join us for a night of burlesque and cabaret entertainment NOT intended for the whole family Featuring an array of entertaining ecdysiasts and enchanti","source":"Jack London Revue","url":"https://www.jacklondonrevue.com/tm-event/silent-night-naughty-night-holiday-burlesque/","icon":"◇","sourceCheckedAt":"2026-11-18","verificationMethod":"SHOWS trusted original calendar plus independent schedule checks","sourceCategories":[],"sources":[{"name":"Jack London Revue","url":"https://www.jacklondonrevue.com/tm-event/silent-night-naughty-night-holiday-burlesque/","kind":"organizer","checkedAt":"2026-11-18","originalCategories":[]}],"addedIn":"auto-discovery-2026-11-18","discovery":{"sourceId":"jack-london-revue","method":"primary-source-collection","verifiedOriginalShowTime":true},"trustPublication":{"policyVersion":1,"mode":"trusted-original-addition","sourceId":"jack-london-revue"}},{"id":"auto-coffin-club-2026-12-25-ee0abcdfcf34","title":"GOTHMAS","subtitle":"Music","category":"Music","tags":["Music","Time needs confirmation"],"musicStyles":["Goth & darkwave","Industrial & EBM"],"eventFormat":"dj","classificationEvidence":"Original dated Coffin Club VenuePilot description identifies DJ lineup and explicitly names these music styles.","startTimeKind":"listed","startsAt":"2026-12-25T22:00:00-08:00","endsAt":null,"venue":"The Coffin Club","address":"421 SE Grand Ave, Portland, OR","neighborhood":"Central Eastside","price":"See organizer for current admission","free":null,"age":"Not published","description":"Automatically discovered from a primary venue or promoter listing. VenuePilot official announced-event API startTime; editorial show/doors confirmation required Official public event page verified; ticket and door admission details need review. Haunt the dancefloor with your chosen family DJ Sinead spinning darkwave goth and industrial 10- the witching hour Dress to kill - join us for a black Christmas","source":"The Coffin Club","url":"https://tickets.venuepilot.com/e/gothmas-2026-12-25-the-coffin-portland-89c94d","icon":"◇","sourceCheckedAt":"2026-12-21","verificationMethod":"Editorially rechecked dated original venue/promoter listing; specific details documented below.","sourceCategories":[],"sources":[{"name":"The Coffin Club","url":"https://tickets.venuepilot.com/e/gothmas-2026-12-25-the-coffin-portland-89c94d","kind":"organizer","checkedAt":"2026-12-21","originalCategories":[]}],"artwork":{"url":"https://s3.amazonaws.com/files.venuepilot.com/attachments/thumb_1c0a2c3f2e20b4daaf46644231fce95dae5f48ff8d32711cb8644d2d08e43c44.jpg","sourceUrl":"https://tickets.venuepilot.com/e/gothmas-2026-12-25-the-coffin-portland-89c94d","origin":"official-event-page","credit":"gothmas2_IN.jpg","usageApproved":null},"sourceEventId":"208617","sourceCalendar":"venuepilot-3434","addedIn":"auto-discovery-2026-12-15","discovery":{"sourceId":"coffin-club","method":"primary-source-collection"},"classificationSourceUrl":"https://tickets.venuepilot.com/e/gothmas-2026-12-25-the-coffin-portland-89c94d","sourcePerformers":[{"name":"DJ Sinead","urls":[]}]},{"id":"auto-dantes-2026-12-25-0bb698dfaf1a","title":"HOTWAX disco~glam~metal~punk~hiphop","subtitle":"Source-discovered venue event · details need review","category":"Music","tags":["Source-listed Music","Source-mentioned Metal","Source-mentioned Punk","Source-mentioned Hip-hop & rap","Source-mentioned Funk & disco","Time needs confirmation","Format needs confirmation"],"musicStyles":["Metal","Punk","Hip-hop & rap","Funk & disco"],"eventFormat":"unverified","classificationEvidence":"Event-specific source genre wording","startTimeKind":"listed","startsAt":"2026-12-25T23:55:00-08:00","endsAt":null,"venue":"Dante's","address":"350 W Burnside St, Portland, OR 97209","neighborhood":"Old Town","price":"See organizer for current admission","free":null,"age":"Not published","description":"Automatically discovered from a primary venue or promoter listing. Primary Dante's event detail explicitly specifies showtime and Pacific date Official Dante's event detail listing; show type, performance time and cancellation status remain subject to editorial review","source":"Dante's","url":"https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop/","icon":"♫","sourceCheckedAt":"2026-11-29","verificationMethod":"Automated venue data; editorial date, time, event type and cancellation verification required","sourceCategories":[],"sources":[{"name":"Dante's","url":"https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop/","kind":"organizer","checkedAt":"2026-11-29","originalCategories":[]}],"artwork":{"url":"https://i.ticketweb.com/i/00/13/50/81/33_Original.jpg?v=10","sourceUrl":"https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop/","origin":"official-event-page","credit":"Official event page","usageApproved":null},"addedIn":"auto-discovery-2026-11-29","discovery":{"sourceId":"dantes","method":"primary-source-collection"}}];
const rawChristmas=[...christmasCanceled,...christmasActive];
assert.equal(christmasCanceled.length,2);
assert.deepEqual(program.prepare(rawChristmas).filter(tagsApi.eligible).map(e=>e.id),christmasActive.map(e=>e.id));
assert.equal(rawChristmas.length,6);
for(const status of ["canceled","cancelled","EventCancelled","https://schema.org/EventCancelled"]){
 assert.equal(tagsApi.eligible(make("canceled-status",[],{eventStatus:status})),false);
 assert.equal(program.prepare([make("canceled-status",[],{status})]).filter(tagsApi.eligible).length,0);
}
assert.equal(program.prepare([make("uncertain",[],{statusReview:"Status unconfirmed"})]).length,1);
assert.equal(tagsApi.eligible(make("closure-notice",[],{title:"CLOSED FOR CHRISTMAS"})),false);
const paintFight={"id":"auto-high-water-2026-12-27-d706d74caf6a","title":"Paint Fight! - Wrastle in the Castle","subtitle":"Source-discovered venue event · details need review","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","classificationEvidence":"No verified event type or genre","startTimeKind":"listed","startsAt":"2026-12-27T19:00:00-08:00","endsAt":null,"venue":"High Water Mark Lounge","address":"6800 NE Martin Luther King Jr Blvd, Portland, OR 97211","neighborhood":"Woodlawn","price":"See organizer for current admission","free":null,"age":"Not published","description":"Automatically discovered from a primary venue or promoter listing. TreeTix published an event start clock; doors versus performance time still requires confirmation. ","source":"High Water Mark","url":"https://www.treetix.com/event/204956/highwatermark","icon":"◇","sourceCheckedAt":"2026-11-07","verificationMethod":"Automated venue data; editorial date, time, event type and cancellation verification required","sourceCategories":[],"sources":[{"name":"High Water Mark","url":"https://www.treetix.com/event/204956/highwatermark","kind":"organizer","checkedAt":"2026-11-07","originalCategories":[]}],"sourceArtworkUrl":"https://www.treetix.com/templates/highwatermark/images/events/2026-12-27-204956-Paint-Fight-12.26-Wrastle-in-the-Castle-Flyer-2026.jpg","sourceEventId":204956,"sourceCalendar":"highwatermark","addedIn":"auto-discovery-2026-11-07","discovery":{"sourceId":"high-water","method":"primary-source-collection"}};
const repairedPaint=program.prepare([paintFight])[0];
assert.equal(repairedPaint.artwork.sourceUrl,"https://www.eventbrite.com/e/paint-fight-pdx-wrasle-in-the-castle-championship-tickets-1995331512266");
assert.equal(repairedPaint.artwork.usageApproved,null);
assert.equal(repairedPaint.category,"Arts & DIY");
assert.equal(repairedPaint.startTimeKind,"show");
assert.equal(repairedPaint.doorsAt,"2026-12-27T18:30:00-08:00");
assert.equal(repairedPaint.endsAt,"2026-12-27T21:30:00-08:00");
assert.equal(repairedPaint.free,true);
assert.equal(repairedPaint.age,"21+");
assert(!repairedPaint.eventTypes.includes("Music"));
assert.equal(program.prepare([{...paintFight,sourceCheckedAt:"2026-12-26"}])[0].artwork,undefined);
assert.equal(program.prepare([{...paintFight,startsAt:"2026-12-28T19:00:00-08:00"}])[0].artwork,undefined);
assert.equal(program.prepare([{...paintFight,eventStatus:"canceled"}]).filter(tagsApi.eligible).length,0);

// December 27 original calendar recheck: stale recurring rows are not useful
// active listings, but the confirmed 7 PM bill survives and renewed evidence wins.
const stardaySundayHeld=[{"id":"auto-starday-tavern-2026-12-27-0268457e9af4","title":"El Sobrente & The Remainders","subtitle":"Source-discovered venue event · details need review","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","classificationEvidence":"No verified event type or genre","startTimeKind":"listed","startsAt":"2026-12-27T17:30:00-08:00","endsAt":null,"venue":"Starday Tavern","address":"6517 SE Foster Rd, Portland, OR 97206","neighborhood":"Foster-Powell","price":"See organizer for current admission","free":null,"age":"Not published","description":"Automatically discovered from a primary venue or promoter listing. Original Starday public Google calendar publishes the event start and timezone; verify whether this is doors or showtime Original venue calendar entry; lineup, genre, doors/show distinction and original event status require editorial verification","source":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=NWsybnNzaTQya2gzcDEzcjF2MXZzNjIzMWVfMjAyNjEyMjhUMDEzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","icon":"◇","sourceCheckedAt":"2026-10-24","verificationMethod":"Automated venue data; editorial date, time, event type and cancellation verification required","sourceCategories":[],"sources":[{"name":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=NWsybnNzaTQya2gzcDEzcjF2MXZzNjIzMWVfMjAyNjEyMjhUMDEzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","kind":"organizer","checkedAt":"2026-10-24","originalCategories":[]},{"name":"Starday Tavern","url":"https://stardaytavern.com/","kind":"organizer","checkedAt":"2026-12-21","originalCategories":[]}],"addedIn":"auto-discovery-2026-10-24","discovery":{"sourceId":"starday-tavern","method":"primary-source-collection"},"statusReview":"Status unconfirmed — this earlier listing is absent from Starday’s current published calendar checked December 21. Check with the venue before making plans."},{"id":"auto-starday-tavern-2026-12-27-7be0fb74805a","title":"Stankaroke","subtitle":"Source-discovered venue event · details need review","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","classificationEvidence":"No verified event type or genre","startTimeKind":"listed","startsAt":"2026-12-27T21:00:00-08:00","endsAt":null,"venue":"Starday Tavern","address":"6517 SE Foster Rd, Portland, OR 97206","neighborhood":"Foster-Powell","price":"See organizer for current admission","free":null,"age":"Not published","description":"Automatically discovered from a primary venue or promoter listing. Original Starday public Google calendar publishes the event start and timezone; verify whether this is doors or showtime Original venue calendar entry; lineup, genre, doors/show distinction and original event status require editorial verification","source":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=N2ZvN2kxZWloN3ZtaW5tZjdkMm80YTF0dWhfMjAyNjEyMjhUMDUwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","icon":"◇","sourceCheckedAt":"2026-10-24","verificationMethod":"Automated venue data; editorial date, time, event type and cancellation verification required","sourceCategories":[],"sources":[{"name":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=N2ZvN2kxZWloN3ZtaW5tZjdkMm80YTF0dWhfMjAyNjEyMjhUMDUwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","kind":"organizer","checkedAt":"2026-10-24","originalCategories":[]},{"name":"Starday Tavern","url":"https://stardaytavern.com/","kind":"organizer","checkedAt":"2026-12-21","originalCategories":[]}],"addedIn":"auto-discovery-2026-10-24","discovery":{"sourceId":"starday-tavern","method":"primary-source-collection"},"statusReview":"Status unconfirmed — this earlier listing is absent from Starday’s current published calendar checked December 21. Check with the venue before making plans."}];
const stardaySundayConfirmed={"id":"auto-starday-tavern-2026-12-27-a1c64a5d7675","title":"El Sobrante & The Remainders + Los Duendes Malos","subtitle":"Music","category":"Music","tags":["Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","classificationEvidence":"Original dated venue calendar identifies a band bill; individual genres and format still unverified.","startTimeKind":"listed","startsAt":"2026-12-27T19:00:00-08:00","endsAt":"2026-12-27T21:00:00-08:00","venue":"Starday Tavern","address":"6517 SE Foster Rd, Portland, OR 97206","neighborhood":"Foster-Powell","price":"See organizer for current admission","free":null,"age":"Not published","description":"Current original venue calendar lists El Sobrante & The Remainders + Los Duendes Malos. Listed event start and calendar end; performance/doors distinction not published.","source":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=dWkyZ2J0Z3NubjZramxhNGs1Z2Z2Z3M1ajRfMjAyNjEyMjhUMDMwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","icon":"◇","sourceCheckedAt":"2026-12-21","verificationMethod":"Editorially rechecked dated original venue/promoter listing; specific details documented below.","sourceCategories":[],"sources":[{"name":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=dWkyZ2J0Z3NubjZramxhNGs1Z2Z2Z3M1ajRfMjAyNjEyMjhUMDMwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","kind":"organizer","checkedAt":"2026-12-21","originalCategories":[]}],"addedIn":"auto-discovery-2026-12-04","discovery":{"sourceId":"starday-tavern","method":"primary-source-collection"},"classificationSourceUrl":"https://www.google.com/calendar/event?eid=dWkyZ2J0Z3NubjZramxhNGs1Z2Z2Z3M1ajRfMjAyNjEyMjhUMDMwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","sourcePerformers":[{"name":"El Sobrante & The Remainders","urls":[]},{"name":"Los Duendes Malos","urls":[]}]};
assert.deepEqual(program.prepare([...stardaySundayHeld,stardaySundayConfirmed]).map(e=>e.id),[stardaySundayConfirmed.id]);
for(const row of stardaySundayHeld){
 assert.equal(program.prepare([{...row,sourceCheckedAt:"2026-12-25",statusReview:undefined}]).length,1);
 assert.equal(program.prepare([{...row,startsAt:"2027-01-03T17:30:00-08:00"}]).length,1);
 assert.equal(program.prepare([{...row,venue:"Different venue"}]).length,1);
}

const fakeDustUrl="https://res.cloudinary.com/gksbz5nt/image/upload/v1797223734/subvert/vabgbvs1jkkswv5as1as.jpg";
const fakeDust=make("pdx-subvert-6b1f75a21a000ff53db909bd",["Hardcore","Punk"],{
 title:"Fake Dust / Level / Verdant Force / Zero Sanity",venue:"Black Water",startsAt:"2027-01-02T20:00:00-08:00",
 sourceCheckedAt:"2026-12-14",url:fakeDustUrl,sources:[{kind:"organizer",url:fakeDustUrl,checkedAt:"2027-01-02"}],
 artwork:{url:fakeDustUrl,sourceUrl:"https://subvert.blackwaterpdx.com/",origin:"official-venue-calendar",usageApproved:null}
});
const saturday=new Date("2027-01-02T12:00:00-08:00");
assert.equal(program.featureOverride(fakeDust),true);
assert.deepEqual(program.selectFeatured([fakeDust],saturday).map(e=>e.id),[fakeDust.id]);
assert(!program.featureOverride({...fakeDust,title:"Changed lineup"}));
assert(!program.selectFeatured([{...fakeDust,artwork:{...fakeDust.artwork,usageApproved:false}}],saturday).length);
assert(!program.selectFeatured([{...fakeDust,eventStatus:"canceled"}],saturday).length);
assert(!program.selectFeatured([fakeDust],new Date("2027-01-03T12:00:00-08:00")).length);

assert(program.featuredFailures({...fakeDust,sources:[{kind:"organizer",url:fakeDustUrl,checkedAt:"2026-12-14"}]},saturday).includes("source-recheck"));
