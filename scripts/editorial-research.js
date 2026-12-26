"use strict";
// Work order, not eligibility or music-style inference. The public calendar,
// published data and source trust remain independent of this module.
const registry=require("../discovery/venues.json");
const CORE_STYLES=new Set(["Metal","Punk","Hardcore","Goth & darkwave","Post-punk","Industrial & EBM","Noise & experimental","Emo"]);
const norm=s=>String(s||"").toLowerCase().replace(/[^a-z0-9]+/g,"");
const venueGroup=new Map(registry.venues.flatMap(v=>[v.name,...(v.aliases||[])].map(n=>[norm(n),v.editorialPreference])));
const musicTypes=new Set(["Music","Live music","DJ sets","Acoustic sets","Singalongs"]);
function group(name){return venueGroup.get(norm(name))||"unregistered";}
function coreStyle(e){return (e.musicStyles||[]).some(x=>CORE_STYLES.has(x));}
function music(e){return e.category==="Music"||(e.musicStyles||[]).length>0||(e.eventTypes||[]).some(t=>musicTypes.has(t));}
function focus(e){
 if(coreStyle(e))return "core-music"; // evidence outranks a secondary room
 if(music(e))return "music"; // confirmed music has equal coverage eligibility at every venue
 if(group(e.venue)==="secondary"&&e.category!=="Unclassified")return "secondary";
 if(e.category==="Unclassified")return "music-lead"; // unresolved type is a lead, not an exclusion
 return "selective-culture-or-unresolved";
}
const order=["core-music","music","music-lead","selective-culture-or-unresolved","secondary"];
const clockKnown=e=>["show","doors","listed"].includes(e.startTimeKind)&&e.startsAt?.slice(11,16)!=="00:00";
function compare(a,b){
 const date=e=>e.date||e.startsAt?.slice(0,10)||"9999-99-99";
 return date(a).localeCompare(date(b))||
  order.indexOf(a.editorialFocus||focus(a))-order.indexOf(b.editorialFocus||focus(b))||
  Number(clockKnown(b))-Number(clockKnown(a))||
  (clockKnown(a)&&clockKnown(b)?a.startsAt.localeCompare(b.startsAt):0)||
  String(a.venue||"").localeCompare(String(b.venue||""))||
  String(a.id||"").localeCompare(String(b.id||""));
}
function sourceOrder(s){
 if(s.priority==="secondary"||group(s.venue)==="secondary")return 2;
 if(["highest","underground-music"].includes(s.priority))return 0;
 return 1;
}
function orderedSources(sources){return sources.filter(s=>s.status==="pilot-enabled").sort((a,b)=>sourceOrder(a)-sourceOrder(b));}
module.exports={CORE_STYLES,group,coreStyle,music,focus,order,compare,sourceOrder,orderedSources};
