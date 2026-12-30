"use strict";
const assert=require("node:assert/strict");
const {classifyEvent,musicStylesFromSource}=require("../scripts/event-classification");
const test=(title,category,styles=[])=>{
 const result=classifyEvent({title});
 assert.equal(result.category,category,title);
 assert.deepEqual(result.musicStyles,styles,title);
};
test("Underground metal punk and hardcore show", "Music",["Hardcore","Metal","Punk"]);
test("CRIMEWAVE: A GOTH, POST-PUNK, & DARKWAVE PARTY – 21+", "Music",["Post-punk","Goth & darkwave"]);
test("Industrial EBM DJ set", "Music",["Industrial & EBM"]);
test("Deathrock night", "Music",["Goth & darkwave"]);
test("Cold wave / dark wave dance night", "Music",["Goth & darkwave"]);
test("Deathrock record fair", "Markets");
test("Experimental noise music with bands", "Music",["Noise & experimental"]);
test("Live Rock Show", "Music",["Rock"]);
test("Free jazz quartet live music", "Music",["Jazz"]);
test("Blues live music", "Music",["Blues"]);
test("Portland independent hip-hop concert", "Music",["Hip-hop & rap"]);

const thesisUrl="https://www.albertastreetpub.com/music/2026/11/5/the-thesis-starring-4our-rachel-wong";
const thesisItem={title:"The Thesis - Starring 4our & Rachel Wong",
 venue:"Alberta Street Pub",sourceId:"alberta-street-pub",url:thesisUrl};
const thesis=classifyEvent(thesisItem);
assert.equal(thesis.category,"Music","Original promoter-specific series can be confirmed without venue-wide inference");
assert.deepEqual(thesis.musicStyles,["Hip-hop & rap"],"Only organizer-evidenced hip-hop, not an assumption that every lineup is R&B");
assert.equal(thesis.evidenceUrl,"https://thethesispdx.com/about/");
assert.deepEqual(classifyEvent({...thesisItem,title:"The Thesis - R&B and soul showcase"}).musicStyles,
 ["Hip-hop & rap","R&B & soul"],"Event-specific style wording can add supported styles to organizer verified program");
for(const variant of [
 {...thesisItem,sourceId:"unknown-venue"},
 {...thesisItem,venue:"Other Venue"},
 {...thesisItem,url:"https://other.example.org/music/2026/11/5/the-thesis-starring"},
 {...thesisItem,url:"https://www.albertastreetpub.com/music?format=json"},
 {...thesisItem,url:thesisUrl+"?utm_source=test"},
 {...thesisItem,title:"The Thesis of Everything"},
 {...thesisItem,title:"Unrelated local music showcase"}
]){
 const got=classifyEvent(variant);
 assert(!got.musicStyles.includes("Hip-hop & rap"),"Untrusted program identity must not inherit Thesis genre");
}
assert.equal(classifyEvent({...thesisItem,title:"The Thesis - Karaoke"}).category,"Karaoke",
 "Nonmusic event-specific format overrides verified program identity");

