"use strict";
const assert=require("node:assert/strict");
const program=require("../program");
const {coverage,report}=require("../scripts/report-listening-coverage");
const {reviewedArtistIdentities}=require("../listing-tags");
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
assert.equal(reviewedArtistIdentities(happy)[0].artistId,"happy-sad-face-la");
assert.equal(program.prepare([happy])[0].musicLineup[0].url,"https://happysadface.bandcamp.com/album/put-a-shield-on-your-heart");
assert.equal(reviewedArtistIdentities({...happy,title:"Different bill"}).length,0);
const audit=coverage(all,"2026-12-20");
assert.equal(audit.totals.occurrences,9);
assert.equal(audit.totals.withPlayer,3);
assert.equal(audit.totals.withBandcamp,5);
assert.equal(audit.distinctPlayableArtists,2);
assert.equal(audit.windows.P2.withPlayer,1);
assert.match(report(audit),/No absence of Bandcamp/);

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
  const event=make("auto-turn-turn-turn-2026-12-31-bd7f5be03643",{"title": "Dirt Twins + The Fur Coats + Sad Horse + RLLRBLL", "venue": "Turn! Turn! Turn!", "startsAt": "2026-12-31T20:00:00-08:00", "url": "https://app.opendate.io/e/dirt-twins-the-fur-coats-sad-horse-rllrbll-december-31-2026-817030"});
  assert(program.prepare([event])[0].musicLineup.some(a=>a.artistId==="the-fur-coats-pdx" && program.playerType(a)));
  assert(!program.prepare([{...event,title:"Changed bill"}])[0].musicLineup?.some(a=>a.artistId==="the-fur-coats-pdx"));
}
{
  const event=make("auto-turn-turn-turn-2026-12-26-f567046b4579",{"title": "Marcia Bassett & St Celfer + Nowhere Flower + The Tenses", "venue": "Turn! Turn! Turn!", "startsAt": "2026-12-26T20:00:00-08:00", "url": "https://app.opendate.io/e/marcia-bassett-st-celfer-nowhere-flower-the-tenses-december-26-2026-806257"});
  assert(program.prepare([event])[0].musicLineup.some(a=>a.artistId==="nowhere-flower-pdx" && program.playerType(a)));
  assert(!program.prepare([{...event,title:"Changed bill"}])[0].musicLineup?.some(a=>a.artistId==="nowhere-flower-pdx"));
}

console.log("PASS — calendar-wide albums/tracks, original performer evidence, reuse across dates, ambiguity holds, and date-first coverage");
