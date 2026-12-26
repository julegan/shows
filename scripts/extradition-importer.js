"use strict";
// Original organizer's public dated concert roster. No inferred recurrence,
// generic ticket search, or trusted publication.
const {wallToPacific,time24}=require("./priority-importers");
const BASE="https://extraditionpdx.com",CALENDAR=BASE+"/calendar";
const clean=s=>String(s||"").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/\s+/g," ").trim();
function eventUrl(raw){
 try{const u=new URL(raw,BASE);return u.origin===BASE&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/calendar\/20\d\d\/\d{1,2}\/\d{1,2}\/[a-z0-9-]{1,160}$/.test(u.pathname)?u.href:null;}catch{return null;}
}
function parse(html){
 if(typeof html!=="string"||html.length>1500000||!/<title>[^<]*Extradition/i.test(html)||!(/PERFORMANCE CALENDAR/i.test(html)))throw Error("Extradition original calendar identity missing");
 const cards=[...html.matchAll(/<article class="eventlist-event eventlist-event--upcoming[^"]*">([\s\S]*?)<\/article>/g)];
 if(!cards.length||cards.length>40)throw Error("Extradition dated upcoming roster missing or oversized");
 const seen=new Set(),out=[];
 for(const [,card] of cards){
  const heading=card.match(/class="eventlist-title"[^>]*>\s*<a href="([^"]+)"[^>]*>([^<]+)<\/a>/);
  const url=eventUrl(heading?.[1]),rawTitle=clean(heading?.[2]);
  const title=/^20\d\d (?:Spring|Summer|Fall|Winter) Concert$/i.test(rawTitle)?"Extradition — "+rawTitle:/^extradition plays byrd, concert 3$/i.test(rawTitle)?"Extradition Plays Byrd — Concert 3":rawTitle;
  const day=card.match(/class="event-date" datetime="(20\d\d-\d\d-\d\d)"/)?.[1];
  const hold=reason=>({hold:reason,title,url,date:day,venue:"Leaven Community"});
  if(!url||!title||!day||seen.has(url)){out.push(hold("Original event identity/date repeated or missing"));continue;}
  seen.add(url);
  const parts=day.split("-").map(Number),urlParts=new URL(url).pathname.split("/").slice(2,5).map(Number);
  const clock=clean(card.match(/class="event-time-12hr-start" datetime="([^"]+)"[^>]*>([^<]+)<\/time>/)?.[2]);
  const time=time24(clock),start=time&&wallToPacific(...parts,time);
  const clockDay=card.match(/class="event-time-12hr-start" datetime="([^"]+)"/)?.[1];
  const map=card.match(/class="eventlist-meta-item eventlist-meta-address event-meta-item">\s*([^<]+)\s*<a href="([^"]+)"/);
  let addr="";try{const q=new URL(clean(map?.[2]));if(q.hostname==="maps.google.com")addr=q.searchParams.get("q")||"";}catch{}
  if(!start||clockDay!==day||parts.some((n,i)=>n!==urlParts[i])||clean(map?.[1])!=="Leaven Community"||
   !/^5431 Northeast 20th Avenue Portland, OR, 97211 United States$/i.test(addr)||
   /\b(?:cancelled|canceled|postponed|rescheduled|moved to)\b/i.test(title)){out.push(hold("Original date/clock/location/status needs review"));continue;}
  const exportLink=card.match(/href="([^"]+)" class="eventlist-meta-export-google"/)?.[1];
  let epoch=null;try{const g=new URL(clean(exportLink));const v=g.searchParams.get("dates")?.split("/")[0];if(g.hostname==="www.google.com"&&/^\d{8}T\d{6}Z$/.test(v))epoch=Date.parse(v.replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/,"$1-$2-$3T$4:$5:$6Z"));}catch{}
  if(epoch!==Date.parse(start)){out.push(hold("Published calendar export conflicts with listed local clock"));continue;}
  if(!/\b(?:concert|recital|music|extradition plays)\b/i.test(title)){out.push(hold("Original event format requires review"));continue;}
  // The organizer explicitly calls the performance series experimental music.
  const image=card.match(/<img\b[^>]*data-src="([^"]+)"/)?.[1];
  const artwork=image&&/^https:\/\/images\.squarespace-cdn\.com\/content\/v1\/5acd317fd274cbe2236b4d0d\//.test(image)?{url:clean(image),sourceUrl:url,origin:"official-event-page",credit:"Extradition original concert artwork",usageApproved:null}:null;
  out.push({title,fullUrl:url,startDate:start,venue:"Leaven Community",address:"5431 NE 20th Ave, Portland, OR 97211",neighborhood:"Not confirmed",venueLocationEvidence:{city:"Portland",region:"OR",sourceVenue:"Leaven Community",registered:false},sourceVerifiedMusic:true,sourceFormat:"live",categories:["Music","experimental music"],timeEvidence:"Original ensemble's dated performance calendar and exported start clock agree; listed time, not separately labeled doors or performance.",description:"Extradition experimental music concert or recital at Leaven Community. Check organizer for confirmed lineup and admission.",...(artwork?{artwork}:{})});
 }
 if(out.some(x=>x.hold))out.partialError="Extradition original roster has held records";
 return out;
}
async function fetchEvents(src,request=fetch){
 if(src.id!=="extradition"||src.adapter!=="extradition-original"||src.url!==CALENDAR||src.baseUrl!==BASE)throw Error("Unapproved Extradition source");
 const res=await request(CALENDAR,{redirect:"error",signal:AbortSignal.timeout(18000),headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"}});
 if(!res.ok||!res.headers.get("content-type")?.includes("text/html"))throw Error("Extradition calendar HTTP "+res.status);
 return parse(await res.text());
}
module.exports={BASE,CALENDAR,eventUrl,parse,fetchEvents};
