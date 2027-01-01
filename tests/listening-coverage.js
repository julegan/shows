"use strict";
const assert=require("node:assert/strict");
const program=require("../program");
const {coverage,report}=require("../scripts/report-listening-coverage");
const {reviewedArtistIdentities,reviewedListeningBill}=require("../listing-tags");
// The immutable canonical snapshot is replayed by many historical assertions.
// Cache identical inputs only; mutated/synthetic fixtures use the normal paths.
const {createHash}=require("node:crypto");
const replayCache=new Map();
function replay(snapshot,from){
 const key=from+":"+createHash("sha256").update(JSON.stringify(snapshot)).digest("hex");
 if(!replayCache.has(key)) replayCache.set(key,from==="prepared"?program.prepare(snapshot):coverage(snapshot,from));
 return replayCache.get(key);
}
const make=(id,more={})=>({
 id,title:"Example artist",venue:"Original venue",category:"Music",eventFormat:"live",musicStyles:[],
 startsAt:"2026-12-21T20:00:00-08:00",sourceCheckedAt:"2026-12-20",
 url:"https://example.org/"+id,sources:[{kind:"organizer",url:"https://example.org/"+id}],...more
});
const original=make("one",{title:"Sample DJ",eventFormat:"dj",performerLinks:[{
 name:"Sample DJ",url:"https://sample-dj.bandcamp.com/",sourceUrl:"https://example.org/one",
 recording:{url:"https://sample-dj.bandcamp.com/track/release",release:"Release",trackId:"1234567",checkedAt:"2026-12-20",evidenceUrl:"https://example.org/one"}
}]});
const future=make("two",{title:"Sample DJ",eventFormat:"dj",startsAt:"2026-12-28T20:00:00-08:00",sourcePerformers:[{
 name:"Sample DJ",urls:["https://sample-dj.bandcamp.com/"]
}]});
const namesake=make("namesake",{title:"Sample DJ",sourcePerformers:[{name:"Sample DJ",urls:["https://another-dj.bandcamp.com/"]}]});
const noIdentity=make("unknown",{sourcePerformers:[{name:"Sample DJ",urls:[]}]});
const linkOnly=make("link",{sourcePerformers:[{name:"Other Act",urls:["https://other-act.bandcamp.com/"]}]});
const known=make("known",{title:"Wizzerd",sourcePerformers:[{name:"Wizzerd",urls:["https://wizzerd.bandcamp.com/album/wizzerd"]}]});
const wrong=make("wrong",{sourcePerformers:[{name:"Wrong artist",urls:["https://wizzerd.bandcamp.com/album/wizzerd"]}]});
const noSource=make("nosource",{sourcePerformers:[{name:"Other Act",urls:["https://other-act.bandcamp.com/"]}],sources:[]});
const spoof=make("spoof",{sourcePerformers:[{name:"Other Act",urls:["https://other-act.bandcamp.com.example.org/"]}]});
const all=[original,future,namesake,noIdentity,linkOnly,known,wrong,noSource,spoof];
const map=new Map(program.prepare(all).map(e=>[e.id,e]));
assert.equal(program.selectFeatured([...map.values()],new Date("2026-12-21T10:00:00-08:00")).length,0);
assert.deepEqual(program.playerType(map.get("one").musicLineup[0]),["track","1234567"]);
assert.equal(map.get("two").musicLineup[0].artistId,map.get("one").musicLineup[0].artistId);
assert.deepEqual(program.playerType(map.get("two").musicLineup[0]),["track","1234567"]);
assert.equal(map.get("two").musicLineup[0].evidenceUrl,original.url);
assert.equal(program.playerType(map.get("namesake").musicLineup[0]),null);
assert.equal(program.playerType(map.get("link").musicLineup[0]),null);
assert.deepEqual(program.playerType(map.get("known").musicLineup[0]),["album","11605405"]);
for(const id of ["unknown","wrong","nosource","spoof"]) assert(!map.get(id).musicLineup?.length,id);
const changed={...original,url:"https://example.org/changed",sources:[{kind:"organizer",url:"https://example.org/changed"}]};
assert(!program.prepare([changed])[0].musicLineup?.length);
assert.equal(program.playerType({provider:"bandcamp",url:"https://sample-dj.bandcamp.com/",trackId:"123"}),null);
assert.equal(program.playerType({provider:"bandcamp",url:"https://sample-dj.bandcamp.com/track/release",trackId:"123",albumId:"123"}),null);
const happy=make("auto-turn-turn-turn-2026-12-20-c91700a3d805",{
 title:"Junkface + Happy Sad Face (LA) + Sweet Treats",venue:"Turn! Turn! Turn!",startsAt:"2026-12-20T20:00:00-08:00",
 url:"https://app.opendate.io/e/junkface-happy-sad-face-la-sweet-treats-december-20-2026-816331"
});
assert.deepEqual(reviewedArtistIdentities(happy).map(a=>a.artistId),["junkface-pdx","happy-sad-face-la","sweet-treats-pdx"]);
assert.deepEqual(program.prepare([happy])[0].musicLineup.map(a=>[a.name,...program.playerType(a)]),[
 ["Junkface","album","2844154991"],["Happy Sad Face","album","2227805249"],["Sweet Treats","album","426568097"]
]);
assert.equal(coverage([happy],"2026-12-20").p0Resolved,true);
for (const change of [{title:"Other bill"},{url:"https://example.org/changed"},{venue:"Other venue"},{startsAt:"2026-12-21T20:00:00-08:00"}]) {
 assert.equal(reviewedListeningBill({...happy,...change}),null);
 assert(!program.prepare([{...happy,...change}])[0].musicLineup?.length);
}
const lead=coverage([make("lead",{title:"First + Second + Third"})],"2026-12-20");
assert.deepEqual(lead.events[0].acts.map(a=>a.name),["First","Second","Third"]);
assert.equal(lead.p0ReviewComplete,false);
// Title-only comma lists are research candidates, not matched identities.
// A known link for one artist must not hide support acts on an unreviewed bill.
const comma=make("comma-bill",{title:"12/23 Ant Kash, King E.D.O, Drew Dru, BBN Bosko, Burbya, Tai$hoku, Cask3tt Ashden Rain, Bxbymarr",
 startsAt:"2026-12-23T19:00:00-08:00",performerLinks:[{name:"King E.D.O",url:"https://kingedo.bandcamp.com/",sourceUrl:"https://example.org/comma-bill"}]});
const commaAudit=coverage([comma],"2026-12-21").events[0];
assert.equal(commaAudit.priority,"P1");
assert.equal(commaAudit.playable.length,1);
assert.deepEqual(commaAudit.unreviewedNames.map(a=>a.name),["Ant Kash","Drew Dru","BBN Bosko","Burbya","Tai$hoku","Cask3tt Ashden Rain","Bxbymarr"]);
assert(commaAudit.rosterUnverified);
assert.equal(commaAudit.acts.length,8);
const offBeat=make("auto-the-off-beat-2026-12-23-60192b76e1b8",{
 title:comma.title,venue:"The Off Beat",startsAt:comma.startsAt,
 url:"https://calendar.friendsofnoise.org/shows/12-23-ant-kash-king-e-d-o-drew-dru-bbn-bosko-burbya-tai-hoku-cask3tt-ashden-rain-bxbymarr-december-23-2026-798630"});
const king=program.prepare([offBeat])[0].musicLineup;
assert.equal(king.length,1);
assert.deepEqual(program.playerType(king[0]),["album","1566294976"]);
assert.equal(king[0].url,"https://kingedo.bandcamp.com/album/lucifer-in-heaven-god-in-hell");
const offBeatAudit=coverage([offBeat],"2026-12-21").events[0];
assert.equal(offBeatAudit.acts.length,8);
assert.equal(offBeatAudit.actionableEmbeds.length,0);
assert.equal(offBeatAudit.acts.filter(a=>a.status==="searched-unverified").length,6);
assert.equal(offBeatAudit.acts.find(a=>a.name==="Cask3tt Ashden Rain").status,"identity-hold");
assert(offBeatAudit.rosterUnverified);
assert(!program.prepare([{...offBeat,title:"Changed bill"}])[0].musicLineup?.length);
const futureKing=make("future-king",{title:"King E.D.O",sourcePerformers:[{name:"King E.D.O",urls:["https://kingedo.bandcamp.com/"]}]});
assert.deepEqual(program.playerType(program.prepare([futureKing])[0].musicLineup[0]),["album","1566294976"]);
const wrongKing=make("wrong-king",{title:"King E.D.O",sourcePerformers:[{name:"King E.D.O",urls:["https://unrelated-king.bandcamp.com/"]}]});
assert(!program.prepare([wrongKing])[0].musicLineup?.some(a=>program.playerType(a)));
assert.equal(reviewedArtistIdentities({...happy,title:"Different bill"}).length,0);
const audit=coverage(all,"2026-12-20");
assert.equal(audit.totals.occurrences,9);
assert.equal(audit.totals.withPlayer,3);
assert.equal(audit.totals.withBandcamp,5);
assert.equal(audit.distinctPlayableArtists,2);
assert.equal(audit.windows.P2.withPlayer,1);
assert.deepEqual(audit.embedPunchList.map(a=>[a.name,a.url,a.sourceOnly]),[["Other Act","https://other-act.bandcamp.com",true],["Sample DJ","https://another-dj.bandcamp.com",true]],"Exact source-linked leads appear in research queue but remain source-only");
assert.match(report(audit),/No absence of Bandcamp/);

const danDuval=make("auto-starday-tavern-2026-12-22-72715d852167",{
 title:"Dan Duval's Free Jazz Christmas",venue:"Starday Tavern",startsAt:"2026-12-22T19:00:00-08:00",
 url:"https://www.google.com/calendar/event?eid=Mml1aG5ocGE2Nm05ZmRmNXVzcG9tcGlsMmUgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw"
});
const danAudit=coverage([danDuval],"2026-12-21");
assert.equal(danAudit.p0ReviewComplete,true);
assert.equal(danAudit.p0Resolved,false);
assert.deepEqual(danAudit.embedPunchList,[]);
assert.deepEqual(program.playerType(program.prepare([danDuval])[0].musicLineup[0]),["album","2997753334"]);
assert.equal(danAudit.events[0].acts[0].status,"player");
const malkmusUrl="https://stephenmalkmus.bandcamp.com/album/traditional-techniques";
const malkmus=make("malkmus",{title:"Stephen Malkmus",sourcePerformers:[{name:"Stephen Malkmus",urls:[malkmusUrl]}]});
const punchAudit=coverage([malkmus,{...malkmus,id:"malkmus-2",startsAt:"2026-12-22T20:00:00-08:00"}],"2026-12-21");
assert.deepEqual(punchAudit.embedPunchList.map(a=>[a.artistId,a.url,a.nearestDate,a.appearances]),[["stephen-malkmus",malkmusUrl,"2026-12-21",2]]);
assert.match(report(punchAudit),/Stephen Malkmus.*2 affected appearances/);

// Backfill uses actual published player references and verified artist profile
// links on future bills, not title/name-only guessing or new catalog requests.
const shivas=make("shivas-repeat",{title:"The Shivas",sourcePerformers:[
 {name:"The Shivas",urls:["https://theshivas.bandcamp.com/"]}
]});
const sonnam=make("sonnam-repeat",{title:"Sonnam",sourcePerformers:[
 {name:"Sonnam",urls:["https://sonnam.bandcamp.com/"]}
]});
const falseShivas=make("shivas-mismatch",{title:"The Shivas",sourcePerformers:[
 {name:"The Shivas",urls:["https://unrelated-shivas.bandcamp.com/"]}
]});
const reviewed=program.prepare([shivas,sonnam,falseShivas]);
assert.deepEqual(program.playerType(reviewed[0].musicLineup[0]),["album","1569274477"]);
assert.match(reviewed[0].musicLineup[0].evidenceUrl,/bandcampblog\.wordpress\.com/);
assert.deepEqual(program.playerType(reviewed[1].musicLineup[0]),["album","1003445088"]);
assert.equal(reviewed[1].musicLineup[0].artistId,"sonnam-pdx");
assert(!reviewed[2].musicLineup?.length);

const addedProfiles = [
  {
    "id": "stainless-pdx",
    "name": "Stainless",
    "albumId": "1976320243",
    "profile": "https://stainlesspdx.bandcamp.com/"
  },
  {
    "id": "kumo-99",
    "name": "KUMO 99",
    "albumId": "4265290945",
    "profile": "https://kumo99.bandcamp.com/"
  },
  {
    "id": "earth-tongue",
    "name": "Earth Tongue",
    "albumId": "657407619",
    "profile": "https://earthtongue.bandcamp.com/"
  }
];
for (const {id,name,albumId,profile} of addedProfiles) {
  const occurrence=make(id+"-profile",{title:name,sourcePerformers:[{name,urls:[profile]}]});
  assert.deepEqual(program.playerType(program.prepare([occurrence])[0].musicLineup[0]),["album",albumId]);
}

// December 20 second backfill: every recording is checked against its original
// release identity, including a track and shared label isolation.
const secondBatch = [
  [
    "mae-sun",
    "MAE.SUN",
    "album",
    "3604634150",
    "https://mae-sun.bandcamp.com/album/vol-3-reverence",
    "https://mae-sun.bandcamp.com/",
    true
  ],
  [
    "camp-crush-pdx",
    "Camp Crush",
    "album",
    "1365526493",
    "https://campcrush.bandcamp.com/album/up-at-night",
    "https://campcrush.bandcamp.com/",
    true
  ],
  [
    "jenny-dont-spurs",
    "Jenny Don't and the Spurs",
    "album",
    "2601963914",
    "https://jennydontandthespurs.bandcamp.com/album/live-at-the-jenny",
    "https://jennydontandthespurs.bandcamp.com/",
    true
  ],
  [
    "tesseract",
    "TesseracT",
    "album",
    "2171574409",
    "https://kscopemusic.bandcamp.com/album/portals",
    "https://kscopemusic.bandcamp.com/",
    false
  ],
  [
    "decrepit-birth",
    "Decrepit Birth",
    "album",
    "1739335610",
    "https://agoniarecords.bandcamp.com/album/axis-mundi",
    "https://agoniarecords.bandcamp.com/",
    false
  ],
  [
    "nile",
    "Nile",
    "album",
    "3707946041",
    "https://nile.bandcamp.com/album/in-their-darkened-shrines",
    "https://nile.bandcamp.com/",
    true
  ],
  [
    "brant-bjork",
    "Brant Bjork",
    "album",
    "3812639540",
    "https://heavypsychsoundsrecords.bandcamp.com/album/brant-bjork-brant-bjork",
    "https://heavypsychsoundsrecords.bandcamp.com/",
    false
  ],
  [
    "flooding-kc",
    "Flooding",
    "track",
    "902912297",
    "https://floodingks.bandcamp.com/track/this-will-all-burn",
    "https://floodingks.bandcamp.com/",
    true
  ],
  [
    "her-new-knife",
    "Her New Knife",
    "album",
    "1403817884",
    "https://hernewknife.bandcamp.com/album/chrome-is-lullaby",
    "https://hernewknife.bandcamp.com/",
    true
  ],
  [
    "fake-dust-pdx",
    "Fake Dust",
    "album",
    "3501101779",
    "https://ironlungrecords.bandcamp.com/album/decrepitizing-din-of-the-cerebral-psyopticon-lungs-320",
    "https://ironlungrecords.bandcamp.com/",
    false
  ],
  [
    "the-fur-coats-pdx",
    "The Fur Coats",
    "album",
    "153740783",
    "https://furcoats.bandcamp.com/album/mirror-gazing",
    "https://furcoats.bandcamp.com/",
    true
  ],
  [
    "nowhere-flower-pdx",
    "Nowhere Flower",
    "album",
    "2158710678",
    "https://nowhereflower.bandcamp.com/album/ruts-the-place",
    "https://nowhereflower.bandcamp.com/",
    true
  ]
];
for (const [id,name,type,num,url,profile,own] of secondBatch) {
  const check=(link)=>program.prepare([make(id+"-new",{title:name,sourcePerformers:[{name,urls:[link]}]})])[0].musicLineup || [];
  const lineup=check(url);
  assert.equal(lineup[0].artistId,id);
  assert.deepEqual(program.playerType(lineup[0]),[type,num]);
  assert(lineup[0].evidenceUrl);
  if (own) assert.deepEqual(program.playerType(check(profile)[0]),[type,num]);
  else assert(!check(profile).some(a=>program.playerType(a)),id+" shared label must not resolve");
}
{
  const event=make("pdx-subvert-6b1f75a21a000ff53db909bd",{"title": "Fake Dust / Level / Verdant Force / Zero Sanity", "venue": "Black Water", "startsAt": "2027-01-02T20:00:00-08:00", "url": "https://res.cloudinary.com/gksbz5nt/image/upload/v1797223734/subvert/vabgbvs1jkkswv5as1as.jpg"});
  assert(program.prepare([event])[0].musicLineup.some(a=>a.artistId==="fake-dust-pdx" && program.playerType(a)));
  assert(!program.prepare([{...event,title:"Changed bill"}])[0].musicLineup?.some(a=>a.artistId==="fake-dust-pdx"));
}
{
  const event=make("auto-turn-turn-turn-2026-12-31-bd7f5be03643",{"title": "Dirt Twins + The Gutters + The Fur Coats + RLLRBLL", "venue": "Turn! Turn! Turn!", "startsAt": "2026-12-31T20:30:00-08:00", "url": "https://app.opendate.io/e/dirt-twins-the-gutters-the-fur-coats-rllrbll-december-31-2026-817030"});
  assert(program.prepare([event])[0].musicLineup.some(a=>a.artistId==="the-fur-coats-pdx" && program.playerType(a)));
  assert(!program.prepare([{...event,title:"Changed bill"}])[0].musicLineup?.some(a=>a.artistId==="the-fur-coats-pdx"));
}
{
  const event=make("auto-turn-turn-turn-2026-12-26-f567046b4579",{"title": "Marcia Bassett & St Celfer + Nowhere Flower + The Tenses", "venue": "Turn! Turn! Turn!", "startsAt": "2026-12-26T20:00:00-08:00", "url": "https://app.opendate.io/e/marcia-bassett-st-celfer-nowhere-flower-the-tenses-december-26-2026-806257"});
  assert(program.prepare([event])[0].musicLineup.some(a=>a.artistId==="nowhere-flower-pdx" && program.playerType(a)));
  assert(!program.prepare([{...event,title:"Changed bill"}])[0].musicLineup?.some(a=>a.artistId==="nowhere-flower-pdx"));
}