test("Rapping and freestyle rap showcase", "Music",["Hip-hop & rap"]);
test("Boom-bap producer showcase", "Music",["Hip-hop & rap"]);
test("RNB and neo-soul concert", "Music",["R&B & soul"]);
test("Late Lyrics Hip-hop & R&B Open Mic", "Music",["Hip-hop & rap","R&B & soul"]);
test("Soul open mic showcase", "Music",["R&B & soul"]);
test("Open mic poetry", "Unclassified");
test("Open mic comedy with a hip-hop DJ", "Performance");
test("Karaoke and rap open mic", "Karaoke");
test("Neo soul live music show", "Music",["R&B & soul"]);
test("Funk and disco DJ set", "Music",["Funk & disco"]);
test("Bluegrass live music show", "Music",["Folk & bluegrass"]);
test("Country music concert", "Music",["Country"]);
test("Honky-tonk country band", "Music",["Country"]);
test("Americana concert", "Music",["Americana"]);
test("Alt-country and Americana concert", "Music",["Country","Americana"]);
test("Country & Americana show", "Music",["Country","Americana"]);
test("Country trivia night", "Other");
test("A country of origin documentary", "Unclassified");
test("American art opening", "Arts & DIY");
test("Techno live music", "Music",["Electronic & dance"]);
test("Reggae and ska concert", "Music",["Reggae & ska"]);
test("Afrobeat live band", "Music",["Global & traditional"]);
test("String quartet concert", "Music",["Classical & chamber"]);
test("Shoegaze live show", "Music",["Indie & alternative"]);
test("Hyperpop live concert", "Music",["Pop"]);
test("Jazz trivia", "Other");
test("Punk rock record fair","Markets");
test("Punk zine making workshop","Workshops");
test("School of Rock Halloween Fright Fest","Unclassified");
test("Metal Trivia + Karaoke","Karaoke");
test("Karaoke Night - Free!","Karaoke");
test("KARAOKE FROM HELL","Karaoke");
test("Square Dancing / KARAOKE @ 9:30","Karaoke");
test("DJ Karaoke and Bingo","Karaoke");
test("Post-punk comedy night","Performance");
test("SOLD OUT: Wednesday Night Special: Kyle Kinane (Early)","Unclassified");
test("Mdou Moctar (Solo)","Unclassified");
test("SOLD OUT: Lime Garden","Unclassified");
test("Gilla Band and PISS","Unclassified"); // Artist-name familiarity alone is not enough evidence.
test("Live band at Halloween","Music");
test("Record release at Black Water","Music");
test("This is a game night","Other");
test("Karaoke at punk and metal bar","Karaoke");
test("Tuesday Trivia","Other");
assert.equal(classifyEvent({title:"Original show",sourceEventType:"MusicEvent"}).category,"Music");
assert.equal(classifyEvent({title:"Original show",sourceEventType:"ComedyEvent"}).category,"Performance");
assert.equal(classifyEvent({title:"Original show",sourceVerifiedMusic:true}).category,"Music");
assert.equal(classifyEvent({title:"Original show",categories:["Music"]}).category,"Music");
assert.equal(classifyEvent({title:"Original show",categories:["Goth & darkwave"]}).musicStyles[0],"Goth & darkwave");
assert.equal(classifyEvent({title:"Open mic comedy",sourceVerifiedMusic:true}).category,"Performance");
assert.deepEqual(musicStylesFromSource({title:"New event at The Coffin Club",description:"Goth venue with industrial bands"}),[],
 "Venue description never becomes an event-specific music style");

const reviewed=require("../scripts/reviewed-classifications");
const {STYLE_LABELS}=require("../scripts/event-classification");
const nonPunkStyles=["Hip-hop & rap","R&B & soul","Funk & disco","Jazz","Blues","Electronic & dance","Reggae & ska","Global & traditional"];
assert(nonPunkStyles.every(x=>STYLE_LABELS.includes(x)),"Diverse SHOWS music styles are part of the canonical taxonomy");
const sampleReviewed={category:"Music",musicStyles:["Hip-hop & rap","R&B & soul"],evidenceUrl:"https://artist.example.org/original-press-kit"};
const validated=reviewed.validateReviewedClassification(sampleReviewed);
assert.deepEqual(validated.musicStyles,["Hip-hop & rap","R&B & soul"],"Owner-reviewed hip-hop and R&B labels are not artificially prohibited");
assert.notEqual(validated.musicStyles,sampleReviewed.musicStyles,"Reviewed styles are returned as a safe copy");
for(const styles of [["Unknown marketing label"],["Hip-hop & rap","Hip-hop & rap"]])
 assert.throws(()=>reviewed.validateReviewedClassification({...sampleReviewed,musicStyles:styles}),/Nonstandard or duplicate/);
assert.throws(()=>reviewed.validateReviewedClassification({...sampleReviewed,category:"Markets"}),/invalid/);
assert.throws(()=>reviewed.validateReviewedClassification({...sampleReviewed,evidenceUrl:"http://no-original.example.org"}),/invalid/);

