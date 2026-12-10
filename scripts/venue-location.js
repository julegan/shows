"use strict";
// Venue recognition is not event eligibility. Accept explicit source-backed
// Portland location evidence, with unknown fields left unknown. Never expand
// the operating region, infer a street address, or silently merge room names.
const venues=require("../discovery/venues.json").venues;
const sources=require("../discovery/sources.json").sources;
const key=s=>String(s||"").normalize("NFKC").replace(/[’‘]/g,"'").trim().replace(/\s+/g," ").toLowerCase();
function clean(s){return typeof s==="string"?s.replace(/[<>\r\n\t]/g," ").trim().replace(/\s+/g," ").slice(0,200):"";}
function portland(city,state){return key(city)==="portland"&&["or","oregon"].includes(key(state));}
function resolve({name,city,state,street,postalCode}={}){
 const label=clean(name);
 if(!label||/^(?:tba|tbd|unknown|portland|venue|online|secret location)$/i.test(label)||!portland(city,state))return null;
 const matches=venues.filter(v=>[v.name,...(v.aliases||[])].some(n=>key(n)===key(label)));
 if(matches.length>1)return null;
 const registered=matches[0];
 const source=sources.find(s=>s.venueRegistryId===registered?.id&&registered&&s.address&&s.venue)
  ||sources.find(s=>key(s.venue)===key(label)&&s.address&&s.type!=="promoter");
 const road=clean(street);
 const statedNumber=road.match(/^\d+/)?.[0],knownNumber=String(source?.address||"").match(/^\d+/)?.[0];
 // An explicit conflicting street number needs review, not a canonical merge.
 if(statedNumber&&knownNumber&&statedNumber!==knownNumber)return null;
 const zip=/^97\d{3}(?:-\d{4})?$/.test(String(postalCode||""))?String(postalCode):"";
 // Street field must actually be a street, never a city or an arbitrary URL.
 const address=/^\d+\s+[^,]+$/.test(road)&&!/^\d+\s+.*https?:/i.test(road)?road+", Portland, OR"+(zip?" "+zip:""):null;
 return {venue:source?.venue||registered?.name||label,address:address||source?.address||null,neighborhood:source?.neighborhood||"Not confirmed",
  venueLocationEvidence:{city:"Portland",region:"OR",sourceVenue:label,registered:!!registered}};
}
module.exports={key,portland,resolve};
