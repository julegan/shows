"use strict";
// Explicit, previously researched additions for the normal editorial review PR.
// No discovery.sourceId or trust flag: these can never enter the trusted lane.
const fs=require("node:fs");
const {parseFile,localDay}=require("./discover-events");
const batch="2026-12-10-coffin-primary-ticket-review"; // Historical batch ID retained for continuity; includes other verified venues.
const make=({id,title,date,time,styles,basis,artistUrls,url,secondary,description,flyer,statusReview,price})=>({
 id,title,subtitle:"Original ticket listing · editorial review",category:"Music",tags:["Live music","21+"],
 musicStyles:styles,musicStyleEvidence:{basis,urls:artistUrls},eventFormat:"live",startTimeKind:"show",
 startsAt:date+"T"+time+":00-08:00",doorsAt:date+"T20:00:00-08:00",endsAt:null,venue:"The Coffin Club",
 address:"421 SE Grand Ave, Portland, OR 97214",neighborhood:"Central Eastside",price:price||"See organizer for current admission",
 free:null,age:"21+",description,source:"The Coffin Club · official VenuePilot ticket",url,icon:"♫",sourceCheckedAt:"2026-12-10",
 verificationMethod:"Original VenuePilot date, venue, doors/show and lineup rechecked December 10; artist genres independently sourced. Original flyer linked for editorial rights review.",
 sourceCategories:[],sources:[{name:"The Coffin Club · official VenuePilot ticket",url,kind:"official-ticketing",checkedAt:"2026-12-10",originalCategories:[]},
 ...artistUrls.map(url=>({name:"Artist genre evidence",url,kind:"artist",checkedAt:"2026-12-10",originalCategories:[]})),
 {name:"Independent event corroboration",url:secondary,kind:"supporting-reference",checkedAt:"2026-12-10",originalCategories:[]}],
 ...(statusReview?{statusReview}:{}),
 artwork:{url:flyer,sourceUrl:url,origin:"official-event-page",credit:"The Coffin Club · original event flyer; rights not confirmed",usageApproved:null},
 addedIn:batch
});

// Event-specific original venue pages, checked December 11, 2026.
// Separate DJ/live formats; never infer a clock or cover charge.
const midnightBatch="2026-12-11-midnight-dark-scene-review";
const midnight=({slug,path,title,date,time,doors,styles,format,basis,description,price,venue})=>{
 const url="https://themidnightsocietypdx.net/the-sx/"+path;
 return {id:"midnight-"+slug+"-"+date,title,subtitle:"Original venue event · editorial review",
 category:"Music",tags:[format==="dj"?"DJ sets":"Live music","21+"],musicStyles:styles,
 musicStyleEvidence:{basis,urls:[url]},eventFormat:format,startTimeKind:format==="dj"?"listed":"show",
 startsAt:date+"T"+time+":00-08:00",...(doors?{doorsAt:date+"T"+doors+":00-08:00"}:{}),endsAt:null,
 venue:venue||"The Six (Midnight PDX Bar)",address:"3341 SE Belmont St, Portland, OR 97214",neighborhood:"Sunnyside",
 price:price||"See organizer for current admission",free:null,age:"21+",description,source:"The Midnight Society · official event",url,icon:"♫",
 sourceCheckedAt:"2026-12-11",verificationMethod:"Event-specific original venue page confirms local date, time, age and music repertoire; price only where explicit. No artwork or ticket availability inferred.",
 sourceCategories:[],sources:[{name:"The Midnight Society · original venue event",url,kind:"organizer",checkedAt:"2026-12-11",originalCategories:[]}],addedIn:midnightBatch};
};

