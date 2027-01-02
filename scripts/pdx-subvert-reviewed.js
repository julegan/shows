"use strict";

// Original flyer or venue details checked against the live Subvert submission.
// A changed source date, flyer, venue or band list needs review again.
const batchId="2026-12-14-subvert-original-review";
const checkedAt="2026-12-14";
const source="https://subvert.blackwaterpdx.com/";
const blackWater={venue:"Black Water",address:"5115 NE Sandy Blvd, Portland, OR 97213",neighborhood:"Rose City Park"};
const reviewed={
 "6af911e3a0c677939de78fad":{
  submitted:["2026-12-15T19:00:00-08:00","High Limit Room","Pig City / FTC / Arsenal Mall","v1794707858/subvert/c1bw7ggheqhpffwzhodo.jpg"],
  title:"Hardcore Hell: Pig City / Arsenal Mall / FTC / Ayoko Na",venue:"High Limit Room",
  address:"720 SE Hawthorne Blvd, Portland, OR 97214",neighborhood:"Central Eastside",age:"All ages",price:"$15 listed",
  description:"The original flyer lists all four bands, $15 and 7 PM. The flyer gives one time without distinguishing doors from showtime.",
  locationUrl:"https://highlimitroompdx.com/info/",ticket:"https://aftontickets.com/event/buyticket/27x033p8xd",
  styles:["Hardcore","Punk"],artist:"Pig City tags its recording hardcore punk and powerviolence.",artistUrl:"https://pigcity.bandcamp.com/album/terminal-decline"
 },
 "6b1f75a21a000ff53db909bd":{
  ...blackWater,submitted:["2027-01-02T20:00:00-08:00","Blackwater","Fake Dust / Level / Verdant Force / Zero Sanity","v1797223734/subvert/vabgbvs1jkkswv5as1as.jpg"],
  price:"$12",age:"All ages",description:"The original January 2 flyer lists all four bands, 8 PM, $12 and all-ages admission.",
  styles:["Hardcore","Punk"],artist:"Owner-reviewed Portland hardcore/punk bill. Iron Lung Records identifies Fake Dust as grindcore and tags punk/grind; Black Water Records describes Verdant Force as hardcore punk, and Zero Sanity self-tags hardcore punk. Earlier Fake Dust releases included metal/deathgrind tags; those alone do not determine this bill's broad scene classification. Level identity remains held.",artistUrl:"https://ironlungrecords.bandcamp.com/album/decrepitizing-din-of-the-cerebral-psyopticon-lungs-320",artistUrls:["https://ironlungrecords.bandcamp.com/album/decrepitizing-din-of-the-cerebral-psyopticon-lungs-320", "https://blackwaterrecords.bandcamp.com/album/verdant-force-black-sites", "https://zerosanitypunk.bandcamp.com/community"],genreCheckedAt:"2026-12-29"
 },
 "6b13468dff81c22f9a654a52":{
  hold:"Submitted Portland date is January 7. The original flyer says January 17, 7 PM doors and 8 PM music. Confirm the date with Black Water before adding.",
  // Jan 2: source corrected the date, original flyer visually confirms this exact bill.
  resolved:["2027-01-17T19:00:00-08:00","Black Water 5115 NE Sandy Blvd","Giallo / Dry Socket / World IHate / Culprit / Chopping Block","v1796425272/subvert/osmtkwoeynt4ej5kyhej.jpg"]
 },
 "6b1dd30f95e25a5af83b2c2a":{
  ...blackWater,submitted:["2027-01-08T19:00:00-08:00","Black Water","Sweat / Neighborhood Brats / Sneer Brute / Pauses","v1797116587/subvert/p2q99foifvf7v5q6fzei.jpg"],
  price:"$15",age:"All ages",description:"Sweat and Neighborhood Brats tour together from Los Angeles, joined by Sneer Brute and Pauses. The Friday January 8 flyer lists 7 PM, $15 and all-ages admission.",
  styles:["Punk"],artist:"Neighborhood Brats identifies as a California punk band.",artistUrl:"https://neighborhoodbrats.bandcamp.com/album/confines-of-life"
 },
 "6afb41fd1d6647febd8712f3":{
  ...blackWater,submitted:["2027-01-16T16:00:00-08:00","Black Water","Thee Cormans / Guantanamo Baywatch / observers / Sloppy Kisses / Dark/Light / Rickets / Queens of Punk / Noxeema / Dj Truhn Juice","v1794851168/subvert/tabz1bjrrli2qqdbrukt.jpg"],
  title:"Jonny Fest 2: Thee Cormans / Guantanamo Baywatch / Observers / Sloppy Kisses / Dark/Light / Rickets / Queens of Punk / Noxeema / DJ Truhn Juice",
  description:"The Jonny Fest 2 flyer names the full bill and lists 4 PM at Black Water on Saturday, January 16.",
  styles:["Rock"],artist:"Suicide Squeeze describes Guantanamo Baywatch's surf rock and rock-and-roll repertoire.",artistUrl:"https://suicide-squeeze.myshopify.com/products/guantanamo-baywatch-darling-its-too-late"
 },
 "6b1cc1a3bb17933880ecb462":{
  submitted:["2027-01-22T19:00:00-08:00","No Fun","Crawlers","v1797046603/subvert/gpz86fvlcnvpqnnxqdyr.jpg"],
  title:"The Crawlers / No Red Flags / Velvet Merkin",venue:"No Fun",address:"1709 SE Hawthorne Blvd, Portland, OR 97214",neighborhood:"Buckman",
  official:"https://www.nofunportland.com/events/the-crawlers-no-red-flags-velvet-merkin",price:"$10 at the door, cash only",age:"21+",
  show:"20:00",doors:"19:00",description:"No Fun confirms the full lineup, 7 PM doors and 8 PM music.",
  styles:["Rock"],artist:"Portland's No Red Flags describes its music as rock and roll.",artistUrl:"https://noredflags.bandcamp.com/"
 },
 "6b1c802b5743c283ee5e2f9e":{
  submitted:["2027-01-22T20:00:00-08:00","Dante’s, 350 W Burnside St, Portland, OR","All Out (record release) / Not Here (record release) / Proleterror / Scontro","v1797029852/subvert/nvjwr0g7b7qp0qpv8qx9.png"],
  title:"All Out / Not Here Anymore record releases with Proleterror and Scontro",venue:"Dante's",address:"350 W Burnside St, Portland, OR 97209",neighborhood:"Old Town Chinatown",
  official:"https://www.danteslive.com/tm-event/all-out-album-release-with-not-heer-any-more-album-release/",age:"21+",price:"$14.94 listed by Dante's",
  show:"20:00",doors:"19:30",description:"Dante's current venue listing gives 7:30 PM doors and 8 PM music. The earlier flyer gives later times, so check the venue listing before going.",
  styles:["Punk"],artist:"Proleterror identifies as Spokane street punk and is named on the original flyer and venue listing.",artistUrl:"https://proleterror.bandcamp.com/"
 },
 "6b0e12b237dba1c349db5224":{
  hold:"Duplicate submission for the February 11 Home Front bill; the other row supplies the verified occurrence."
 },
 "6b13462eff81c22f9a654a51":{
  ...blackWater,submitted:["2027-02-11T19:00:00-08:00","Black Water 5115 NE Sandy Blvd","Home Front / Long Knife / Defiance / Baby Killer","v1796425138/subvert/xvv5gxewnwva0d4nmkri.png"],
  dateOnly:true,price:"$20 advance / $25 at the door",description:"The February 11 flyer confirms the lineup and admission prices. The flyer does not give a start time.",
  styles:["Hardcore","Punk"],artist:"Long Knife describes its roots in American hardcore.",artistUrl:"https://longknife.bandcamp.com/"
 }
};