console.log("PASS — calendar-wide albums/tracks, original performer evidence, reuse across dates, ambiguity holds, and date-first coverage");

// Frozen December 20–21 calendar: full roster-first scope, including mixed events and nonmusic exclusions.
const p0Fixtures = [
  {"id":"auto-atlantis-lounge-2026-12-20-a345625b826f","title":"Sari Isreb Quintet","venue":"Mississippi Pizza / Atlantis Lounge","url":"https://mississippipizza.com/event/sari-isreb-quintet/","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://mississippipizza.com/event/sari-isreb-quintet/"}]},
  {"id":"auto-alberta-rose-theatre-2026-12-20-880d7509c49f","title":"Stumptown Soul Holiday Spectacular — 3:00 PM show","venue":"Alberta Rose Theatre","url":"https://www.etix.com/ticket/p/41664852/stumptown-soul-holiday-spectacular-portland-alberta-rose-theatre","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.etix.com/ticket/p/41664852/stumptown-soul-holiday-spectacular-portland-alberta-rose-theatre"}]},
  {"id":"auto-alberta-rose-theatre-2026-12-20-524c313ad127","title":"Stumptown Soul Holiday Spectacular — 7:00 PM show","venue":"Alberta Rose Theatre","url":"https://www.etix.com/ticket/p/44031612/stumptown-soul-holiday-spectacular-portland-alberta-rose-theatre","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.etix.com/ticket/p/44031612/stumptown-soul-holiday-spectacular-portland-alberta-rose-theatre"}]},
  {"id":"auto-the-1905-2026-12-20-d195e097ed0b","title":"Mel Brown B3 Organ Group — 5:30 PM show","venue":"The 1905","url":"https://the1905.turntabletickets.com/shows/13303/2026-12-20","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://the1905.turntabletickets.com/shows/13303/2026-12-20"}]},
  {"id":"auto-the-1905-2026-12-20-95afa8d4e3f4","title":"Mel Brown B3 Organ Group — 7:30 PM show","venue":"The 1905","url":"https://the1905.turntabletickets.com/shows/13303/2026-12-20","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://the1905.turntabletickets.com/shows/13303/2026-12-20"}]},
  {"id":"auto-holocene-2026-12-20-c93e88590fa5","title":"Gothmas: Constant Debauchery (Depeche Mode), Kiss Me Kiss Me Kiss Me (The Cure), Precious Machinery (Siouxsie and the Banshees)","venue":"Holocene","url":"https://www.holocene.org/events/2026-12-20-gothmas-constant-debauchery-depeche-mode-kiss-me-kiss-me-kiss-me-the-cure-precio","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.holocene.org/events/2026-12-20-gothmas-constant-debauchery-depeche-mode-kiss-me-kiss-me-kiss-me-the-cure-precio"}]},
  {"id":"auto-atlantis-lounge-2026-12-20-48166ba42bb8","title":"The Occidental Tourists","venue":"Mississippi Pizza / Atlantis Lounge","url":"https://mississippipizza.com/event/the-occidental-tourists-2/","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://mississippipizza.com/event/the-occidental-tourists-2/"}]},
  {"id":"auto-the-off-beat-2026-12-20-cb442ab1dd88","title":"12/20 Larry Yes, Sandy Street Stompers, Myla King","venue":"The Off Beat","url":"https://calendar.friendsofnoise.org/shows/12-20-larry-yes-sandy-street-stompers-myla-king-december-20-2026-813889","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://calendar.friendsofnoise.org/shows/12-20-larry-yes-sandy-street-stompers-myla-king-december-20-2026-813889"}]},
  {"id":"auto-jack-london-revue-2026-12-20-f11c0ef93ca5","title":"The Sam Harris Band Performing Charlie Brown's Christmas, and more","venue":"Jack London Revue","url":"https://www.jacklondonrevue.com/tm-event/the-sam-harris-band-performing-charlie-browns-christmas-and-more/","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.jacklondonrevue.com/tm-event/the-sam-harris-band-performing-charlie-browns-christmas-and-more/"}]},
  {"id":"auto-mississippi-polaris-2026-12-20-e47b806784bb","title":"The Shivas","venue":"Mississippi Studios","url":"https://www.etix.com/ticket/p/91055154/the-shivas-portland-mississippi-studios","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.etix.com/ticket/p/91055154/the-shivas-portland-mississippi-studios"}]},
  {"id":"auto-revolution-hall-2026-12-20-f3bfc5e91945","title":"An Evening with Patterson Hood (of Drive-By Truckers)","venue":"Show Bar at Revolution Hall","url":"https://www.etix.com/ticket/p/30431441/an-evening-with-patterson-hood-of-driveby-truckers-portland-show-bar-at-revolution-hall","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.etix.com/ticket/p/30431441/an-evening-with-patterson-hood-of-driveby-truckers-portland-show-bar-at-revolution-hall"}]},
  {"id":"auto-showdown-2026-12-20-d5aa676cc898","title":"Casual Eddie","venue":"The Showdown","url":"https://www.showdownpdx.com/tm-event/casual-eddie-9/","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.showdownpdx.com/tm-event/casual-eddie-9/"}]},
  {"id":"auto-turn-turn-turn-2026-12-20-c91700a3d805","title":"Junkface + Happy Sad Face (LA) + Sweet Treats","venue":"Turn! Turn! Turn!","url":"https://app.opendate.io/e/junkface-happy-sad-face-la-sweet-treats-december-20-2026-816331","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://app.opendate.io/e/junkface-happy-sad-face-la-sweet-treats-december-20-2026-816331"}]},
  {"id":"auto-soundcontrol-pdx-2026-12-20-7e9fe44c6451","title":"Early Moods, H.O.G., Stainless","venue":"High Water Mark Lounge","url":"https://www.treetix.com/event/204929/soundcontrol","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.treetix.com/event/204929/soundcontrol"}]},
  {"id":"auto-alberta-street-pub-2026-12-20-a7832757839e","title":"SUNDAY SESSIONS PRESENTS DIVA DELUXE","venue":"Alberta Street Pub","url":"https://www.albertastreetpub.com/music/2026/12/13/sundays-featuring-madison-rose-amp-party-after-9bgwp","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.albertastreetpub.com/music/2026/12/13/sundays-featuring-madison-rose-amp-party-after-9bgwp"}]},
  {"id":"auto-coffin-club-2026-12-20-9bf3fde62978","title":"Now that's what I call goth","venue":"The Coffin Club","url":"https://tickets.venuepilot.com/e/now-that-s-what-i-call-goth-2026-12-20-the-coffin-portland-5a8e24","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://tickets.venuepilot.com/e/now-that-s-what-i-call-goth-2026-12-20-the-coffin-portland-5a8e24"}]},
  {"id":"auto-star-theater-2026-12-20-3dbbb7908a6e","title":"CHURCH OF HIVE","venue":"Star Theater","url":"https://www.startheaterportland.com/tm-event/church-of-hive-13/","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.startheaterportland.com/tm-event/church-of-hive-13/"}]},
  {"id":"auto-atlantis-lounge-2026-12-21-abf9847cd797","title":"Drunken Angel","venue":"Mississippi Pizza / Atlantis Lounge","url":"https://mississippipizza.com/event/drunken-angel/","startsAt":"2026-12-21T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://mississippipizza.com/event/drunken-angel/"}]},
  {"id":"auto-the-1905-2026-12-21-3b6a9219980a","title":"Tony Glausi Quartet — 6:30 PM show","venue":"The 1905","url":"https://the1905.turntabletickets.com/shows/13936/2026-12-21","startsAt":"2026-12-21T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://the1905.turntabletickets.com/shows/13936/2026-12-21"}]},
  {"id":"auto-the-1905-2026-12-21-0d582f536500","title":"Tony Glausi Quartet — 8:30 PM show","venue":"The 1905","url":"https://the1905.turntabletickets.com/shows/13936/2026-12-21","startsAt":"2026-12-21T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://the1905.turntabletickets.com/shows/13936/2026-12-21"}]},
  {"id":"auto-the-off-beat-2026-12-21-064fe0f81f04","title":"12/21 Rotting Carcass, Miss March, Crazy Ben","venue":"The Off Beat","url":"https://calendar.friendsofnoise.org/shows/12-21-rotting-carcass-miss-march-crazy-ben-december-21-2026-750233","startsAt":"2026-12-21T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://calendar.friendsofnoise.org/shows/12-21-rotting-carcass-miss-march-crazy-ben-december-21-2026-750233"}]},
  {"id":"auto-mississippi-polaris-2026-12-21-fbf9abe66d9d","title":"MAE.SUN 6th Annual Winter Solstice Party","venue":"Mississippi Studios","url":"https://www.etix.com/ticket/p/78436853/maesun-6th-annual-winter-solstice-party-portland-mississippi-studios","startsAt":"2026-12-21T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.etix.com/ticket/p/78436853/maesun-6th-annual-winter-solstice-party-portland-mississippi-studios"}]},
  {"id":"auto-alberta-street-pub-2026-12-20-4a108f4b5553","title":"THE OLD TIME DIAMONDS PRESENTS - The Love Wanga","venue":"Alberta Street Pub","url":"https://www.albertastreetpub.com/music/2026/12/20/the-love-wanga","startsAt":"2026-12-20T20:00:00-08:00","category":"Other","sources":[{"kind":"organizer","url":"https://www.albertastreetpub.com/music/2026/12/20/the-love-wanga"}]},
  {"id":"auto-dantes-2026-12-20-2bfdee92d892","title":"SINFERNO CABARET","venue":"Dante's","url":"https://www.danteslive.com/tm-event/sinferno-cabaret-16/","startsAt":"2026-12-20T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.danteslive.com/tm-event/sinferno-cabaret-16/"}]},
  {"id":"auto-starday-tavern-2026-12-21-3faa56515b4b","title":"Open Mic with Lucas Benoit","venue":"Starday Tavern","url":"https://www.google.com/calendar/event?eid=ZXR1aHNtZnVrZ2IxZWk4dDY3bzBoY2hkdHZfMjAyNjEyMjJUMDIzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","startsAt":"2026-12-21T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.google.com/calendar/event?eid=ZXR1aHNtZnVrZ2IxZWk4dDY3bzBoY2hkdHZfMjAyNjEyMjJUMDIzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn"}]},
  {"id":"auto-alberta-street-pub-2026-12-21-e62c07123865","title":"GOOD IN THE HOOD","venue":"Alberta Street Pub","url":"https://www.albertastreetpub.com/music/2026/12/21/good-in-the-hood","startsAt":"2026-12-21T20:00:00-08:00","category":"Other","sources":[{"kind":"organizer","url":"https://www.albertastreetpub.com/music/2026/12/21/good-in-the-hood"}]},
  {"id":"auto-showdown-2026-12-21-7aa9eab702b5","title":"Winter Solstice Celebration: Butterchurch/Smörkyrka with Scandi Dance Lessons and A Winter Song Circle","venue":"The Showdown","url":"https://www.showdownpdx.com/tm-event/winter-solstice-celebration-butterchurch-smorkyrka-with-scandi-dance-lessons-and-a-winter-song-circle/","startsAt":"2026-12-21T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.showdownpdx.com/tm-event/winter-solstice-celebration-butterchurch-smorkyrka-with-scandi-dance-lessons-and-a-winter-song-circle/"}]},
  {"id":"auto-turn-turn-turn-2026-12-21-e98141c7f8c3","title":"The Windshields (Wipers) w/ Karaoke After","venue":"Turn! Turn! Turn!","url":"https://app.opendate.io/e/the-windshields-wipers-w-karaoke-after-december-21-2026-814228","startsAt":"2026-12-21T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://app.opendate.io/e/the-windshields-wipers-w-karaoke-after-december-21-2026-814228"}]},
  {"id":"auto-dantes-2026-12-21-2e0e190ce4c9","title":"KARAOKE FROM HELL","venue":"Dante's","url":"https://www.danteslive.com/tm-event/karaoke-from-hell-120/","startsAt":"2026-12-21T20:00:00-08:00","category":"Music","sources":[{"kind":"organizer","url":"https://www.danteslive.com/tm-event/karaoke-from-hell-120/"}]},
  {"id":"moon-market-2026-12-20","title":"PDX Moon Market","venue":"Everett West","url":"https://www.pdxmoonmarket.com/","startsAt":"2026-12-20T20:00:00-08:00","category":"Other","sources":[{"kind":"organizer","url":"https://www.pdxmoonmarket.com/"}]},
  {"id":"auto-mission-theater-2026-12-20-fda1e35e4624","title":"Mission Theater History & Art Tour","venue":"Mission Theater","url":"https://www.mcmenamins.com/events/279695-mission-theater-history-art-tour","startsAt":"2026-12-20T20:00:00-08:00","category":"Other","sources":[{"kind":"organizer","url":"https://www.mcmenamins.com/events/279695-mission-theater-history-art-tour"}]},
  {"id":"auto-alberta-street-pub-2026-12-21-dd51c2d6886f","title":"Monday Night Football Hosted by Hazel Dell Hottie","venue":"Alberta Street Pub","url":"https://www.albertastreetpub.com/music/2026/10/12/comedy-amp-monday-night-football-with-hazel-dell-hottie-xz6bj-fbyfh","startsAt":"2026-12-21T20:00:00-08:00","category":"Other","sources":[{"kind":"organizer","url":"https://www.albertastreetpub.com/music/2026/10/12/comedy-amp-monday-night-football-with-hazel-dell-hottie-xz6bj-fbyfh"}]},
  {"id":"auto-no-fun-2026-12-21-51bb53eba14d","title":"Bridgetown Trivia","venue":"No Fun","url":"https://www.nofunportland.com/events/m8j6zzpkggrhr3m2wgwajbrt3k9d7s","startsAt":"2026-12-21T20:00:00-08:00","category":"Other","sources":[{"kind":"organizer","url":"https://www.nofunportland.com/events/m8j6zzpkggrhr3m2wgwajbrt3k9d7s"}]}
];
const p0Audit=coverage(p0Fixtures,"2026-12-20");
assert.equal(p0Audit.p0Scope.length,33);
assert.equal(p0Audit.p0Scope.filter(e=>e.scope==="music").length,27);
assert.equal(p0Audit.p0Scope.filter(e=>e.scope==="hold").length,2);
assert.equal(p0Audit.p0Scope.filter(e=>e.scope==="nonmusic").length,4);
assert(p0Audit.p0ReviewComplete);
assert(!p0Audit.p0Resolved);
for(const e of p0Audit.events.filter(e=>e.title.startsWith("Stumptown Soul"))) assert.equal(e.acts.length,24);
for(const e of p0Audit.events.filter(e=>e.title.startsWith("Tony Glausi Quartet"))) assert.equal(e.acts.length,4);
assert.deepEqual(p0Audit.events.find(e=>e.title==="The Shivas").playable.map(a=>a.name),["The Shivas","Bijoux Cone"]);
assert.equal(p0Audit.events.find(e=>e.title.includes("Sam Harris Band")).playable[0].name,"Ben Woodman");
assert.equal(p0Audit.events.find(e=>e.title.includes("Occidental Tourists")).playable[0].name,"Eric Stern");
assert.equal(p0Audit.events.find(e=>e.title.includes("Open Mic with Lucas Benoit")).playable[0].name,"Lucas Benoit");
assert(!p0Audit.events.some(e=>e.acts.some(a=>a.status==="player-or-link-missing")));
assert.match(report(p0Audit),/Junkface: player/);
assert.match(report(p0Audit),/Arietta Ward: player/);
assert.match(report(p0Audit),/Dan Balmer: player/);
for (const [prefix,artistId,albumId,url] of [
  ["Stumptown Soul","arietta-ward-pdx","2601081214","https://mzettasworld.bandcamp.com/album/arietta"],
  ["Mel Brown B3 Organ Group","dan-balmer-pdx","200829456","https://pjce.bandcamp.com/album/when-the-night"]
]) {
  const sets=program.prepare(p0Fixtures).filter(e=>e.title.startsWith(prefix));
  assert.equal(sets.length,2);
  for(const e of sets) {
    const act=e.musicLineup.find(a=>a.artistId===artistId);
    assert.equal(act.url,url);
    assert.deepEqual(program.playerType(act),["album",albumId]);
    assert.match(act.evidenceUrl,/orartswatch\.org/);
  }
}
// PJCE is a shared label: the label root alone must not identify Dan Balmer.
assert(!program.prepare([make("dan-label-only",{sourcePerformers:[{name:"Dan Balmer",urls:["https://pjce.bandcamp.com/"]}]} )])[0].musicLineup?.some(a=>a.artistId==="dan-balmer-pdx"));
assert.match(report(p0Audit),/DJ Owen: identity-hold/);