const {backfill}=require("../scripts/backfill-event-classifications");
const fs=require("node:fs");
const path=require("node:path");
const registry=require("../discovery/reviewed-classifications.json");
const text=fs.readFileSync(path.resolve(__dirname,"../events.js"),"utf8");
const current=backfill(text);
const objects=JSON.parse(text.match(/window\.SHOWS_EVENTS\s*=\s*(\[[\s\S]*?\]);\s*$/)[1]);
// Extending the taxonomy legitimately proposes new source-worded labels for
// already published shows. The dry run must not alter approved events, and
// applying the proposal once must be idempotent.
assert.equal(backfill(current.output).changed.length,0,"Backfill is idempotent after a proposed classification update");
assert(current.changed.every(x=>x.after==="Music"&&["Music","Unclassified"].includes(x.before)),
 "New taxonomy may only propose source-backed music styles or upgrade unclassified source listings");
const approvedMusic=objects.filter(e=>e.category==="Music").length;
const newlyRecognized=current.changed.filter(e=>e.before==="Unclassified"&&e.after==="Music").length;
assert.equal(current.meta.musicOccurrences,approvedMusic+newlyRecognized,
 "Dry-run proposed Music count equals approved Music plus only newly source-recognized listings; never silently publish");
assert.equal(current.meta.totalOccurrences,objects.length,
 "Classification never adds or removes calendar events");
assert.equal(registry.entries.length,42,"Reviewed-event registry tracks only individually evidenced bills, without broad artist auto-tagging");
assert.equal(new Set(registry.entries.map(e=>JSON.stringify([e.url,e.title,e.venue,e.date]))).size,registry.entries.length,"Every reviewed occurrence binding is unique");
// Keep the unrelated activities in the original High Water Mark calendar out of music.
for(const title of ["Karaoke Night - Free!","Shady Pines Open Mic!","Kink Nite! Market and party!"]){
 const classified=classifyEvent({title});
 assert.notEqual(classified.category,"Music",title+" must not inherit a musical format from venue reputation");
}
assert(registry.entries.some(x=>x.url==="https://www.treetix.com/event/204920/highwatermark"&&x.evidenceUrl.includes("reddit.com/r/portlandmusic/")),
  "Firsthand Nov 7 band-led evidence is pinned to exact provider event");
for(const item of registry.entries){
 const got=reviewed.forEvent(item);
 assert(got&&got.category==="Music",item.title+" exact original evidence");
 assert.equal(got.evidenceUrl,item.evidenceUrl);
 if(item.eventFormat)assert.equal(got.eventFormat,item.eventFormat,"Exact reviewed live/DJ format persists");
 assert.equal(reviewed.forEvent({...item,url:"https://example.com/unverified"}),null,"Different original event URL cannot inherit classification");
 assert.equal(reviewed.forEvent({...item,venue:"Other Stage"}),null,"Wrong venue cannot inherit classification");
 assert.equal(reviewed.forEvent({...item,title:item.title+" (unverified replacement)"}),null,"Changed bill cannot inherit exact reviewed classification");
 assert.equal(reviewed.forEvent({...item,date:"2027-12-31"}),null,"Wrong date cannot inherit classification");
}

for(const item of registry.entries){
 const e=objects.find(x=>x.url===item.url&&x.title===item.title&&x.venue===item.venue&&x.startsAt.startsWith(item.date));
 assert(e,"Original identified event remains in snapshot");
 assert.equal(e.category,"Music","Original event format classification is applied");
 assert.equal(e.classificationSourceUrl,item.evidenceUrl,"Evidence URL retained in approved event data");
 if(item.eventFormat)assert.equal(e.eventFormat,item.eventFormat,"Reviewed live/DJ format retained in approved event data");
 for(const style of item.musicStyles)assert(e.musicStyles.includes(style),"Source-verified style retained: "+style);
}
for(const x of ["SOLD OUT: Wednesday Night Special: Kyle Kinane (Early)","SOLD OUT: Wednesday Night Special: Kyle Kinane (Late)"]){
 const e=objects.find(v=>v.title===x);
 assert(e&&e.category!=="Music","Comedy venue bill not reclassified just for appearing on music-venue calendar");
}

console.log("PASS — event-specific format and style evidence with negative comedy, games, brand-name, venue and artist-only cases");