function reviewedOccurrence(lead){
 const detail=Object.hasOwn(reviewed,lead.id)?reviewed[lead.id]:null;
 if(detail?.hold&&detail.resolved){
  const [at,venue,bands,flyer]=detail.resolved;
  if(lead.localStartsAt===at&&lead.venue===venue&&lead.bands.join(" / ")===bands&&
     lead.flyerReference==="https://res.cloudinary.com/gksbz5nt/image/upload/"+flyer)return null;
 }
 if(!detail||detail.hold)return detail;
 const [submittedAt,venue,bands,flyerPath]=detail.submitted;
 const flyer="https://res.cloudinary.com/gksbz5nt/image/upload/"+flyerPath;
 if(lead.localStartsAt!==submittedAt||lead.venue!==venue||lead.bands.join(" / ")!==bands||lead.flyerReference!==flyer)
  return {hold:"Reviewed submission changed; recheck the original evidence"};
 const offset=submittedAt.slice(-6);
 const clock=time=>lead.date+"T"+time+":00"+offset;
 const evidence=(name,url,kind,verifiedAt=checkedAt)=>({name,url,kind,checkedAt:verifiedAt,originalCategories:[]});
 const sources=[evidence("PDX//SUBVERT — dated submission",source,"original-scene-listing"),
  evidence("Original event flyer",flyer,"organizer"),...(detail.artistUrls||[detail.artistUrl]).map(url=>evidence("Artist or label genre evidence",url,"artist",detail.genreCheckedAt||checkedAt))];
 if(detail.official)sources.push(evidence(detail.venue+" — official event",detail.official,"organizer"));
 if(detail.locationUrl)sources.push(evidence(detail.venue+" — venue information",detail.locationUrl,"organizer"));
 if(detail.ticket)sources.push(evidence("Original ticket link — availability unverified",detail.ticket,"official-ticketing"));
 return {event:{
  id:"pdx-subvert-"+lead.id,title:detail.title||bands,category:"Music",tags:["Live music"],
  musicStyles:detail.styles,musicStyleEvidence:{basis:detail.artist,urls:detail.artistUrls||[detail.artistUrl]},eventFormat:"live",
  startsAt:detail.show?clock(detail.show):detail.dateOnly?clock("00:00"):submittedAt,
  startTimeKind:detail.show?"show":detail.dateOnly?"date-only":"listed",
  ...(detail.doors?{doorsAt:clock(detail.doors)}:{}),endsAt:null,
  venue:detail.venue,address:detail.address,neighborhood:detail.neighborhood,price:detail.price||"See organizer for current admission",
  free:null,age:detail.age||"Not published",description:detail.description,
  source:detail.official?detail.venue:"PDX//SUBVERT · original event flyer",url:detail.official||flyer,icon:"♫",
  sourceCheckedAt:checkedAt,verificationMethod:"Original dated event flyer and event-specific venue details where available",
  sourceCategories:[],sources,addedIn:batchId
 }};
}

module.exports={batchId,reviewedOccurrence};