// December 20 owner punch-list: each distinct artist has its own verified recording.
const priorityEmbeds = [
  [
    "Stumptown Soul",
    "kris-deelane-pdx",
    "Kris Deelane",
    "Kris Deelane Sampler",
    "4238156312",
    "https://krisdeelane.bandcamp.com/album/kris-deelane-sampler-2",
    2
  ],
  [
    "Mel Brown B3 Organ Group",
    "mel-brown-b3-organ-group",
    "Mel Brown B3 Organ Group",
    "Live at the Britt Festival",
    "3909138994",
    "https://kinglouiepain.bandcamp.com/album/live-at-the-britt-festival",
    2
  ],
  [
    "The Occidental Tourists",
    "eric-stern-pdx",
    "Eric Stern",
    "Ashes of Rembetiko",
    "3826971313",
    "https://ericsternmusic.bandcamp.com/album/ashes-of-rembetiko",
    1
  ],
  [
    "Tony Glausi Quartet",
    "domo-branch",
    "Domo Branch",
    "We Are Made",
    "785377462",
    "https://domobranch.bandcamp.com/album/we-are-made",
    2
  ],
  [
    "Tony Glausi Quartet",
    "tony-glausi",
    "Tony Glausi",
    "When It All Comes Crashing Down",
    "3001841172",
    "https://tonyglausi.bandcamp.com/album/when-it-all-comes-crashing-down",
    2
  ],
  [
    "Open Mic with Lucas Benoit",
    "lucas-benoit",
    "Lucas Benoit",
    "Lucas Benoit",
    "3719738612",
    "https://lucasbenoit.bandcamp.com/album/lucas-benoit",
    1
  ]
];

const p0Prepared=program.prepare(p0Fixtures);
for (const [prefix,id,name,release,album,url,count] of priorityEmbeds) {
  const shows=p0Prepared.filter(e=>e.title.startsWith(prefix));
  assert.equal(shows.length,count,prefix);
  for(const e of shows) {
    const act=e.musicLineup.find(a=>a.artistId===id);
    assert(act,id);
    assert.equal(act.name,name);
    assert.equal(act.release,release);
    assert.equal(act.url,url);
    assert.deepEqual(program.playerType(act),["album",album]);
    assert.equal(act.checkedAt,"2026-12-20");
    if(id!=="kris-deelane-pdx") assert(act.evidenceUrl.startsWith("https://bandcamp.com/EmbeddedPlayer/album="+album+"/"));
  }
  const future=make(id+"-exact-release",{title:name,sourcePerformers:[{name,urls:[url]}]});
  assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup.find(a=>a.artistId===id)),["album",album]);
  assert(!program.prepare([make(id+"-name-only",{title:name,sourcePerformers:[{name,urls:[]} ]})])[0].musicLineup?.some(a=>a.artistId===id));
  assert.match(report(p0Audit),new RegExp(name+"(?:: player)"));
}
// Shared King Louie catalog is not interchangeable artist identity evidence.
const groupRoot=make("group-root-only",{title:"Mel Brown B3 Organ Group",sourcePerformers:[{name:"Mel Brown B3 Organ Group",urls:["https://kinglouiepain.bandcamp.com/"]}]});
assert(!program.prepare([groupRoot])[0].musicLineup?.some(a=>program.playerType(a)));
const louis=make("louis-solo",{title:"Louis Pain",sourcePerformers:[{name:"Louis Pain",urls:["https://kinglouiepain.bandcamp.com/album/its-about-time"]}]});
assert.equal(program.playerType(program.prepare([louis])[0].musicLineup[0]),null);
assert.equal(coverage([louis],"2026-12-20").events[0].acts.find(a=>a.name==="Louis Pain").status,"embed-needed");
for(const [prefix,ids] of [
  ["Mel Brown B3 Organ Group",["louis-pain-pdx"]],
  ["Tony Glausi Quartet",["randy-porter-pdx"]]
]) {
  for(const e of p0Audit.events.filter(e=>e.title.startsWith(prefix))) {
    assert.deepEqual(e.deferredEmbeds.map(a=>a.artistId).sort(),ids.sort());
    for(const id of ids) {
      assert.equal(e.acts.find(a=>a.artistId===id).status,"embed-deferred");
      assert(!e.playable.some(a=>a.artistId===id));
      assert(e.linkOnly.some(a=>a.artistId===id));
    }
  }
}
assert.equal(p0Audit.windows.P0.deferredEmbedArtistOccurrences,4);
assert.equal(p0Audit.windows.P0.actionableEmbedArtistOccurrences,0);
assert.equal(p0Audit.windows.P0.linkOnlyArtistOccurrences,4);
for(const e of p0Prepared.filter(e=>e.title.startsWith("Mel Brown B3 Organ Group"))) assert.deepEqual(program.playerType(e.musicLineup.find(a=>a.artistId==="renato-caranto-pdx")),["album","4237033375"]);
// A link-only leader cannot satisfy the occurrence-specific deferral.
const quartet=p0Fixtures.find(e=>e.title.startsWith("Tony Glausi Quartet"));
const withoutLeaderPlayer=coverage([{...quartet,musicLineup:[{artistId:"tony-glausi",name:"Tony Glausi",provider:"bandcamp",url:"https://tonyglausi.bandcamp.com/album/when-it-all-comes-crashing-down"}]}],"2026-12-20").events[0];
assert.equal(withoutLeaderPlayer.acts.find(a=>a.artistId==="randy-porter-pdx").status,"embed-needed");
assert.equal(withoutLeaderPlayer.deferredEmbeds.length,0);
assert(!p0Audit.p0Resolved); // Other incomplete rosters and identity holds remain.
assert.match(report(p0Audit),/deferred individual recordings/);


// Canonical December 21/22 repairs: the separate venue-listed patio event
// must remain in P0 scope, but never create a musical artist obligation.
const canonicalContext={window:{}};
require("node:vm").runInNewContext(require("node:fs").readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8"),canonicalContext);
const canonical=canonicalContext.window.SHOWS_EVENTS;
const byId=id=>canonical.find(e=>e.id===id);

// Owner supplied ZEKE's original Hellbender Share/Embed for the exact Dec 30 bill.
const highOnFire = byId("auto-roseland-2026-12-30-e9b883896dc5");
assert(highOnFire, "Canonical Roseland bill must exist");
const zekeRelease = "https://zekeband.bandcamp.com/album/hellbender";
const zekeEmbed = "https://bandcamp.com/EmbeddedPlayer/album=4293275129/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/";
const billLineup = program.prepare([highOnFire])[0].musicLineup;
assert.deepEqual(billLineup.map(a=>[a.artistId,...program.playerType(a)]),[
  ["high-on-fire","album","3862597882"],["zeke-seattle","album","4293275129"]
]);
const zeke = billLineup.find(a=>a.artistId==="zeke-seattle");
assert.equal(zeke.release,"Hellbender");
assert.equal(zeke.url,zekeRelease);
assert.equal(zeke.evidenceUrl,zekeEmbed);
assert.equal(zeke.checkedAt,"2026-12-22");
for(const url of ["https://zekeband.bandcamp.com/",zekeRelease,"https://houndgawd.com/pages/zeke"]){
  const event=make("future-zeke",{title:"ZEKE",startsAt:"2027-01-10T20:00:00-08:00",sourcePerformers:[{name:"Zeke",urls:[url]}]});
  const act=program.prepare([event])[0].musicLineup.find(a=>a.artistId==="zeke-seattle");
  assert.deepEqual(program.playerType(act),["album","4293275129"]);
}
for(const urls of [[],["https://unrelated-zeke.bandcamp.com/"]]){
  const event=make("other-zeke",{title:"ZEKE",sourcePerformers:[{name:"ZEKE",urls}]});
  assert(!program.prepare([event])[0].musicLineup?.some(a=>a.artistId==="zeke-seattle"||a.albumId==="4293275129"));
}

const patio=byId("auto-alberta-street-pub-2026-12-22-11897cf97a03");
const cully=byId("auto-alberta-street-pub-2026-12-22-f6cb9aae5a00");
const sagal=byId("auto-revolution-hall-2026-12-21-5527a62d0366");
const winter=byId("auto-showdown-2026-12-21-7aa9eab702b5");
const best=byId("auto-showdown-2026-12-22-82cbc6cb26dc");
assert.equal(cully.title,"Cully Crossroads");
assert.equal(patio.startsAt,cully.startsAt);
assert.notEqual(patio.url,cully.url);
assert.equal(sagal.startsAt.slice(0,10),"2027-04-11","Reschedule is in raw canonical data, not only in rendering");
const canonicalP0=coverage([patio,cully,sagal,winter,best],"2026-12-21");
assert.equal(canonicalP0.p0Scope.length,4);
assert.equal(canonicalP0.p0Scope.find(e=>e.id===patio.id).scope,"nonmusic");
assert(!canonicalP0.events.some(e=>e.id===patio.id));
for(const e of [winter,best]){
 assert.equal(e.category,"Music");assert.equal(e.eventFormat,"live");
 assert(canonicalP0.events.some(r=>r.id===e.id&&r.reviewed));
}
assert.equal(canonicalP0.p0Resolved,false,"Classification repair never proves full roster or recording coverage");

 
// December 22/23: verified link-only recordings and complete scope dispositions
// are not equivalent to resolved rosters or actual embedded players.
const dec23ReviewIds = [
  "auto-alberta-street-pub-2026-12-23-ce40741db366",
  "auto-starday-tavern-2026-12-23-633a3072d3da",
  "auto-alberta-rose-theatre-2026-12-23-7e71027fff48",
  "auto-atlantis-lounge-2026-12-23-43af7e692119",
  "auto-no-fun-2026-12-23-7cd598c24013",
  "auto-starday-tavern-2026-12-23-4d786bb9412f",
  "auto-jack-london-revue-2026-12-23-68fcf95c01d1",
  "auto-turn-turn-turn-2026-12-23-0e2444459225",
  "auto-showdown-2026-12-23-c9c52384b153",
  "auto-twilight-2026-12-23-aaef1bbc17bd",
  "auto-nova-pdx-2026-12-23-27c7b5a7a0f6",
  "auto-coffin-club-2026-12-23-369e4655b1a5"
];
const dec23ReviewRecords = dec23ReviewIds.map(byId);
assert(dec23ReviewRecords.every(Boolean));
const dec23Review = coverage(dec23ReviewRecords,"2026-12-22");
assert.equal(dec23Review.p0Scope.length,12);
assert(dec23Review.p0ReviewComplete);
assert(!dec23Review.p0Resolved);
const expectedLinkNames = [
  ["Ben Rice’s Christmas Guitar Summit",["Ben Rice","PDX Hustle"]],
  ["THE THREE DS",["Jessica Dover","John Dover","Mike Doolin"]],
  ["Whiskey Wednesday with Intermediate Two-Step Lessons and The James Sasser Quintet",["James Sasser"]]
];
const dec23Prepared=program.prepare(dec23ReviewRecords);
for(const [title,names] of expectedLinkNames) {
  const e=dec23Prepared.find(e=>e.title===title);
  const row=dec23Review.events.find(r=>r.id===e.id);
  assert.deepEqual(row.linkOnly.map(a=>a.name),names);
  assert.deepEqual(row.playable.map(a=>a.name),title==="THE THREE DS"?["The Three Ds"]:[]);
  assert.deepEqual(row.unreviewedNames,[]);
  for(const act of e.musicLineup) assert.deepEqual(program.playerType(act),act.artistId==="three-ds-pdx"?["album","2223443415"]:null);
  assert(!program.prepare([{...e,url:"https://invalid.example/changed",musicLineup:undefined}])[0].musicLineup?.length);
}
const showdownDec23=dec23Review.events.find(e=>e.title.startsWith("Whiskey Wednesday"));
assert(showdownDec23.acts.some(a=>a.name==="TK's Four Dollars Short"&&a.status==="identity-hold"),"Support added in original dated heading must appear in acceptance audit");
const jlrDec23=dec23Review.events.find(e=>e.title==="THE THREE DS");
assert(jlrDec23.rosterUnverified,"Additional unnamed full-band personnel remain held");
assert.equal(dec23Review.windows.P0.linkOnlyArtistOccurrences,6);
for(const name of ["Ben Rice","PDX Hustle","Jessica Dover","John Dover","Mike Doolin","James Sasser"]) {
  const row=dec23Review.embedPunchList.find(a=>a.name===name);
  assert(row && row.artistId && row.appearances===1 && row.url.includes("/album/"));
}
// An unrelated same-name artist does not inherit the reviewed link. A shared
// label/artist catalog root is not enough to identify the co-front vocalist.
for (const [name, url] of [["Ben Rice","https://benricemusic.bandcamp.com/"],["Jessica Dover","https://johndover.bandcamp.com/"]]) {
  const other=make("different-"+name,{title:name,sourcePerformers:[{name,urls:[url]}]});
  assert(!reviewedArtistIdentities(other).some(a=>a.name===name));
}

// Dec 31 Kenton Club: all three owner-supplied original embeds, matching
// the exact bill and correct Portland Conspire identity.
const newYearsBrawl=byId("review-kenton-club-2026-12-31-new-years-brawl");
assert(newYearsBrawl);
const brawlLineup=program.prepare([newYearsBrawl])[0].musicLineup;
assert.deepEqual(brawlLineup.map(a=>[a.artistId,program.playerType(a)]),[
  ["lab-rat-pdx",["album","2633184677"]],["conspire-pdx",["album","908239145"]],["war-hero-pdx",["album","2247715634"]]
]);
assert.equal(brawlLineup[1].url,"https://conspirepdx.bandcamp.com/album/turn-a-blind-eye-ep");
assert.equal(brawlLineup[1].release,"Turn A Blind Eye EP");
assert.equal(brawlLineup[1].evidenceUrl,"https://bandcamp.com/EmbeddedPlayer/album=908239145/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/");
for(const [id, name, url, albumId] of [["lab-rat-pdx","LAB RAT","https://labratpdx.bandcamp.com/album/lab-rat","2633184677"],["conspire-pdx","Conspire","https://conspirepdx.bandcamp.com/album/turn-a-blind-eye-ep","908239145"],["war-hero-pdx","WAR HERO","https://503-war-hero.bandcamp.com/album/war-hero","2247715634"]]){
  const act=brawlLineup.find(a=>a.artistId===id);
  assert.equal(act.url,url);
  if(albumId)assert.equal(act.evidenceUrl.startsWith("https://bandcamp.com/EmbeddedPlayer/album="+albumId+"/"),true);
  const future=make("future-"+id,{title:name,sourcePerformers:[{name,urls:[url]}]});
  assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup[0]),albumId?["album",albumId]:null);
  assert(!program.prepare([make("name-only-"+id,{title:name,sourcePerformers:[{name,urls:[]} ]})])[0].musicLineup?.some(a=>a.artistId===id));
}
const changedBrawl={...newYearsBrawl,title:"Different bill"};
assert.equal(reviewedListeningBill(changedBrawl),null);
assert.deepEqual(program.prepare([changedBrawl])[0].musicLineup.map(a=>a.artistId),["lab-rat-pdx"],"Only independently source-linked Lab Rat may survive changed bill title");
assert(!program.prepare([{...changedBrawl,sourcePerformers:[]}])[0].musicLineup?.length);
const falseConspire=make("wrong-conspire",{title:"Conspire",sourcePerformers:[{name:"Conspire",urls:["https://cityofindustry.bandcamp.com/album/conspire-conspire-conspire"]}]});
assert(!program.prepare([falseConspire])[0].musicLineup?.some(a=>a.artistId==="conspire-pdx"||a.albumId==="1786919796"));