test("Grindcore live show", "Music", []);
test("Djent concert", "Music", ["Metal"]);
test("Powerviolence show", "Music", ["Hardcore"]);
test("D-beat live show", "Music", ["Punk"]);
test("Grindcore trivia night", "Other");
const listingTags=require("../listing-tags");
const {coverage}=require("../scripts/report-tag-coverage");
const ids=[
 "twilight-cafe-and-bar-ignite-with-year-of-the-cobra-and-guest-2026-12-10",
 "auto-twilight-2026-12-17-0e8fa286da6f",
 "auto-soundcontrol-pdx-2026-12-20-7e9fe44c6451",
 "auto-twilight-2027-01-03-fb229dc23d12",
 "auto-star-theater-2027-03-14-abc285d8be04"
];
for(const id of ids){
 const original=objects.find(e=>e.id===id);
 assert(original, "Verified source occurrence retained: "+id);
 const prepared=listingTags.apply(original);
 assert(prepared.musicStyles.includes("Metal"), "Verified bill discoverable as Metal: "+id);
 assert(prepared.artistGenreEvidence.every(a=>a.url.startsWith("https://")&&a.basis&&a.name));
 if(id===ids[0]||id===ids[1]||id===ids[2])assert.deepEqual(prepared.unreviewedArtists,[],"All currently published named artists have reviewed genre evidence");
 else assert(prepared.unreviewedArtists.length,"Partial artist roster is not considered complete");
 for(const style of original.musicStyles||[])assert(prepared.musicStyles.includes(style),"Existing styles retained");
 for(const variant of [{title:"Unrelated bill"},{venue:"Wrong venue"},{url:"https://example.org/other"},{startsAt:"2027-12-31T20:00:00-08:00"},{id:"unreviewed-same-name"}]){
  const unmatched=listingTags.apply({...original,...variant});
  assert(!unmatched.artistGenreEvidence,"Unverified artist identity cannot inherit evidence");
 }
}
const ignite=listingTags.apply(objects.find(e=>e.id===ids[0]));
assert(ignite.musicStyles.includes("Hardcore")&&ignite.musicStyles.includes("Metal"),"Mixed bill retains both genres");
const conjurer=listingTags.apply(objects.find(e=>e.id===ids[3]));
assert(conjurer.musicStyles.includes("Hardcore")&&conjurer.musicStyles.includes("Metal"),"Supporting act contributes genres");
const report=coverage(objects,"2026-12-08","2027-03-14");
assert(report.incompleteBills.some(e=>e.id===ids[3]),"Already tagged mixed bills with unresolved support remain in artist review queue");
assert(report.coreSceneReview.some(e=>e.id===ids[3]),"Core scene review includes partially classified bill");
console.log("PASS — underground vocabulary, exact artist identity, mixed bills and partial review queues");

