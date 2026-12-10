"use strict";
// Explicit, previously researched additions for the normal editorial review PR.
// No discovery.sourceId or trust flag: these can never enter the trusted lane.
const fs=require("node:fs");
const {parseFile,localDay}=require("./discover-events");
const batch="2026-12-10-coffin-primary-ticket-review";
const make=({id,title,date,time,styles,basis,artistUrls,url,secondary,description})=>({
 id,title,subtitle:"Original ticket listing · editorial review",category:"Music",tags:["Live music","21+"],
 musicStyles:styles,musicStyleEvidence:{basis,urls:artistUrls},eventFormat:"live",startTimeKind:"show",
 startsAt:date+"T"+time+":00-08:00",doorsAt:date+"T20:00:00-08:00",endsAt:null,venue:"The Coffin Club",
 address:"421 SE Grand Ave, Portland, OR 97214",neighborhood:"Central Eastside",price:"See organizer for current admission",
 free:null,age:"21+",description,source:"The Coffin Club · official VenuePilot ticket",url,icon:"♫",sourceCheckedAt:"2026-12-10",
 verificationMethod:"Original ticket details recorded in Dec 10 PROGRESS.md; later retrieval unavailable. Independent dated listings corroborate; artist genre evidence separately verified.",
 sourceCategories:[],sources:[{name:"The Coffin Club · official VenuePilot ticket",url,kind:"official-ticketing",checkedAt:"2026-12-10",originalCategories:[]},
 ...artistUrls.map(url=>({name:"Artist genre evidence",url,kind:"artist",checkedAt:"2026-12-10",originalCategories:[]})),
 {name:"Independent event corroboration",url:secondary,kind:"supporting-reference",checkedAt:"2026-12-10",originalCategories:[]}],addedIn:batch
});
const candidates=[
 make({id:"the-coffin-club-krampus-nacht-2026-12-18",title:"Krampus Nacht: Fading Signals / Ghost Fetish",date:"2026-12-18",time:"20:30",
 styles:["Post-punk","Goth & darkwave","Industrial & EBM","Electronic & dance","Pop"],
 basis:"Fading Signals identifies as post-punk; Ghost Fetish describes synth-pop, new wave and goth; reviewed organizer listing identifies DJ Amargada's darkwave and EBM repertoire.",
 artistUrls:["https://fadingsignals.bandcamp.com/album/fading-signals","https://ghostfetish.bandcamp.com/album/sculpture"],
 url:"https://tickets.venuepilot.com/e/krampus-ball-2026-12-18-the-coffin-portland-96812d",secondary:"https://hitpdx.com/events/35685-krampus-nacht",
 description:"Live sets by Fading Signals and Ghost Fetish, darkwave/EBM DJs and burlesque. Earlier original ticket listing indicated 8 PM doors, 8:30 PM show and limited door tickets after online sellout. Current ticket availability unconfirmed; check organizer before travel."}),
 make({id:"the-coffin-club-new-years-eve-ball-2026-12-31",title:"New Year's Eve Ball: Altar De Fey / Deathcharge",date:"2026-12-31",time:"21:00",
 styles:["Goth & darkwave","Punk"],basis:"Altar De Fey identifies as deathrock; Portland Deathcharge's own release tags include death rock, goth and punk.",
 artistUrls:["https://altar-de-fey.bandcamp.com/music","https://deathchargepdx.bandcamp.com/album/love-was-born-to-an-early-death-2"],
 url:"https://tickets.venuepilot.com/e/new-year-s-eve-ball-2026-12-31-the-coffin-portland-24ef1a",secondary:"https://hitpdx.com/venue/coffin-club",
 description:"Altar De Fey and Deathcharge with DJs. Earlier original ticket listing indicated 8 PM doors and 9 PM show and online sellout. Current availability unconfirmed; check organizer before travel."})
];
const venueKey=e=>String(e.venue||"").toLowerCase().replace(/^the\s+/,"").replace(/\s+club$/,"");
function stage(input,today,baseline=input){
 const p=parseFile(input),accepted=[],held=[];
 for(const e of candidates){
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
 if(!existingBatch){meta.batchId=batch;meta.previousBatches=[...(p.meta.previousBatches||[]),{batchId:p.meta.batchId,addedOccurrences:p.meta.addedOccurrences}];}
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
 const lines=["","## Explicit editorial-only import candidates","",...result.accepted.map(e=>"- Proposed: "+e.title+" — "+e.url+" (prior original details; current ticket status unconfirmed)"),...result.held.map(e=>"- Not added: "+e.id+" — "+e.reason),""];
 fs.appendFileSync(report,lines.join("\n"));
 console.log("REVIEW-ONLY ADDITIONS: "+JSON.stringify({accepted:result.accepted.map(e=>e.id),held:result.held}));
}
module.exports={stage,candidates};