// Artist-first research: exact source evidence allows reuse without a new
// catalog lookup. A verified link does not manufacture a player.
const researchCases=[
 ["st-celfer","St Celfer","https://stcelfer.bandcamp.com/","https://stcelfer.bandcamp.com/album/i-thought-u-thought-i"],
 ["interro-pdx","Interro","https://interro.bandcamp.com/","https://interro.bandcamp.com/track/phantom-fears-demo"],
 ["etta-dean-pdx","Etta Dean","https://www.instagram.com/ettatheghost/","https://ettadean.bandcamp.com/album/confessions-of-a-witch"],
 ["sad-horse-pdx","Sad Horse","https://sadhorse.bandcamp.com/","https://sadhorse.bandcamp.com/album/greatest-hits"],
 ["bridge-city-sinners","Bridge City Sinners","https://bridgecitysinners.bandcamp.com/","https://bridgecitysinners.bandcamp.com/album/the-bridge-city-sinners"],
 ["the-apricots-pdx","The Apricots","https://apricotsband.bandcamp.com/","https://apricotsband.bandcamp.com/album/the-apricots-ep"],
 ["northerndraw-pdx","NorthernDraw","https://thirstycityrecords.bandcamp.com/album/one-for-one","https://thirstycityrecords.bandcamp.com/album/one-for-one"]
];
for(const [artistId,name,profile,url] of researchCases){
  const event=make("research-"+artistId,{title:name,sourcePerformers:[{name,urls:[profile]}]});
  const [act]=program.prepare([event])[0].musicLineup;
  assert.equal(act.artistId,artistId); assert.equal(act.url,url);
  const verified={"etta-dean-pdx":"2511894549","sad-horse-pdx":"1710777064","bridge-city-sinners":"3689073568","the-apricots-pdx":"143693896","northerndraw-pdx":"3714239532"}[artistId];
  assert.deepEqual(program.playerType(act),verified?["album",verified]:null);
  const nameOnly=make("name-only-"+artistId,{title:name,sourcePerformers:[{name,urls:[]}]});
  assert(!program.prepare([nameOnly])[0].musicLineup?.length);
  const wrongProfile=make("namesake-"+artistId,{title:name,sourcePerformers:[{name,urls:["https://unrelated-band.bandcamp.com/"]}]});
  assert(!program.prepare([wrongProfile])[0].musicLineup?.length);
  const lead=coverage([nameOnly],"2026-12-20").events[0].acts.find(a=>a.name===name);
  assert.equal(lead.status,"research-needed");
  assert(lead.identityLeads.some(a=>a.artistId===artistId),"Prior names are research leads only");
}
const sharedLabel=make("shared-label-northern",{title:"NorthernDraw",sourcePerformers:[{name:"NorthernDraw",urls:["https://thirstycityrecords.bandcamp.com/"]}]});
assert(!program.prepare([sharedLabel])[0].musicLineup?.length,"Shared label root never binds NorthernDraw");
const oldEtta=make("etta-profile",{title:"Etta Dean",sourcePerformers:[{name:"Etta Dean",urls:["https://ettadean.bandcamp.com/"]}]});
const ettaAudit=coverage([oldEtta],"2026-12-20");
assert.equal(ettaAudit.embedPunchList.length,0);
assert.deepEqual(program.playerType(program.prepare([oldEtta])[0].musicLineup[0]),["album","2511894549"]);
const beastProfile=make("beast-profile",{title:"Beast Parade",sourcePerformers:[{name:"Beast Parade",urls:["https://beastparade.bandcamp.com/"]}]});
const beastAudit=coverage([beastProfile],"2026-12-20");
assert.equal(beastAudit.embedPunchList[0].profileOnly,true);
assert.match(report(beastAudit),/release selection also needed/);
const stBill=make("auto-turn-turn-turn-2026-12-26-f567046b4579",{
 title:"Marcia Bassett & St Celfer + Nowhere Flower + The Tenses",venue:"Turn! Turn! Turn!",
 startsAt:"2026-12-26T20:00:00-08:00",
 url:"https://app.opendate.io/e/marcia-bassett-st-celfer-nowhere-flower-the-tenses-december-26-2026-806257"
});
const stAudit=coverage([stBill],"2026-12-22").events[0];
assert.deepEqual(stAudit.playable.map(a=>a.name),["Marcia Bassett","Nowhere Flower"]);
assert.equal(stAudit.linkOnly[0].name,"St Celfer");
assert.equal(stAudit.acts.find(a=>a.name==="The Tenses").status,"identity-hold");
assert(!program.prepare([{...stBill,title:"Changed lineup"}])[0].musicLineup?.length);
console.log("PASS — durable listening identities, profile-only research, prior evidence leads, and mismatch safeguards");

// Exact owner-requested NYE occurrence: preserve the common doors clock and
// sold-out advance-ticket warning; never erase other/newer status evidence.
const coffinURL="https://tickets.venuepilot.com/e/new-year-s-eve-ball-2026-12-31-the-coffin-portland-24ef1a";
const coffinNYE=make("the-coffin-club-new-years-eve-ball-2026-12-31",{
 title:"New Year's Eve Ball: Altar De Fey / Deathcharge",venue:"The Coffin Club",url:coffinURL,
 startsAt:"2026-12-31T21:00:00-08:00",doorsAt:"2026-12-31T20:00:00-08:00",startTimeKind:"show",sourceCheckedAt:"2026-12-10",
 statusReview:"Showtime discrepancy: original flyer says 8:30 PM; ticket page says 9 PM. Confirm with venue.",
 musicStyles:["Goth & darkwave","Punk"],sources:[{kind:"official-ticketing",url:coffinURL}],
 artwork:{url:"https://s3.amazonaws.com/files.venuepilot.com/attachments/cover_small_58931e292839bfd24641cba8d55567f47b2ecefb61096e328b12da7682df787a.jpg",sourceUrl:coffinURL,origin:"official-event-page",usageApproved:null}
});
const nyeNow=new Date("2026-12-28T10:00:00-08:00");
const nyePrepared=program.prepare([coffinNYE])[0];
assert.equal(nyePrepared.startsAt,coffinNYE.doorsAt);
assert.equal(nyePrepared.startTimeKind,"doors");
assert.match(nyePrepared.price,/Advance sold out/);
assert.match(nyePrepared.description,/8:30 PM/);
assert.match(nyePrepared.description,/9 PM/);
assert.equal(nyePrepared.sourceCheckedAt,"2026-12-22");
assert.equal(nyePrepared.statusReview,undefined);
assert.deepEqual(program.featuredFailures(nyePrepared,nyeNow),[]);
assert.equal(program.selectFeatured([nyePrepared],nyeNow)[0].id,coffinNYE.id);
assert.equal(program.selectFeatured([nyePrepared],new Date("2026-12-22T10:00:00-08:00")).length,0);
const nyeAudit=coverage([coffinNYE],"2026-12-22").events[0];
assert.equal(nyeAudit.acts.length,5);
assert.deepEqual(nyeAudit.linkOnly.map(a=>a.artistId),[]);
assert.deepEqual(nyeAudit.playable.map(a=>a.artistId),["altar-de-fey","deathcharge-pdx"]);
assert.deepEqual(program.playerType(nyePrepared.musicLineup.find(a=>a.artistId==="altar-de-fey")),["album","604433852"]);
assert.deepEqual(program.playerType(nyePrepared.musicLineup.find(a=>a.artistId==="deathcharge-pdx")),["album","4074023026"]);
const deathFuture=make("death-future",{title:"Deathcharge",sourcePerformers:[{name:"Deathcharge",urls:["https://deathchargepdx.bandcamp.com/"]}]});
assert.deepEqual(program.playerType(program.prepare([deathFuture])[0].musicLineup[0]),["album","4074023026"]);
const deathNamesake=make("death-namesake",{title:"Deathcharge",sourcePerformers:[{name:"Deathcharge",urls:["https://wrong-deathcharge.bandcamp.com/"]}]});
assert(!program.prepare([deathNamesake])[0].musicLineup?.some(a=>program.playerType(a)));
const altarFuture=make("altar-future",{title:"Altar De Fey",sourcePerformers:[{name:"Altar De Fey",urls:["https://altar-de-fey.bandcamp.com/"]}]});
assert.deepEqual(program.playerType(program.prepare([altarFuture])[0].musicLineup[0]),["album","604433852"]);
const altarNamesake=make("altar-namesake",{title:"Altar De Fey",sourcePerformers:[{name:"Altar De Fey",urls:["https://wrong-altar.bandcamp.com/"]}]});
assert(!program.prepare([altarNamesake])[0].musicLineup?.some(a=>program.playerType(a)));
for(const changes of [{statusReview:"Event status unconfirmed"},{status:"cancelled"},{sourceCheckedAt:"2026-12-23"},{title:"Changed lineup"},{url:"https://example.org/different"}]){
 const event=program.prepare([{...coffinNYE,...changes}])[0];
 assert.equal(event.startsAt,coffinNYE.startsAt);
 assert(program.featuredFailures(event,nyeNow).length);
}
const newLinks=[
 ["when-empires-fall-pdx","When Empires Fall","https://whenempiresfall.bandcamp.com/"],
 ["object-unto-earth-pdx","Object Unto Earth","https://objectuntoearth.com/"],
 ["zero-sanity-pdx","Zero Sanity","https://zerosanitypunk.bandcamp.com/"],
 ["tito-padrino","Tito Padrino","https://titopadrino.bandcamp.com/"],
 ["first-class-martians","First-Class Martians","https://firstclassmartians.bandcamp.com/music"],
 ["beast-parade-pdx","Beast Parade","https://beastparade.bandcamp.com/"]
];
for(const [id,name,url] of newLinks){
 const e=make(id,{title:name,sourcePerformers:[{name,urls:[url]}]});
 const act=program.prepare([e])[0].musicLineup[0];
 assert.equal(act.artistId,id);
 const verified={"when-empires-fall-pdx":["track","3322936566"],"object-unto-earth-pdx":["album","3424092009"],"zero-sanity-pdx":["album","2661447603"],"tito-padrino":["album","3269218648"],"first-class-martians":["track","809911091"]}[id];
 assert.deepEqual(program.playerType(act),verified||null);
}
const vf=make("verdant",{title:"Verdant Force",sourcePerformers:[{name:"Verdant Force",urls:["https://blackwaterrecords.bandcamp.com/"]}]});
assert(!program.prepare([vf])[0].musicLineup?.length);
console.log("PASS — exact Coffin Club NYE featuring, common doors time, status safeguards, and next listening batch");

// Newly merged deep-coverage batch: original flyer-specific or exact dated
// bill identities, not global artist-name heuristics.
{
  const fs=require("node:fs");
  const {parseFile}=require("../scripts/discover-events");
  const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
  const prepared=replay(snapshot,"prepared").filter(e=>e.addedIn==="2026-12-26-deep-live-music-coverage");
  assert.equal(prepared.length,62);
  const carny=prepared.find(e=>e.id==="high-limit-room-carny-cumm-zap-pack-assistant-manager-fo-po-2026-12-26");
  assert.equal(carny.musicLineup.find(a=>a.artistId==="carny-cumm-pdx").albumId,"1005338709");
  assert.deepEqual(carny.musicLineup.filter(program.playerType).map(a=>a.name),["Carny Cumm"]);
  assert.deepEqual(carny.musicLineup.filter(a=>!program.playerType(a)).map(a=>a.name),["Zap Pack","Assistant Manager"]);
  assert(!program.prepare([{...carny,id:"unreviewed-copy",musicLineup:undefined}])[0].musicLineup?.length,"Do not assign a reviewed bill to a name-only occurrence");
  assert.deepEqual(prepared.filter(e=>e.musicLineup?.length).map(e=>e.id).sort(),[
     "high-limit-room-carny-cumm-zap-pack-assistant-manager-fo-po-2026-12-26",
     "laurelthirst-public-house-freak-mountain-ramblers-2026-12-27",
     "al-s-den-chance-hayden-s-desert-room-all-stars-jackie-gage-2026-12-27",
     "laurelthirst-public-house-portland-country-underground-2026-12-28",
     "laurelthirst-public-house-jeremy-james-meyer-adria-sharkey-matt-mitchell-friends-2026-12-28",
     "the-get-down-the-motet-funk-is-dead-skerik-solo-a-v-2026-12-30",
     "the-get-down-the-motet-new-year-s-eve-2026-12-31",
     "laurelthirst-public-house-blue-pine-2027-01-02",
     "white-eagle-saloon-talks-to-plants-werewolf-diet-scratching-tongues-2027-01-02"
   ].sort(),"Only the nine independently reviewed occurrences may have a lineup");
  const motet=prepared.filter(e=>e.title.startsWith("The Motet:"));
  assert.equal(motet.length,2);
  for(const e of motet){
    assert.deepEqual(e.musicLineup.map(a=>a.name),["The Motet","Skerik"]);
    assert.deepEqual(e.musicLineup.map(program.playerType),[["album","1439670220"],["album","1020758618"]]);
  }
  const folk=prepared.find(e=>e.title.startsWith("Jeremy James Meyer /"));
  assert.deepEqual(folk.musicLineup.map(a=>a.name),["Jeremy James Meyer","Matt Mitchell"]);
  const reviewed=coverage([folk], "2026-12-26").events[0];
  assert(reviewed.rosterUnverified);
  assert.equal(reviewed.acts.find(a=>a.name==="Adria Sharkey").status,"searched-unverified");
}