const coreBatchTwo = {
  "auto-black-water-2026-12-18-b020152f227a": [
    "Metal",
    "Goth & darkwave",
    "Industrial & EBM"
  ],
  "auto-roseland-2026-12-30-e9b883896dc5": [
    "Metal"
  ],
  "auto-roseland-2027-01-26-b6554e94fbdd": [
    "Metal"
  ],
  "auto-wonder-ballroom-2027-02-09-cba3ae68a926": [
    "Metal"
  ],
  "auto-dantes-2027-02-17-f1f798518f39": [
    "Metal"
  ],
  "auto-soundcontrol-pdx-2027-02-26-e47984094271": [
    "Metal",
    "Hardcore"
  ],
  "auto-hawthorne-theatre-2027-02-28-c5c8e46957cd": [
    "Metal"
  ],
  "auto-hawthorne-theatre-2027-03-15-b9adce3bdb00": [
    "Metal"
  ],
  "auto-hawthorne-theatre-2027-01-20-5a511860449a": [
    "Hardcore"
  ],
  "auto-dantes-2027-01-29-a2aba6636b68": [
    "Metal"
  ],
  "auto-roseland-2027-02-25-612c04461719": [
    "Metal"
  ],
  "auto-hawthorne-theatre-2027-03-12-60aa893a7e8a": [
    "Metal"
  ],
  "auto-hawthorne-theatre-2027-03-25-061990fa9aa6": [
    "Metal"
  ],
  "auto-dantes-2026-12-12-0c46b982bc42": [
    "Punk",
    "Emo"
  ],
  "auto-twilight-2026-12-12-c36ba72e546d": [
    "Punk",
    "Hardcore",
    "Reggae & ska"
  ],
  "auto-hawthorne-theatre-2027-03-09-16c009e325cf": [
    "Metal"
  ],
  "auto-roseland-2026-12-31-935c7a7a8b0f": [
    "Punk",
    "Folk & bluegrass",
    "Jazz"
  ]
};
for(const [id,expected] of Object.entries(coreBatchTwo)){
 const original=objects.find(e=>e.id===id);
 assert(original,"Reviewed core-scene occurrence still exists: "+id);
 const prepared=listingTags.apply(original);
 for(const style of expected)assert(prepared.musicStyles.includes(style),"Core-scene bill discoverable as "+style+": "+id);
 assert(prepared.artistGenreEvidence.every(a=>a.url.startsWith("https://")&&a.name&&a.basis));
 if(id==="auto-roseland-2026-12-30-e9b883896dc5"){
  assert.deepEqual(prepared.unreviewedArtists,[],"Official venue lineup: High on Fire and ZEKE identities reviewed");
  assert.deepEqual(prepared.artistGenreEvidence.map(a=>a.name),["High on Fire","ZEKE"]);
  assert(["Metal","Hardcore","Punk"].every(s=>prepared.musicStyles.includes(s)));
 }
 else if(["auto-black-water-2026-12-18-b020152f227a","auto-dantes-2027-01-29-a2aba6636b68","auto-dantes-2027-02-17-f1f798518f39"].includes(id))assert.deepEqual(prepared.unreviewedArtists,[],"All named performers reviewed");
 else assert(prepared.unreviewedArtists.length,"Unverified supporting lineup remains explicitly incomplete");
 assert(!listingTags.apply({...original,url:"https://example.org/unverified"}).artistGenreEvidence,
  "Changed source identity cannot inherit evidence");
}
console.log("PASS — second core-scene evidence batch");

// Keep the actual regression's source roster intact when changing the
// reviewed occurrence: it must not be treated as fresh evidence.
const roselandNYE=objects.find(e=>e.id==="auto-roseland-2026-12-31-935c7a7a8b0f");
assert(roselandNYE.sourcePerformers.length);
assert(listingTags.apply(roselandNYE).artistGenreEvidence.length);
for(const variant of [{title:"Different bill"},{venue:"Wrong venue"},{startsAt:"2027-01-01T20:00:00-08:00"},{url:"https://example.org/unverified"}]){
 assert(!listingTags.apply({...roselandNYE,...variant}).artistGenreEvidence,
  "An invalid reviewed occurrence cannot fall back to a stale source roster");
}
const sourceOccurrence={id:"fresh-source-artist",title:"Wizzerd",venue:"Example Venue",
 startsAt:"2027-01-01T20:00:00-08:00",category:"Music",url:"https://example.org/verified",
 sources:[{kind:"organizer",url:"https://example.org/verified"}],
 sourcePerformers:[{name:"Wizzerd",urls:["https://wizzerd.bandcamp.com/album/wizzerd"]}]};
assert(listingTags.apply(sourceOccurrence).artistGenreEvidence.some(a=>a.name==="Wizzerd"),
 "Verified fresh source performer identity remains reusable");
for(const variant of [{url:"https://example.org/unverified"},{sources:[]},{sources:[{kind:"secondary",url:sourceOccurrence.url}]}]){
 assert(!listingTags.apply({...sourceOccurrence,...variant}).artistGenreEvidence,
  "Source performer evidence requires a matching organizer URL");
}


