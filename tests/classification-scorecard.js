const assert=require('node:assert/strict');
const {metrics}=require('../scripts/report-tag-coverage');
const {render}=require('../scripts/classification-scorecard');
const m=metrics({listings:10,withInterest:6,withStyle:3,missing:[1,2,3,4],needStyle:[1,2]},'2026-12-07');
assert.equal(m.confirmedMusic,5);
assert.equal(m.missingInterest,4);
assert.match(render(m),/60.0%/);
assert.match(render(m),/30.0%/);
assert.match(render(metrics({listings:0,withInterest:0,withStyle:0,missing:[],needStyle:[]},'2026-12-07')),/Not applicable/);
console.log('Classification scorecard fixtures passed');

const {coverage}=require('../scripts/report-tag-coverage');
const {artistPilotMetrics,renderArtistPilot}=require('../scripts/discover-events');
const base={venue:'Fixture Venue',category:'Music',url:'https://example.org/show',tags:[],musicStyles:['Metal'],title:'Fixture metal bill'};
const day='2026-12-10';
const occurrence=(id,date,extra={})=>({...base,id,startsAt:date+'T20:00:00-08:00',...extra});
const snapshot=metrics(coverage([
 occurrence('one',day,{eventFormat:'live'}),
 occurrence('two','2026-12-11',{eventFormat:'dj'}),
 occurrence('three','2026-12-12',{eventFormat:'unverified',musicStyles:['Metal','Punk']}),
 occurrence('four','2026-12-13',{musicStyles:[]}),
 occurrence('five','2026-12-14',{category:'Unclassified',musicStyles:[]}),
 occurrence('past','2026-12-01')
],day),day);
assert.equal(snapshot.listings,5);
assert.equal(snapshot.confirmedMusic,4);
assert.deepEqual(snapshot.genres.find(g=>g.genre==='Metal'),{genre:'Metal',occurrences:3,bills:1,live:1,dj:1,mixed:0,unverifiedOrOther:1});
assert.equal(snapshot.venues[0].knownMusic,4);
assert.equal(snapshot.venues[0].withGenre,3);
assert.equal(snapshot.venues[0].unresolvedType,1);
assert.match(render(snapshot),/Genre gaps by venue/);
const source={id:'twilight',status:'pilot-enabled',adapter:'twilight-html'};
const sourceEvent={...base,id:'observed',discovery:{sourceId:source.id},tags:['Artist-evidenced Metal'],sourcePerformers:[{name:'Year of the Cobra',urls:['https://yearofthecobra.bandcamp.com/album/year-of-the-cobra']},{name:'Unresolved fixture',urls:[]}],artistGenreEvidence:[{name:'Year of the Cobra'}]};
const observed=artistPilotMetrics([{event:sourceEvent},{event:sourceEvent},{event:{...sourceEvent,id:'unknown',sourcePerformers:[],artistGenreEvidence:[],tags:[]}}],[{id:source.id,status:'checked'}],[source]);
assert.deepEqual(observed.map(({unresolved,lineupResearch,...totals})=>totals),[{sourceId:'twilight',status:'checked',observed:2,music:2,structured:1,matchedBills:1,performers:2,matched:1,unmatched:1,genreAddedBills:1,lineupUnverified:1}]);
assert.equal(observed[0].unresolved.length,1);
assert.equal(observed[0].unresolved[0].reason,'missing-identity-link');
assert.equal(observed[0].unresolved[0].eventId,'observed');
assert.match(renderArtistPilot(observed),/Unresolved fixture/);
assert.match(renderArtistPilot(observed),/before reconciliation/);
const failed=artistPilotMetrics([],[{id:source.id,status:'failed'}],[source])[0];
assert.equal(failed.status,'failed');
assert.equal(failed.observed,0);
console.log('Artist pilot and genre/venue scorecard fixtures passed');

const {diagnoseSourceArtist,sourceArtistReview}=require('../listing-tags');
const verifiedUrl='https://yearofthecobra.bandcamp.com/album/year-of-the-cobra';
const identityCases=[
 [{name:' Year of the COBRA ',urls:[verifiedUrl]},'matched',1,1],
 [{name:'Year of the Cobra',urls:[]},'missing-identity-link',1,0],
 [{name:'Unknown artist',urls:[]},'missing-identity-link',0,0],
 [{name:'Year of the Cobra',urls:['https://example.org/another-artist']},'name-known-link-mismatch',1,0],
 [{name:'Unconfirmed alias',urls:[verifiedUrl]},'link-known-name-mismatch',0,1],
 [{name:'Unknown artist',urls:['https://example.org/unknown']},'registry-gap',0,0],
 [{name:'Year of the Cobra',urls:[verifiedUrl+'?other=1']},'missing-identity-link',1,0],
 [{name:'',urls:[verifiedUrl]},'missing-name',0,1]
];
for(const [performer,reason,nameCandidates,linkCandidates] of identityCases){
 const d=diagnoseSourceArtist(performer);
 assert.equal(d.reason,reason);
 assert.equal(d.nameCandidates,nameCandidates);
 assert.equal(d.linkCandidates,linkCandidates);
 assert.equal(!!sourceArtistReview([performer])?.evidence.length,reason==='matched','Diagnostics must use the same match predicate');
}
const diagnosticReport=renderArtistPilot([{...observed[0],unresolved:[{...observed[0].unresolved[0],name:'<script>|bad\nmarkup',links:[]}]}]);
assert(!diagnosticReport.includes('<script>'));
assert.match(diagnosticReport,/&lt;script&gt; bad markup/);
console.log('Artist identity diagnostic fixtures passed');

const {extractLineupCandidates,collapsedLineup}=require('../scripts/lineup-candidates');
// Captured from the 2026-12-08 Twilight diagnostic artifact (run 48234803406).
const twilightTitles=[
 ['Ignite w/ Year of the Cobra, Berzerk, Witness The End',['Ignite','Year of the Cobra','Berzerk','Witness The End']],
 ['Clyde McGee & The Milltailers, Jesco Payne & the Pain Killers, Brooklyn Del & The Revelators',['Clyde McGee & The Milltailers','Jesco Payne & the Pain Killers','Brooklyn Del & The Revelators']],
 ['PUNKMAS 4! A Benefit for New Avenues for Youth w/ Systemic Collapse, The Seditionist, The Kops, Trans Panic',['Systemic Collapse','The Seditionist','The Kops','Trans Panic']],
 ['Drowsy (Record Release Show) w/ Rapid Eye, Deaf Dreamer',['Drowsy','Rapid Eye','Deaf Dreamer']],
 ['999 Kra! (20 Year Reunion Show) w/ Tonight We Launch, Mechlo, Denim Dad, Thee Three DJs',['999 Kra!','Tonight We Launch','Mechlo','Denim Dad','Thee Three DJs']],
 ['Wizzerd w/ La\u0301Goon, Mount Saturn',['Wizzerd','LáGoon','Mount Saturn']],
 ['Simple Shapes w/ Blister, Slender Gems, Mr. Boy',['Simple Shapes','Blister','Slender Gems','Mr. Boy']],
 ['Cumbia Night!',[]],
 ['Alterlatino Night!',[]],
 ['Understatement of the Year (Pop-Punk Covers)-A NYE Pop-Punk Dance Party!',[]],
 ['Witch, Please! "Sparkle Motion"-Your Monthly Magical Queer Dance Party w/ Dj Blanche Deverheaux',['Dj Blanche Deverheaux']],
 ['Conjurer w/ Armed for Apocalypse & Guest',['Conjurer','Armed for Apocalypse']],
 ['Scott Pilgrim vs. The Dance Floor-A night of Dance-Punk, Electroclash, Indietronic',[]]
];
for(const [title,expected] of twilightTitles)assert.deepEqual(extractLineupCandidates(title).candidates,expected,title);
assert.deepEqual(extractLineupCandidates('Band A w/ Band B (Live, acoustic), Band C').candidates,['Band A','Band B (Live, acoustic)','Band C']);
assert.deepEqual(extractLineupCandidates('A + B & C').candidates,[]);
assert.deepEqual(extractLineupCandidates('Band A w/ Band B w/ Band C').candidates,[]);
assert.deepEqual(extractLineupCandidates('Band A w/ special guest').candidates,['Band A']);
const collapsedEvents=twilightTitles.map(([title],i)=>({event:{...sourceEvent,id:'collapsed-'+i,title,sourcePerformers:[{name:title,urls:[]}],artistGenreEvidence:[],tags:[],musicStyles:[]}}));
const lineupRows=artistPilotMetrics(collapsedEvents,[{id:source.id,status:'checked'}],[source])[0];
assert.equal(lineupRows.lineupResearch.length,13);
assert.equal(lineupRows.lineupResearch.filter(row=>row.candidates.length).length,9);
assert.equal(lineupRows.lineupResearch.reduce((n,row)=>n+row.candidates.length,0),29);
assert.equal(lineupRows.matched,0);
assert.equal(lineupRows.genreAddedBills,0);
assert(lineupRows.lineupResearch[0].candidates.some(a=>a.name==='Year of the Cobra'&&a.registryNameCandidates===1));
assert.match(renderArtistPilot([lineupRows]),/Collapsed lineup research/);
assert.equal(collapsedLineup({...collapsedEvents[0].event,category:'Performance'}),null);
assert.equal(collapsedLineup({...collapsedEvents[0].event,sourcePerformers:[{name:'Ignite',urls:[]}]}),null);
assert.equal(collapsedLineup({...collapsedEvents[0].event,sourcePerformers:[{name:collapsedEvents[0].event.title,urls:['https://example.org/artist']}]}),null);
assert.equal(collapsedLineup({...collapsedEvents[0].event,sourcePerformers:[{name:'Ignite',urls:[]},{name:'Year of the Cobra',urls:[]}]}),null);
console.log('Collapsed lineup candidate extraction fixtures passed');

const priorEvent={...base,id:'prior',venue:'High Water Mark Lounge',url:'https://www.treetix.com/event/204963/highwatermark',startsAt:'2026-12-08T20:00:00-08:00',performerTags:[
 {name:'Witness The End',url:'https://witnessfixture.bandcamp.com/',styles:['Hardcore']},
 {name:'Ignite',url:'https://unverified.example.org/',styles:['Metal']}
]};
const leads=artistPilotMetrics([collapsedEvents[0]],[{id:source.id,status:'checked'}],[source],[priorEvent,{...priorEvent},{...priorEvent,venue:'Other Venue'}])[0];
const witness=leads.lineupResearch[0].candidates.find(a=>a.name==='Witness The End');
assert.equal(witness.priorEvidence.length,1);
assert.equal(witness.priorEvidence[0].eventUrl,priorEvent.url);
assert.equal(leads.lineupResearch[0].candidates.find(a=>a.name==='Ignite').priorEvidence.length,0);
assert.equal(leads.matched,0);
assert.equal(leads.genreAddedBills,0);
assert.match(renderArtistPilot([leads]),/https:\/\/witnessfixture\.bandcamp\.com/);
assert.deepEqual(collapsedEvents[0].event.musicStyles,[]);
console.log('Prior approved performer evidence remains research-only');


// Reviewed exact occurrences at Doug Fir's new room, captured from the
// December 8 canonical snapshot. These are not inferred future repeats.
const dougFirReviewed = [
  [
    {
      "id": "auto-doug-fir-2027-02-18-9ec2a6f3cf11",
      "title": "Horse Feathers",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-02-18T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/horse-feathers/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Americana"
    ],
    [
      "Horse Feathers"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-02-19-efba97e10acf",
      "title": "Horse Feathers",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-02-19T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/horse-feathers-2/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Americana"
    ],
    [
      "Horse Feathers"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-02-20-5d5c526f99db",
      "title": "Deerhoof (Masks Requested by Artist)",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-02-20T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/deerhoof-masks-requested-by-artist/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Rock",
      "Noise & experimental"
    ],
    [
      "Deerhoof"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-02-21-45f0264df9a6",
      "title": "Deerhoof (Masks Requested by Artist)",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-02-21T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/deerhoof-masks-requested-by-artist-2/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Rock",
      "Noise & experimental"
    ],
    [
      "Deerhoof"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-02-24-ca3d4befe4b3",
      "title": "Cloud Nothings",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-02-24T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/cloud-nothings/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Indie & alternative",
      "Rock"
    ],
    [
      "Cloud Nothings"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-02-26-3fd799e45faa",
      "title": "Stephen Malkmus",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-02-26T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/stephen-malkmus-4/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Rock"
    ],
    [
      "Stephen Malkmus"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-02-27-5dc1a32e427f",
      "title": "Stephen Malkmus",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-02-27T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/stephen-malkmus/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Rock"
    ],
    [
      "Stephen Malkmus"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-02-28-cb310cc2a902",
      "title": "Stephen Malkmus",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-02-28T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/stephen-malkmus-2/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Rock"
    ],
    [
      "Stephen Malkmus"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-03-01-ebb5b769451c",
      "title": "Stephen Malkmus",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-03-01T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/stephen-malkmus-3/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Rock"
    ],
    [
      "Stephen Malkmus"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-03-11-d867a0261f26",
      "title": "Brant Bjork",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-03-11T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/brant-bjork/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Rock"
    ],
    [
      "Brant Bjork"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-03-12-157aabc1560b",
      "title": "Ural Thomas & The Pain",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-03-12T20:00:00-08:00",
      "url": "https://dougfirlounge.com/event/ural-thomas-the-pain/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "R&B & soul"
    ],
    [
      "Ural Thomas & The Pain"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-03-31-1a3e19c588c8",
      "title": "Flooding + Her New Knife",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-03-31T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/flooding-her-new-knife/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Noise & experimental",
      "Rock",
      "Post-punk",
      "Hardcore",
      "Indie & alternative"
    ],
    [
      "Flooding",
      "Her New Knife"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-04-02-ee7cce2eb32c",
      "title": "Fat Dog",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-04-02T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/fat-dog/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Punk",
      "Electronic & dance",
      "Pop",
      "Rock"
    ],
    [
      "Fat Dog"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-04-05-e3483c8a0ce2",
      "title": "Gotts Street Park Presents: Somewhere Here Tour 2027 USA",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-04-05T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/gotts-street-park-presents-somewhere-here-tour-2027-usa/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "R&B & soul",
      "Hip-hop & rap",
      "Jazz"
    ],
    [
      "Gotts Street Park"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-04-16-8dbe7661466e",
      "title": "KUMO 99 – UP FOR AIR TOUR",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-04-16T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/kumo-99-up-for-air-tour/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Electronic & dance",
      "Noise & experimental"
    ],
    [
      "KUMO 99"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-04-23-c1e535d9d6b4",
      "title": "Quasi",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-04-23T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/quasi/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Indie & alternative",
      "Rock"
    ],
    [
      "Quasi"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-04-24-165496c63f0a",
      "title": "Quasi",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-04-24T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/quasi-2/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Indie & alternative",
      "Rock"
    ],
    [
      "Quasi"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-05-04-39a0cd589c81",
      "title": "Earth Tongue",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-05-04T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/earth-tongue/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Rock"
    ],
    [
      "Earth Tongue"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-05-21-ed99a15f2bbb",
      "title": "Jerry’s Middle Finger",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-05-21T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/jerrys-middle-finger/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Blues",
      "Reggae & ska",
      "R&B & soul",
      "Rock"
    ],
    [
      "Jerry’s Middle Finger"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-05-22-6a4ff024a078",
      "title": "Jerry’s Middle Finger",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-05-22T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/jerrys-middle-finger-2/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Blues",
      "Reggae & ska",
      "R&B & soul",
      "Rock"
    ],
    [
      "Jerry’s Middle Finger"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-06-04-9198abf25ef7",
      "title": "Blitzen Trapper",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-06-04T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/blitzen-trapper/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Folk & bluegrass",
      "Indie & alternative"
    ],
    [
      "Blitzen Trapper"
    ]
  ],
  [
    {
      "id": "auto-doug-fir-2027-06-05-309d3b1ac98b",
      "title": "Blitzen Trapper",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-06-05T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/blitzen-trapper-2/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Folk & bluegrass",
      "Indie & alternative"
    ],
    [
      "Blitzen Trapper"
    ]
  ]
];
const {apply:applyListingTags}=require('../listing-tags');
for (const [event,styles,artistNames] of dougFirReviewed) {
  const prepared=applyListingTags(event);
  assert.deepEqual([...prepared.musicStyles].sort(),[...styles].sort(),event.id);
  assert.deepEqual(prepared.artistGenreEvidence.map(a=>a.name),artistNames,event.id);
  assert(prepared.artistGenreEvidence.every(a=>a.url.startsWith('https://')&&a.basis),event.id);
  assert(prepared.eventTypes.includes('Music'),event.id);
  assert.equal(event.category,'Unclassified','Preserve source category');
  assert.equal(event.musicStyles,undefined,'Do not mutate imported data');
  for(const change of [
    {id:'unreviewed-'+event.id},
    {title:event.title+' (changed bill)'},
    {venue:'Other Venue'},
    {startsAt:'2028-01-01T20:00:00-08:00'},
    {url:'https://example.org/another-bill'}
  ]) {
    const changed=applyListingTags({...event,...change});
    assert.equal(changed.artistGenreEvidence,undefined,'Reject nonmatching exact occurrence');
    assert.equal(changed.musicStyles.length,0,'Never transfer genre on a name or venue alone');
  }
}
const dougFirCoverage=coverage(dougFirReviewed.map(([event])=>event),'2026-12-08');
assert.equal(dougFirCoverage.listings,22);
assert.equal(dougFirCoverage.withInterest,22);
assert.equal(dougFirCoverage.withStyle,22);
assert.equal(dougFirCoverage.needStyle.length,0);
assert.equal(dougFirCoverage.musicWithArtistEvidence,22);
assert.deepEqual(applyListingTags(dougFirReviewed[2][0]).unreviewedArtists,['Earthball']);
assert.deepEqual(applyListingTags(dougFirReviewed[4][0]).unreviewedArtists,['Spite House']);
console.log('Doug Fir cohort: 22 exact dated occurrences, evidence, unchanged raw records and identity mismatch guards passed');