// The December 27 new room bills are exact occurrence bindings; no namesake
// fallback and no player for an unresolved lineup.
{
 const fs=require("node:fs");
 const {parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const batch=snapshot.filter(e=>e.addedIn==="2026-12-27-original-room-coverage");
 assert.equal(batch.length,11);
 assert.equal(batch.filter(e=>e.eventFormat==="live").length,8);
 for(const [prefix,artistId,albumId] of [["als-den-new-years-eve-with-sweet-n-juicy","sweet-n-juicy-pdx","890358258"],["als-den-not-lenny","not-lenny-pdx","3290567323"]]){
  const event=batch.find(e=>e.id.startsWith(prefix));
  const act=program.prepare([event])[0].musicLineup.find(a=>a.artistId===artistId);
  assert.deepEqual(program.playerType(act),["album",albumId]);
  assert(act.evidenceUrl.includes("/album="+albumId+"/"));
  assert(!program.prepare([{...event,id:"copy-unknown"}])[0].musicLineup?.length);
 }
 const audit=replay(snapshot,"2026-12-27");
 assert.deepEqual(audit.embedPunchList.filter(x=>x.nearestDate<="2027-01-02").map(x=>x.artistId),["each-both-pdx","ben-nugent-pdx","david-lipkind-pdx","junkyard-amy-lee","let-them-eat-horses-oakland","matt-katz-pdx","eric-ziegenhagen-pdx","beast-parade-pdx","blue-pine-pdx","uncanny-valley-girls-pdx"]);
 assert(audit.events.some(e=>e.rosterUnverified),"Do not imply verified players complete unresolved rosters");
}

// Original Afton ticket roster captures complete billing without inventing recording IDs.
{
 const fs=require("node:fs");
 const {parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const batch=snapshot.filter(e=>e.addedIn==="2026-12-27-high-limit-original-ticket-recovery");
 assert.equal(batch.length,7);
 assert.equal(batch.filter(e=>e.eventFormat==="live").length,6);
 const emo=batch.find(e=>e.id==="high-limit-room-qpxvngm19e-2026-12-28");
 const prepared=program.prepare([emo])[0];
 assert.equal(reviewedListeningBill(emo).acts.length,7);
 assert.equal(prepared.musicLineup.length,3);
 assert.deepEqual(prepared.musicLineup.filter(program.playerType).map(a=>[a.artistId,program.playerType(a)]),[["left-on-read-pdx",["album","2505027842"]],["its-you-its-me-and-theres-dancing-pdx",["album","145152687"]]]);
 assert.equal(prepared.musicLineup.filter(a=>!program.playerType(a)).length,1,"The remaining link-only identity stays unplayable until verified");
 assert(!program.prepare([{...emo,id:"unverified-copy"}])[0].musicLineup?.length,"No name-only or copied bill match");
 const pandemonium=batch.find(e=>e.id==="high-limit-room-3px8g540j1-2027-01-05");
 const house=program.prepare([pandemonium])[0].musicLineup.find(a=>a.artistId==="house-of-warmth-pdx");
 assert.deepEqual(program.playerType(house),["album","1860694944"]);
 const exactPlayers = [
  [pandemonium,["star-eyes-forest-grove","house-of-warmth-pdx","solution-honey-eugene"]],
  [snapshot.find(e=>e.id==="high-limit-lane-amore-2027-01-02"),["sabunari"]],
  [batch.find(e=>e.id==="high-limit-room-qpxvng829e-2027-01-13"),["frums-seattle"]]
 ];
 const ids={"star-eyes-forest-grove":"1618877938","house-of-warmth-pdx":"1860694944","solution-honey-eugene":"3686229752","sabunari":"619440258","frums-seattle":"1503011198"};
 for(const [e,artists] of exactPlayers){
   const lineup=program.prepare([e])[0].musicLineup;
   assert.deepEqual(lineup.filter(program.playerType).map(a=>a.artistId),artists);
   for(const a of lineup.filter(program.playerType)) assert.deepEqual(program.playerType(a),["album",ids[a.artistId]]);
   assert(!program.prepare([{...e,id:"unreviewed-"+e.id}])[0].musicLineup?.length);
 }
 for(const oldId of ["high-limit-room-no-leaders-please-the-mayafter-2026-12-28","high-limit-room-portland-pandemonium-2027-01-05","high-limit-room-underrunestuck-3-2027-01-13"]) assert(!snapshot.some(e=>e.id===oldId),"Superseded alternate occurrence must not be duplicated");
 const nye=snapshot.find(e=>e.id==="high-limit-room-bloody-new-year-s-eve-2026-12-31");
 assert.equal(nye.url,"https://aftontickets.com/event/buyticket/el95045mj2");
 assert.equal(reviewedListeningBill(nye).acts.length,4);
 assert(auditRedRoom(snapshot));
 function auditRedRoom(rows){return rows.filter(e=>e.url==="https://aftontickets.com/event/buyticket/1g9gl1zwx8").length===2;}
}

// Follow-up: separate same-day Haywire occurrences, original clocks, no invented artists.
{
 const fs=require("node:fs");
 const {parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const batch=snapshot.filter(e=>e.addedIn==="2026-12-27-high-limit-followup-roster");
 assert.equal(batch.length,8);
 assert(batch.every(e=>e.eventFormat==="live" && e.url.startsWith("https://aftontickets.com/event/buyticket/")));
 const haywire=batch.filter(e=>e.title.startsWith("Haywire"));
 assert.equal(haywire.length,2);
 assert.equal(new Set(haywire.map(e=>e.url)).size,2);
 assert.deepEqual(haywire.map(e=>e.startsAt),["2027-03-16T17:30:00-07:00","2027-03-16T21:30:00-07:00"]);
 assert(!reviewedListeningBill(haywire[1]).rosterComplete);
 const chamber=batch.find(e=>e.title.startsWith("Chamber"));
 assert.equal(chamber.startTimeKind,"date-only");
 assert(!reviewedListeningBill(chamber).rosterComplete);
 const road=snapshot.find(e=>e.id==="auto-sos-booking-2027-02-18-fefdd035f24f");
 assert.equal(road.startsAt,"2027-02-18T19:00:00-08:00");
 assert.equal(reviewedListeningBill(road).acts.length,4);
 const fest=snapshot.find(e=>e.id==="high-limit-two-piece-fest-2027-02-06");
 assert.equal(fest.startsAt,"2027-02-06T12:00:00-08:00");
 assert.equal(reviewedListeningBill(fest).acts.length,15);
}


// Date first, then editorial genre and venue; an easy embed must never jump
// an earlier unknown roster or a same-date core-genre obligation.
{
 const fs=require("node:fs");
 const {parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const a=replay(snapshot,"2026-12-27"), q=a.reviewQueue;
 assert(q.length>0);
 for(let i=1;i<q.length;i++){
  assert(q[i-1].date<=q[i].date,"Local date outranks all ease, genre and venue considerations");
  if(q[i-1].date===q[i].date){
   assert(q[i-1].genreTier<=q[i].genreTier,"Apply editorial genre preference within each date");
   const rank={preferred:0,scene:1,unregistered:1,secondary:2};
   if(q[i-1].genreTier===q[i].genreTier) assert(rank[q[i-1].venuePreference]<=rank[q[i].venuePreference]);
  }
 }
 const unknown=q.find(e=>e.scope==="unreviewed");
 assert(unknown&&unknown.rosterUnverified&&!unknown.actionableEmbeds.length,"Unclassified scope gaps remain visible without asserting a performer");
 assert(q.findIndex(e=>e.title==="Genesis")<q.findIndex(e=>e.title==="CONCRETE LEAF // EACH BOTH"),"Same-day core identity hold stays ahead of an easy link");
 assert(q.findIndex(e=>e.title==="CONCRETE LEAF // EACH BOTH")<q.findIndex(e=>e.title.startsWith("No Leaders, Please!")),"Tonight's gap precedes tomorrow's core bill");
 assert(report(a).indexOf("User-priority review queue")<report(a).indexOf("Verified links awaiting"));
 const dry=snapshot.find(e=>e.id==="auto-crystal-ballroom-2027-01-02-c556e909959f");
 assert.deepEqual(program.prepare([dry])[0].musicLineup.map(x=>[x.artistId,program.playerType(x)]),[["camp-crush-pdx",["album","1365526493"]],["matt-mitchell-music-co",["album","3563388462"]]]);
 assert(!program.prepare([{...dry,id:"unverified-dry-copy"}])[0].musicLineup?.length,"Exact dated source binding, not a title or artist-name guess");
 const each=a.events.find(e=>e.id==="auto-alberta-street-pub-2026-12-27-ea79d446e970");
 assert(each.reviewed); assert.equal(each.acts.find(x=>x.name==="Each Both").status,"embed-needed");
 assert.equal(each.playable.length,0,"A verified artist release URL does not establish a player ID");
 const dirt=a.events.find(e=>e.id==="auto-turn-turn-turn-2026-12-31-bd7f5be03643");
 assert.equal(dirt.playable.length,3); assert(!dirt.playable.some(x=>x.artistId==="sad-horse-pdx")); assert(dirt.acts.some(x=>x.name==="The Gutters"&&x.status==="identity-hold")); assert(dirt.playable.some(x=>x.artistId==="dirt-twins-pdx"));
 const sean=a.events.find(e=>e.id==="auto-jack-london-revue-2026-12-29-d3a54ad007e5");
 assert(sean.playable.some(x=>x.artistId==="renato-caranto-pdx"),"Verified solo artist player is reused on the other exact reviewed bill");
}

// Dec 27/28: exact occurrence corrections and conservative roster/catalog binding.
{
 const fs=require("node:fs");
 const {parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const raw=snapshot.find(e=>e.id==="auto-showdown-2026-12-28-49fc93edf7ad");
 const corrected=program.prepare([raw])[0];
 assert.equal(corrected.id,raw.id); assert.equal(corrected.url,raw.url);
 assert.equal(corrected.title,"Square Dancing with Caller Jane Palmieri and the Multnomah Log Rollers");
 assert(corrected.eventTypes.includes("Live music")); assert(!corrected.eventTypes.includes("Karaoke"));
 assert.equal(corrected.startsAt,"2026-12-28T19:00:00-08:00"); assert.equal(corrected.startTimeKind,"show");
 assert.equal(corrected.doorsAt,"2026-12-28T18:00:00-08:00");
 assert.deepEqual(reviewedListeningBill(corrected).acts.map(a=>a.name),["Multnomah Log Rollers","Jane Palmieri"]);
 if(raw.title.includes("Forty Drop Few")){
   for(const other of [{...raw,id:"different-occurrence"},{...raw,url:"https://example.org/other"},{...raw,startsAt:"2027-01-04T19:00:00-08:00"},{...raw,sourceCheckedAt:"2026-12-29"},{...raw,statusReview:"Unconfirmed status"}]){
     assert.equal(program.prepare([other])[0].title,raw.title,"Guard against applying historical correction to unrelated, newer or held records");
   }
 }
 const prepared=replay(snapshot,"prepared");
 for(const [id,artists] of [
  ["laurelthirst-public-house-portland-country-underground-2026-12-28",["david-lipkind-pdx","lewi-longmire-pdx","ben-nugent-pdx"]],
  ["auto-alberta-rose-theatre-2026-12-28-8243908a1e2d",["matt-katz-pdx"]]
 ]){
   const e=prepared.find(e=>e.id===id);
   assert.deepEqual(e.musicLineup.map(a=>a.artistId),artists);
   assert.deepEqual(e.musicLineup.filter(program.playerType).map(a=>a.artistId),id.startsWith("laurelthirst")?["lewi-longmire-pdx"]:[],"Only independently published player IDs qualify");
   assert(!program.prepare([{...snapshot.find(e=>e.id===id),id:"unreviewed-"+id}])[0].musicLineup?.length);
 }
 const a=replay(snapshot,"2026-12-27");
 const genesis=a.events.find(e=>e.id==="auto-coffin-club-2026-12-27-164d098fcf1e");
 assert(genesis.rosterUnverified&&genesis.acts.some(x=>x.name==="DJ Final Girl"&&x.status==="identity-hold"));
 const karaoke=prepared.find(e=>e.id==="auto-dantes-2026-12-28-53a5b8881201");
 assert(karaoke.eventTypes.includes("Live music")&&karaoke.eventTypes.includes("Karaoke"));
 const open=a.events.find(e=>e.id==="auto-starday-tavern-2026-12-28-1e6488c48248");
 assert(open.scope==="hold"&&open.rosterUnverified);
 assert.equal(a.p0Scope.find(e=>e.id==="auto-high-water-2026-12-27-d706d74caf6a").scope,"nonmusic");
 assert.equal(a.p0Scope.find(e=>e.id==="auto-mission-theater-2026-12-27-f36e2079d8b7").scope,"nonmusic");
}

// Near-term exact artist evidence: link-only is not an embedded player.
{
 const fs=require("node:fs");
 const {parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const prepared=replay(snapshot,"prepared");
 const expected={
  "auto-alberta-street-pub-2026-12-29-8204974bf20a": [
    "eric-ziegenhagen-pdx"
  ],
  "auto-alberta-rose-theatre-2026-12-29-50d4b9489412": [
    "kat-edmonson"
  ],
  "auto-showdown-2026-12-30-fa5ea73db433": [
    "brooklyn-del-revelators-pdx"
  ],
  "auto-dantes-2026-12-31-acc28d246b17": [
    "brooklyn-del-revelators-pdx"
  ],
  "auto-revolution-hall-2026-12-31-cd9019be38c4": [
    "nonbinary-girlfriend-pdx",
    "girlgoyle-pdx"
  ],
  "auto-showdown-2026-12-31-bc329fec9475": [
    "dreckig-pdx"
  ]
};
 for (const [id,artistIds] of Object.entries(expected)) {
   const original=snapshot.find(e=>e.id===id);
   const target=prepared.find(e=>e.id===id);
   for (const artistId of artistIds) {
     const artist=target.musicLineup.find(a=>a.artistId===artistId);
     assert(artist,artistId+" missing from "+id);
     assert.deepEqual(program.playerType(artist),({"dreckig-pdx":["album","3212231600"],"nonbinary-girlfriend-pdx":["album","2479472108"],"kat-edmonson":["album","2951715822"],"brooklyn-del-revelators-pdx":["album","3969028282"],"girlgoyle-pdx":["album","1434876462"]}[artistId]||null),"Only published player or direct link, never guessed ID");
     assert(!program.prepare([{...original,id:"unrelated-identity-test"}])[0].musicLineup?.some(a=>a.artistId===artistId));
     assert(!program.prepare([{...original,url:"https://example.org/changed"}])[0].musicLineup?.some(a=>a.artistId===artistId));
   }
 }
 const east=prepared.find(e=>e.id==="auto-jack-london-revue-2026-12-31-67dbcddee006"), west=prepared.find(e=>e.id==="auto-jack-london-revue-2026-12-31-334977bac2c2");
 assert.equal(east.startsAt,"2026-12-31T19:30:00-08:00");
 assert.equal(west.startsAt,"2026-12-31T22:30:00-08:00");
 assert.equal(west.doorsAt,"2026-12-31T22:00:00-08:00");
 assert.notEqual(east.url,west.url);
 assert.equal(west.category,"Music");
 assert(west.eventTypes.includes("Cabaret") && west.eventTypes.includes("Live music"));
 assert.equal(prepared.find(e=>e.id==="auto-revolution-hall-2026-12-31-cd9019be38c4").subtitle,"With One Hundred Billionths Of A Second, girlgoyle");
 const blade=prepared.find(e=>e.id==="auto-hawthorne-theatre-2026-12-31-18ac2809ab91");
 assert(blade.eventTypes.includes("DJ sets") && !blade.eventTypes.includes("Live music"));
 assert.equal(reviewedListeningBill(snapshot.find(e=>e.id==="auto-als-den-2026-12-29-a2f8c7e1b296")).scope,"nonmusic");
 const a=replay(snapshot,"2026-12-27");
 for (const id of [east.id,west.id]) assert(a.events.find(e=>e.id===id).rosterUnverified,"Unverified jazz orchestra personnel remain a roster hold");
 assert(a.events.find(e=>e.id==="auto-alberta-street-pub-2026-12-29-8204974bf20a").linkOnly.some(x=>x.artistId==="eric-ziegenhagen-pdx"),"Unverified ID remains link-only");
 for(const [id,artistIds] of Object.entries(expected).filter(([id])=>id!=="auto-alberta-street-pub-2026-12-29-8204974bf20a")) for(const artistId of artistIds) assert(a.events.find(e=>e.id===id).playable.some(x=>x.artistId===artistId));
}

// January source reconciliation: every new link belongs to the exact dated bill,
// and a verified link must not be represented as a numeric player.
{
 const fs=require("node:fs");
 const {parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 for(const [id,artistIds] of [["auto-showdown-2027-01-02-70ca6e4f7676",["my-life-in-black-and-white-pdx","dry-county-crooks-pdx"]],["auto-holocene-2027-01-03-7a64550f36b5",["the-hugs-pdx","brites-pdx","tradie-pdx"]],["auto-holocene-2027-01-07-0b2e90e25736",["new-body-electric-pdx"]],["auto-dantes-2027-01-07-3a1dae316bd6",["stunt-drummer-pdx"]],["auto-dantes-2027-01-08-f7fca6845ce9",["drawn-by-knives-pdx","dead-nexus-pdx"]],["auto-dantes-2027-01-09-e379eec660b0",["ligature-marks-pdx","pitch-black-mass-or"]],["pdx-subvert-6b1dd30f95e25a5af83b2c2a",["sweat-la","neighborhood-brats-ca"]]]){
  const event=snapshot.find(e=>e.id===id);
  assert(event,id);
  const lineup=program.prepare([event])[0].musicLineup;
  for(const artistId of artistIds){
   const match=lineup.find(a=>a.artistId===artistId);
   assert(match&&match.url,artistId+" exact dated identity");
   assert.deepEqual(program.playerType(match),({"sweat-la":["album","401041978"],"neighborhood-brats-ca":["album","3139163203"],"the-hugs-pdx":["album","1606784017"],"my-life-in-black-and-white-pdx":["album","1520849492"],"dry-county-crooks-pdx":["album","2892513342"],"brites-pdx":["album","1347776206"],"tradie-pdx":["album","172428205"]})[artistId]||null,artistId+" only independently published player IDs");
   assert(!program.prepare([{...event,id:"copy-unknown",url:"https://example.org/changed",sourcePerformers:[]}])[0].musicLineup?.some(a=>a.artistId===artistId));
  }
  assert(reviewedListeningBill(event).rosterComplete,id+" published bill reviewed");
 }
 const get=id=>snapshot.find(e=>e.id===id);
 const dalaran=get("auto-dantes-2027-01-07-3a1dae316bd6");
 assert.equal(dalaran.startsAt,"2027-01-07T20:30:00-08:00");
 assert.equal(dalaran.doorsAt,"2027-01-07T20:00:00-08:00");
 assert(!dalaran.title.includes("Grenades"));
 assert(!dalaran.sourcePerformers.some(a=>a.name==="The Grenades"));
 for(const id of ["auto-holocene-2027-01-03-7a64550f36b5","auto-holocene-2027-01-07-0b2e90e25736"]){
  const e=get(id);assert.equal(e.startTimeKind,"doors");assert.equal(e.startsAt.slice(11,16),"19:00");assert(!e.doorsAt);
 }
 const day1=get("auto-dantes-2027-01-08-f7fca6845ce9"),day2=get("auto-dantes-2027-01-09-e379eec660b0");
 assert.equal(day1.sourcePerformers.length,6); assert.equal(day2.sourcePerformers.length,6);
 assert(!day1.sourcePerformers.some(a=>day2.sourcePerformers.some(b=>a.name===b.name)));
 const updated=replay(snapshot,"2026-12-27");
 assert.equal(updated.windows.P2.withBandcamp,27);assert.equal(updated.windows.P2.withPlayer,18);
}

// Published player references are accepted only on exact reviewed bills or
// original artist-specific URLs. A player is not proof of a complete roster.
{
 const fs=require("node:fs"),path=require("node:path");
 const {parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(path.join(__dirname,"../events.js"),"utf8")).events;
 const specs=[
  ["auto-showdown-2026-12-31-bc329fec9475","dreckig-pdx","3212231600","https://dreckig.bandcamp.com/album/digital-exposure","joyofviolentmovement.com"],
  ["pdx-subvert-6b1dd30f95e25a5af83b2c2a","neighborhood-brats-ca","3139163203","https://neighborhoodbrats.bandcamp.com/album/confines-of-life","bottomofthehill.com"],
  ["pdx-subvert-6b1dd30f95e25a5af83b2c2a","sweat-la","401041978","https://sweatrockers666.bandcamp.com/album/love-child","thepunksite.com"],
  ["auto-black-water-2027-01-09-395a687be0ab","unsheathed-glory-boston","3094163176","https://unsheathedglory.bandcamp.com/album/featherfey","onthefringesofsound.com"],
  ["midnight-mirroreye-rayon-2027-01-09","rayon-pdx","2868014876","https://missrayon.bandcamp.com/album/shopping-b-w-running","littlecloudrecords.com"]
 ];
 for(const [eventId,artistId,albumId,url,host] of specs){
  const event=snapshot.find(e=>e.id===eventId),act=program.prepare([event])[0].musicLineup.find(a=>a.artistId===artistId);
  assert.deepEqual(program.playerType(act),["album",albumId]);assert.equal(act.url,url);
  assert(act.evidenceUrl.includes(host));assert(act.publishedEmbedUrl.includes("/album="+albumId+"/"));
  assert(!program.prepare([{...event,id:"unreviewed-copy",url:"https://example.org/unrelated",sourcePerformers:[]}])[0].musicLineup?.some(a=>a.artistId===artistId));
  const future=make("future-"+artistId,{title:act.name,sourcePerformers:[{name:act.name,urls:[url]}]});
  assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup[0]),["album",albumId]);
  const wrong=make("wrong-"+artistId,{title:act.name,sourcePerformers:[{name:act.name,urls:["https://unrelated.bandcamp.com/"]}]});
  assert(!program.prepare([wrong])[0].musicLineup?.some(a=>program.playerType(a)));
 }
 const a=replay(snapshot,"2026-12-27");
 assert.equal(a.windows.P1.withPlayer,44);assert.equal(a.windows.P2.withPlayer,18);
 const dark=a.events.find(e=>e.id==="auto-black-water-2027-01-09-395a687be0ab");
 assert.deepEqual(dark.playable.map(x=>x.artistId),["unsheathed-glory-boston","malfet-seattle"]);
 assert.equal(dark.linkOnly.length,3);assert(!dark.rosterUnverified);
 const obedient=a.events.find(e=>e.id==="auto-black-water-2027-01-03-dedf1f4b587e");
 assert.equal(obedient.linkOnly.length,0);assert(obedient.playable.some(x=>x.artistId==="obedient-pdx"));
 assert.deepEqual(obedient.acts.filter(x=>x.status==="identity-hold").map(x=>x.name),["FO/PO","Miracle Max"]);
 for(const item of [dark,obedient]){
  const raw=snapshot.find(e=>e.id===item.id);assert.equal(raw.category,"Music");assert.equal(raw.eventFormat,"live");
  assert.equal(raw.startTimeKind,"date-only");assert(raw.startsAt.includes("T00:00:00"));
 }
 const six=a.events.find(e=>e.id==="midnight-mirroreye-rayon-2027-01-09");
 assert.deepEqual(six.playable.map(x=>x.artistId),["rayon-pdx"]);assert.equal(six.linkOnly.length,2);
}

// Independently published album IDs and new exact-bill identities, Dec 27 pass.
{
 const fs=require("node:fs"),path=require("node:path");
 const {parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(path.join(__dirname,"../events.js"),"utf8")).events;
 const specs=[
  ["laurelthirst-public-house-portland-country-underground-2026-12-28","lewi-longmire-pdx","2854059835","https://lewilongmire.bandcamp.com/album/live-with-love-remedy-single","vrtxmag.com"],
  ["high-limit-room-qpxvngm19e-2026-12-28","left-on-read-pdx","2505027842","https://leftonreadpdx.bandcamp.com/album/it-bleeds-from-you","squarespace.com"],
  ["auto-holocene-2027-01-03-7a64550f36b5","the-hugs-pdx","1606784017","https://thehugs.bandcamp.com/album/waking-up-in-the-future","thehugsportland.com"],
  ["high-limit-room-57jml15w9v-2027-01-07","floral-patterns-pdx","1367994254","https://floralpatterns.bandcamp.com/album/the-time-it-takes-to-get-from-place-to-place-and-how-people-change","sophiesfloorboard.blogspot.com"],
  ["auto-black-water-2027-01-09-395a687be0ab","malfet-seattle","961670542","https://malfet.bandcamp.com/album/the-way-to-avalon","thesoundnottheword.wordpress.com"]
 ];
 for(const [id,artistId,albumId,url,host] of specs){
  const event=snapshot.find(e=>e.id===id),act=program.prepare([event])[0].musicLineup.find(a=>a.artistId===artistId);
  assert.deepEqual(program.playerType(act),["album",albumId]);assert.equal(act.url,url);
  assert(act.evidenceUrl.includes(host));assert(act.publishedEmbedUrl.includes("/album="+albumId+"/"));
  assert(!program.prepare([{...event,id:"unreviewed-copy",url:"https://example.org/unrelated",sourcePerformers:[]}])[0].musicLineup?.some(a=>a.artistId===artistId));
  const future=make("future-"+artistId,{title:act.name,sourcePerformers:[{name:act.name,urls:[url]}]});
  assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup[0]),["album",albumId]);
  const wrong=make("wrong-"+artistId,{title:act.name,sourcePerformers:[{name:act.name,urls:["https://unrelated.bandcamp.com/"]}]});
  assert(!program.prepare([wrong])[0].musicLineup?.some(a=>program.playerType(a)));
 }
 const a=replay(snapshot,"2026-12-27");
 assert.equal(a.windows.P0.actionableEmbedArtistOccurrences,6);
 assert.equal(a.windows.P0.playableArtistOccurrences,8);
 assert.equal(a.windows.P2.withPlayer,18);
 const seven=a.events.find(e=>e.id==="high-limit-room-57jml15w9v-2027-01-07");
 assert.deepEqual(seven.playable.map(x=>x.artistId),["floral-patterns-pdx"]);
 assert.deepEqual(seven.linkOnly.map(x=>x.artistId),["sailor-set-sail-ca","stresser-eugene","dopamean-pdx"]);
 assert.equal(seven.acts.find(x=>x.name==="Dear Eleanor").status,"identity-hold");
 assert.equal(a.events.find(e=>e.id==="high-limit-room-bloody-new-year-s-eve-2026-12-31").acts.find(x=>x.name==="Crucible of Absolution").status,"searched-unverified");
 const raw=snapshot.find(e=>e.id===seven.id);assert(raw.musicStyles.includes("Emo"));assert(raw.classificationSourceUrl.includes("floralpatterns.bandcamp.com"));
}

// Current original provider evidence reconciles exact occurrence IDs, never
// duplicates a renamed ticket or treats no configured tickets as a cancellation.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const prepared=replay(snapshot,"prepared");
 const coffin=prepared.find(e=>e.id==="auto-coffin-club-2027-01-02-59f44a953c51");
 assert.equal(coffin.title,"Re: Solution");assert(coffin.url.endsWith("re-solution-2027-01-02-the-coffin-portland-153e67"));
 assert.equal(coffin.doorsAt,"2027-01-02T20:00:00-08:00");assert.equal(coffin.startsAt,"2027-01-02T22:00:00-08:00");assert.equal(coffin.startTimeKind,"show");
 assert(coffin.eventTypes.includes("DJ sets")&&!coffin.eventTypes.includes("Live music"));assert(!coffin.musicLineup?.length);
 assert.deepEqual(reviewedListeningBill(coffin).acts.map(a=>a.name),["DJ Exuvia","DJ Straylight"]);
 assert.equal(snapshot.filter(e=>e.url?.endsWith("-153e67")).length,1);
 assert.equal(reviewedListeningBill({...coffin,url:"https://example.org/different"}),null);
 const disco=prepared.find(e=>e.id==="auto-revolution-hall-2026-12-31-6ec0d6aad149");
 assert.equal(disco.title,"SOLD OUT: The Disco Biscuits NYE");assert.equal(disco.price,"Sold out");assert.equal(disco.doorsAt,"2026-12-31T19:00:00-08:00");assert.equal(disco.startsAt,"2026-12-31T20:00:00-08:00");assert(disco.eventTypes.includes("Live music"));
 assert.equal(snapshot.filter(e=>e.url?.includes("/95972752/")).length,1);
 assert(snapshot.filter(e=>e.title==="The Disco Biscuits"&&e.startsAt.slice(0,10)>="2027-01-01").every(e=>!e.title.includes("SOLD OUT")));
 const yak=prepared.find(e=>e.id==="review-goodfoot-2026-12-31-773ccbf27291");
 assert.equal(yak.musicLineup[0].artistId,"yak-attack-pdx");assert.deepEqual(program.playerType(yak.musicLineup[0]),["album","2871972800"]);
 assert(reviewedListeningBill(yak).rosterComplete);
 assert(!program.prepare([{...snapshot.find(e=>e.id===yak.id),id:"different-occurrence",url:"https://example.org/changed",sourcePerformers:[]}])[0].musicLineup?.length);
}

// Verified original published player IDs and exact Jan 2 roster corrections.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const specs=[
  ["auto-realm-pdx-2026-12-31-8c1aeaae7990","clozee-fr","1844798687","https://clozee.bandcamp.com/album/harmony-ep"],
  ["auto-realm-pdx-2027-01-01-8c1aeaae7990","clozee-fr","1844798687","https://clozee.bandcamp.com/album/harmony-ep"],
  ["white-eagle-saloon-talks-to-plants-werewolf-diet-scratching-tongues-2027-01-02","scratching-tongues-pdx","1267425874","https://scratchingtongues.bandcamp.com/album/keep-away-from-me-lost-in-ecstasy"]
 ];
 for(const [id,artistId,albumId,url] of specs){
  const raw=snapshot.find(e=>e.id===id),act=program.prepare([raw])[0].musicLineup.find(a=>a.artistId===artistId);
  assert.deepEqual(program.playerType(act),["album",albumId]);assert.equal(act.url,url);
  assert(act.publishedEmbedUrl.includes("/album="+albumId+"/"));
  const future=make("future-"+artistId,{title:act.name,sourcePerformers:[{name:act.name,urls:[url]}]});
  assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup[0]),["album",albumId]);
  assert(!program.prepare([{...future,sourcePerformers:[{name:act.name,urls:["https://unrelated.bandcamp.com/"]}]}])[0].musicLineup?.some(a=>program.playerType(a)));
  assert(!program.prepare([{...raw,title:"Different bill",sourcePerformers:[]}])[0].musicLineup?.some(a=>a.artistId===artistId));
 }
 const a=replay(snapshot,"2026-12-27");
 // A dated outcome is a regression for the reviewed cohort, not a ceiling on
 // the rolling calendar: discovery may add legitimate unreviewed music rows.
 const cohort=require("./listening-dec27-p1-cohort.json");
 const ids=new Set(cohort.eventIds);
 assert.equal(ids.size,91,"The historical cohort retains its exact membership");
 const baseline=a.events.filter(e=>ids.has(e.id));
 assert.equal(baseline.length,ids.size,"No baseline occurrence silently disappears");
 assert(baseline.every(e=>e.priority==="P1"),"The historical window cannot shift");
 assert.equal(baseline.filter(e=>e.playable.length).length,42);
 assert.equal(baseline.filter(e=>e.playable.length||e.linkOnly.length).length,45);
 assert.equal(baseline.filter(e=>e.rosterUnverified).length,49);
 const additional=a.events.filter(e=>e.priority==="P1"&&!ids.has(e.id));
 assert.equal(a.windows.P1.unverifiedRosters,49+additional.filter(e=>e.rosterUnverified).length);
 const additionalUnreviewed=make("new-unreviewed-p1",{title:"New original-source artist",startsAt:"2026-12-29T19:00:00-08:00"});
 const fixed=snapshot.filter(e=>ids.has(e.id));
 const expanded=coverage([...fixed,additionalUnreviewed],cohort.from);
 assert.equal(expanded.windows.P1.occurrences,92);
 assert.equal(expanded.windows.P1.unverifiedRosters,50,"Real new roster obligations must increase the report count");
 assert.equal(expanded.windows.P1.withPlayer,42);
 assert.equal(expanded.windows.P1.withBandcamp,45);
 assert(expanded.reviewQueue.some(e=>e.id===additionalUnreviewed.id&&e.rosterUnverified));
 const white=a.events.find(e=>e.id===specs[2][0]);assert.equal(white.acts.length,3);assert.equal(white.linkOnly.length,0);assert(white.playable.some(a=>a.artistId==="talks-to-plants-pdx"));assert(!white.rosterUnverified);
 const atl=snapshot.find(e=>e.id==="auto-atlantis-lounge-2027-01-02-58997c2b61bd");
 assert.equal(atl.eventFormat,"live");assert.deepEqual(atl.musicStyles,["Rock","Punk"]);assert.equal(atl.doorsAt,"2027-01-02T19:30:00-08:00");
 assert.deepEqual(reviewedListeningBill(atl).acts.map(a=>a.name),["Uncanny Valley Girls","The Eye See You's","Trans Panic"]);
 assert.equal(program.prepare([atl])[0].musicLineup.length,3);
 const off=a.events.find(e=>e.id==="auto-the-off-beat-2027-01-01-6c4a11cf3d06");
 assert(off.rosterUnverified);assert.deepEqual(off.acts.map(x=>x.name),["Verde Babii","MGM Flash"]);
 for(const [id] of specs.slice(0,2))assert(a.events.find(e=>e.id===id).rosterUnverified);
}
// Atlantis support acts can provide genre evidence after a long headliner bio;
// the explicit ticket boundary keeps the unrelated site footer out of evidence.
{
 const {detail}=require("../scripts/atlantis-importer");
 const start="<h2>The Atlantis Lounge</h2><h1>Example concert</h1><p>Saturday, January 2, 2027 8 pm $13</p><p>"+("Headliner biography. ".repeat(40))+"</p>";
 const url="https://mississippipizza.com/event/example-concert/";
 const dated=detail(start+"<p>Portland punk live band.</p><a>Buy Tickets</a><footer>Jazz</footer>",url);
 assert(!dated.hold);assert(dated.sourceVerifiedMusic);assert(dated.tags.includes("punk"));assert(!dated.tags.includes("Jazz"));assert(dated.description.length<600);
 const noBoundary=detail(start+"<footer>Punk jazz</footer>",url);
 assert(!noBoundary.hold);assert(!noBoundary.tags.length);
}