const newTwilightReviews={
 "auto-twilight-2026-12-11-a8be39e679a1":["Americana","Folk & bluegrass"],
 "auto-twilight-2026-12-13-29015bf556f4":["Indie & alternative","R&B & soul"],
 "auto-twilight-2026-12-18-6a765a48fe4d":["Rock"]
};
for(const [id,styles] of Object.entries(newTwilightReviews)){
 const original=objects.find(e=>e.id===id);
 assert(original);
 const prepared=listingTags.apply(original);
 assert(styles.every(s=>prepared.musicStyles.includes(s)));
 assert(prepared.unreviewedArtists.length);
 assert(!listingTags.apply({...original,title:"Different bill"}).artistGenreEvidence);
}
const updatedIgnite=require("../program").prepare(objects).find(e=>e.id===ids[0]);
assert.equal(updatedIgnite.title,"Ignite w/ Year of the Cobra, Berzerk, Witness The End");
assert.equal(updatedIgnite.url,"https://www.twilightcafeandbar.com/event/467469/ignite-w-year-of-the-cobra-berzerk-witness-the-end");
assert(["Punk","Metal","Hardcore"].every(s=>updatedIgnite.musicStyles.includes(s)));
assert.equal(updatedIgnite.artistGenreEvidence.length,4);
assert.deepEqual(updatedIgnite.unreviewedArtists,[]);
const originalIgnite=objects.find(e=>e.id===ids[0]);
assert.equal(require("../program").prepare([{...originalIgnite,venue:"Wrong venue"}])[0].title,originalIgnite.title);
const wizzerd=listingTags.apply(objects.find(e=>e.id===ids[1]));
assert.equal(wizzerd.artistGenreEvidence.length,3);
const punkmas=listingTags.apply(objects.find(e=>e.id==="auto-twilight-2026-12-12-c36ba72e546d"));
assert.equal(punkmas.artistGenreEvidence.length,3);
assert.deepEqual(punkmas.unreviewedArtists,["The Seditionist"]);
console.log("PASS — verified Twilight evidence and original occurrence lineup correction");

const completedCoreBills = {
  "auto-hawthorne-theatre-2026-12-12-defccee49b8b": [
    "Metal",
    "Hardcore",
    "Rock"
  ],
  "auto-black-water-2026-12-18-b020152f227a": [
    "Metal",
    "Goth & darkwave",
    "Industrial & EBM"
  ],
  "auto-soundcontrol-pdx-2026-12-20-7e9fe44c6451": [
    "Metal",
    "Rock",
    "Punk"
  ],
  "auto-dantes-2027-01-29-a2aba6636b68": [
    "Metal"
  ],
  "auto-dantes-2027-02-17-f1f798518f39": [
    "Metal"
  ]
};
for(const [id,styles] of Object.entries(completedCoreBills)){
 const original=objects.find(e=>e.id===id);
 assert(original,"Exact reviewed occurrence exists");
 const prepared=listingTags.apply(original);
 assert(styles.every(s=>prepared.musicStyles.includes(s)),"Every verified genre is discoverable: "+id);
 assert.deepEqual(prepared.unreviewedArtists,[]);
 assert(prepared.artistGenreEvidence.every(a=>a.url.startsWith("https://")&&a.basis));
 for(const variant of [{id:"wrong-id"},{title:"Different bill"},{venue:"Wrong venue"},{url:"https://example.org/wrong"},{startsAt:"2027-12-31T20:00:00-08:00"}]){
  assert(!listingTags.apply({...original,...variant,sourcePerformers:[]}).artistGenreEvidence,"No occurrence evidence transfer across changed identity");
 }
}
console.log("PASS — verified core metal bills and supporting artist coverage");

assert.equal(classifyEvent({title:"Noah Powell & The Fantastic Happy Hour Band",sourceId:"starday-tavern"}).category,"Music");
assert.equal(classifyEvent({title:"Happy Hour",sourceId:"starday-tavern"}).category,"Other");
assert.equal(classifyEvent({title:"Trivia with the Happy Hour Band",sourceId:"starday-tavern"}).category,"Other");

// Genre words in a performer name are not source descriptions, and grindcore
// alone is not an automatic Metal assignment; explicit metal remains valid.
for(const name of ["The Disco Biscuits","Disco Biscuits"]){
 assert.deepEqual(classifyEvent({title:name,sourceEventType:"MusicEvent"}).musicStyles,[]);
 assert.deepEqual(classifyEvent({title:name,sourceEventType:"MusicEvent",categories:["disco"]}).musicStyles,["Funk & disco"]);
}
assert.deepEqual(classifyEvent({title:"The Soul Collective",sourceEventType:"MusicEvent",sourcePerformers:[{name:"The Soul Collective",urls:["https://example.org/artist"]}]}).musicStyles,[]);
assert.deepEqual(classifyEvent({title:"The Soul Collective",sourceEventType:"MusicEvent",categories:["soul music"],sourcePerformers:[{name:"The Soul Collective",urls:["https://example.org/artist"]}]}).musicStyles,["R&B & soul"]);
assert.equal(classifyEvent({title:"Grindcore show"}).category,"Music");
assert.deepEqual(classifyEvent({title:"Grindcore show"}).musicStyles,[]);
assert.deepEqual(classifyEvent({title:"Metal and grindcore show"}).musicStyles,["Metal"]);