const candidates=[
 midnight({"slug":"asilo","path":"shzxc3kxz4tdd7a9cx4m4wbwnallab","title":"¡Asilo! Portland Goth Club","date":"2026-12-11","time":"21:00","styles":["Goth & darkwave","Post-punk","Industrial & EBM","Electronic & dance"],"format":"dj","basis":"The venue explicitly lists darkwave, post-punk, industrial, deathrock and dark electro DJ programming.","description":"DJs Chris Crisp and Edraxfate join Lissex and Lu for dark dance music. Listed start 9 PM; $10 cover; 21+.","price":"$10"}),
 midnight({"slug":"dead-of-winter","path":"danbert-nobacon-w-hard-neutral-and-human-hollow-de-la-flor","title":"Dead of Winter: Danbert Nobacon / Hard Neutral / Human Hollow / De La Flor","date":"2026-12-13","time":"20:00","doors":"19:30","styles":["Goth & darkwave","Industrial & EBM","Post-punk","Punk","Folk & bluegrass","Noise & experimental","Indie & alternative","Pop"],"format":"live","basis":"Original venue lineup describes Human Hollow as darkwave with industrial synthpop and post-punk, Danbert as folk/punk, Hard Neutral as experimental rock, and De La Flor as indie/shoegaze.","description":"Four-act Dead of Winter bill. Doors 7:30 PM; music 8 PM."}),
 midnight({"slug":"secret-light","path":"the-secret-light-with-mayray-and-dj-f","title":"The Secret Light / MayRay / DJ F","date":"2026-12-19","time":"21:00","doors":"21:00","styles":["Goth & darkwave","Post-punk","Pop","Electronic & dance"],"format":"live","basis":"Venue explicitly describes darkwave, synthpop and post-punk/electronic dance from the two live bands.","description":"Two live darkwave/post-punk bands plus DJ F. Doors and music 9 PM."}),
 midnight({"slug":"nye","path":"undead-on-the-dancefloor-the-midnights-nye-celebration","title":"The Midnight’s NYE Celebration","date":"2026-12-31","time":"20:00","styles":["Goth & darkwave","Post-punk","Punk","Pop","Rock","R&B & soul"],"format":"dj","basis":"Venue describes two DJ floors including post-punk, goth, synthpop, rock and roll, soul and punk.","description":"Two floors of DJs: Lu and Lissex upstairs, Well & Good DJ crew downstairs. 8 PM start; 21+.","venue":"The Midnight Society"}),
 midnight({"slug":"mirroreye-rayon","path":"share-like-mirroreye-presents-nick-normal-w-rayon-7-release-and-public-pleasure","title":"MirrorEye: Nick Normal / Rayon / Public Pleasure","date":"2027-01-09","time":"21:00","doors":"20:30","styles":["Post-punk","Punk","Noise & experimental"],"format":"live","basis":"Venue explicitly identifies Public Pleasure as punk, post-punk and noise rock.","description":"Rayon 7-inch release show presented by MirrorEye. Doors 8:30 PM; music 9 PM."}),
 make({id:"the-coffin-club-soriah-2026-12-12",title:"Soriah / Esses / Shield Maiden",date:"2026-12-12",time:"20:30",
 styles:["Noise & experimental","Electronic & dance","Goth & darkwave","Punk","Metal"],
 basis:"Soriah's artist release tags experimental electronic and ambient; Esses' own release tags deathrock, dark punk, gothic and doom metal. Shield Maiden's individual genre not independently verified.",
 artistUrls:["https://soriah.bandcamp.com/album/between-breath-and-stone","https://essesmusic.bandcamp.com/album/pain-at-the-altar-of-jest"],
 url:"https://tickets.venuepilot.com/e/soriah-2026-12-12-the-coffin-portland-ba4ea8",secondary:"https://rainorshows.com/show/2026-12-12-the-coffin-club-soriah-esses-shield-maiden/",
 flyer:"https://s3.amazonaws.com/files.venuepilot.com/attachments/cover_small_f5ec300f03d5f812ad9eee4b0ba24cfb8af13a40d74c42c499ebfa4e09baa976.jpg",
 price:"$18.59 advance / $24.77 day of show (incl. fees)",
 description:"Live performances in the crypt with Soriah, Esses and Shield Maiden; flyer names DJs Just Dave and Aurora. Official ticket page confirms 8 PM doors and 8:30 PM show."}),
 make({id:"the-coffin-club-krampus-nacht-2026-12-18",title:"Krampus Nacht: Fading Signals / Ghost Fetish",date:"2026-12-18",time:"20:30",
 styles:["Post-punk","Goth & darkwave","Industrial & EBM","Electronic & dance","Pop"],
 basis:"Fading Signals identifies as post-punk; Ghost Fetish describes synth-pop, new wave and goth; reviewed organizer listing identifies DJ Amargada's darkwave and EBM repertoire.",
 artistUrls:["https://fadingsignals.bandcamp.com/album/fading-signals","https://ghostfetish.bandcamp.com/album/sculpture"],
 url:"https://tickets.venuepilot.com/e/krampus-ball-2026-12-18-the-coffin-portland-96812d",secondary:"https://hitpdx.com/events/35685-krampus-nacht",
 flyer:"https://s3.amazonaws.com/files.venuepilot.com/attachments/cover_small_7c5424e52a963b3472bdb01737d98923ef9313d3c27060c93294fd9d1f5e3672.jpg",
 description:"Live sets by Fading Signals and Ghost Fetish, darkwave/EBM DJs and burlesque. Original ticket page lists 8 PM doors, 8:30 PM show, and online sellout with limited tickets at the door. Check organizer before travel."}),
 make({id:"the-coffin-club-new-years-eve-ball-2026-12-31",title:"New Year's Eve Ball: Altar De Fey / Deathcharge",date:"2026-12-31",time:"21:00",
 styles:["Goth & darkwave","Punk"],basis:"Altar De Fey identifies as deathrock; Portland Deathcharge's own release tags include death rock, goth and punk.",
 artistUrls:["https://altar-de-fey.bandcamp.com/music","https://deathchargepdx.bandcamp.com/album/love-was-born-to-an-early-death-2"],
 url:"https://tickets.venuepilot.com/e/new-year-s-eve-ball-2026-12-31-the-coffin-portland-24ef1a",secondary:"https://hitpdx.com/venue/coffin-club",
 flyer:"https://s3.amazonaws.com/files.venuepilot.com/attachments/cover_small_58931e292839bfd24641cba8d55567f47b2ecefb61096e328b12da7682df787a.jpg",
 statusReview:"Showtime discrepancy: original flyer says 8:30 PM; ticket page says 9 PM. Confirm with venue.",
 description:"Altar De Fey and Deathcharge with DJs. Both original sources list 8 PM doors; ticket page lists 9 PM show while flyer lists 8:30 PM. Online tickets sold out at December 10 recheck; confirm current status and showtime with venue."}),
 {
  "id": "azoth-neon-wasteland-2026-12-12",
  "title": "Neon Wasteland: Blacklight Madmax",
  "subtitle": "Organizer-submitted event · editorial review",
  "category": "Music",
  "tags": [
    "Live music",
    "21+"
  ],
  "musicStyles": [
    "Metal"
  ],
  "musicStyleEvidence": {
    "basis": "These Cursed Hands' own Bandcamp bio identifies metalcore, deathcore and melodic death metal; organizer names four acts. Other genres not independently confirmed.",
    "urls": [
      "https://thesecursedhands.bandcamp.com/"
    ]
  },
  "eventFormat": "live",
  "startTimeKind": "doors",
  "startsAt": "2026-12-12T20:00:00-08:00",
  "doorsAt": "2026-12-12T20:00:00-08:00",
  "endsAt": null,
  "venue": "Azoth Space",
  "address": "8654 NE Sandy Blvd, Portland, OR 97220",
  "neighborhood": "Northeast Portland",
  "price": "$20 at door",
  "free": false,
  "age": "21+",
  "description": "Color and Sound presents live music by Grumble and the Ghost, The Eyes See You, Thrash Course and These Cursed Hands, plus visual art and performance. Doors 8 PM; confirm current showtime and admission with organizer.",
  "source": "Color and Sound · organizer submission on Travel Portland",
  "url": "https://www.travelportland.com/event/6b04271413e5df14b438e16d/",
  "icon": "♫",
  "sourceCheckedAt": "2026-12-10",
  "verificationMethod": "Organizer-submitted Travel Portland listing confirms date, venue, address and roster; age and door price corroborated by dated show listing. Artist self-description confirms metal. No artwork copied.",
  "sourceCategories": [],
  "sources": [
    {
      "name": "Color and Sound · organizer-submitted event",
      "url": "https://www.travelportland.com/event/6b04271413e5df14b438e16d/",
      "kind": "organizer",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    },
    {
      "name": "These Cursed Hands artist profile",
      "url": "https://thesecursedhands.bandcamp.com/",
      "kind": "artist",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    },
    {
      "name": "Dated local show listing",
      "url": "https://pc-pdx.com/show-detail/138901",
      "kind": "supporting-reference",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    }
  ],
  "addedIn": "2026-12-10-coffin-primary-ticket-review"
},
{
  "id": "the-goodfoot-night-school-2026-12-10",
  "title": "Night School: Mr. Vale’s Math Class with Jay Si Proof",
  "subtitle": "Official venue event · editorial review",
  "category": "Music",
  "tags": [
    "Live music"
  ],
  "musicStyles": [
    "Funk & disco",
    "Blues"
  ],
  "musicStyleEvidence": {
    "basis": "Official venue describes the headliner as a funk band playing blues, funk and jam-oriented material.",
    "urls": [
      "https://thegoodfoot.com/events/night-school-featuring-mr-vales-math-class-with-jay-si-proof-8pm-doors/"
    ]
  },
  "eventFormat": "live",
  "startTimeKind": "doors",
  "startsAt": "2026-12-10T20:00:00-08:00",
  "doorsAt": "2026-12-10T20:00:00-08:00",
  "endsAt": "2026-12-11T02:00:00-08:00",
  "venue": "The Goodfoot",
  "address": "2845 SE Stark St, Portland, OR",
  "neighborhood": "Southeast Portland",
  "price": "$10",
  "free": false,
  "age": "See venue",
  "description": "Live funk and blues with Mr. Vale’s Math Class and Jay Si Proof; $10, doors 8 PM.",
  "source": "The Goodfoot · official event",
  "url": "https://thegoodfoot.com/events/night-school-featuring-mr-vales-math-class-with-jay-si-proof-8pm-doors/",
  "icon": "♫",
  "sourceCheckedAt": "2026-12-10",
  "verificationMethod": "Original dated venue page confirms title, date, doors, end time, price and musical repertoire; age and exact performance start not confirmed.",
  "sourceCategories": [],
  "sources": [
    {
      "name": "The Goodfoot · original venue event",
      "url": "https://thegoodfoot.com/events/night-school-featuring-mr-vales-math-class-with-jay-si-proof-8pm-doors/",
      "kind": "organizer",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    }
  ],
  "addedIn": "2026-12-10-coffin-primary-ticket-review"
},
{
  "id": "the-goodfoot-soul-stew-2026-12-11",
  "title": "Soul Stew with DJ Aquaman & Friends",
  "subtitle": "Official venue event · editorial review",
  "category": "Music",
  "tags": [
    "DJ sets"
  ],
  "musicStyles": [
    "Funk & disco",
    "R&B & soul",
    "Electronic & dance"
  ],
  "musicStyleEvidence": {
    "basis": "Original venue describes funk, soul, disco and breakbeats played on vinyl.",
    "urls": [
      "https://thegoodfoot.com/events/soul-stew-with-dj-aquaman-friends-9pm-doors-4/"
    ]
  },
  "eventFormat": "dj",
  "startTimeKind": "doors",
  "startsAt": "2026-12-11T21:00:00-08:00",
  "doorsAt": "2026-12-11T21:00:00-08:00",
  "endsAt": "2026-12-12T02:00:00-08:00",
  "venue": "The Goodfoot",
  "address": "2845 SE Stark St, Portland, OR",
  "neighborhood": "Southeast Portland",
  "price": "$10",
  "free": false,
  "age": "See venue",
  "description": "Vinyl DJ night featuring funk, soul, disco and breakbeats; $10, doors 9 PM.",
  "source": "The Goodfoot · official event",
  "url": "https://thegoodfoot.com/events/soul-stew-with-dj-aquaman-friends-9pm-doors-4/",
  "icon": "♫",
  "sourceCheckedAt": "2026-12-10",
  "verificationMethod": "Original dated venue page confirms title, date, doors, end time, price and musical repertoire; age and exact performance start not confirmed.",
  "sourceCategories": [],
  "sources": [
    {
      "name": "The Goodfoot · original venue event",
      "url": "https://thegoodfoot.com/events/soul-stew-with-dj-aquaman-friends-9pm-doors-4/",
      "kind": "organizer",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    }
  ],
  "addedIn": "2026-12-10-coffin-primary-ticket-review"
},
{
  "id": "high-limit-room-sunday-cruise-friend-2026-12-10",
  "title": "Sunday Cruise / Friend",
  "subtitle": "Original artist tour · editorial review",
  "category": "Music",
  "tags": [
    "Live music",
    "Official artist tour",
    "Start time unconfirmed"
  ],
  "musicStyles": [
    "Indie & alternative",
    "Rock",
    "Punk"
  ],
  "musicStyleEvidence": {
    "basis": "Duck Club's Sunday Cruise artist biography identifies indie/alternative rock; Friend's official site quotes garage punk and indie rock descriptions. Other lineup genres not independently verified.",
    "urls": [
      "https://theduckclub.com/artist/sunday-cruise/",
      "https://www.friendtheband.com/"
    ]
  },
  "eventFormat": "live",
  "startTimeKind": "date-only",
  "startsAt": "2026-12-10T00:00:00-08:00",
  "endsAt": null,
  "venue": "High Limit Room",
  "address": "720 SE Hawthorne Blvd, Portland, OR 97214",
  "neighborhood": "Central Eastside",
  "price": "See organizer for current admission",
  "free": null,
  "age": "See organizer for this event's age policy",
  "description": "Friend's official tour confirms Portland at High Limit Room on Dec 10; Sunday Cruise's 2026 tour links the same date to Afton. Secondary listings report 7 PM and additional acts, but original ticket page could not be reverified. Confirm showtime and complete lineup with organizer.",
  "source": "Friend and Sunday Cruise · official artist tours",
  "url": "https://www.friendtheband.com/tour",
  "icon": "♫",
  "sourceCheckedAt": "2026-12-10",
  "verificationMethod": "Friend original tour page confirms venue/date; Sunday Cruise original 2026 artist tour confirms date and Afton ticket link. Provider access challenged; exact time, status and additional lineup held.",
  "sourceCategories": [],
  "sources": [
    {
      "name": "Friend official tour",
      "url": "https://www.friendtheband.com/tour",
      "kind": "artist",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    },
    {
      "name": "Sunday Cruise official 2026 tour",
      "url": "https://linktr.ee/sundaycruiseband",
      "kind": "artist",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    },
    {
      "name": "Artist-linked Afton ticket (status and time unverified)",
      "url": "https://aftontickets.com/event/buyticket/p79pplp39k",
      "kind": "official-ticketing",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    },
    {
      "name": "Duck Club artist biography",
      "url": "https://theduckclub.com/artist/sunday-cruise/",
      "kind": "supporting-reference",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    },
    {
      "name": "Friend official biography/press",
      "url": "https://www.friendtheband.com/",
      "kind": "artist",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    }
  ],
  "statusReview": "Original ticket page could not be reverified December 10; confirm current status, complete lineup and showtime with organizer.",
  "addedIn": "2026-12-10-coffin-primary-ticket-review"
},
{
  "id": "high-limit-room-bleakhouse-benefit-2026-12-11",
  "title": "Bleakhouse presents Winter Benefit for Palestine — Dancing Plague",
  "subtitle": "Artist tour confirmation · editorial review",
  "category": "Music",
  "tags": [
    "Live music",
    "Benefit",
    "Start time unconfirmed"
  ],
  "musicStyles": [
    "Goth & darkwave",
    "Industrial & EBM",
    "Electronic & dance"
  ],
  "musicStyleEvidence": {
    "basis": "Dancing Plague's official Bandcamp labels the artist's music darkwave, EBM, industrial and electronic; other bill members not independently classified.",
    "urls": [
      "https://dancingplague.bandcamp.com/track/heart-so-close"
    ]
  },
  "eventFormat": "live",
  "startTimeKind": "date-only",
  "startsAt": "2026-12-11T00:00:00-08:00",
  "endsAt": null,
  "venue": "High Limit Room",
  "address": "720 SE Hawthorne Blvd, Portland, OR 97214",
  "neighborhood": "Central Eastside",
  "price": "Confirm with organizer",
  "free": null,
  "age": "See organizer for event age policy",
  "description": "Dancing Plague's artist-hosted tour listing confirms Dec 11 at High Limit Room. The GDP concert listing describes the Bleakhouse benefit and names Mannequin Twin, VTB, Possible Jumper, GDP, Insula, Teen Suicide and Dancing Plague; verify complete lineup and current status. Its time header conflicts with its description (6 PM doors, 6:30 PM music). Exact timing and admission remain unconfirmed.",
  "source": "Dancing Plague · artist tour listing; GDP concert listing",
  "url": "https://dancingplague.bandcamp.com/track/heart-so-close",
  "icon": "♫",
  "sourceCheckedAt": "2026-12-10",
  "verificationMethod": "Artist-hosted Bandcamp shows section corroborated by dated music press and full-year GDP concert listing. Ticket access previously challenged; artist and supporting roster evidence do not prove availability. Retain date-only until timing is confirmed.",
  "sourceCategories": [],
  "sources": [
    {
      "name": "Dancing Plague artist tour and genre tags",
      "url": "https://dancingplague.bandcamp.com/track/heart-so-close",
      "kind": "artist",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    },
    {
      "name": "GDP concert listing — benefit roster and conflicting time fields",
      "url": "https://www.bandsintown.com/e/109253160-gdp-at-high-limit-room?came_from=3110",
      "kind": "supporting-reference",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    },
    {
      "name": "Post-Punk.com dated artist news",
      "url": "https://post-punk.com/portlands-dancing-plague-shares-video-for-romantic-synthpop-single-heart-so-close-new-album-endlessness-announced/",
      "kind": "supporting-reference",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    },
    {
      "name": "Reported original Afton ticket — current status unverified",
      "url": "https://aftontickets.com/event/buyticket/3rx7545291",
      "kind": "official-ticketing",
      "checkedAt": "2026-12-10",
      "originalCategories": []
    }
  ],
  "statusReview": "Original ticket page could not be reverified; artist tour date corroborated; confirm current time, admission, and full lineup.",
  "addedIn": "2026-12-10-high-limit-artist-review"
}
];
const venueKey=e=>String(e.venue||"").toLowerCase().replace(/^the\s+/,"").replace(/\s+club$/,"").replace(/^azoth(?: space)?$/,"azoth").replace(/^goodfoot(?: pub (?:&|and) lounge)?$/,"goodfoot").replace(/^(?:six(?: below midnight| \(midnight pdx bar\))?|midnight society|midnight pdx bar)$/,"midnight-complex");
function stage(input,today,baseline=input,{additions=candidates,batchId}={}){
 const p=parseFile(input),accepted=[],held=[];
 for(const e of additions){
  if(e.startsAt.slice(0,10)<today){held.push({id:e.id,reason:"Past occurrence"});continue;}
  const records=[...p.events,...accepted];
  if(records.some(x=>x.id===e.id||x.url===e.url)){held.push({id:e.id,reason:"Existing ID or original ticket URL"});continue;}
  if(records.some(x=>venueKey(x)===venueKey(e)&&x.startsAt.slice(0,10)===e.startsAt.slice(0,10))){
   held.push({id:e.id,reason:"Existing same venue/date; reconcile manually"});continue;
  }
  accepted.push(e);
 }
 if(!accepted.length)return {output:input,accepted,held};
 const events=[...p.events,...accepted].sort((a,b)=>a.startsAt.localeCompare(b.startsAt)||a.title.localeCompare(b.title));
 // Preserve the discovery batch if it already exists in this run; append the
 // independently reviewed provenance to each event without overwriting it.
 const base=parseFile(baseline),baseIds=new Set(base.events.map(e=>e.id));
 const existingBatch=p.meta.batchId!==base.meta.batchId;
 const meta={...p.meta,totalOccurrences:events.length,musicOccurrences:events.filter(e=>e.category==="Music").length,
  addedOccurrences:events.filter(e=>!baseIds.has(e.id)).length,coverageThrough:events.reduce((m,e)=>e.startsAt.slice(0,10)>m?e.startsAt.slice(0,10):m,"")};
 if(!existingBatch){meta.batchId=batchId||(accepted.some(e=>e.addedIn===midnightBatch)?midnightBatch:batch);meta.previousBatches=[...(p.meta.previousBatches||[]),{batchId:p.meta.batchId,addedOccurrences:p.meta.addedOccurrences}];}
 meta.editorialReview="Explicit reviewed additions require human PR approval; trusted-source policy is unchanged";
 const output=p.prefix+"window.SHOWS_DATASET = "+JSON.stringify(meta,null,2)+";\nwindow.SHOWS_EVENTS = "+JSON.stringify(events,null,2)+";\n";
 return {output,accepted,held};
}
if(require.main===module){
 const file=process.argv[2]||"events.js",report=process.argv[3]||"discovery/latest-review.md";
 const baselineFile=process.argv[4];
 if(!baselineFile)throw Error("Explicit approved baseline file required");
 const result=stage(fs.readFileSync(file,"utf8"),localDay(new Date()),fs.readFileSync(baselineFile,"utf8"));
 if(result.accepted.length)fs.writeFileSync(file,result.output);
 const lines=["","## Explicit editorial-only import candidates","",...result.accepted.map(e=>"- Proposed: "+e.title+" — "+e.url+" (source reviewed "+e.sourceCheckedAt+"; check current availability and any artwork rights)"),...result.held.map(e=>"- Not added: "+e.id+" — "+e.reason),""];
 fs.appendFileSync(report,lines.join("\n"));
 console.log("REVIEW-ONLY ADDITIONS: "+JSON.stringify({accepted:result.accepted.map(e=>e.id),held:result.held}));
}
module.exports={stage,candidates};