// Original source billing and independently traced player IDs, Dec 27.
{
 const fs=require("node:fs"),path=require("node:path");
 const {parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(path.join(__dirname,"../events.js"),"utf8")).events;
 const prepared=replay(snapshot,"prepared");
 const get=id=>prepared.find(e=>e.id===id);
 const audit=replay(snapshot,"2026-12-27");
 const specs=[
  ["auto-atlantis-lounge-2027-01-02-58997c2b61bd","trans-panic-pdx","album","766546568","https://transpanicpunk.bandcamp.com/album/songs-for-tranarchists"],
  ["auto-high-water-2027-01-04-153f0732e652","hands-of-thieves-pdx","track","415345917","https://handsofthieves.bandcamp.com/track/wrath-weaver"]
 ];
 for(const [id,artistId,type,numeric,url] of specs){
  const raw=snapshot.find(e=>e.id===id),act=get(id).musicLineup.find(a=>a.artistId===artistId);
  assert.deepEqual(program.playerType(act),[type,numeric]);assert.equal(act.url,url);
  assert(act.publishedEmbedUrl.includes("/"+type+"="+numeric+"/"));
  assert(!program.prepare([{...raw,id:"copy-unknown",url:"https://example.org/unrelated",sourcePerformers:[]}])[0].musicLineup?.some(a=>a.artistId===artistId));
  const future=make("future-"+artistId,{title:act.name,sourcePerformers:[{name:act.name,urls:[url]}]});
  assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup[0]),[type,numeric]);
  assert(!program.prepare([{...future,sourcePerformers:[{name:act.name,urls:["https://unrelated.bandcamp.com/"]}]}])[0].musicLineup?.some(a=>program.playerType(a)));
 }
 const jenny=get("auto-aladdin-theater-2026-12-31-dc59c8cb47c5");
 assert.equal(jenny.category,"Music");assert.equal(jenny.eventFormat,"live");assert.equal(jenny.startTimeKind,"show");
 assert.equal(jenny.doorsAt,"2026-12-31T19:00:00-08:00");assert.equal(jenny.musicLineup.length,3);
 assert(!audit.events.find(e=>e.id===jenny.id).rosterUnverified);
 const wrongToody=make("toody-unverified",{title:"Toody Cole and Her Band",sourcePerformers:[{name:"Toody Cole and Her Band",urls:["https://jennydontandthespurs.bandcamp.com/"]}]});
 assert(!program.prepare([wrongToody])[0].musicLineup?.length,"Shared catalog root cannot identify a different artist");
 const off=audit.events.find(e=>e.id==="auto-the-off-beat-2026-12-29-14a5e906769f");
 assert.deepEqual(off.acts.map(a=>a.name),["xBulletNymphx","PLMS"]);assert(off.rosterUnverified);assert.equal(off.linkOnly.length,0);assert.equal(off.playable.length,2);
 const noah=get("auto-high-water-2027-01-01-2ef2a0b0de42");
 assert.equal(noah.category,"Music");assert.equal(noah.eventFormat,"live");assert.equal(noah.startTimeKind,"listed");
 assert.equal(noah.musicLineup[0].artistId,"noahtheghost-pdx");
 const lenny=get("auto-high-water-2027-01-04-153f0732e652");
 assert.equal(lenny.category,"Music");assert(lenny.musicStyles.includes("Metal"));assert(lenny.musicStyles.includes("Goth & darkwave"));
 const lead=coverage([make("source-roster",{title:"Birthday benefit",sourceBilling:"First Act, Second Act",discovery:{sourceId:"high-water"}})],"2026-12-20");
 assert.deepEqual(lead.events[0].acts.map(a=>a.name),["First Act","Second Act"]);
 assert.equal(lead.events[0].linkOnly.length,0);assert(lead.events[0].rosterUnverified);
}

