"use strict";
/* Original Doug Fir RHP calendar: explicit month/year and individually linked
 * performances at the new 301 SE Morrison room. Packages are not concerts.
 * Keep separate nights and sold-out performances; no invented genre or times.
 * Shared calendar markup follows the existing Alberta Rose original adapter. */
const {clean,clockText,dateFor}=require("./alberta-rose-importer");
const BASE="https://dougfirlounge.com",CALENDAR=BASE+"/events/";
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const venue="Doug Fir Lounge";
function eventUrl(raw){
 try{
  const u=new URL(raw,BASE);
  if(u.origin!==BASE||u.username||u.password||u.search||u.hash)return null;
  if(!/^\/event\/[a-z0-9][a-z0-9-]{0,220}\/doug-fir\/portland-oregon\/?$/i.test(u.pathname))return null;
  return u.href.replace(/\/?$/,"/");
 }catch(_){return null;}
}
function art(block,url){
 const raw=block.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)?.[1];
 try{
  const u=new URL(raw,BASE);
  if(u.origin!==BASE||u.username||u.password||u.search||u.hash||!/^\/wp-content\/uploads\/20\d\d\/\d\d\/[^/?#]+\.(?:jpe?g|jfif|png|webp)$/i.test(u.pathname)||/(?:logo|placeholder|default)/i.test(u.pathname))return null;
  return {url:u.href,sourceUrl:url,origin:"official-venue-calendar",credit:"Doug Fir Lounge original event artwork",usageApproved:null};
 }catch(_){return null;}
}
function links(html){
 const found=new Set();
 for(const m of String(html).matchAll(/<a\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)){
  const u=eventUrl(m[1]);if(u)found.add(u);
 }
 return [...found];
}
function single(block,group){
 const title=clean(block.match(/<h2\b[^>]*class=["'][^"']*\brhp-event__title--list\b[^"']*["'][^>]*>([\s\S]*?)<\/h2>/i)?.[1],220);
 const urls=links(block);
 const url=urls.length===1?urls[0]:null;
 if(!title||!url)return {hold:"Missing unique original Doug Fir performance title or exact-room URL",title,url};
 if(/\b(?:\d+[- ]show package|multi[- ]show package|vip upgrade|ticket add-on|upgrade only)\b/i.test(title))return {hold:"Ticket package/add-on, not another performance",title,url,package:true};
 if(/\b(?:canceled|cancelled|postponed|rescheduled|moved to)\b/i.test(clean(block,1500)))return {hold:"Original listing indicates status change",title,url};
 const date=clean(block.match(/<div\b[^>]*id\s*=\s*["']eventDate["'][^>]*>([\s\S]*?)<\/div>/i)?.[1],70);
 const dm=/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat),?\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})$/i.exec(date);
 const clock=clockText(block.match(/<span\b[^>]*class\s*=\s*["'][^"']*\brhp-event__time-text--list\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]);
 if(!dm||!group||MONTHS[group.month-1].slice(0,3).toLowerCase()!==dm[2].toLowerCase()||!clock.show||clock.conflicting)return {hold:"Missing matching explicit calendar year/date or SHOW time",title,url};
 const startDate=dateFor(group.month,group.year,dm[3],dm[1],clock.show,clock.doors);
 if(!startDate)return {hold:"Calendar weekday or doors/show conflict",title,url};
 const artwork=art(block,url);
 const soldOut=/\bsold out\b/i.test(clean(block,2000));
 return {title,fullUrl:url,venue,startDate,sourceVerifiedMusic:false,
  timeEvidence:"Official Doug Fir calendar month/year and weekday agree with individually labeled SHOW time at the exact Portland room.",
  description:"Original Doug Fir event listing. "+(soldOut?"Source marks this show sold out; check current availability. ":"")+"Event format and details require editorial review.",
  ...(artwork?{artwork}:{})};
}
function parse(html){
 if(typeof html!=="string"||html.length<1000||html.length>3000000)throw Error("Doug Fir original calendar missing or oversized");
 if(!/\b301\s+SE\s+MORRISON\s+ST\b/i.test(clean(html,html.length)))throw Error("New Doug Fir venue address missing from original calendar");
 const start=html.indexOf("generalView rhp-mobile-list"),end=html.indexOf("generalView rhp-",start+18);
 if(start<0||end<=start)throw Error("Doug Fir original mobile calendar delimiter changed");
 const region=html.slice(start,end),marks=[];
 for(const m of region.matchAll(/<span class=['"]rhp-events-list-separator-month[^>]*><span>([^<]+)<\/span><\/span>/gi))
  marks.push({at:m.index,kind:"month",text:clean(m[1])});
 for(const m of region.matchAll(/<div class\s*=\s*["']([^"']*\beventWrapper\b[^"']*)["'][^>]*>/gi)){
  const kind=/\brhpSingleEvent\b/.test(m[1])?"single":/\brhpEventSeries\b/.test(m[1])?"series":null;
  if(kind)marks.push({at:m.index,kind});
 }
 marks.sort((a,b)=>a.at-b.at);
 const cards=marks.filter(x=>x.kind!=="month").length;
 if(!cards||cards>150||!marks.some(x=>x.kind==="month"))throw Error("Unexpected Doug Fir calendar card/month structure");
 let group=null;const records=[],seen=new Set();
 for(let i=0;i<marks.length;i++){
  const m=marks[i];
  if(m.kind==="month"){
   const date=/^([A-Za-z]+)\s+(20\d\d)$/.exec(m.text),month=date?MONTHS.indexOf(date[1])+1:0;
   if(!month)throw Error("Doug Fir calendar month/year missing");
   group={month,year:Number(date[2])};continue;
  }
  const block=region.slice(m.at,marks[i+1]?.at??region.length);
  const r=m.kind==="single"?single(block,group):{hold:"Unverified event series structure; individual performances require review",url:links(block)[0]};
  const key=r.fullUrl||r.url;
  if(key&&seen.has(key))throw Error("Duplicate Doug Fir original performance URL; review layout");
  if(key)seen.add(key);
  records.push(r);
 }
 const all=links(html),unaccounted=all.filter(u=>!seen.has(u));
 if(unaccounted.length)records.push(...unaccounted.map(url=>({hold:"Official event link not covered by dated list; audit source",url})));
 if(!records.some(r=>r.startDate))throw Error("No individually verified Doug Fir performances");
 return records;
}
async function fetchEvents(src,request=fetch){
 if(src?.id!=="doug-fir"||src.adapter!=="doug-fir-original-html"||src.url!==CALENDAR||src.baseUrl!==BASE)throw Error("Unexpected Doug Fir source configuration");
 const r=await request(CALENDAR,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},redirect:"error",signal:AbortSignal.timeout(20000)});
 if(!r.ok||!r.headers.get("content-type")?.includes("text/html"))throw Error("Doug Fir original calendar HTTP "+r.status);
 return parse(await r.text());
}
module.exports={BASE,CALENDAR,eventUrl,single,parse,fetchEvents};