{
 const fs=require("node:fs"), path=require("node:path");
 const records=require("../scripts/discover-events").parseFile(fs.readFileSync(path.join(__dirname,"../events.js"),"utf8")).events;
 const tags=require("../listing-tags"), program=require("../program");
 const get=id=>records.find(e=>e.id===id);
 const fake=get("pdx-subvert-6b1f75a21a000ff53db909bd");
 const stale={...fake,musicStyles:["Metal"],tags:["Metal","Live music","Source-mentioned Metal"]};
 const fixed=tags.apply(stale);
 assert.deepEqual(new Set(fixed.musicStyles),new Set(["Hardcore","Punk"]));
 assert.deepEqual(fixed.tags,["Live music"]);
 assert.deepEqual(fixed.unreviewedArtists,["Level"]);
 assert(fixed.genreAccuracy.removedStyles.Metal);
 for(const change of [{title:"Different bill"},{venue:"Different venue"},{startsAt:"2027-01-03T20:00:00-08:00"},{url:"https://example.org/event"},{sourceCheckedAt:"2026-12-30"},{category:"Other"},{eventStatus:"EventCancelled"}]){
  assert.equal(tags.genreAccuracyReview({...stale,...change}),null);
 }
 const prepared=program.prepare([fake])[0];
 assert(prepared.musicLineup.some(a=>a.artistId==="fake-dust-pdx"&&program.playerType(a)));
 assert(prepared.musicLineup.some(a=>a.artistId==="zero-sanity-pdx"&&program.playerType(a)));
 for(const id of ["auto-revolution-hall-2027-01-01-5ef23f3c02b9","auto-revolution-hall-2027-01-02-9ff60ca0fca0"]){
  assert.deepEqual(new Set(tags.apply({...get(id),musicStyles:["Funk & disco"]}).musicStyles),new Set(["Electronic & dance","Rock"]));
 }
 const high=get("auto-roseland-2026-12-30-e9b883896dc5");
 assert(tags.apply(high).musicStyles.includes("Metal"));
 const noah=get("auto-high-water-2027-01-01-2ef2a0b0de42");
 assert.deepEqual(tags.apply(noah).musicStyles,["Rock","Punk"]);
 assert(tags.apply(noah).genreAccuracy.holds.length);
 const dc=get("auto-dantes-2027-01-02-e33bc93ed486");
 assert.deepEqual(new Set(tags.apply(dc).musicStyles),new Set(["Metal","Rock"]));
 const result=require("../scripts/report-tag-coverage").coverage([fake,noah,high,dc],"2026-12-29","2027-01-04");
 assert.equal(result.genreReviewed,3);
 assert.equal(result.genreHolds,3);
 assert(result.genreAccuracyQueue.some(r=>r.id===noah.id&&r.uncheckedStyles.includes("Rock")));
}
{
 const e={id:"auto-revolution-hall-2027-01-01-5ef23f3c02b9",title:"The Disco Biscuits",venue:"Revolution Hall",startsAt:"2027-01-01T20:00:00-08:00",url:"https://www.etix.com/ticket/p/55578509/the-disco-biscuits-portland-revolution-hall",category:"Music",tags:["Source-mentioned Funk & disco"],musicStyles:["Funk & disco"],discovery:{sourceId:"revolution-hall"},sourceCheckedAt:"2026-11-20"};
 const make=record=>"window.SHOWS_DATASET = "+JSON.stringify({totalOccurrences:1})+";\nwindow.SHOWS_EVENTS = "+JSON.stringify([record])+";\n";
 const result=require("../scripts/backfill-event-classifications").backfill(make(e));
 assert.deepEqual(result.changed[0].styles,["Electronic & dance","Rock"]);
 assert(!result.output.includes("Source-mentioned Funk & disco"));
 assert.equal(require("../scripts/backfill-event-classifications").backfill(result.output).changed.length,0);
}