// Dec 28: published editorial players identify the release and numeric ID,
// while existing reviewed artist identities retain the prior links.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const specs=[
  ["auto-revolution-hall-2026-12-31-cd9019be38c4","nonbinary-girlfriend-pdx","2479472108","https://nonbinarygirlfriend.bandcamp.com/album/big-and-kind","https://nonbinarygirlfriend.bandcamp.com/album/im-not-pretty-2","fortherabbits.net"],
  ["white-eagle-saloon-talks-to-plants-werewolf-diet-scratching-tongues-2027-01-02","werewolf-diet-pdx","1328733735","https://werewolfdiet.bandcamp.com/album/landmine-territory-2","https://werewolfdiet.bandcamp.com/","maximumrocknroll.com"]
 ];
 for(const [id,artistId,albumId,url,identityUrl,host] of specs){
  const raw=snapshot.find(e=>e.id===id);
  const act=program.prepare([raw])[0].musicLineup.find(a=>a.artistId===artistId);
  assert.deepEqual(program.playerType(act),["album",albumId]);assert.equal(act.url,url);
  assert(act.evidenceUrl.includes(host));assert(act.publishedEmbedUrl.includes("/album="+albumId+"/"));
  assert.equal(reviewedListeningBill(raw).acts.find(a=>a.artistId===artistId).status,"player-verified");
  assert(!program.prepare([{...raw,id:"unreviewed-copy",url:"https://example.org/unrelated",sourcePerformers:[]}])[0].musicLineup?.some(a=>a.artistId===artistId));
  for(const link of [url,identityUrl]){
   const future=make("future-"+artistId,{title:act.name,sourcePerformers:[{name:act.name,urls:[link]}]});
   assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup[0]),["album",albumId]);
   assert(!program.prepare([{...future,sourcePerformers:[{name:act.name,urls:["https://unrelated.bandcamp.com/"]}]}])[0].musicLineup?.some(a=>program.playerType(a)));
  }
 }
 const audit=replay(snapshot,"2026-12-27");
 assert.equal(audit.windows.P1.withPlayer,44);
 // Dec 31 original bill replacement removes exactly one former performer player.
 assert.equal(audit.windows.P1.playableArtistOccurrences,78);
 assert.equal(audit.windows.P1.actionableEmbedArtistOccurrences,4);
 for(const [id,artistId] of specs){
  const row=audit.events.find(e=>e.id===id);
  assert(row.playable.some(a=>a.artistId===artistId));assert(!row.linkOnly.some(a=>a.artistId===artistId));
  assert(!row.rosterUnverified);
 }
 assert(!audit.embedPunchList.some(a=>specs.some(([,artistId])=>artistId===a.artistId)));
}

// Dec 28: original dated calendar and promoter details improve the immediate
// program without guessing performance identities, genre, or ticket stock.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const get=id=>snapshot.find(e=>e.id===id);
 const prepared=replay(snapshot,"prepared"),find=id=>prepared.find(e=>e.id===id);
 const junk="auto-alberta-street-pub-2026-12-28-554f35eaa422",walk="laurelthirst-public-house-the-walkaways-2026-12-29",off="auto-the-off-beat-2026-12-28-31b67e5831df",recital="auto-turn-turn-turn-2026-12-29-ff81229b5917";
 assert.equal(find(junk).category,"Music");assert.equal(find(junk).eventFormat,"live");
 assert.equal(find(junk).startTimeKind,"listed");assert.equal(find(junk).price,"$10 at the door");
 const act=find(junk).musicLineup.find(a=>a.artistId==="junkyard-amy-lee");
 assert.equal(act.url,"https://junkyardamylee.bandcamp.com/album/demo");
 assert(!program.playerType(act),"An artist catalog without a verified player ID stays link-only");
 assert(find(junk).musicStyles.includes("Folk & bluegrass"));
 assert(find(walk).musicStyles.includes("Rock"));
 assert.equal(find(off).price,"$8 advance / $12 door");assert.equal(find(off).eventFormat,"live");
 assert.equal(find(recital).doorsAt,"2026-12-29T19:30:00-08:00");assert.equal(find(recital).startTimeKind,"show");assert.equal(find(recital).age,"21+");
 assert.deepEqual(find(recital).sourcePerformers.map(p=>p.name),["Jerry Xmas","Black Santa","Holly Jolly","The Little Drummer Boy","Sibster Winter"]);
 assert.equal(reviewedListeningBill(find(recital)).rosterComplete,true);assert(!find(recital).musicLineup?.length);
 for(const id of ["review-goodfoot-2026-12-31-57f583d34a1b","review-goodfoot-2026-12-31-773ccbf27291"]){
  assert.match(find(id).price,id.endsWith("773ccbf27291")?/advance sold out.*door/:/Advance sold out.*door/);assert.equal(find(id).startTimeKind,"doors");
  assert(find(id).sources.some(s=>s.url==="https://thegoodfoot.com/events/"&&s.kind==="organizer"));
  assert(!find(id).statusReview);
 }
 const raw=get(recital);
 for(const change of [{sourceCheckedAt:"2026-12-29"},{sourceCheckedAt:"2026-12-28"},{status:"cancelled"},{statusReview:"Source conflict"},{url:"https://example.org/other"},{title:"Changed billing"},{startsAt:"2026-12-29T21:00:00-08:00"},{sources:[]},{doorsAt:"2026-12-29T18:00:00-08:00"}]){
  const guarded=program.prepare([{...raw,...change}])[0];
  assert(!guarded||guarded.age!=="21+","Dated detail cannot override newer/conflicting or held records");
 }
 const audit=replay(snapshot,"2026-12-28");
 assert.equal(audit.events.find(e=>e.id===recital).rosterUnverified,false);
 assert(audit.events.find(e=>e.id===junk).linkOnly.some(a=>a.artistId==="junkyard-amy-lee"));
}

// Dec 28: persist one new real player and precise joint/ensemble identities.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const ids=["auto-high-water-2027-01-04-153f0732e652","review-goodfoot-2026-12-30-51c4e2256ae1","review-goodfoot-2027-01-03-7939729a3c09"];
 const raw=snapshot.filter(e=>ids.includes(e.id)),rows=program.prepare(raw);
 const find=id=>rows.find(r=>r.id===id);
 const cryr=find(ids[0]).musicLineup.find(a=>a.artistId==="cryr-pdx");
 assert.deepEqual(program.playerType(cryr),["album","4148745551"]);
 assert.equal(cryr.url,"https://cryr.bandcamp.com/album/empty-spaces");
 assert(cryr.publishedEmbedUrl.includes("/album=4148745551/"));
 assert(cryr.evidenceUrl.includes("cvltnation.com"));
 const future=make("cryr-future",{title:"CRYR",sourcePerformers:[{name:"CRYR",urls:["https://cryr.bandcamp.com/"]}]});
 assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup[0]),["album","4148745551"]);
 assert(!program.prepare([{...future,sourcePerformers:[{name:"CRYR",urls:["https://unrelated.bandcamp.com/"]}]}])[0].musicLineup?.some(a=>program.playerType(a)));
 assert(!program.prepare([{...raw.find(e=>e.id===ids[0]),id:"unreviewed-copy",url:"https://example.org/unknown",sourcePerformers:[]}])[0].musicLineup?.some(a=>a.artistId==="cryr-pdx"));
 const joint=find(ids[1]).musicLineup.find(a=>a.artistId==="mat-randol-cheyne-queezy-pdx");
 assert(joint);assert.deepEqual(program.playerType(joint),["album","1422574142"]);
 assert.equal(find(ids[1]).musicLineup.filter(a=>a.url===joint.url).length,1);
 const audit=coverage(raw,"2026-12-28");
 assert(!audit.events.find(e=>e.id===ids[1]).acts.some(a=>a.name==="Mat Randal"||a.name==="Cheyne Queezy"),"Exact co-credited album must not produce two duplicated missing-player records");
 const deku=find(ids[2]).musicLineup.find(a=>a.artistId==="under-the-deku-tree-pdx");
 assert(deku);assert.deepEqual(program.playerType(deku),["album","2541232832"]);
 assert(!audit.events.find(e=>e.id===ids[2]).rosterUnverified);
 assert(!audit.embedPunchList.some(a=>a.artistId==="cryr-pdx"));
}

// Dec 28: closure notices are not events; separate live jazz times and
// a verified musician's published track remain precise occurrence mappings.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const {eligible}=require("../listing-tags");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const ids=["auto-the-1905-2026-12-31-864040398772","auto-the-1905-2027-01-01-f3ec5221b985","auto-the-1905-2027-01-02-97b10779c88c","auto-the-1905-2027-01-02-31c74a49ead7","auto-jack-london-revue-2026-12-30-420fbf09fbce","auto-dantes-2026-12-31-acc28d246b17","auto-showdown-2027-01-01-78c1e0f04bee","auto-star-theater-2027-01-02-b28ee40ab6dc"];
 const raw=snapshot.filter(e=>ids.includes(e.id)),prepared=program.prepare(raw),find=id=>prepared.find(e=>e.id===id);
 assert.equal(eligible(find(ids[0])),false);assert.equal(eligible(find(ids[1])),false);
 assert.equal(eligible({...find(ids[0]),description:"Live jazz from The 1905"}),true);
 assert.equal(eligible({...find(ids[0]),id:"different-actual-show"}),true);
 for(const id of ids.slice(2,4)){
  const e=find(id);assert(eligible(e));assert.equal(e.eventFormat,"live");assert.equal(e.startTimeKind,"show");assert.equal(e.age,"All ages");assert.match(e.price,/\$25/);
  assert.deepEqual(e.sourcePerformers.map(p=>p.name),["Greg Goebel","Garrett Baxter","Michael Raynor"]);
  assert(reviewedListeningBill(e).rosterComplete);
  const greg=e.musicLineup.find(a=>a.artistId==="greg-goebel-pdx");assert(greg);assert.deepEqual(program.playerType(greg),["album","2357578020"]);
 }
 for(const id of ids.slice(4)){
  const e=find(id),act=e.musicLineup.find(a=>a.artistId==="steve-drizos-pdx");
  assert.deepEqual(program.playerType(act),["track","1398046188"]);assert.equal(act.evidenceUrl,"https://stevedrizos.com/");
 }
 const future=make("steve-future",{title:"Steve Drizos",sourcePerformers:[{name:"Steve Drizos",urls:["https://stevedrizos.bandcamp.com/"]}]});
 assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup[0]),["track","1398046188"]);
 assert(!program.prepare([{...future,sourcePerformers:[{name:"Steve Drizos",urls:["https://unrelated.bandcamp.com/"]}]}])[0].musicLineup?.some(a=>program.playerType(a)));
 const audit=coverage(raw,"2026-12-28");
 assert(!audit.events.some(e=>ids.slice(0,2).includes(e.id)));
 assert(!audit.events.filter(e=>ids.slice(2,4).includes(e.id)).some(e=>e.rosterUnverified));
}

// Dec 28 lookahead: exact occurrence bindings, published numeric players,
// no-catalog research expiry, and no false inheritance from a name alone.
{
 const fs=require("node:fs");
 const {parseFile}=require("../scripts/discover-events");
 const records=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const wanted={
  "review-azoth-thief-snakes-of-russia-2027-01-16":{Thief:"3233655984"},
  "auto-black-water-2027-01-17-aaf414a64d88":{Giallo:"1986779723","Dry Socket":"2444329471","World I Hate":"1881944461","Chopping Block":"909762285"},
  "auto-dantes-2027-01-22-deed056645eb":{Scontro:"1730941871"},
  "pdx-subvert-6b1cc1a3bb17933880ecb462":{"The Crawlers":"2995865225"},
  "high-limit-two-piece-fest-2027-02-06":{Impermanence:"221912921"}
 };
 const black=records.find(e=>e.id==="auto-hawthorne-theatre-2027-01-20-5a511860449a");
 const selected=records.filter(e=>Object.hasOwn(wanted,e.id)||e.id===black.id);
 assert.equal(selected.length,6);
 const prepared=program.prepare(selected);
 for(const [id,players] of Object.entries(wanted)){
  const e=prepared.find(e=>e.id===id);
  assert(e && reviewedListeningBill(e));
  for(const [name,numeric] of Object.entries(players)){
   const a=e.musicLineup.find(x=>x.name===name);
   assert.deepEqual(program.playerType(a),["album",numeric],id+" "+name);
   assert(a.publishedEmbedUrl.includes("/album="+numeric+"/"));
   assert(a.evidenceUrl);
  }
 }
 const az=prepared.find(e=>e.id.startsWith("review-azoth-thief"));
 assert.equal(az.startTimeKind,"listed");
 assert.equal(az.age,"Not published");
 assert.equal(az.artwork.usageApproved,null);
 assert.equal(reviewedListeningBill(az).acts.length,5);
 assert(!program.prepare([{...az,id:"unreviewed-thief",musicLineup:undefined}])[0].musicLineup?.length);
 const b=coverage([black],"2026-12-28");
 assert.equal(b.events[0].acts.find(a=>a.name==="Black Flag").status,"catalog-not-found");
 assert.equal(b.totals.catalogResearchHoldArtistOccurrences,1);
 assert.equal(b.totals.playableArtistOccurrences,0);
 assert(b.reviewQueue.length===1 && b.events[0].rosterUnverified,"Unknown support remains actionable");
 assert(report(b).includes("recheck 2027-03-28"));
 const repeat=make("black-flag-verified-repeat",{title:"Black Flag",startsAt:"2027-04-02T20:00:00-07:00",sourcePerformers:[{name:"Black Flag",urls:["https://www.blackflagband.com/"]}]});
 const nameOnly=make("black-flag-unverified-repeat",{title:"Black Flag",startsAt:repeat.startsAt,sourcePerformers:[{name:"Black Flag",urls:[]}]});
 const fresh=coverage([repeat,nameOnly],"2027-03-27");
 assert.equal(fresh.events.find(e=>e.id===repeat.id).acts[0].status,"catalog-not-found");
 assert.notEqual(fresh.events.find(e=>e.id===nameOnly.id).acts[0].status,"catalog-not-found");
 const expired=coverage([repeat],"2027-03-28");
 assert.equal(expired.events[0].acts[0].status,"catalog-recheck-needed");
 assert.equal(expired.totals.unresolvedArtistOccurrences,2,"Expired catalog research plus the independently unverified full roster");
 assert(expired.events[0].acts.some(a=>a.name==="Full source lineup not independently verified" && a.status==="research-needed"));
 assert.equal(expired.reviewQueue.length,1);
 assert.equal(expired.totals.catalogResearchHoldArtistOccurrences,0);
 console.log("PASS — Dec 28 lookahead exact artist players, Azoth original source and date-limited negative research");
}

