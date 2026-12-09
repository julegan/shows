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
