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

console.log("PASS — calendar-wide albums/tracks, original performer evidence, reuse across dates, ambiguity holds, and date-first coverage");