// December 29: the original release pages published these exact player IDs.
// Every new identity must resolve on a near-term bill and reuse only with a
// verified identity URL; an unrelated artist link or name alone cannot bind.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const snapshot=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const specs=[
  ["brites-pdx","album","1347776206","https://brites.bandcamp.com/album/oversaturated"],
  ["brooklyn-del-revelators-pdx","album","3969028282","https://brooklyndelandtherevelators.bandcamp.com/album/lights-and-last-resorts"],
  ["dirt-twins-pdx","album","2783250889","https://dirttwins.bandcamp.com/album/dirt-twins"],
  ["dj-og-one-pdx","track","2018521751","https://djogone.bandcamp.com/track/do-your-dance-be-f-l-u-i-d"],
  ["dry-county-crooks-pdx","album","2892513342","https://thedrycountycrooks.bandcamp.com/album/life-love-and-death"],
  ["girlgoyle-pdx","album","1434876462","https://ktneely.bandcamp.com/album/midwest"],
  ["greg-goebel-pdx","album","2357578020","https://greggoebel.bandcamp.com/album/rainy-city"],
  ["johnny-franco-brother-dom-pdx","album","3706449654","https://johnnyfranco.bandcamp.com/album/bens-garage-live"],
  ["kat-edmonson","album","2951715822","https://katedmonson.bandcamp.com/album/dreamers-do"],
  ["mat-randol-cheyne-queezy-pdx","album","1422574142","https://matrandolnbg.bandcamp.com/album/mat-randol-cheyne-queezy-generational"],
  ["my-life-in-black-and-white-pdx","album","1520849492","https://mylifeinblackandwhite.bandcamp.com/album/built-for-this"],
  ["noahtheghost-pdx","album","3834359657","https://vagueplacerecords.bandcamp.com/album/stay-alive"],
  ["obedient-pdx","album","1735954121","https://obedient1.bandcamp.com/album/live-2026"],
  ["plms-pdx","album","675460208","https://plmsbeats.bandcamp.com/album/the-timeless-project-set-from-abh-oct-19"],
  ["renato-caranto-pdx","album","4237033375","https://renatocaranto.bandcamp.com/album/the-love-has-only-grown"],
  ["resolectrics-pdx","album","2719390593","https://resolectrics.bandcamp.com/album/high-water-2"],
  ["swiggle-mandela-pdx","album","2445226195","https://swigglemandela.bandcamp.com/album/the-teachings"],
  ["talks-to-plants-pdx","album","1907876617","https://talkstoplants.bandcamp.com/album/weird-symmetry"],
  ["the-eye-see-yous-pdx","album","36586649","https://theeyeseeyous.bandcamp.com/album/time-for-turbulence"],
  ["toody-cole-her-band-pdx","album","794173570","https://jennydontandthespurs.bandcamp.com/album/dagger-moon-running-out-of-time"],
  ["tradie-pdx","album","172428205","https://tradie.bandcamp.com/album/but-if-i-try"],
  ["under-the-deku-tree-pdx","album","2541232832","https://underthedt.bandcamp.com/album/under-the-deku-tree"],
  ["xbulletnymphx-pdx","album","3677255752","https://254scienceandresearch.bandcamp.com/album/nympho-sweat-ep"],
  ["yak-attack-pdx","album","2871972800","https://yakattackpdx.bandcamp.com/album/the-radiant-kind"]
 ];
 const near=snapshot.filter(e=>e.startsAt.slice(0,10)>="2026-12-29"&&e.startsAt.slice(0,10)<="2027-01-04");
 const calendar=program.prepare(near);
 for(const [id,type,numeric,url] of specs){
  const act=calendar.flatMap(e=>e.musicLineup||[]).find(a=>a.artistId===id);
  assert(act,id+" must resolve to a current dated bill");
  assert.deepEqual(program.playerType(act),[type,numeric]);assert.equal(act.url,url);
  assert.equal(act.evidenceUrl,url);assert.equal(act.checkedAt,"2026-12-29");
  assert(act.publishedEmbedUrl.includes("/"+type+"="+numeric+"/"));
  const future=make("verified-repeat-"+id,{title:act.name,sourcePerformers:[{name:act.name,urls:[url]}]});
  const acts=program.prepare([future])[0].musicLineup;
  assert.deepEqual(program.playerType(acts.find(a=>a.artistId===id)),[type,numeric]);
  for(const urls of [[],["https://unrelated.bandcamp.com/"]]){
   const wrong=program.prepare([{...future,sourcePerformers:[{name:act.name,urls}]}])[0];
   assert(!wrong.musicLineup?.some(a=>a.artistId===id&&program.playerType(a)),id+" must not inherit by name alone");
  }
 }
 const reso=calendar.find(e=>e.id==="laurelthirst-public-house-the-resolectrics-2027-01-02");
 const rhap=calendar.find(e=>e.id==="laurelthirst-public-house-rhapsody-in-red-2026-12-30");
 assert(reso&&rhap);assert.equal(reso.startsAt,"2027-01-02T18:00:00-08:00");assert.equal(rhap.startsAt,"2026-12-30T18:00:00-08:00");
 assert.equal(reso.musicLineup[0].artistId,"resolectrics-pdx");assert(!rhap.musicLineup?.length);
 assert.equal(near.filter(e=>e.url===reso.url).length,1);assert.equal(near.filter(e=>e.url===rhap.url).length,1);
 const a=coverage(near,"2026-12-29");
 assert.equal(a.windows.P0.actionableEmbedArtistOccurrences,1);assert.equal(a.windows.P1.actionableEmbedArtistOccurrences,3);
 assert.deepEqual(a.embedPunchList.map(x=>x.artistId).sort(),["beast-parade-pdx","blue-pine-pdx","eric-ziegenhagen-pdx","uncanny-valley-girls-pdx"]);
 assert(a.events.some(e=>e.rosterUnverified),"Confirmed players do not prove complete rosters");
 console.log("PASS — 24 independently published Dec 29 player IDs, exact bill reuse, disambiguation, and residual holds");
}

// The extended Dec 29 review adds exact artist-level players and preserves
// unresolved rosters, original source metadata and calendar-only identity.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const rows=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const additions=rows.filter(e=>e.addedIn==="review-2026-12-29-p0-p1-reconciliation"&&/^review-(blue-diamond|havalina|kellys-olympian)-/.test(e.id));
 assert.equal(additions.length,23);
 assert.equal(additions.filter(e=>e.venue==="The Blue Diamond").length,10);
 assert.equal(additions.filter(e=>e.venue==="Havalina").length,11);
 assert.equal(additions.filter(e=>e.venue==="Kelly’s Olympian").length,2);
 const rechecked = new Map([
    ["review-blue-diamond-2026-12-30-soul-cookin",{title:"Vintage Soul",url:"https://bluediamondpdx.net/event/soul-cookin-2/2026-12-30/",startsAt:"2026-12-30T19:00:00-08:00",doorsAt:"2026-12-30T18:00:00-08:00"}],
    ["review-blue-diamond-2027-01-02-bruce-thomas-smith",{title:"Bon Ton Rulers",url:"https://bluediamondpdx.net/event/bon-ton-rulers/",startsAt:"2027-01-02T20:00:00-08:00",doorsAt:"2027-01-02T18:00:00-08:00"}],
 ]);
 assert(additions.every(e=>e.category==="Music"&&e.sources.some(s=>s.kind==="organizer"&&s.url===e.url)&&e.sourceCheckedAt===(rechecked.has(e.id)?"2026-12-30":"2026-12-29")));
 for(const [id,expected] of rechecked){
  const e=additions.find(row=>row.id===id);assert(e);
  for(const [key,value] of Object.entries(expected))assert.equal(e[key],value);
  assert.equal(e.startTimeKind,"show");assert.equal(e.age,"21+");
  const review=reviewedListeningBill(e);assert(review);assert.deepEqual(review.acts.map(a=>a.name),[e.title]);
 }
 const prepared=program.prepare(additions), expected={"renee-muzquiz-pdx":"4228868615","joel-astley-seattle":"1410881805","pete-krebs-pdx":"775260815","jet-black-pearl-pdx":"3653198333"};
 const actual=prepared.flatMap(e=>(e.musicLineup||[]).filter(a=>program.playerType(a)));
 assert.equal(actual.length,5);
 assert.deepEqual([...new Set(actual.map(a=>a.artistId))].sort(),Object.keys(expected).sort());
 for(const a of actual){
  assert.deepEqual(program.playerType(a),["album",expected[a.artistId]]);
  assert(a.publishedEmbedUrl.includes("/album="+expected[a.artistId]+"/"));
  const future=make("future-"+a.artistId,{title:a.name,sourcePerformers:[{name:a.name,urls:[a.url]}]});
  assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup[0]),["album",expected[a.artistId]]);
  assert(!program.prepare([{...future,sourcePerformers:[{name:a.name,urls:[]}]}])[0].musicLineup?.some(x=>x.artistId===a.artistId&&program.playerType(x)));
 }
 const nye=additions.filter(e=>e.startsAt.slice(0,10)==="2026-12-31");
 assert.equal(nye.length,4);
 const hav=nye.filter(e=>e.venue==="Havalina");assert.equal(hav.length,2);
 assert(hav.some(e=>e.endsAt==="2027-01-01T01:00:00-08:00"));
 assert.equal(nye.filter(e=>e.venue==="The Blue Diamond").length,1,"NYE special replaces candidate ordinary weekly recurrence");
 const jam=additions.filter(e=>e.title.includes("Blues Jam"));
 assert.equal(jam.length,2);assert(jam.every(e=>!reviewedListeningBill(e).rosterComplete));
 const a=coverage(additions,"2026-12-29");assert.equal(a.windows.P0.occurrences,2);assert.equal(a.windows.P1.occurrences,10);assert.equal(a.windows.P2.occurrences,11);
 assert.equal(a.windows.P1.playableArtistOccurrences,1);assert.equal(a.windows.P2.playableArtistOccurrences,4);
 console.log("PASS — 23 new source-confirmed music occurrences, four exact album IDs, five artist appearances and distinct NYE bills");
}

// Extended Dec 29 coverage: same PR, original event sources and explicitly
// credited artist recordings. A shared catalog doesn't prove member identity.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const rows=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const added=rows.filter(e=>e.addedIn==="review-2026-12-29-p0-p1-reconciliation"&&/^review-(spare-room|artichoke-music|hostel-cafe)-/.test(e.id));
 assert.equal(added.length,13);
 assert(added.every(e=>e.category==="Music"&&e.sources.some(s=>s.kind==="organizer"&&s.url===e.url)));
 const prepared=program.prepare(added),expected={"someday-diamonds-pdx":["album","2810550108"],"ravines-pdx":["album","1717129790"],"western-union-hall-pdx":["track","2572225554"],"allison-graves-pdx":["album","3180066578"],"three-ds-pdx":["album","2223443415"],"madeline-hawthorne-mt":["album","573139580"],"blair-borax-pdx":["album","271325643"]};
 const actual=prepared.flatMap(e=>(e.musicLineup||[]).filter(a=>program.playerType(a)));
 assert.equal(actual.length,7);assert.deepEqual(actual.map(a=>a.artistId).sort(),Object.keys(expected).sort());
 for(const a of actual){
  assert.deepEqual(program.playerType(a),expected[a.artistId]);
  assert(a.publishedEmbedUrl.includes("/"+expected[a.artistId].join("=")+"/"));
  const future=make("future-"+a.artistId,{title:a.name,sourcePerformers:[{name:a.name,urls:[a.url]}]});
  assert.deepEqual(program.playerType(program.prepare([future])[0].musicLineup.find(x=>x.artistId===a.artistId)),expected[a.artistId]);
  assert(!program.prepare([{...future,sourcePerformers:[{name:a.name,urls:["https://wrong.bandcamp.com/"]}]}])[0].musicLineup?.some(x=>x.artistId===a.artistId&&program.playerType(x)));
 }
 const nye=added.filter(e=>e.startsAt.startsWith("2026-12-31"));assert.equal(nye.length,3);
 assert(nye.some(e=>e.price==="Sold out"&&e.venue==="Artichoke Community Music"));
 assert(!reviewedListeningBill(nye.find(e=>e.venue==="The Spare Room")).rosterComplete);
 assert(!reviewedListeningBill(nye.find(e=>e.venue==="Hostel Cafe")).rosterComplete);
 const three=prepared.find(e=>e.title==="The Three Ds and Jill Townley");
 assert.equal(three.musicLineup.filter(x=>program.playerType(x)).length,1);
 const a=coverage(added,"2026-12-29");
 assert.equal(a.windows.P0.occurrences,1);assert.equal(a.windows.P1.occurrences,5);assert.equal(a.windows.P2.occurrences,7);
 assert.equal(a.windows.P2.playableArtistOccurrences,7);assert.equal(a.windows.P2.withPlayer,4);
 console.log("PASS — 13 original dated performances, seven credited player IDs, no speculative roster or cancellation");
}

// Dec 30 QA corrections preserve exact IDs and source/time semantics. All
// new records are individually dated original-source cards, not inferred repeats.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const rows=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const coffin=rows.find(e=>e.id==="auto-coffin-club-2026-12-30-a3aae1c23784");
 assert(coffin);assert.equal(coffin.startsAt,"2026-12-30T22:00:00-08:00");
 assert.equal(coffin.doorsAt,"2026-12-30T20:00:00-08:00");
 assert.equal(coffin.startTimeKind,"show");assert.equal(coffin.age,"21+");
 assert(!coffin.tags.includes("Time needs confirmation"));
 assert.equal(coffin.url,"https://tickets.venuepilot.com/e/return-to-the-coffin-batcave-edition-2026-12-30-the-coffin-portland-06f717");
 const additions=rows.filter(e=>e.addedIn==="review-2026-12-30-qa-reconciliation");
 assert.equal(additions.length,50);assert.equal(new Set(additions.map(e=>e.id)).size,50);
 for(const [venue,count] of [["The Blue Diamond",33],["The Goodfoot",9],["Covert Café",5],["Sonder Listening Bar",3]])assert.equal(additions.filter(e=>e.venue===venue).length,count);
 assert(additions.every(e=>e.sourceCheckedAt==="2026-12-30"&&e.sources.some(s=>s.url===e.url&&s.kind==="organizer")&&e.startsAt.endsWith("-08:00")&&(!e.endsAt||Date.parse(e.endsAt)>Date.parse(e.startsAt))));
 const blue=additions.filter(e=>e.venue==="The Blue Diamond");assert.equal(new Set(blue.map(e=>e.url)).size,33);
 assert(blue.filter(e=>e.title!=="Lisa Mann"||!e.url.endsWith("/lisa-mann/")).every(e=>e.startTimeKind==="listed"&&e.age==="Not published"&&e.free===null));
 assert(additions.filter(e=>e.venue==="The Goodfoot"&&e.title!=="Patterns Fly with MAE.SUN").every(e=>e.startTimeKind==="doors"));
 assert.equal(additions.find(e=>e.title==="A Night with Joeski").endsAt,null);
 console.log("PASS — Dec 30 explicit Coffin timing, original Blue Diamond reconciliation and 50 dated original music records");
}

// Dec 31 same provider occurrence can have simultaneous bill and clock corrections.
{
 const fs=require("node:fs"),{parseFile}=require("../scripts/discover-events");
 const rows=parseFile(fs.readFileSync(require("node:path").join(__dirname,"../events.js"),"utf8")).events;
 const event=rows.find(e=>e.id==="auto-turn-turn-turn-2026-12-31-bd7f5be03643");
 assert.equal(event.title,"Dirt Twins + The Gutters + The Fur Coats + RLLRBLL");assert.equal(event.startsAt,"2026-12-31T20:30:00-08:00");assert.equal(event.doorsAt,"2026-12-31T20:00:00-08:00");assert.equal(event.startTimeKind,"show");assert.equal(event.age,"21+");
 assert.equal(event.url,"https://app.opendate.io/e/dirt-twins-the-gutters-the-fur-coats-rllrbll-december-31-2026-817030");assert.equal(rows.filter(e=>e.url.endsWith("-817030")).length,1);
 assert(!program.prepare([event])[0].musicLineup.some(a=>a.artistId==="sad-horse-pdx"));
 const circle=rows.find(e=>e.id==="auto-atlantis-lounge-2027-01-03-05f827ccf03c");
 assert.equal(circle.startsAt,"2027-01-10T15:00:00-08:00");assert.equal(circle.age,"All ages");assert.equal(rows.filter(e=>e.url===circle.url).length,1);
 const fresh=rows.filter(e=>e.addedIn==="review-2026-12-31-qa-reconciliation"); assert.equal(fresh.length,8);assert.equal(new Set(fresh.map(e=>e.url)).size,8);
 assert.equal(fresh.filter(e=>e.title.startsWith("Open Mic")&&e.startTimeKind==="show").length,4);
}