// A dated full-snapshot observation makes the proposed result reproducible in
// PR CI, where the main-only classification artifact is not retained.
// Do not assert fixed aggregate totals as the approved dataset evolves.
const approvedDougSnapshot=require('../scripts/discover-events').parseFile(
  require('node:fs').readFileSync(require('node:path').join(__dirname,'../events.js'),'utf8')
).events;
const dougFirSnapshotDate='2026-12-08';
const dougFirSnapshot=metrics(coverage(approvedDougSnapshot,dougFirSnapshotDate),dougFirSnapshotDate);
const dougFirVenueSnapshot=dougFirSnapshot.venues.find(v=>v.venue==='Doug Fir Lounge');
console.log('Doug Fir delivery observation '+JSON.stringify({
  from:dougFirSnapshot.from,listings:dougFirSnapshot.listings,withInterest:dougFirSnapshot.withInterest,
  missingInterest:dougFirSnapshot.missingInterest,withStyle:dougFirSnapshot.withStyle,
  confirmedMusic:dougFirSnapshot.confirmedMusic,missingMusicGenre:dougFirSnapshot.missingMusicGenre,
  venue:dougFirVenueSnapshot
}));


// 45 East confirmed-music gap recovery: exact approved occurrences, not venue-wide genre inference.
const eastReviewed=[
  {
    "id": "auto-45-east-2026-12-11-a212e6ef4892",
    "title": "SETH DAVID + SCHMUX",
    "venue": "45 East",
    "startsAt": "2026-12-11T00:00:00-08:00",
    "url": "https://tixr.com/groups/45east/sethdavid1211",
    "category": "Music",
    "tags": []
  },
  {
    "id": "auto-45-east-2026-12-12-9974fc64b0a4",
    "title": "BRYCE ALAKAI",
    "venue": "45 East",
    "startsAt": "2026-12-12T00:00:00-08:00",
    "url": "https://tixr.com/groups/45east/brycealakai1212",
    "category": "Music",
    "tags": []
  },
  {
    "id": "auto-45-east-2026-12-18-97541c796451",
    "title": "GRAVEDGR",
    "venue": "45 East",
    "startsAt": "2026-12-18T00:00:00-08:00",
    "url": "https://tixr.com/groups/45east/gravedgr1218",
    "category": "Music",
    "tags": []
  },
  {
    "id": "auto-45-east-2026-12-19-1052d89058b8",
    "title": "GETTER",
    "venue": "45 East",
    "startsAt": "2026-12-19T00:00:00-08:00",
    "url": "https://tixr.com/groups/45east/getter1219",
    "category": "Music",
    "tags": []
  },
  {
    "id": "auto-45-east-2027-01-15-011a1415fd0f",
    "title": "DRINKURWATER",
    "venue": "45 East",
    "startsAt": "2027-01-15T00:00:00-08:00",
    "url": "https://tixr.com/groups/45east/drinkurwater0115",
    "category": "Music",
    "tags": []
  },
  {
    "id": "auto-45-east-2027-01-16-9a23a44015b9",
    "title": "MATT SASSARI",
    "venue": "45 East",
    "startsAt": "2027-01-16T00:00:00-08:00",
    "url": "https://tixr.com/groups/45east/mattsassari0116",
    "category": "Music",
    "tags": []
  },
  {
    "id": "auto-45-east-2027-01-22-9a1844e9e43d",
    "title": "DURANTE",
    "venue": "45 East",
    "startsAt": "2027-01-22T00:00:00-08:00",
    "url": "https://tixr.com/groups/45east/durante0122",
    "category": "Music",
    "tags": []
  },
  {
    "id": "auto-45-east-2027-01-29-37346f15fd41",
    "title": "ROMAIN GARCIA",
    "venue": "45 East",
    "startsAt": "2027-01-29T00:00:00-08:00",
    "url": "https://tixr.com/groups/45east/romaingarcia0129",
    "category": "Music",
    "tags": []
  },
  {
    "id": "auto-45-east-2027-01-23-73de29c28655",
    "title": "ARTIFAKTS X PARKBREEZY",
    "venue": "45 East",
    "startsAt": "2027-01-23T00:00:00-08:00",
    "url": "https://tixr.com/groups/45east/artifakts0123",
    "category": "Music",
    "tags": []
  }
];
for(const event of eastReviewed){
 const prepared=applyListingTags(event);
 assert.deepEqual(prepared.musicStyles,['Electronic & dance'],event.id);
 assert(prepared.artistGenreEvidence.every(a=>a.url.startsWith('https://')&&a.basis));
 for(const change of [{id:'other-'+event.id},{title:event.title+' (changed)'},{venue:'Other Venue'},{startsAt:'2028-01-01T20:00:00-08:00'},{url:'https://example.org/other'}]){
  const changed=applyListingTags({...event,...change});
  assert.equal(changed.artistGenreEvidence,undefined);
  assert.equal(changed.musicStyles.length,0);
 }
}
assert.equal(coverage(eastReviewed,'2026-12-08').withStyle,9);
assert.equal(coverage(eastReviewed,'2026-12-08').needStyle.length,0);
assert.equal(applyListingTags(eastReviewed[8]).artistGenreEvidence.length,2);
console.log('45 East cohort: nine exact occurrences, mixed bill and identity guards passed');


// Additional reviewed cohort: original performer/label and exact occurrence evidence.
const additionalCohort=[
  [
    {
      "id": "auto-doug-fir-2027-03-29-d13bf26e3656",
      "title": "Delivery",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-03-29T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/delivery/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Punk",
      "Post-punk",
      "Rock"
    ],
    "Delivery"
  ],
  [
    {
      "id": "auto-doug-fir-2027-03-25-15dc41734b3b",
      "title": "Victor Jones – Broken Brain Tour",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-03-25T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/victor-jones-broken-brain-tour/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Punk",
      "Rock",
      "Pop"
    ],
    "Victor Jones"
  ],
  [
    {
      "id": "auto-doug-fir-2027-05-28-dad4c8f07686",
      "title": "The Apricots",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-05-28T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/the-apricots/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Indie & alternative",
      "Folk & bluegrass",
      "Rock"
    ],
    "The Apricots"
  ],
  [
    {
      "id": "auto-45-east-2027-04-17-891fa70afae4",
      "title": "ANAMĒ",
      "venue": "45 East",
      "startsAt": "2027-04-17T00:00:00-07:00",
      "url": "https://tixr.com/groups/45east/aname0116",
      "category": "Music",
      "tags": []
    },
    [
      "Electronic & dance"
    ],
    "anamē"
  ]
];
for (const [event, styles, name] of additionalCohort) {
 const prepared=applyListingTags(event);
 assert.deepEqual([...prepared.musicStyles].sort(),[...styles].sort(),event.id);
 assert.deepEqual(prepared.artistGenreEvidence.map(a=>a.name),[name]);
 assert(prepared.unreviewedArtists.length>0);
 assert.equal(event.musicStyles,undefined);
 for(const change of [{id:'other-'+event.id},{title:event.title+' (changed)'},{venue:'Other Venue'},{startsAt:'2028-01-01T20:00:00-08:00'},{url:'https://example.org/other'}]) {
  const changed=applyListingTags({...event,...change});
  assert.equal(changed.artistGenreEvidence,undefined);
  assert.equal(changed.musicStyles.length,0);
 }
}
const aprilAname=additionalCohort[3][0];
assert.equal(applyListingTags({...aprilAname,id:'auto-45-east-2027-01-16-891fa70afae4',startsAt:'2027-01-16T22:00:00-08:00'}).musicStyles.length,0,'Do not transfer evidence to disputed January occurrence sharing URL');
assert.equal(coverage(additionalCohort.map(([event])=>event),'2026-12-08').withStyle,4);
console.log('Additional cohort: four exact genre bindings; disputed January anamē excluded from enrichment');


// Original-source cohort plus exact recurring-program occurrence guard.
const nextCohort=[
  [
    {
      "id": "auto-doug-fir-2027-03-21-bdee9c3a3528",
      "title": "Forrest Nolan – Indie Movie Soundtrack Live",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-03-21T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/forrest-nolan-indie-movie-soundtrack-live/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Pop",
      "Indie & alternative",
      "Rock"
    ],
    "Forrest Nolan"
  ],
  [
    {
      "id": "auto-doug-fir-2027-04-27-e2bb175f0132",
      "title": "The Palms",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-04-27T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/the-palms/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Pop",
      "Blues",
      "Hip-hop & rap",
      "Rock",
      "Reggae & ska"
    ],
    "The Palms"
  ],
  [
    {
      "id": "auto-doug-fir-2027-03-26-f47bcb2deb72",
      "title": "Garcia Birthday Band",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-03-26T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/garcia-birthday-band/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Rock"
    ],
    "Garcia Birthday Band"
  ],
  [
    {
      "id": "auto-doug-fir-2027-03-27-e1c97825b03f",
      "title": "Garcia Birthday Band",
      "venue": "Doug Fir Lounge",
      "startsAt": "2027-03-27T20:00:00-07:00",
      "url": "https://dougfirlounge.com/event/garcia-birthday-band-2/doug-fir/portland-oregon/",
      "category": "Unclassified",
      "tags": []
    },
    [
      "Rock"
    ],
    "Garcia Birthday Band"
  ],
  [
    {
      "id": "auto-45-east-2027-02-13-f61584b6e73d",
      "title": "OMAR+",
      "venue": "45 East",
      "startsAt": "2027-02-13T00:00:00-08:00",
      "url": "https://tixr.com/groups/45east/omar0213",
      "category": "Music",
      "tags": []
    },
    [
      "Electronic & dance",
      "R&B & soul"
    ],
    "Omar+"
  ],
  [
    {
      "id": "auto-45-east-2027-02-20-837c3bc7f23e",
      "title": "HILLS",
      "venue": "45 East",
      "startsAt": "2027-02-20T00:00:00-08:00",
      "url": "https://tixr.com/groups/45east/hills0220",
      "category": "Music",
      "tags": []
    },
    [
      "Electronic & dance"
    ],
    "HILLS"
  ],
  [
    {
      "id": "auto-45-east-2027-04-24-b0f8cc7395d9",
      "title": "SIDEQUEST",
      "venue": "45 East",
      "startsAt": "2027-04-24T00:00:00-07:00",
      "url": "https://tixr.com/groups/45east/sidequest0424",
      "category": "Music",
      "tags": []
    },
    [
      "Electronic & dance"
    ],
    "Sidequest"
  ]
];
for(const [event,styles,name] of nextCohort){
 const prepared=applyListingTags(event);
 assert.deepEqual([...prepared.musicStyles].sort(),[...styles].sort(),event.id);
 assert.deepEqual(prepared.artistGenreEvidence.map(a=>a.name),[name]);
 assert(prepared.unreviewedArtists.length>0);
 assert.equal(event.musicStyles,undefined);
 for(const change of [{id:'other-'+event.id},{title:event.title+' (changed)'},{venue:'Other Venue'},{startsAt:'2028-01-01T20:00:00-08:00'},{url:'https://example.org/other'}]){
  const changed=applyListingTags({...event,...change}); assert.equal(changed.artistGenreEvidence,undefined); assert.equal(changed.musicStyles.length,0);
 }
}
const raveFixture={
  "id": "auto-45-east-2027-01-09-d702b3735fbf",
  "title": "REGGAETON RAVE",
  "venue": "45 East",
  "startsAt": "2027-01-09T00:00:00-08:00",
  "url": "https://tixr.com/groups/45east/reggaeton0109",
  "category": "Music",
  "tags": []
};
assert.deepEqual(applyListingTags(raveFixture).musicStyles,['Electronic & dance']);
assert(applyListingTags(raveFixture).eventTypes.includes('Dance parties'));
for(const change of [{id:'other-'+raveFixture.id},{title:'Different event'},{venue:'Other Venue'},{startsAt:'2028-01-01T20:00:00-08:00'},{url:'https://example.org/other'}]) assert.equal(applyListingTags({...raveFixture,...change}).musicStyles.length,0);
assert.equal(coverage([...nextCohort.map(([event])=>event),raveFixture],'2026-12-08').withStyle,8);
console.log('Eight additional occurrences: artist evidence and exact program guard passed');


