// Synthetic test-only calendar. Never include in production or discovery.
const events=[
 ["fixture-punk","Punk showcase with a deliberately long supporting lineup","Music","Punk","Black Water",19,false],
 ["fixture-jazz","Evening jazz quartet","Music","Jazz","Jack London Revue",20,false],
 ["fixture-market","Independent print and record market","Arts & DIY","Zines","Black Water",14,true],
 ["fixture-electronic","Late electronic set","Music","Electronic","Holocene",22,false],
 ["fixture-unknown","Unclassified music listing","Music",null,"Holocene",21,false]
].map(([id,title,category,style,venue,hour,free],i)=>({
 id,title,category,subtitle:"Synthetic visual testing record",tags:style?[style]:[],
 startsAt:"2026-12-15T"+String(hour).padStart(2,"0")+":00:00-08:00",endsAt:null,
 venue,address:"Portland, OR",neighborhood:"Portland",price:free?"Free":"$15",free,age:"21+",
 description:"Test-only description for event detail layout. This is not a real event.",
 source:"Visual fixture",url:"https://example.invalid/"+id,icon:"♫",sourceCheckedAt:"2026-12-15",
 musicStyles:category==="Music"&&style?[style]:[],sources:[{name:"Visual fixture",url:"https://example.invalid/"+id,kind:"organizer",checkedAt:"2026-12-15",originalCategories:[]}]
}));
module.exports={day:"2026-12-15",events,dataset:{sourceCheckedAt:"2026-12-15",coverageThrough:"2026-12-31",totalOccurrences:events.length,addedOccurrences:0,batchId:"visual-fixture",previousBatches:[]}};