// Date-first cross-venue repair; exact evidence and rolling seven-day observation.
const dateFirstFixtures=[
  {
    "event": {
      "id": "auto-holocene-2026-12-10-fe011809e484",
      "title": "daine – w/ Eilish Constance – All Ages",
      "venue": "Holocene",
      "startsAt": "2026-12-10T20:00:00-08:00",
      "url": "https://www.holocene.org/event/daine-w-eilish-constance-all-ages/holocene/portland/",
      "category": "Unclassified",
      "tags": []
    },
    "styles": [
      "Emo",
      "Electronic & dance",
      "Pop"
    ],
    "names": [
      "daine"
    ],
    "remaining": [
      "Eilish Constance"
    ]
  },
  {
    "event": {
      "id": "auto-mission-theater-2026-12-10-965c9024450a",
      "title": "That 1 Guy",
      "venue": "Mission Theater",
      "startsAt": "2026-12-10T20:00:00-08:00",
      "url": "https://www.mcmenamins.com/events/279608-that-1-guy",
      "category": "Unclassified",
      "tags": []
    },
    "styles": [
      "Noise & experimental",
      "R&B & soul",
      "Rock"
    ],
    "names": [
      "That 1 Guy"
    ],
    "remaining": [
      "Full supporting lineup not verified"
    ]
  },
  {
    "event": {
      "id": "auto-star-theater-2026-12-10-932fa9eab451",
      "title": "MISSIO: Love & Heartbreak Tour w/ Ryan Oakes, Wrung",
      "venue": "Star Theater",
      "startsAt": "2026-12-10T20:30:00-08:00",
      "url": "https://www.startheaterportland.com/tm-event/missio-love-heartbreak-tour-w-fifteenoeight-kent-osborne/",
      "category": "Music",
      "tags": []
    },
    "styles": [
      "Rock",
      "Electronic & dance",
      "Indie & alternative",
      "Hip-hop & rap"
    ],
    "names": [
      "MISSIO",
      "Ryan Oakes"
    ],
    "remaining": [
      "Wrung (identity not independently confirmed)"
    ]
  },
  {
    "event": {
      "id": "auto-mississippi-polaris-2026-12-11-0eaab71d30e9",
      "title": "SOLD OUT: Willi Carlisle - The Universal Bubba Tour",
      "venue": "Mississippi Studios",
      "startsAt": "2026-12-11T21:00:00-08:00",
      "url": "https://www.etix.com/ticket/p/93180478/sold-outwilli-carlisle-the-universal-bubba-tour-portland-mississippi-studios",
      "category": "Unclassified",
      "tags": []
    },
    "styles": [
      "Folk & bluegrass"
    ],
    "names": [
      "Willi Carlisle"
    ],
    "remaining": [
      "Full supporting lineup not verified"
    ]
  },
  {
    "event": {
      "id": "auto-mississippi-polaris-2026-12-10-1c52a596b20a",
      "title": "Nori Reed: Nori Is Present LIVE at Mississippi Studios",
      "venue": "Mississippi Studios",
      "startsAt": "2026-12-10T20:00:00-08:00",
      "url": "https://www.etix.com/ticket/p/95870738/nori-reednori-is-present-live-at-mississippi-studios-portland-mississippi-studios",
      "category": "Unclassified",
      "tags": []
    },
    "styles": [],
    "types": [
      "Comedy"
    ]
  },
  {
    "event": {
      "id": "auto-revolution-hall-2026-12-11-b8bf1a34003c",
      "title": "DESI BANKS: YOUR FAVORITE COUSIN",
      "venue": "Revolution Hall",
      "startsAt": "2026-12-11T19:30:00-08:00",
      "url": "https://www.etix.com/ticket/p/69921224/desi-banksyour-favorite-cousin-portland-revolution-hall",
      "category": "Unclassified",
      "tags": []
    },
    "styles": [],
    "types": [
      "Comedy"
    ]
  },
  {
    "event": {
      "id": "auto-holocene-2026-12-11-27bdd1b7ade6",
      "title": "Candi Pop Christmas Party: A Girly Pop Dance Party – 21+",
      "venue": "Holocene",
      "startsAt": "2026-12-11T21:00:00-08:00",
      "url": "https://www.holocene.org/event/candi-pop-christmas-party-a-girly-pop-dance-party-21/holocene/portland/",
      "category": "Unclassified",
      "tags": []
    },
    "styles": [
      "Pop"
    ],
    "types": [
      "Dance parties"
    ]
  }
];
for(const f of dateFirstFixtures){
 const e=f.event,p=applyListingTags(e);
 assert.deepEqual([...p.musicStyles].sort(),[...f.styles].sort(),e.id);
 if(f.names){assert.deepEqual(p.artistGenreEvidence.map(a=>a.name),f.names);assert.deepEqual(p.unreviewedArtists,f.remaining);}
 if(f.types)for(const type of f.types)assert(p.eventTypes.includes(type),e.id);
 assert.equal(e.musicStyles,undefined);
 for(const change of [{id:'other-'+e.id},{title:e.title+' (changed)'},{venue:'Other Venue'},{startsAt:'2028-01-01T20:00:00-08:00'},{url:'https://example.org/other'}]){
  const changed=applyListingTags({...e,...change});assert.equal(changed.artistGenreEvidence,undefined);assert.equal(changed.tagReview,undefined);assert.equal(changed.musicStyles.length,0);
 }
}
const dateFirstCoverage=coverage(dateFirstFixtures.map(f=>f.event),'2026-12-10','2026-12-11');
assert.equal(dateFirstCoverage.withInterest,7);assert.equal(dateFirstCoverage.withStyle,5);assert.equal(dateFirstCoverage.needStyle.length,0);
const dateFirstFull=metrics(coverage(approvedDougSnapshot,'2026-12-10'),'2026-12-10');
const dateFirstWeek=metrics(coverage(approvedDougSnapshot,'2026-12-10','2026-12-16'),'2026-12-10');
console.log('Date-first delivery observation '+JSON.stringify({through:'2026-12-16',week:{listings:dateFirstWeek.listings,withInterest:dateFirstWeek.withInterest,missingInterest:dateFirstWeek.missingInterest,confirmedMusic:dateFirstWeek.confirmedMusic,withStyle:dateFirstWeek.withStyle,missingMusicGenre:dateFirstWeek.missingMusicGenre},full:{listings:dateFirstFull.listings,withInterest:dateFirstFull.withInterest,missingInterest:dateFirstFull.missingInterest,confirmedMusic:dateFirstFull.confirmedMusic,withStyle:dateFirstFull.withStyle,missingMusicGenre:dateFirstFull.missingMusicGenre}}));

// One queue row per exact occurrence, retaining both gap memberships.
const {researchQueue,queueReport}=require('../scripts/report-tag-coverage');
const queueFixtures=[
 occurrence('late','2026-12-11',{musicStyles:[],startTimeKind:'show',startsAt:'2026-12-11T18:00:00-08:00'}),
 occurrence('unknown','2026-12-10',{category:'Unclassified',musicStyles:[],startsAt:'2026-12-10T00:00:00-08:00',startTimeKind:'unknown'}),
 occurrence('both','2026-12-10',{musicStyles:[],startTimeKind:'show',startsAt:'2026-12-10T19:00:00-08:00'}),
 occurrence('genre-only','2026-12-10',{musicStyles:[],eventFormat:'dj',startTimeKind:'show',startsAt:'2026-12-10T17:00:00-08:00'}),
 occurrence('expired','2026-12-09',{musicStyles:[]}),
 occurrence('resolved','2026-12-10'),
 occurrence('after-week','2026-12-18',{musicStyles:[]})
];
const queued=queueReport(queueFixtures,'2026-12-10');
assert.deepEqual(queued.queue.map(e=>e.id),['genre-only','both','unknown','late','after-week']);
assert.equal(queued.queue[0].missingMusicGenre,true);
assert.equal(queued.queue[0].missingInterest,false);
assert.equal(queued.queue[1].missingMusicGenre,true);
assert.equal(queued.queue[1].missingInterest,true);
assert.equal(queued.queue[2].missingMusicGenre,false);
assert.equal(queued.queue[2].missingInterest,true);
assert.equal(queued.nearThrough,'2026-12-17');
assert.equal(queued.near.listings,5);
assert.equal(queued.full.listings,6);
assert.equal(queued.full.missingMusicGenre,4);
assert.equal(queued.full.missingInterest,4);
assert.equal(researchQueue(coverage([],day)).length,0);
console.log('Date-first queue preserves overlapping gaps, exact dates, known clocks and rolling horizon');
const {priorityWindows,priorityFor}=require('../scripts/report-tag-coverage');
assert.deepEqual(priorityWindows('2026-12-10'),[
 {priority:'P0',from:'2026-12-10',through:'2026-12-11'},
 {priority:'P1',from:'2026-12-12',through:'2026-12-16'},
 {priority:'P2',from:'2026-12-17',through:'2026-12-28'},
 {priority:'remaining',from:'2026-12-29',through:null}
]);
const rolled=priorityWindows('2026-12-31');
assert.equal(rolled[1].from,'2027-01-02');assert.equal(rolled[2].through,'2027-01-18');
assert.equal(priorityFor('2026-12-09',priorityWindows('2026-12-10')),null);
assert.deepEqual(queued.priorities.map(w=>w.listings),[5,0,1,0]);
assert.deepEqual(queued.priorities.map(w=>w.distinctQueued),[4,0,1,0]);
assert(queued.priorities.every(w=>w.sourceCompleteness===null&&w.classificationCorrectness===null));
assert.equal(queued.priorities.reduce((sum,w)=>sum+w.listings,0),queued.full.listings);
assert.equal(queued.priorities.reduce((sum,w)=>sum+w.distinctQueued,0),queued.queue.length);
assert.deepEqual(queued.queue.map(row=>row.priority),['P0','P0','P0','P0','P2']);
console.log('Rolling priority boundaries, partition, and unknown source completeness passed');



// Dec 10 date-first research cohort. Exact approved occurrence identities, source
// evidence and unresolved musical support remain separate from mixed program types.
const dec10ResearchBatch = [
  {
    "event": {
      "id": "auto-starday-tavern-2026-12-10-c1ee6f599a9e",
      "title": "Claes Almroth Trio",
      "venue": "Starday Tavern",
      "startsAt": "2026-12-10T17:30:00-08:00",
      "url": "https://www.google.com/calendar/event?eid=NTlmbzc5ajVkMXNncjV1anJmODRlZnZoa2ZfMjAyNjEyMTFUMDEzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Blues",
      "Rock"
    ],
    "types": [],
    "names": [
      "Claes Almroth Trio"
    ],
    "remaining": [
      "Current supporting lineup, if any, not independently confirmed"
    ]
  },
  {
    "event": {
      "id": "auto-mississippi-polaris-2026-12-10-5f6cbb8fd2fd",
      "title": "The Duke Of Cello",
      "venue": "Polaris Hall",
      "startsAt": "2026-12-10T19:00:00-08:00",
      "url": "https://www.etix.com/ticket/p/82870240/the-duke-of-cello-portland-polaris-hall",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Jazz",
      "Classical & chamber"
    ],
    "types": [
      "Live music"
    ]
  },
  {
    "event": {
      "id": "auto-alberta-rose-theatre-2026-12-10-3630c71ea489",
      "title": "White Album Xmas — 7:30 PM show",
      "venue": "Alberta Rose Theatre",
      "startsAt": "2026-12-10T19:30:00-08:00",
      "url": "https://www.etix.com/ticket/p/93577056/white-album-xmas-portland-alberta-rose-theatre",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Rock"
    ],
    "types": [
      "Circus",
      "Tributes",
      "Live music"
    ]
  },
  {
    "event": {
      "id": "auto-revolution-hall-2026-12-10-9fef8420f6d9",
      "title": "Live Wire with Luke Burbank",
      "venue": "Revolution Hall",
      "startsAt": "2026-12-10T19:30:00-08:00",
      "url": "https://www.etix.com/ticket/p/32891845/live-wire-with-luke-burbank-portland-revolution-hall",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Punk"
    ],
    "types": [
      "Talks & tours",
      "Comedy"
    ],
    "names": [
      "Team Dresch"
    ],
    "remaining": [
      "Any additional musical guests not independently confirmed"
    ]
  },
  {
    "event": {
      "id": "auto-dantes-2026-12-10-bc83eaf6d5f9",
      "title": "TEMPER CITY ~ 94/7fm December 2 Remember",
      "venue": "Dante's",
      "startsAt": "2026-12-10T20:00:00-08:00",
      "url": "https://www.danteslive.com/tm-event/temper-city-94-7fm-december-2-remember/",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Indie & alternative"
    ],
    "types": [],
    "names": [
      "Temper City"
    ],
    "remaining": [
      "Pretty Deadly (genre and identity not independently confirmed)"
    ]
  },
  {
    "event": {
      "id": "auto-starday-tavern-2026-12-10-c93640484f74",
      "title": "Thee Honeybuds",
      "venue": "Starday Tavern",
      "startsAt": "2026-12-10T20:00:00-08:00",
      "url": "https://www.google.com/calendar/event?eid=MmRibGdxMmo1bmFnMDBhZ3JqdnB2OW9mMDkgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Americana",
      "Blues",
      "Rock"
    ],
    "types": [],
    "names": [
      "Thee Honeybuds"
    ],
    "remaining": [
      "Current supporting lineup, if any, not independently confirmed"
    ]
  },
  {
    "event": {
      "id": "auto-turn-turn-turn-2026-12-10-2101bc495953",
      "title": "Super Taken + Zwongr + Dan Lurie",
      "venue": "Turn! Turn! Turn!",
      "startsAt": "2026-12-10T20:00:00-08:00",
      "url": "https://app.opendate.io/e/super-taken-zwongr-dan-lurie-december-10-2026-805026",
      "category": "Music",
      "tags": [
        "Source-listed Music",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Indie & alternative",
      "Folk & bluegrass",
      "Pop"
    ],
    "types": [],
    "names": [
      "Dan Lurie"
    ],
    "remaining": [
      "Super Taken",
      "Zwongr"
    ]
  },
  {
    "event": {
      "id": "auto-alberta-street-pub-2026-12-11-6d6757f2367b",
      "title": "TITS UP",
      "venue": "Alberta Street Pub",
      "startsAt": "2026-12-11T17:00:00-08:00",
      "url": "https://www.albertastreetpub.com/music/2024/2/9/tits-up-3y8x8-z9wpc-wa6yf-6sspp-serrr-xgchh-yckjg-xal9h-ch8p7-ks3km-lskyt-htysp",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [],
    "types": [
      "Comedy"
    ]
  },
  {
    "event": {
      "id": "auto-starday-tavern-2026-12-11-8d3031aa779e",
      "title": "Heather Christie & The Starlettes",
      "venue": "Starday Tavern",
      "startsAt": "2026-12-11T17:30:00-08:00",
      "url": "https://www.google.com/calendar/event?eid=NDA4YjcydWI4cHFmdGpwazZpZzhvczNlNDhfMjAyNjEyMTJUMDEzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Americana",
      "Folk & bluegrass",
      "Rock",
      "Singer-songwriter"
    ],
    "types": [],
    "names": [
      "Heather Christie & The Starlettes"
    ],
    "remaining": [
      "Current supporting lineup, if any, not independently confirmed"
    ]
  },
  {
    "event": {
      "id": "auto-alberta-rose-theatre-2026-12-11-9544944e472d",
      "title": "White Album Xmas — 7:30 PM show",
      "venue": "Alberta Rose Theatre",
      "startsAt": "2026-12-11T19:30:00-08:00",
      "url": "https://www.etix.com/ticket/p/56163757/white-album-xmas-portland-alberta-rose-theatre",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Rock"
    ],
    "types": [
      "Circus",
      "Tributes",
      "Live music"
    ]
  },
  {
    "event": {
      "id": "auto-aladdin-theater-2026-12-11-6da4418c8c5b",
      "title": "Pokey LaFarge",
      "venue": "Aladdin Theater",
      "startsAt": "2026-12-11T20:00:00-08:00",
      "url": "https://www.etix.com/ticket/p/55334627/pokey-lafarge-portland-aladdin-theater",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Americana",
      "Folk & bluegrass",
      "Rock"
    ],
    "types": [],
    "names": [
      "Pokey LaFarge"
    ],
    "remaining": [
      "Full supporting lineup not independently confirmed"
    ]
  },
  {
    "event": {
      "id": "auto-alberta-rose-theatre-2026-12-12-b3a60b0e7c26",
      "title": "White Album Xmas — 7:30 PM show",
      "venue": "Alberta Rose Theatre",
      "startsAt": "2026-12-12T19:30:00-08:00",
      "url": "https://www.etix.com/ticket/p/82960769/white-album-xmas-portland-alberta-rose-theatre",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Rock"
    ],
    "types": [
      "Circus",
      "Tributes",
      "Live music"
    ]
  },
  {
    "event": {
      "id": "auto-alberta-rose-theatre-2026-12-13-edd12e0d35f0",
      "title": "White Album Xmas — 4:00 PM show",
      "venue": "Alberta Rose Theatre",
      "startsAt": "2026-12-13T16:00:00-08:00",
      "url": "https://www.etix.com/ticket/p/62225030/white-album-xmas-matinee-portland-alberta-rose-theatre",
      "category": "Unclassified",
      "tags": [
        "Category needs review",
        "Time needs confirmation",
        "Format needs confirmation"
      ],
      "musicStyles": [],
      "eventFormat": "unverified",
      "startTimeKind": "listed"
    },
    "styles": [
      "Rock"
    ],
    "types": [
      "Circus",
      "Tributes",
      "Live music"
    ]
  }
];
for (const f of dec10ResearchBatch) {
  const e=f.event, p=applyListingTags(e);
  assert.deepEqual([...p.musicStyles].sort(),[...f.styles].sort(),e.id);
  for (const type of f.types) assert(p.eventTypes.includes(type),e.id+" "+type);
  if(f.names){
    assert.deepEqual(p.artistGenreEvidence.map(a=>a.name),f.names,e.id);
    assert.deepEqual(p.unreviewedArtists,f.remaining,e.id);
    assert(p.artistGenreEvidence.every(a=>a.url.startsWith("https://")&&a.basis));
  }
  for(const change of [{id:"different-"+e.id},{title:e.title+" (changed)"},{venue:"Unrelated Venue"},{startsAt:"2028-01-01T20:00:00-08:00"},{url:"https://example.org/unrelated"}]){
    const other=applyListingTags({...e,...change});
    assert.equal(other.artistGenreEvidence,undefined,e.id);
    assert.equal(other.musicStyles.length,0,e.id);
    if(e.title==="TITS UP") assert(!other.eventTypes.includes("Comedy"),e.id);
  }
  assert.deepEqual(e.musicStyles,[],e.id);
}
const dec10BatchCoverage=coverage(dec10ResearchBatch.map(f=>f.event),"2026-12-10","2026-12-17");
assert.equal(dec10BatchCoverage.listings,13);
assert.equal(dec10BatchCoverage.withInterest,13);
assert.equal(dec10BatchCoverage.withStyle,12);
assert.equal(dec10BatchCoverage.needStyle.length,0);
console.log("Dec 10 date-first cohort: 13 exact occurrences, 12 genre repairs, mixed-program and identity guards");

// Morning recovery: exact source-backed dated occurrences and actual taxonomy in featured selection.
const morningRecovery=[{"event":{"id":"auto-turn-turn-turn-2026-12-11-e49d423e372e","title":"Quickly Quickly + Swinging + Slipper Elm","venue":"Turn! Turn! Turn!","startsAt":"2026-12-11T20:00:00-08:00","url":"https://app.opendate.io/e/quickly-quickly-swinging-slipper-elm-december-11-2026-805027","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Pop","Singer-songwriter"],"types":[],"names":["Quickly Quickly"],"remaining":["Swinging","Slipper Elm"]},{"event":{"id":"auto-nova-pdx-2026-12-11-514802050a77","title":"CHUNK","venue":"Nova PDX","startsAt":"2026-12-11T21:00:00-08:00","url":"https://tixr.com/e/214348","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["DJ sets","Dance parties"]},{"event":{"id":"auto-kenton-club-2026-12-11-37bb69bce2a5","title":"Exploding Whales-Trouble Cuts Desert Shame","venue":"Kenton Club","startsAt":"2026-12-11T00:00:00-08:00","url":"https://www.kentonclub.com/","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"date-only"},"styles":["Rock","Americana"],"types":[],"names":["Desert Shame"],"remaining":["Exploding Whales","Trouble Cuts"]},{"event":{"id":"indie-no-void-lord-support-tba-2026-12-11","title":"Void Lord • support TBA","venue":"No Fun","startsAt":"2026-12-11T20:00:00-08:00","url":"https://www.nofunportland.com/events/void-lord-tba-tba","category":"Music","tags":["Live music"],"musicStyles":[],"eventFormat":"live"},"styles":["Metal"],"types":[],"names":["Cue the Sun"],"remaining":["Void Lord","Death Smoke"]},{"event":{"id":"auto-jack-london-revue-2026-12-12-69959f36bf4a","title":"THE ROYAL WE","venue":"Jack London Revue","startsAt":"2026-12-12T20:00:00-08:00","url":"https://www.jacklondonrevue.com/tm-event/the-royal-we/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Jazz"],"types":["Live music"]},{"event":{"id":"auto-atlantis-lounge-2026-12-12-f85cd045f679","title":"Wizard People","venue":"Mississippi Pizza / Atlantis Lounge","startsAt":"2026-12-12T20:00:00-08:00","url":"https://mississippipizza.com/event/wizard-people/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation","Separate same-day source listing; review bill and room"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Film screenings"]},{"event":{"id":"auto-revolution-hall-2026-12-12-192c64465765","title":"Video Dance Attack Holiday Party!","venue":"Show Bar at Revolution Hall","startsAt":"2026-12-12T20:00:00-08:00","url":"https://www.etix.com/ticket/p/49325770/video-dance-attack-holiday-party-portland-show-bar-at-revolution-hall","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Dance parties"]},{"event":{"id":"auto-holocene-2026-12-12-fe599fcbee11","title":"Santo Perreo: Reggaeton, Dembow, and Latin hits dance party","venue":"Holocene","startsAt":"2026-12-12T21:00:00-08:00","url":"https://www.holocene.org/events/2026-12-12-santo-perreo-reggaeton-dembow-and-latin-hits-dance-party","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":["Dance parties","DJ sets"]},{"event":{"id":"auto-kenton-club-2026-12-12-227c1476349f","title":"Trabants playing The Ventures Christmas Album","venue":"Kenton Club","startsAt":"2026-12-12T00:00:00-08:00","url":"https://www.kentonclub.com/","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"date-only"},"styles":["Rock"],"types":[],"names":["Trabants"],"remaining":["Monovisions","The No Goes","Los Spooks","Cheex"]},{"event":{"id":"auto-holocene-2026-12-13-77e4464776c3","title":"Josie Edwards","venue":"Holocene","startsAt":"2026-12-13T20:00:00-08:00","url":"https://www.holocene.org/events/2026-12-13-josie-edwards","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Folk & bluegrass","Pop","Singer-songwriter"],"types":[],"names":["Josie Edwards"],"remaining":["Hudson Ingram"]},{"event":{"id":"auto-alberta-street-pub-2026-12-13-8f7c7cfa0ed7","title":"SUNDAYS Featuring Madison Rose & Party After","venue":"Alberta Street Pub","startsAt":"2026-12-13T21:00:00-08:00","url":"https://www.albertastreetpub.com/music/2026/12/13/sundays-featuring-madison-rose-amp-party-after","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation","Separate same-day source listing; review bill and room"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["R&B & soul","Funk & disco"],"types":[]},{"event":{"id":"auto-holocene-2026-12-14-8abaacfadc82","title":"The Moth StorySLAM: ANYTHING GOES – 21+","venue":"Holocene","startsAt":"2026-12-14T20:00:00-08:00","url":"https://www.holocene.org/event/the-moth-storyslam-anything-goes-21/holocene/portland/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Open mics"]},{"event":{"id":"auto-mississippi-polaris-2026-12-14-e85a36bbc689","title":"Graham Hunt / 9Million","venue":"Polaris Hall","startsAt":"2026-12-14T20:00:00-08:00","url":"https://www.etix.com/ticket/p/44720856/graham-hunt-9million-portland-polaris-hall","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock","Indie & alternative","Pop"],"types":[],"names":["Graham Hunt"],"remaining":["9Million","Amulets"]},{"event":{"id":"auto-aladdin-theater-2026-12-15-e565d431834e","title":"JD McPherson - SOCKS: A Rock N’ Roll Christmas Tour","venue":"Aladdin Theater","startsAt":"2026-12-15T20:00:00-08:00","url":"https://www.etix.com/ticket/p/80605810/jd-mcpherson-socksa-rock-nroll-christmas-tour-portland-aladdin-theater","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock"],"types":[],"names":["JD McPherson"],"remaining":["Supporting lineup not independently confirmed"]},{"event":{"id":"auto-alberta-street-pub-2026-12-16-46209604576f","title":"The 2nd Annual POH-Hop Connect 4 Championship","venue":"Alberta Street Pub","startsAt":"2026-12-16T18:00:00-08:00","url":"https://www.albertastreetpub.com/music/2026/12/16/the-2nd-annual-poh-hop-connect-4-championship","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Trivia & games"]},{"event":{"id":"auto-nova-pdx-2026-12-16-d476c47b1050","title":"House Wednesday","venue":"Nova PDX","startsAt":"2026-12-16T21:00:00-08:00","url":"https://tixr.com/e/214351","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":["DJ sets"]},{"event":{"id":"auto-nova-pdx-2026-12-23-27c7b5a7a0f6","title":"House Wednesday","venue":"Nova PDX","startsAt":"2026-12-23T21:00:00-08:00","url":"https://tixr.com/e/214352","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":["DJ sets"]},{"event":{"id":"auto-nova-pdx-2026-12-30-fd018d3947ec","title":"House Wednesday","venue":"Nova PDX","startsAt":"2026-12-30T21:00:00-08:00","url":"https://tixr.com/e/214353","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":["DJ sets"]},{"event":{"id":"auto-nova-pdx-2027-01-06-e3383f6af3e5","title":"House Wednesday","venue":"Nova PDX","startsAt":"2027-01-06T21:00:00-08:00","url":"https://tixr.com/e/217732","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":["DJ sets"]},{"event":{"id":"auto-nova-pdx-2027-01-13-f44f3b22cecc","title":"House Wednesday","venue":"Nova PDX","startsAt":"2027-01-13T21:00:00-08:00","url":"https://tixr.com/e/217733","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":["DJ sets"]},{"event":{"id":"auto-nova-pdx-2027-01-20-1d22ddbdee41","title":"House Wednesday","venue":"Nova PDX","startsAt":"2027-01-20T21:00:00-08:00","url":"https://tixr.com/e/217734","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":["DJ sets"]},{"event":{"id":"auto-nova-pdx-2027-01-27-8de5a4e39358","title":"House Wednesday","venue":"Nova PDX","startsAt":"2027-01-27T21:00:00-08:00","url":"https://tixr.com/e/217735","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":["DJ sets"]},{"event":{"id":"auto-revolution-hall-2026-12-17-30c067f000a2","title":"YOB","venue":"Revolution Hall","startsAt":"2026-12-17T20:00:00-08:00","url":"https://www.etix.com/ticket/p/50454498/yob-portland-revolution-hall","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Metal"],"types":[],"names":["YOB","Wayfarer"],"remaining":[]},{"event":{"id":"auto-holocene-2026-12-20-c93e88590fa5","title":"Gothmas: Constant Debauchery (Depeche Mode), Kiss Me Kiss Me Kiss Me (The Cure), Precious Machinery (Siouxsie and the Banshees)","venue":"Holocene","startsAt":"2026-12-20T19:00:00-08:00","url":"https://www.holocene.org/events/2026-12-20-gothmas-constant-debauchery-depeche-mode-kiss-me-kiss-me-kiss-me-the-cure-precio","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Goth & darkwave"],"types":["Tributes","Live music"]},{"event":{"id":"auto-starday-tavern-2026-12-25-fb02c47dac2d","title":"Heather Christie & The Starlettes","venue":"Starday Tavern","startsAt":"2026-12-25T18:00:00-08:00","url":"https://www.google.com/calendar/event?eid=OW92ZzFmMHJwM3ExbXJjYTJhZmFtdGRjb2NfMjAyNjEyMjZUMDIwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Americana","Folk & bluegrass","Rock","Singer-songwriter"],"types":[],"names":["Heather Christie & The Starlettes"],"remaining":["Supporting lineup not independently confirmed"]},{"event":{"id":"auto-alberta-street-pub-2027-01-08-15bb909e2c26","title":"TITS UP","venue":"Alberta Street Pub","startsAt":"2027-01-08T17:00:00-08:00","url":"https://www.albertastreetpub.com/music/2024/2/9/tits-up-3y8x8-z9wpc-wa6yf-6sspp-serrr-xgchh-yckjg-xal9h-ch8p7-ks3km-lskyt-djfem","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Comedy"]}];
for(const f of morningRecovery){
 const e=f.event,p=applyListingTags(e);
 for(const style of f.styles)assert(p.musicStyles.includes(style),e.id+" "+style);
 for(const type of f.types)assert(p.eventTypes.includes(type),e.id+" "+type);
 if(f.names){assert.deepEqual(p.artistGenreEvidence.map(a=>a.name),f.names,e.id);assert.deepEqual(p.unreviewedArtists,f.remaining,e.id);for(const change of [{id:"different-"+e.id},{title:e.title+" changed"},{venue:"Unrelated Venue"},{startsAt:"2028-01-01T20:00:00-08:00"},{url:"https://example.org/changed"}])assert.equal(applyListingTags({...e,...change}).artistGenreEvidence,undefined,e.id);}
}
const recoveryProgram=require("../program.js");
const postponedFixture={"id":"auto-holocene-2026-12-10-fe011809e484","title":"daine – w/ Eilish Constance – All Ages","venue":"Holocene","startsAt":"2026-12-10T20:00:00-08:00","url":"https://www.holocene.org/event/daine-w-eilish-constance-all-ages/holocene/portland/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"};
const postponedPrepared=recoveryProgram.prepare([postponedFixture])[0];
assert.equal(postponedPrepared.eventStatus,"postponed");assert.match(postponedPrepared.statusReview,/Postponed/);assert.equal(postponedFixture.eventStatus,undefined);
assert.notEqual(recoveryProgram.prepare([{...postponedFixture,url:"https://example.org/different"}])[0].eventStatus,"postponed");
const recoveryFeatured=["Metal","Goth & darkwave","Industrial & EBM","Post-punk","Rock","Jazz","Pop","Folk & bluegrass","Country"].map((style,i)=>({id:"recovery-feature-"+i,title:"Distinct bill "+i,venue:"Venue "+i,category:"Music",startsAt:"2026-12-12T20:00:00-08:00",sourceCheckedAt:"2026-12-10",url:"https://example.org/event/"+i,sources:[{kind:"organizer",url:"https://example.org/event/"+i}],artwork:{origin:"official-event-page",url:"https://example.org/image/"+i+".png",sourceUrl:"https://example.org/event/"+i},musicStyles:[style],eventTypes:["Live music"],eventFormat:"live"}));
const recoverySelection=recoveryProgram.selectFeatured(recoveryFeatured,new Date("2026-12-10T18:00:00Z"));
assert.equal(recoverySelection.length,4,"Broader music is not automatic filler");for(const f of recoveryFeatured.slice(0,4))assert(recoverySelection.some(e=>e.id===f.id),f.musicStyles[0]);
console.log("Morning recovery: "+morningRecovery.length+" occurrence evidence fixtures; postponement identity guard; equal core feature priority");

const morningRecovery2=[{"event":{"id":"indie-no-softgaze-greyhound-go-support-tba-2026-12-12","title":"Softgaze • Greyhound Go • support TBA","venue":"No Fun","startsAt":"2026-12-12T20:00:00-08:00","url":"https://www.nofunportland.com/events/softgaze-tba-tba","category":"Music","tags":["Live music"],"musicStyles":[],"eventFormat":"live"},"styles":[],"types":["Live music"]},{"event":{"id":"auto-turn-turn-turn-2026-12-13-a1e96d89384c","title":"Love Hiss (duo) + AC Sapphire + Elizabeth Veneble","venue":"Turn! Turn! Turn!","startsAt":"2026-12-13T16:00:00-08:00","url":"https://app.opendate.io/e/love-hiss-duo-ac-sapphire-elizabeth-veneble-december-13-2026-805028","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation","Separate same-day source listing; review bill and room"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Folk & bluegrass","Rock","Singer-songwriter"],"types":[],"names":["AC Sapphire"],"remaining":["Love Hiss (duo)","Elizabeth Veneble"]},{"event":{"id":"auto-alberta-street-pub-2026-12-13-041e2eef3560","title":"Donna Jones - HOLLA-DAY SHOW","venue":"Alberta Street Pub","startsAt":"2026-12-13T17:00:00-08:00","url":"https://www.albertastreetpub.com/music/2026/12/13/donna-jones-holla-day-show","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Jazz","Blues","R&B & soul"],"types":[],"names":["Donna Jones"],"remaining":[]},{"event":{"id":"auto-turn-turn-turn-2026-12-14-4660fa89135f","title":"Cruise Control + Nighttime (LA) + Strange Pilgrim + DJ Jeffrey Silverstein","venue":"Turn! Turn! Turn!","startsAt":"2026-12-14T20:00:00-08:00","url":"https://app.opendate.io/e/cruise-control-nighttime-la-strange-pilgrim-dj-jeffrey-silverstein-december-14-2026-799010","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Country","Rock","Pop"],"types":[],"names":["Cruise Control"],"remaining":["Nighttime (LA)","Strange Pilgrim","DJ Jeffrey Silverstein"]},{"event":{"id":"auto-mississippi-polaris-2026-12-15-61eacd1cfe9c","title":"SOLD OUT: Swervedriver raise at 35","venue":"Mississippi Studios","startsAt":"2026-12-15T20:00:00-08:00","url":"https://www.etix.com/ticket/p/74993592/sold-outswervedriver-raise-at-35-portland-mississippi-studios","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock","Indie & alternative"],"types":[],"names":["Swervedriver"],"remaining":["Supporting lineup not independently confirmed"]},{"event":{"id":"auto-revolution-hall-2026-12-15-205265c2a311","title":"Criminal Presents: Don't Worry with Phoebe Judge","venue":"Revolution Hall","startsAt":"2026-12-15T20:00:00-08:00","url":"https://www.etix.com/ticket/p/30185800/criminalpresentsdont-worry-with-phoebe-judge-portland-revolution-hall","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Talks & tours"]},{"event":{"id":"auto-mississippi-polaris-2026-12-16-6e4c3fecb758","title":"45th Parallel Holiday Variety Show II","venue":"Mississippi Studios","startsAt":"2026-12-16T19:00:00-08:00","url":"https://www.etix.com/ticket/p/66697949/45th-parallel-holiday-variety-show-ii-portland-mississippi-studios","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Classical & chamber"],"types":["Live music"]},{"event":{"id":"auto-turn-turn-turn-2026-12-16-9da3fd567d3b","title":"Hazel Ra + Sister Species (MPLS) + Marty Badov & Bailey Diemer","venue":"Turn! Turn! Turn!","startsAt":"2026-12-16T19:00:00-08:00","url":"https://app.opendate.io/e/hazel-ra-sister-species-mpls-marty-badov-bailey-diemer-december-16-2026-802071","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Pop"],"types":[],"names":["Sister Species"],"remaining":["Hazel Ra","Marty Badov & Bailey Diemer"]},{"event":{"id":"auto-holocene-2026-12-16-ff9ebb4ec10d","title":"Lucky Star (album release show) // Grolixes // Big Top","venue":"Holocene","startsAt":"2026-12-16T20:00:00-08:00","url":"https://www.holocene.org/events/2026-12-16-lucky-star-album-release-show-grolixes-big-top","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock"],"types":[],"names":["Lucky Star"],"remaining":["Grolixes","Big Top"]},{"event":{"id":"auto-roseland-2026-12-17-5f4f54b8c2c5","title":"Honey Revenge x Dead Poet Society","venue":"Roseland Theater","startsAt":"2026-12-17T19:00:00-08:00","url":"https://roselandpdx.com/event/honey-revenge-x-dead-poet-society/roseland-theater/portland-oregon/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Pop","Rock"],"types":[],"names":["Honey Revenge"],"remaining":["Dead Poet Society","HUNNY","BROADSIDE"]},{"event":{"id":"auto-hawthorne-theatre-2026-12-17-75f6b2d7f7e1","title":"Eelke Kleijn","venue":"Hawthorne Theatre","startsAt":"2026-12-17T20:00:00-08:00","url":"https://hawthornetheatre.com/event/eelke-kleijn/hawthorne-theatre/portland-oregon/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":[],"names":["Eelke Kleijn"],"remaining":["Supporting lineup not independently confirmed"]},{"event":{"id":"auto-mississippi-polaris-2026-12-17-4ac78a48971d","title":"Portland Songwriters Guild: Holiday Hits Vol. 5","venue":"Mississippi Studios","startsAt":"2026-12-17T20:00:00-08:00","url":"https://www.etix.com/ticket/p/41737560/portland-songwriters-guildholiday-hits-vol5-portland-mississippi-studios","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Live music"]},{"event":{"id":"auto-turn-turn-turn-2026-12-17-9f3a77662648","title":"Water Shrews + V. Vecker (Fla) + Tom Scully (Sea) + PatrickMcCauley","venue":"Turn! Turn! Turn!","startsAt":"2026-12-17T20:00:00-08:00","url":"https://app.opendate.io/e/water-shrews-v-vecker-fla-tom-scully-sea-patrickmccauley-december-17-2026-806010","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Folk & bluegrass","Noise & experimental"],"types":[],"names":["Water Shrews"],"remaining":["V. Vecker","Tom Scully","Patrick McCauley"]},{"event":{"id":"auto-black-water-2026-12-17-dac6bc5e7035","title":"SAD GIRL : SOLSTICE DRAG","venue":"Black Water","startsAt":"2026-12-17T00:00:00-08:00","url":"https://bar.blackwaterpdx.com/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"date-only"},"styles":[],"types":["Drag & burlesque"]},{"event":{"id":"auto-alberta-rose-theatre-2027-02-24-b8cb2f325655","title":"Science On Tap: A Rockhound’s Guide to Oregon & Washington","venue":"Alberta Rose Theatre","startsAt":"2027-02-24T19:00:00-08:00","url":"https://albertarosetheatre.com/event/science-on-tap-a-rockhounds-guide-to-oregon-washington/alberta-rose-theatre/portland-oregon/","category":"Unclassified","tags":["Category needs review","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"show"},"styles":[],"types":["Talks & tours"]},{"event":{"id":"auto-alberta-rose-theatre-2027-03-24-117877ab6b92","title":"Science On Tap: Meet the Bees in Your Garden","venue":"Alberta Rose Theatre","startsAt":"2027-03-24T19:00:00-07:00","url":"https://albertarosetheatre.com/event/science-on-tap-meet-the-bees-in-your-garden/alberta-rose-theatre/portland-oregon/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Talks & tours"]},{"event":{"id":"auto-alberta-rose-theatre-2027-06-09-8c498506f838","title":"Science On Tap – A Sea of Wealth: The Blue Economy & the Future of the Ocean","venue":"Alberta Rose Theatre","startsAt":"2027-06-09T19:00:00-07:00","url":"https://albertarosetheatre.com/event/science-on-tap-a-sea-of-wealth-the-blue-economy-the-future-of-the-ocean/alberta-rose-theatre/portland-oregon/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Talks & tours"]},{"event":{"id":"auto-alberta-rose-theatre-2027-09-29-af2a6dca752d","title":"Science On Tap – Cloudy with a Chance of Starships: Odds of Life in the Cosmos","venue":"Alberta Rose Theatre","startsAt":"2027-09-29T19:00:00-07:00","url":"https://albertarosetheatre.com/event/science-on-tap-cloudy-with-a-chance-of-starships-odds-of-life-in-the-cosmos/alberta-rose-theatre/portland-oregon/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Talks & tours"]}];
for(const f of morningRecovery2){const e=f.event,p=applyListingTags(e);for(const s of f.styles)assert(p.musicStyles.includes(s),e.id+" "+s);for(const type of f.types)assert(p.eventTypes.includes(type),e.id+" "+type);if(f.names){assert.deepEqual(p.artistGenreEvidence.map(a=>a.name),f.names,e.id);assert.deepEqual(p.unreviewedArtists,f.remaining,e.id);for(const change of [{id:"different-"+e.id},{title:e.title+" changed"},{venue:"Unrelated Venue"},{startsAt:"2028-01-01T20:00:00-08:00"},{url:"https://example.org/changed"}])assert.equal(applyListingTags({...e,...change}).artistGenreEvidence,undefined,e.id);}}
console.log("Second morning recovery: "+morningRecovery2.length+" exact occurrences verified");

const morningRecovery3=[{"event":{"id":"auto-mississippi-polaris-2026-12-13-4026f0e0c488","title":"Ruby Haunt","venue":"Polaris Hall","startsAt":"2026-12-13T20:00:00-08:00","url":"https://www.etix.com/ticket/p/42616781/ruby-haunt-portland-polaris-hall","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Goth & darkwave","Indie & alternative"],"types":[],"names":["Ruby Haunt"],"remaining":["VHS Ghost"]},{"event":{"id":"auto-twilight-2026-12-16-0698ec1c7ae8","title":"999 Kra! (20 Year Reunion Show) w/ Tonight We Launch, Mechlo, Denim Dad, Thee Three DJs","venue":"Twilight Cafe and Bar","startsAt":"2026-12-16T19:30:00-08:00","url":"https://www.twilightcafeandbar.com/event/468931/999-kra-20-year-reunion-show-w-tonight-we-launch-mechlo-denim-dad-thee-three-djs","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":[],"names":["Mechlo"],"remaining":["999 Kra!","Tonight We Launch","Denim Dad","Thee Three DJs"]},{"event":{"id":"auto-alberta-street-pub-2026-12-17-8cbe661c7e65","title":"FESTIVALE COOL NUTZ - NIGHT ONE","venue":"Alberta Street Pub","startsAt":"2026-12-17T19:00:00-08:00","url":"https://www.albertastreetpub.com/music/2026/11/17/festivale-cool-nutz-night-one","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Hip-hop & rap"],"types":[],"names":["Tope"],"remaining":["Talilo","Swiggle Mandela","Mighty"]},{"event":{"id":"auto-alberta-street-pub-2026-12-18-ede9a6244184","title":"FESTIVALE COOL NUTZ - NIGHT TWO","venue":"Alberta Street Pub","startsAt":"2026-12-18T21:00:00-08:00","url":"https://www.albertastreetpub.com/music/2026/11/17/festivale-cool-nutz-night-one-kdjr5","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation","Separate same-day source listing; review bill and room"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Hip-hop & rap"],"types":[],"names":["Cool Nutz"],"remaining":["Bosko"]},{"event":{"id":"auto-mission-theater-2026-12-18-9a56855876fd","title":"Dr. Brady Smith","venue":"Mission Theater","startsAt":"2026-12-18T19:00:00-08:00","url":"https://www.mcmenamins.com/events/278043-dr-brady-smith","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Comedy"]},{"event":{"id":"auto-jack-london-revue-2026-12-18-818335ff3914","title":"Cyrus Nabipoor's Crescent City Christmas Card","venue":"Jack London Revue","startsAt":"2026-12-18T20:00:00-08:00","url":"https://www.jacklondonrevue.com/tm-event/cyrus-nabipoors-crescent-city-christmas-card/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Jazz"],"types":[],"names":["Cyrus Nabipoor"],"remaining":["Supporting lineup not independently confirmed"]},{"event":{"id":"auto-atlantis-lounge-2026-12-18-c2b0fb010dd0","title":"Baz Moto","venue":"Mississippi Pizza / Atlantis Lounge","startsAt":"2026-12-18T20:00:00-08:00","url":"https://mississippipizza.com/event/baz-moto/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock"],"types":["Live music"]},{"event":{"id":"auto-revolution-hall-2026-12-18-7f9e9175dc86","title":"Mohanad Elshieky: Green Books","venue":"Revolution Hall","startsAt":"2026-12-18T20:00:00-08:00","url":"https://www.etix.com/ticket/p/57958333/mohanad-elshiekygreen-books-portland-revolution-hall","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Comedy"]},{"event":{"id":"auto-holocene-2026-12-18-eba200c51a48","title":"SATISFACTION (EDM Throwbacks Party)","venue":"Holocene","startsAt":"2026-12-18T21:00:00-08:00","url":"https://www.holocene.org/events/2026-12-18-satisfaction-edm-throwbacks-party","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance"],"types":["Dance parties"]},{"event":{"id":"auto-alberta-rose-theatre-2026-12-19-f14f93536ecb","title":"A Very George Michael Christmas with Holcombe Waller and Special Guests — 5:00 PM show","venue":"Alberta Rose Theatre","startsAt":"2026-12-19T17:00:00-08:00","url":"https://www.etix.com/ticket/p/32253900/a-very-george-michael-christmas-with-holcombe-waller-and-special-guests-5-pm-show-portland-alberta-rose-theatre","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Pop"],"types":["Tributes","Live music"]},{"event":{"id":"auto-alberta-rose-theatre-2026-12-19-8bfb6bae9099","title":"A Very George Michael Christmas with Holcombe Waller and Special Guests — 8:00 PM show","venue":"Alberta Rose Theatre","startsAt":"2026-12-19T20:00:00-08:00","url":"https://www.etix.com/ticket/p/32660764/a-very-george-michael-christmas-with-holcombe-waller-and-special-guests-8-pm-show-portland-alberta-rose-theatre","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation","Separate same-day source listing; review bill and room"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Pop"],"types":["Tributes","Live music"]},{"event":{"id":"auto-aladdin-theater-2026-12-19-b22ccf0a8058","title":"True Loves","venue":"Aladdin Theater","startsAt":"2026-12-19T20:00:00-08:00","url":"https://www.etix.com/ticket/p/38815767/true-loves-portland-aladdin-theater","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Funk & disco","R&B & soul"],"types":[],"names":["True Loves"],"remaining":["Supporting lineup not independently confirmed"]},{"event":{"id":"auto-holocene-2026-12-19-e14602356ac2","title":"Laffy Taffy: Nice and Naughty Edition","venue":"Holocene","startsAt":"2026-12-19T21:00:00-08:00","url":"https://www.holocene.org/events/2026-12-19-laffy-taffy-nice-and-naughty-edition","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Hip-hop & rap","R&B & soul","Electronic & dance"],"types":["Dance parties","DJ sets"]},{"event":{"id":"auto-jack-london-revue-2026-12-20-f11c0ef93ca5","title":"The Sam Harris Band Performing Charlie Brown's Christmas, and more","venue":"Jack London Revue","startsAt":"2026-12-20T20:00:00-08:00","url":"https://www.jacklondonrevue.com/tm-event/the-sam-harris-band-performing-charlie-browns-christmas-and-more/","category":"Music","tags":["Source-listed Music","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"show"},"styles":["Jazz"],"types":["Live music"]},{"event":{"id":"auto-mississippi-polaris-2026-12-20-e47b806784bb","title":"The Shivas","venue":"Mississippi Studios","startsAt":"2026-12-20T20:00:00-08:00","url":"https://www.etix.com/ticket/p/91055154/the-shivas-portland-mississippi-studios","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock","Indie & alternative"],"types":[],"names":["The Shivas"],"remaining":["Bijoux Cone"]},{"event":{"id":"auto-revolution-hall-2026-12-20-f3bfc5e91945","title":"An Evening with Patterson Hood (of Drive-By Truckers)","venue":"Show Bar at Revolution Hall","startsAt":"2026-12-20T20:00:00-08:00","url":"https://www.etix.com/ticket/p/30431441/an-evening-with-patterson-hood-of-driveby-truckers-portland-show-bar-at-revolution-hall","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Singer-songwriter"],"types":[],"names":["Patterson Hood"],"remaining":["Supporting lineup not independently confirmed"]},{"event":{"id":"auto-alberta-street-pub-2027-01-03-e4c24d519ed0","title":"SUNDAY SESSIONS FEATURING CHARLIE BROWN III","venue":"Alberta Street Pub","startsAt":"2027-01-03T21:00:00-08:00","url":"https://www.albertastreetpub.com/music/2027/1/3/sunday-sessions-featuring-charlie-brown-iii","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation","Separate same-day source listing; review bill and room"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["R&B & soul","Funk & disco"],"types":[]},{"event":{"id":"auto-turn-turn-turn-2026-12-23-0e2444459225","title":"Xmas Dance Night w/ DJ's Nosewitheyes + Miz Kitty + Space Cadet + Black Shelton","venue":"Turn! Turn! Turn!","startsAt":"2026-12-23T20:00:00-08:00","url":"https://app.opendate.io/e/xmas-dance-night-w-dj-s-nosewitheyes-miz-kitty-space-cadet-black-shelton-december-23-2026-816362","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Funk & disco","Electronic & dance"],"types":["DJ sets","Dance parties"]},{"event":{"id":"auto-jack-london-revue-2026-12-26-40619b7a1f06","title":"HOLIDAY HANGOVER","venue":"Jack London Revue","startsAt":"2026-12-26T19:00:00-08:00","url":"https://www.jacklondonrevue.com/tm-event/holiday-hangover/","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation","Separate same-day source listing; review bill and room"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Comedy","Live music"]},{"event":{"id":"auto-alberta-street-pub-2026-12-26-79aa3446280a","title":"JT WISE BAND PLAYS DEAD","venue":"Alberta Street Pub","startsAt":"2026-12-26T17:00:00-08:00","url":"https://www.albertastreetpub.com/music/2026/12/26/jt-wise-band-plays-dead","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":[],"types":["Tributes","Live music"]}];
for(const f of morningRecovery3){const e=f.event,p=applyListingTags(e);for(const s of f.styles)assert(p.musicStyles.includes(s),e.id+' '+s);for(const type of f.types)assert(p.eventTypes.includes(type),e.id+' '+type);if(f.names){assert.deepEqual(p.artistGenreEvidence.map(a=>a.name),f.names,e.id);assert.deepEqual(p.unreviewedArtists,f.remaining,e.id);for(const change of [{id:'different-'+e.id},{title:e.title+' changed'},{venue:'Unrelated Venue'},{startsAt:'2028-01-01T20:00:00-08:00'},{url:'https://example.org/changed'}])assert.equal(applyListingTags({...e,...change}).artistGenreEvidence,undefined,e.id);}}
console.log('Third morning recovery: '+morningRecovery3.length+' exact occurrences verified');

const morningRecovery4=[{"event":{"id":"auto-turn-turn-turn-2026-12-12-59be7cc00b07","title":"Sea Holly + Gravure + Brotherhusbands + Quinn Gatsby","venue":"Turn! Turn! Turn!","startsAt":"2026-12-12T20:00:00-08:00","url":"https://app.opendate.io/e/sea-holly-gravure-brotherhusbands-quinn-gatsby-december-12-2026-805017","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation","Separate same-day source listing; review bill and room"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Noise & experimental","Punk","Goth & darkwave"],"types":[],"names":["Gravure"],"remaining":["Sea Holly","Brotherhusbands","Quinn Gatsby"]},{"event":{"id":"auto-mississippi-polaris-2026-12-13-25aabd899a11","title":"ML Johnson (Release Show)","venue":"Mississippi Studios","startsAt":"2026-12-13T20:00:00-08:00","url":"https://www.etix.com/ticket/p/48776452/ml-johnson-release-show-portland-mississippi-studios","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Folk & bluegrass"],"types":[],"names":["Tispur"],"remaining":["ML Johnson","Slow C"]},{"event":{"id":"auto-kenton-club-2026-12-18-f5be9166fd60","title":"Achemondo-Vista House-Generifus","venue":"Kenton Club","startsAt":"2026-12-18T00:00:00-08:00","url":"https://www.kentonclub.com/","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"date-only"},"styles":["Indie & alternative","Folk & bluegrass"],"types":[],"names":["Generifus"],"remaining":["Achemondo","Vista House"]},{"event":{"id":"auto-star-theater-2026-12-19-ad7261cdbeed","title":"FOR THE FOSTERS FEST with Portugal. The Man (special performance), Beautiful Freaks, Lord Lawrence, 2NDSON, Wayne Grey, & more","venue":"Star Theater","startsAt":"2026-12-19T18:00:00-08:00","url":"https://www.startheaterportland.com/tm-event/for-the-foster-fest-with-portugal-the-man-special-performance-beautiful-freaks-lord-lawrence-2ndson-wayne-grey-more/","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock"],"types":[],"names":["Portugal. The Man"],"remaining":["Beautiful Freaks","Lord Lawrence","2NDSON","Wayne Grey","Other announced performers"]},{"event":{"id":"auto-mammoth-nw-2026-12-19-79431931f341","title":"Couch Dog","venue":"Hawthorne Lounge","startsAt":"2026-12-19T20:00:00-08:00","url":"https://mammothnw.com/event/couch-dog-2/hawthorne-theatre-lounge/portland-oregon/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock","Indie & alternative"],"types":[],"names":["Couch Dog"],"remaining":["Dark Dazey"]},{"event":{"id":"auto-dantes-2026-12-19-074d3b8d9ed5","title":"MAGENTA WAVE with guests","venue":"Dante's","startsAt":"2026-12-19T21:00:00-08:00","url":"https://www.danteslive.com/tm-event/magenta-wave-with-guests/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock"],"types":[],"names":["Magenta Wave"],"remaining":["Guests not independently confirmed"]},{"event":{"id":"auto-the-off-beat-2026-12-20-cb442ab1dd88","title":"12/20 Larry Yes, Sandy Street Stompers, Myla King","venue":"The Off Beat","startsAt":"2026-12-20T19:00:00-08:00","url":"https://calendar.friendsofnoise.org/shows/12-20-larry-yes-sandy-street-stompers-myla-king-december-20-2026-813889","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Folk & bluegrass","Singer-songwriter"],"types":[],"names":["Larry Yes"],"remaining":["Sandy Street Stompers","Myla King"]},{"event":{"id":"auto-mississippi-polaris-2026-12-21-fbf9abe66d9d","title":"MAE.SUN 6th Annual Winter Solstice Party","venue":"Mississippi Studios","startsAt":"2026-12-21T20:00:00-08:00","url":"https://www.etix.com/ticket/p/78436853/maesun-6th-annual-winter-solstice-party-portland-mississippi-studios","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Jazz"],"types":[],"names":["MAE.SUN"],"remaining":["Supporting lineup not independently confirmed"]},{"event":{"id":"auto-alberta-rose-theatre-2026-12-23-7e71027fff48","title":"Ben Rice’s Christmas Guitar Summit","venue":"Alberta Rose Theatre","startsAt":"2026-12-23T19:30:00-08:00","url":"https://albertarosetheatre.com/event/ben-rices-christmas-guitar-summit/alberta-rose-theatre/portland-oregon/","category":"Unclassified","tags":["Category needs review","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"show"},"styles":["Blues"],"types":[],"names":["Ben Rice"],"remaining":["Johnny Wheels","Ty Curtis","Jake Blair","Glenn Hoover","PDX Hustle"]},{"event":{"id":"auto-holocene-2026-12-26-a0c849ea2cb3","title":"SNAP! '90s Dance Party!: Ugly Sweater Party","venue":"Holocene","startsAt":"2026-12-26T20:00:00-08:00","url":"https://www.holocene.org/events/2026-12-26-snap-90s-dance-party-ugly-sweater-party","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Electronic & dance","Pop","Hip-hop & rap","Indie & alternative","Rock","R&B & soul"],"types":["Dance parties"]},{"event":{"id":"auto-turn-turn-turn-2026-12-26-f567046b4579","title":"Marcia Bassett & St Celfer + Nowhere Flower + The Tenses","venue":"Turn! Turn! Turn!","startsAt":"2026-12-26T20:00:00-08:00","url":"https://app.opendate.io/e/marcia-bassett-st-celfer-nowhere-flower-the-tenses-december-26-2026-806257","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Noise & experimental"],"types":[],"names":["Marcia Bassett","Nowhere Flower"],"remaining":["St Celfer","The Tenses"]},{"event":{"id":"auto-alberta-rose-theatre-2026-12-28-8243908a1e2d","title":"Queer Eye for the Magi – A Holigay Cabaret","venue":"Alberta Rose Theatre","startsAt":"2026-12-28T19:30:00-08:00","url":"https://albertarosetheatre.com/event/queer-eye-for-the-magi-a-holigay-cabaret-3/alberta-rose-theatre/portland-oregon/","category":"Unclassified","tags":["Category needs review","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"show"},"styles":[],"types":["Drag & burlesque"]},{"event":{"id":"auto-hawthorne-theatre-2026-12-31-18ac2809ab91","title":"Blade Rave","venue":"Hawthorne Theatre","startsAt":"2026-12-31T20:00:00-08:00","url":"https://hawthornetheatre.com/event/blade-rave-4/hawthorne-theatre/portland-oregon/","category":"Music","tags":["Source-listed Music","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Goth & darkwave","Electronic & dance"],"types":["DJ sets","Dance parties"]},{"event":{"id":"auto-aladdin-theater-2026-12-31-dc59c8cb47c5","title":"Jenny Don't and the Spurs Cowboy Prom NYE 2026","venue":"Aladdin Theater","startsAt":"2026-12-31T20:00:00-08:00","url":"https://www.etix.com/ticket/p/40559385/jenny-dont-and-the-spurs-cowboy-prom-nye-2026-portland-aladdin-theater","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Country"],"types":[],"names":["Jenny Don't and the Spurs"],"remaining":["Supporting lineup not independently confirmed"]},{"event":{"id":"auto-mission-theater-2026-12-31-2d4f0ff350af","title":"New Year's Eve with Garcia Birthday Band","venue":"Mission Theater","startsAt":"2026-12-31T20:00:00-08:00","url":"https://www.mcmenamins.com/events/278879-new-years-eve-with-garcia-birthday-band","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock"],"types":[],"names":["Garcia Birthday Band"],"remaining":["Supporting lineup not independently confirmed"]},{"event":{"id":"auto-alberta-rose-theatre-2026-12-31-30b300d0acc3","title":"Glitterfox with special guests Camp Crush – New Year’s Eve","venue":"Alberta Rose Theatre","startsAt":"2026-12-31T21:00:00-08:00","url":"https://albertarosetheatre.com/event/glitterfox-with-special-guests-camp-crush-new-years-eve/alberta-rose-theatre/portland-oregon/","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Pop","Electronic & dance"],"types":[],"names":["Camp Crush"],"remaining":["Glitterfox"]},{"event":{"id":"auto-mississippi-polaris-2026-12-31-6c59fc829cb6","title":"The Macks","venue":"Mississippi Studios","startsAt":"2026-12-31T21:00:00-08:00","url":"https://www.etix.com/ticket/p/80232497/the-macks-portland-mississippi-studios","category":"Unclassified","tags":["Category needs review","Time needs confirmation","Format needs confirmation"],"musicStyles":[],"eventFormat":"unverified","startTimeKind":"listed"},"styles":["Rock","Indie & alternative"],"types":[],"names":["The Macks"],"remaining":["Supporting lineup not independently confirmed"]}];
for(const f of morningRecovery4){const e=f.event,p=applyListingTags(e);for(const s of f.styles)assert(p.musicStyles.includes(s),e.id+' '+s);for(const type of f.types)assert(p.eventTypes.includes(type),e.id+' '+type);if(f.names){assert.deepEqual(p.artistGenreEvidence.map(a=>a.name),f.names,e.id);assert.deepEqual(p.unreviewedArtists,f.remaining,e.id);for(const change of [{id:'different-'+e.id},{title:e.title+' changed'},{venue:'Unrelated Venue'},{startsAt:'2028-01-01T20:00:00-08:00'},{url:'https://example.org/changed'}])assert.equal(applyListingTags({...e,...change}).artistGenreEvidence,undefined,e.id);}}
console.log('Fourth morning recovery: '+morningRecovery4.length+' exact occurrences verified');


// Fifth recovery batch: primary dated program evidence; generic series fallbacks
// may still classify an occurrence but must never be mistaken for exact evidence.
const morningRecovery5=[
  {
    "event": {
      "id": "auto-lolas-room-2026-12-12-657be1a8ab69",
      "title": "2000's Dance Flashback",
      "venue": "Lola's Room",
      "startsAt": "2026-12-12T20:00:00-08:00",
      "url": "https://www.mcmenamins.com/events/278649-2000s-dance-flashback",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Pop",
      "Hip-hop & rap",
      "R&B & soul",
      "Indie & alternative"
    ],
    "types": [
      "Dance parties"
    ],
    "evidence": "https://www.mcmenamins.com/events/278649-2000s-dance-flashback"
  },
  {
    "event": {
      "id": "auto-lolas-room-2027-01-09-87bf1a674da5",
      "title": "2000's Dance Flashback",
      "venue": "Lola's Room",
      "startsAt": "2027-01-09T20:00:00-08:00",
      "url": "https://www.mcmenamins.com/events/279240-2000s-dance-flashback",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Pop",
      "Hip-hop & rap",
      "R&B & soul",
      "Indie & alternative"
    ],
    "types": [
      "Dance parties"
    ],
    "evidence": "https://www.mcmenamins.com/events/279240-2000s-dance-flashback"
  },
  {
    "event": {
      "id": "auto-lolas-room-2027-01-23-c8aa1ea0bcc3",
      "title": "2000's Dance Flashback",
      "venue": "Lola's Room",
      "startsAt": "2027-01-23T20:00:00-08:00",
      "url": "https://www.mcmenamins.com/events/279239-2000s-dance-flashback",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Pop",
      "Hip-hop & rap",
      "R&B & soul",
      "Indie & alternative"
    ],
    "types": [
      "Dance parties"
    ],
    "evidence": "https://www.mcmenamins.com/events/279239-2000s-dance-flashback"
  },
  {
    "event": {
      "id": "auto-lolas-room-2027-03-13-9a40348af054",
      "title": "2000's Dance Flashback",
      "venue": "Lola's Room",
      "startsAt": "2027-03-13T20:00:00-08:00",
      "url": "https://www.mcmenamins.com/events/280766-2000s-dance-flashback",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Pop",
      "Hip-hop & rap",
      "R&B & soul",
      "Indie & alternative"
    ],
    "types": [
      "Dance parties"
    ],
    "evidence": "https://www.mcmenamins.com/events/280766-2000s-dance-flashback"
  },
  {
    "event": {
      "id": "auto-lolas-room-2027-03-27-4f8c8b3809b1",
      "title": "2000's Dance Flashback",
      "venue": "Lola's Room",
      "startsAt": "2027-03-27T20:00:00-08:00",
      "url": "https://www.mcmenamins.com/events/280765-2000s-dance-flashback",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Pop",
      "Hip-hop & rap",
      "R&B & soul",
      "Indie & alternative"
    ],
    "types": [
      "Dance parties"
    ],
    "evidence": "https://www.mcmenamins.com/events/280765-2000s-dance-flashback"
  },
  {
    "event": {
      "id": "auto-star-theater-2026-12-13-c0541fb43472",
      "title": "CHURCH OF HIVE",
      "venue": "Star Theater",
      "startsAt": "2026-12-13T20:00:00-08:00",
      "url": "https://www.startheaterportland.com/tm-event/church-of-hive-12/",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Goth & darkwave",
      "Industrial & EBM"
    ],
    "types": [
      "Dance parties"
    ],
    "evidence": "https://www.startheaterportland.com/tm-event/church-of-hive-12/"
  },
  {
    "event": {
      "id": "auto-star-theater-2026-12-20-3dbbb7908a6e",
      "title": "CHURCH OF HIVE",
      "venue": "Star Theater",
      "startsAt": "2026-12-20T20:00:00-08:00",
      "url": "https://www.startheaterportland.com/tm-event/church-of-hive-13/",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Goth & darkwave",
      "Industrial & EBM"
    ],
    "types": [
      "Dance parties"
    ],
    "evidence": "https://www.startheaterportland.com/tm-event/church-of-hive-13/"
  },
  {
    "event": {
      "id": "auto-star-theater-2026-12-27-1dde8794898c",
      "title": "CHURCH OF HIVE : SKULLY : AURORA",
      "venue": "Star Theater",
      "startsAt": "2026-12-27T20:00:00-08:00",
      "url": "https://www.startheaterportland.com/tm-event/church-of-hive/",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Goth & darkwave",
      "Industrial & EBM"
    ],
    "types": [
      "Dance parties"
    ],
    "evidence": "https://www.startheaterportland.com/tm-event/church-of-hive/"
  },
  {
    "event": {
      "id": "auto-star-theater-2027-01-03-bf02f63cae43",
      "title": "CHURCH OF HIVE",
      "venue": "Star Theater",
      "startsAt": "2027-01-03T20:00:00-08:00",
      "url": "https://www.startheaterportland.com/tm-event/church-of-hive-2/",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Goth & darkwave",
      "Industrial & EBM"
    ],
    "types": [
      "Dance parties"
    ],
    "evidence": "https://www.startheaterportland.com/tm-event/church-of-hive-2/"
  },
  {
    "event": {
      "id": "auto-atlantis-lounge-2026-12-12-6a4d27b3546c",
      "title": "FREE! Miss Charlotte and Friends",
      "venue": "Mississippi Pizza / Atlantis Lounge",
      "startsAt": "2026-12-12T20:00:00-08:00",
      "url": "https://mississippipizza.com/event/free-miss-charlotte-and-friends/",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Singer-songwriter"
    ],
    "types": [
      "Live music"
    ],
    "evidence": "https://www.davidrovics.com/"
  },
  {
    "event": {
      "id": "auto-mississippi-polaris-2026-12-17-1ead621c1796",
      "title": "Home For The Holidays",
      "venue": "Polaris Hall",
      "startsAt": "2026-12-17T20:00:00-08:00",
      "url": "https://www.etix.com/ticket/p/87684712/home-for-the-holidays-portland-polaris-hall",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Classical & chamber"
    ],
    "types": [
      "Live music"
    ],
    "evidence": "https://45thparallelpdx.org/"
  },
  {
    "event": {
      "id": "auto-mississippi-polaris-2026-12-12-cfb4b089adbd",
      "title": "OK NOT OK (RADIOHEAD tribute) plays The Bends LIVE!",
      "venue": "Mississippi Studios",
      "startsAt": "2026-12-12T20:00:00-08:00",
      "url": "https://www.etix.com/ticket/p/32694648/ok-not-ok-radiohead-tributeplays-the-bends-live-portland-mississippi-studios",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Indie & alternative",
      "Rock"
    ],
    "types": [
      "Tributes",
      "Live music"
    ],
    "evidence": "https://mississippistudios.com/calendar"
  },
  {
    "event": {
      "id": "auto-holocene-2026-12-17-066053487d6d",
      "title": "FINGER HEART: THE K-POP NIGHT",
      "venue": "Holocene",
      "startsAt": "2026-12-17T20:00:00-08:00",
      "url": "https://www.holocene.org/events/2026-12-17-finger-heart-the-k-pop-night",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Pop"
    ],
    "types": [
      "DJ sets",
      "Dance parties",
      "Drag & burlesque"
    ],
    "evidence": "https://www.holocene.org/events/2026-12-17-finger-heart-the-k-pop-night-feat-dj-emoji-heap-performance-by-nikki-nihao"
  },
  {
    "event": {
      "id": "auto-jack-london-revue-2026-12-12-c1095f31551b",
      "title": "BURLY-Q REVUE",
      "venue": "Jack London Revue",
      "startsAt": "2026-12-12T20:00:00-08:00",
      "url": "https://www.jacklondonrevue.com/tm-event/burly-q-revue-10/",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [],
    "types": [
      "Cabaret"
    ],
    "evidence": "https://www.jacklondonrevue.com/tm-event/burly-q-revue-10/"
  },
  {
    "event": {
      "id": "auto-jack-london-revue-2026-12-26-9128dcc602c2",
      "title": "BURLY-Q REVUE",
      "venue": "Jack London Revue",
      "startsAt": "2026-12-26T20:00:00-08:00",
      "url": "https://www.jacklondonrevue.com/tm-event/burly-q-revue-7/",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [],
    "types": [
      "Cabaret"
    ],
    "evidence": "https://www.jacklondonrevue.com/tm-event/burly-q-revue-7/"
  }
];
for (const f of morningRecovery5) {
 const e=f.event,p=applyListingTags(e);
 assert.deepEqual(p.tagReview.styles,f.styles,e.id);
 assert.equal(p.tagReview.url,f.evidence,e.id);
 assert.equal(p.tagReview.date,e.startsAt.slice(0,10),e.id);
 for (const s of f.styles) assert(p.musicStyles.includes(s),e.id+' '+s);
 for (const type of f.types) assert(p.eventTypes.includes(type),e.id+' '+type);
 for (const change of [{id:'different-'+e.id},{title:e.title+' changed'},{venue:'Other Venue'},{startsAt:'2028-01-01T20:00:00-08:00'},{url:'https://example.org/changed'}]) {
   assert.notEqual(applyListingTags({...e,...change}).tagReview?.eventUrl,e.url,e.id+' exact binding must reject changed identity');
 }
}
console.log('Fifth recovery: '+morningRecovery5.length+' dated evidence bindings and identity guards passed');

// Bleakfest: uncertainty is not cancellation, and corrections must supersede it.
const bleakReviewFixture={id:"auto-the-off-beat-2026-12-12-ccaeaa88a3da",title:"12/12 Bleakfest",venue:"The Off Beat",startsAt:"2026-12-12T18:30:00-08:00",url:"https://calendar.friendsofnoise.org/shows/12-12-bleakfest-december-12-2026-756862",sourceCheckedAt:"2026-11-06",category:"Music",musicStyles:[],tags:[]};
const bleakProgram=require("../program");
const bleakReviewed=bleakProgram.prepare([bleakReviewFixture])[0];
assert.match(bleakReviewed.statusReview,/unconfirmed.*December 10/);
assert.equal(bleakReviewed.eventStatus,undefined);
assert.equal(bleakReviewFixture.statusReview,undefined);
for(const patch of [{id:"other"},{title:"Other title"},{venue:"Other venue"},{startsAt:"2027-01-01T18:30:00-08:00"},{url:"https://example.org/updated"},{sourceCheckedAt:"2026-12-10"}])assert.equal(bleakProgram.prepare([{...bleakReviewFixture,...patch}])[0].statusReview,undefined);
assert.deepEqual(bleakProgram.prepare([{...bleakReviewFixture,eventStatus:"canceled"}]),[],"Confirmed cancellation takes precedence over an uncertainty note");
console.log("Bleakfest uncertainty identity and freshness safeguards passed");


// Near-term original-artist evidence recovered in the sixth batch.
const continuation6=[
 ["auto-nova-pdx-2026-12-11-514802050a77","CHUNK","Nova PDX","2026-12-11","https://tixr.com/e/214348","Dr. Time",["Electronic & dance"]],
 ["auto-showdown-2026-12-12-ad2222fdc14e","A Very Tradwife Christmas with Tradwife String Band and Special Guests","The Showdown","2026-12-12","https://www.showdownpdx.com/tm-event/a-very-tradwife-christmas-with-tradwife-string-band-and-special-guests/","Tradwife Stringband",["Folk & bluegrass"]],
 ["auto-alberta-street-pub-2026-12-14-200c25149c64","Bradley Tucson // Lexie","Alberta Street Pub","2026-12-14","https://www.albertastreetpub.com/music/2026/12/14/bradley-tucson-lexie","Hannah Glavor",["Indie & alternative","Folk & bluegrass","Pop","Singer-songwriter"]],
 ["auto-nova-pdx-2026-12-12-0e50b09df727","Lumina","Nova PDX","2026-12-12","https://tixr.com/e/208562","Häana",["Electronic & dance"]]
];
for(const [id,title,venue,date,url,artist,styles] of continuation6){
 const e={id,title,venue,startsAt:date+"T20:00:00-08:00",url,category:"Unclassified",tags:[],musicStyles:[]};
 const p=applyListingTags(e);
 for(const style of styles)assert(p.musicStyles.includes(style),id+" "+style);
 // The existing CHUNK program evidence and artist binding can coexist.
 assert(p.artistGenreEvidence.some(a=>a.name===artist),id+" artist evidence");
 for(const patch of [{title:"Changed bill"},{venue:"Other venue"},{startsAt:"2027-01-01T20:00:00-08:00"},{url:"https://example.org/changed"}]){
  assert(!applyListingTags({...e,...patch}).artistGenreEvidence?.some(a=>a.name===artist),id+" identity guard");
 }
}
console.log("Sixth recovery: four exact occurrence bindings with artist genre evidence");

// The compact import stage never changes already approved records or auto-publishes.
const stagedImport=require("../scripts/stage-reviewed-additions");
const stageParser=require("../scripts/discover-events").parseFile;
const stagePlan=require("../scripts/trusted-publication").plan;
const stageOld={id:"fixture-approved",title:"Existing",venue:"Fixture venue",category:"Music",startsAt:"2026-12-20T20:00:00-08:00",url:"https://example.org/existing"};
const stageFixture=events=>"window.SHOWS_DATASET = "+JSON.stringify({totalOccurrences:events.length,musicOccurrences:events.filter(e=>e.category==="Music").length,batchId:"fixture",addedOccurrences:events.length,sourceCheckedAt:"2026-12-10",previousBatches:[]})+";\nwindow.SHOWS_EVENTS = "+JSON.stringify(events)+";\n";
const stageBaseline=stageFixture([stageOld]);
const staged=stagedImport.stage(stageBaseline,"2026-12-10");
assert.equal(staged.accepted.length,13);
const midnightStaged=staged.accepted.filter(e=>e.id.startsWith('midnight-'));
assert.equal(midnightStaged.length,5);
assert.deepEqual(midnightStaged.map(e=>e.id),['midnight-asilo-2026-12-11','midnight-dead-of-winter-2026-12-13','midnight-secret-light-2026-12-19','midnight-nye-2026-12-31','midnight-mirroreye-rayon-2027-01-09']);
assert.equal(midnightStaged.filter(e=>e.eventFormat==='dj').length,2);
assert.equal(midnightStaged.filter(e=>e.eventFormat==='live').length,3);
assert(midnightStaged.every(e=>e.musicStyles.includes('Post-punk')&&e.url.startsWith('https://themidnightsocietypdx.net/the-sx/')&&!e.artwork));
const stagedData=stageParser(staged.output);
assert.equal(stagedData.meta.totalOccurrences,1+staged.accepted.length);
assert.equal(stagedData.meta.addedOccurrences,staged.accepted.length);
assert.equal(stagedData.meta.musicOccurrences,1+staged.accepted.filter(e=>e.category==="Music").length);
assert.deepEqual(stagedData.events.find(e=>e.id===stageOld.id),stageOld);
assert.equal(stagedImport.stage(staged.output,"2026-12-10").output,staged.output);
assert.equal(stagedImport.stage(stageBaseline,"2027-01-10").output,stageBaseline);
const stageConflict=stageFixture([stageOld,{...stageOld,id:"other",venue:"Coffin Club",startsAt:"2026-12-18T22:00:00-08:00"}]);
assert.equal(stagedImport.stage(stageConflict,"2026-12-10").accepted.length,12);
const midnightConflict=stageFixture([stageOld,{...stageOld,id:"midnight-existing",venue:"Six Below Midnight",startsAt:"2026-12-19T22:00:00-08:00"}]);
assert(!stagedImport.stage(midnightConflict,"2026-12-10").accepted.some(e=>e.id==="midnight-secret-light-2026-12-19"),"Same-date Midnight alias remains held for review");
assert.equal(stagedImport.stage(stageBaseline,"2027-01-01").accepted[0].id,"midnight-mirroreye-rayon-2027-01-09");
assert.equal(stagedImport.stage(stageBaseline,"2027-01-01").accepted.length,1);
const stagePartition=stagePlan({baseline:stageBaseline,proposed:staged.output,now:new Date("2026-12-10T12:00:00-08:00")});
assert.equal(stagePartition.trusted.length,0);
assert.equal(stagePartition.current,stageBaseline);
assert.equal(stagePartition.pending,staged.output);
assert(staged.accepted.every(e=>e.sources.some(s=>s.url===e.url)&&!e.discovery&&!e.trustPublication));
console.log("Editorial review stage: candidate counts, idempotence, date/venue conflict guards and zero trusted publications verified");

// Seventh evidence recovery, with exact occurrence bindings.
const continuation7=[
  {
    "event": {
      "id": "auto-turn-turn-turn-2026-12-15-4d1cdfcd848e",
      "title": "Tracey Nelson + friends",
      "venue": "Turn! Turn! Turn!",
      "startsAt": "2026-12-15T20:00:00-08:00",
      "url": "https://app.opendate.io/e/tracey-nelson-friends-december-15-2026-779468",
      "category": "Music",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Country",
      "Americana",
      "Indie & alternative"
    ],
    "names": [
      "Tracey Nelson",
      "Joe Glass"
    ]
  },
  {
    "event": {
      "id": "auto-kenton-club-2026-12-19-c749993e6c2e",
      "title": "Jamoke Family Christmas Jamoke-Cranefist-Appendage-Burner Phone",
      "venue": "Kenton Club",
      "startsAt": "2026-12-19T00:00:00-08:00",
      "url": "https://www.kentonclub.com/",
      "category": "Music",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Punk",
      "Reggae & ska"
    ],
    "names": [
      "Jamoke",
      "Cranefist"
    ]
  },
  {
    "event": {
      "id": "auto-no-fun-2026-12-19-3b12f0ac9099",
      "title": "You, The Audience • TBA • TBA",
      "venue": "No Fun",
      "startsAt": "2026-12-19T19:00:00-08:00",
      "url": "https://www.nofunportland.com/events/you-the-audience-tba-tba",
      "category": "Music",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Indie & alternative",
      "Rock"
    ],
    "names": [
      "Speckle"
    ]
  },
  {
    "event": {
      "id": "auto-mississippi-polaris-2026-12-19-0900e6f23921",
      "title": "A Holiday Spectacular with Mitch & His Merry Melody Makers",
      "venue": "Mississippi Studios",
      "startsAt": "2026-12-19T20:30:00-08:00",
      "url": "https://www.etix.com/ticket/p/59949944/a-holiday-spectacular-with-mitch-his-merry-melody-makers-portland-mississippi-studios",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Rock",
      "R&B & soul"
    ],
    "types": [
      "Live music"
    ]
  },
  {
    "event": {
      "id": "auto-revolution-hall-2026-12-19-b6f40920a103",
      "title": "Snow Bar Chorale",
      "venue": "Revolution Hall",
      "startsAt": "2026-12-19T19:30:00-08:00",
      "url": "https://www.etix.com/ticket/p/57263739/snow-bar-chorale-portland-revolution-hall",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [],
    "types": [
      "Singalongs"
    ]
  },
  {
    "event": {
      "id": "auto-alberta-rose-theatre-2026-12-20-880d7509c49f",
      "title": "Stumptown Soul Holiday Spectacular — 3:00 PM show",
      "venue": "Alberta Rose Theatre",
      "startsAt": "2026-12-20T15:00:00-08:00",
      "url": "https://www.etix.com/ticket/p/41664852/stumptown-soul-holiday-spectacular-portland-alberta-rose-theatre",
      "category": "Music",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "R&B & soul"
    ],
    "types": [
      "Live music"
    ]
  },
  {
    "event": {
      "id": "auto-alberta-rose-theatre-2026-12-20-524c313ad127",
      "title": "Stumptown Soul Holiday Spectacular — 7:00 PM show",
      "venue": "Alberta Rose Theatre",
      "startsAt": "2026-12-20T19:00:00-08:00",
      "url": "https://www.etix.com/ticket/p/44031612/stumptown-soul-holiday-spectacular-portland-alberta-rose-theatre",
      "category": "Music",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "R&B & soul"
    ],
    "types": [
      "Live music"
    ]
  },
  {
    "event": {
      "id": "auto-high-water-2026-12-12-bb096780ab95",
      "title": "Left Of The Dial, Hot Honey",
      "venue": "High Water Mark Lounge",
      "startsAt": "2026-12-12T20:30:00-08:00",
      "url": "https://www.treetix.com/event/204953/highwatermark",
      "category": "Unclassified",
      "tags": [],
      "musicStyles": []
    },
    "styles": [
      "Americana",
      "Country"
    ],
    "types": [
      "Live music"
    ]
  }
];
for(const f of continuation7){const e=f.event,p=applyListingTags(e);for(const style of f.styles)assert(p.musicStyles.includes(style),e.id+" "+style);for(const type of f.types||[])assert(p.eventTypes.includes(type),e.id+" "+type);if(f.names)assert.deepEqual(p.artistGenreEvidence.map(a=>a.name),f.names,e.id);for(const patch of [{id:"different-"+e.id},{title:e.title+" changed"},{venue:"Other venue"},{startsAt:"2028-01-01T20:00:00-08:00"},{url:"https://example.org/updated"}]){const changed=applyListingTags({...e,...patch});if(f.names)assert.equal(changed.artistGenreEvidence,undefined,e.id+" identity guard");else assert.notEqual(changed.tagReview?.eventUrl,e.url,e.id+" exact program guard");}}
assert(staged.accepted.filter(e=>e.venue==="The Coffin Club").every(e=>e.musicStyles.includes("Goth & darkwave")&&e.artwork?.sourceUrl===e.url&&e.artwork?.usageApproved===null));
assert.match(staged.accepted.find(e=>e.id.includes("new-years-eve")).statusReview,/8:30 PM.*9 PM/);
assert.equal(staged.accepted.find(e=>e.id.includes("soriah")).startsAt,"2026-12-12T20:30:00-08:00");
assert.equal(stagedImport.stage(stageBaseline,"2026-12-13").accepted.length,6);
console.log("Seventh recovery: eight occurrence fixtures, Coffin official flyers and time discrepancy verified");

// First-party lineup and date corrections must apply only to the exact stale occurrence.
const lineup7=require("../program");
for(const [id,title,clock,url] of [
 ["auto-turn-turn-turn-2026-12-15-4d1cdfcd848e","Tracey Nelson + Joe Glass","20:00","https://app.opendate.io/e/tracey-nelson-joe-glass-december-15-2026-779468"],
 ["auto-no-fun-2026-12-19-3b12f0ac9099","Baseball Methodist • You, The Audience • Speckle","20:00","https://www.nofunportland.com/events/baseball-methodist-you-the-audience-speckle"]
]){const e=continuation7.find(f=>f.event.id===id).event;const p=lineup7.prepare([e])[0];assert.equal(p.title,title);assert.equal(p.url,url);assert.equal(p.startsAt.slice(11,16),clock);assert.equal(p.startTimeKind,"show");assert(p.artistGenreEvidence.length);assert.equal(lineup7.prepare([{...e,sourceCheckedAt:"2026-12-11"}])[0].title,e.title);assert.equal(lineup7.prepare([{...e,url:"https://example.org/changed"}])[0].title,e.title);}
console.log("Two source-confirmed lineup corrections preserve artist evidence and respect newer source records");

// Dec 12 No Fun source correction retains the original stable ID and rejects newer records.
const softgaze8=morningRecovery2.find(f=>f.event.id==="indie-no-softgaze-greyhound-go-support-tba-2026-12-12").event;
const softgazePrepared8=require("../program").prepare([softgaze8])[0];
assert.equal(softgazePrepared8.id,softgaze8.id);
assert.equal(softgazePrepared8.title,"Softgaze • Greyhound Go");
assert.equal(softgazePrepared8.url,"https://www.nofunportland.com/events/softgaze-greyhound-go");
assert.equal(softgazePrepared8.doorsAt,"2026-12-12T19:00:00-08:00");
assert.equal(softgazePrepared8.startTimeKind,"show");
assert.equal(softgazePrepared8.musicStyles.length,0);
for(const patch of [{id:"other"},{title:"Changed"},{venue:"Other"},{startsAt:"2027-01-01T20:00:00-08:00"},{url:"https://example.org/changed"},{sourceCheckedAt:"2026-12-11"}]){const input={...softgaze8,...patch};assert.equal(require("../program").prepare([input])[0].title,input.title);}
console.log("Eighth recovery: No Fun official lineup, dead link and freshness guards");

// Ninth recovery: exact date, source and bill match for two near-term repairs.
for(const [id,title,venue,date,url,style,type] of [
 ["auto-dantes-2026-12-17-edd17e3bee60","FLY OUT FOR YOUR FUNERAL with Sadboisam, Fa$t50, & Public Skills","Dante's","2026-12-17","https://www.danteslive.com/tm-event/fly-out-for-your-funeral-with-sadboisam-fat50-public-skills/","Hardcore","Live music"],
 ["auto-starday-tavern-2026-12-16-23a32e383d96","Gnosis","Starday Tavern","2026-12-16","https://www.google.com/calendar/event?eid=ZzNoNmYwM2VjMjFkaWk3aTBqcHZta2RkMDRfMjAyNjEyMTdUMDUwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn","Electronic & dance","DJ sets"]
]){const e={id,title,venue,startsAt:date+"T20:00:00-08:00",url,category:"Unclassified",tags:[],musicStyles:[]};const p=applyListingTags(e);assert(p.musicStyles.includes(style));assert(p.eventTypes.includes(type));for(const patch of [{id:"other"},{title:title+" changed"},{venue:"Other"},{startsAt:"2027-01-01T20:00:00-08:00"},{url:"https://example.org/changed"}])assert(!applyListingTags({...e,...patch}).musicStyles.includes(style));}
const azoth9=staged.accepted.find(e=>e.id==="azoth-neon-wasteland-2026-12-12");assert(azoth9.musicStyles.includes("Metal"));assert(!azoth9.artwork);assert.equal(azoth9.startTimeKind,"doors");assert.equal(azoth9.venue,"Azoth Space");const azothConflict9=stageFixture([stageOld,{...stageOld,id:"other-azoth",venue:"Azoth",startsAt:"2026-12-12T20:00:00-08:00"}]);assert(!stagedImport.stage(azothConflict9,"2026-12-10").accepted.some(e=>e.id===azoth9.id));
console.log("Ninth recovery: two exact genre bindings and Azoth editorial-only candidate passed");

const goodfoot10=staged.accepted.filter(e=>e.venue==="The Goodfoot");
assert.equal(goodfoot10.length,2);
assert(goodfoot10.every(e=>e.musicStyles.length&&e.musicStyleEvidence.urls.includes(e.url)&&!e.artwork&&e.startTimeKind==="doors"));
assert.equal(goodfoot10.find(e=>e.id.includes("soul-stew")).eventFormat,"dj");
const goodfootConflict10=stageFixture([stageOld,{...stageOld,id:"other-goodfoot",venue:"Goodfoot Pub & Lounge",startsAt:"2026-12-10T20:00:00-08:00"}]);
assert(!stagedImport.stage(goodfootConflict10,"2026-12-10").accepted.some(e=>e.id==="the-goodfoot-night-school-2026-12-10"));

const hl11=staged.accepted.find(e=>e.id==="high-limit-room-sunday-cruise-friend-2026-12-10");
assert.equal(hl11.startTimeKind,"date-only");assert.equal(hl11.startsAt,"2026-12-10T00:00:00-08:00");assert(hl11.musicStyles.includes("Punk"));assert.match(hl11.statusReview,/could not be reverified/);assert(!hl11.artwork);assert(!hl11.discovery);

const hl12=staged.accepted.find(e=>e.id==="high-limit-room-bleakhouse-benefit-2026-12-11");
assert.equal(hl12.startTimeKind,"date-only");assert(hl12.musicStyles.includes("Goth & darkwave"));assert(hl12.musicStyles.includes("Industrial & EBM"));assert(!hl12.artwork);assert(!hl12.discovery);assert.match(hl12.statusReview,/could not be reverified/);
