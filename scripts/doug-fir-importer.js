"use strict";
/* Parse the original Doug Fir list by the published month/year, dated event
 * links and explicit show clock, not another venue's CSS classes. */
const {clean,clockText,dateFor}=require("./alberta-rose-importer");
const {eventArtworkFromHtml}=require("./priority-importers");
const BASE="https://dougfirlounge.com",CALENDAR=BASE+"/events/";
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const venue="Doug Fir Lounge";
const DATE=/\b(Sun|Mon|Tue|Wed|Thu|Fri|Sat),?\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})\b/i;
const PACKAGE=/\b(?:\d+[-– ]show package|multi[-– ]show package|vip upgrade|ticket add-on|upgrade only)\b/i;
const STATUS=/\b(?:canceled|cancelled|postponed|rescheduled|moved to)\b/i;
function eventUrl(raw){
 try{
  const u=new URL(raw,BASE);
  if(u.origin!==BASE||u.username||u.password||u.search||u.hash)return null;
  if(!/^\/event\/[a-z0-9][a-z0-9-]{0,220}\/doug-fir\/portland-oregon\/?$/i.test(u.pathname))return null;
  return u.href.replace(/\/?$/,"/");
 }catch(_){return null;}
}
function visible(html){
 return clean(String(html).replace(/<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi," "),3000000);
}
function anchors(html){
 const out=[];
 for(const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a\s*>/gi)){
  const raw=m[1].match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
  const url=eventUrl(raw||"");
  if(url)out.push({url,at:m.index,end:m.index+m[0].length,label:visible(m[2])});
 }
 return out;
}
function groupBefore(html,at){
 const text=visible(html.slice(0,at));
 const rx=new RegExp("\\b("+MONTHS.join("|")+")\\s+(20\\d\\d)\\b","gi");
 const matches=[...text.matchAll(rx)];
 const m=matches.at(-1);
 return m?{month:MONTHS.findIndex(x=>x.toLowerCase()===m[1].toLowerCase())+1,year:Number(m[2])}:null;
}
function parse(html){
 if(typeof html!=="string"||html.length<1000||html.length>3000000)throw Error("Doug Fir original calendar missing or oversized");
 html=html.replace(/<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi," ");
 if(!/\b301\s+SE\s+MORRISON\s+ST\b/i.test(visible(html)))throw Error("New Doug Fir venue address missing from original calendar");
 const refs=anchors(html),groups=[];
 for(const ref of refs){
  const last=groups.at(-1);
  if(last?.url===ref.url)last.refs.push(ref);
  else groups.push({url:ref.url,refs:[ref]});
 }
 if(!groups.length||groups.length>350)throw Error("Unexpected Doug Fir official event-link count");
 const byUrl=new Map();
 for(let i=0;i<groups.length;i++){
  const g=groups[i],url=g.url;
  const start=g.refs[0].at,end=groups[i+1]?.refs[0].at??html.length;
  const block=html.slice(start,end),text=visible(block);
  const dated=g.refs.find(r=>DATE.test(r.label));
  const dm=DATE.exec(dated?.label||text);
  const labels=g.refs.map(x=>x.label).filter(x=>x&&!DATE.test(x)&&! /^(?:more info|buy tickets|sold out|tickets|details|learn more)$/i.test(x));
  const title=labels[0];
  const group=groupBefore(html,dated?.at??start);
  const hold=reason=>({hold:reason,title,url});
  let row;
  if(!title||!dm||!group||MONTHS[group.month-1].slice(0,3).toLowerCase()!==dm[2].toLowerCase())
   row=hold("Missing unique linked title or explicit calendar year/date");
  else if(PACKAGE.test(title))row={...hold("Ticket package/add-on, not another performance"),package:true};
  else if(STATUS.test(text))row=hold("Original listing indicates status change");
  else{
   const times=[...text.matchAll(/\bShow\s*:\s*(\d{1,2}(?::\d\d)?\s*[ap]m)\b/gi)];
   const clock=clockText(text.match(/(?:\bDoors\s*:\s*\d{1,2}(?::\d\d)?\s*[ap]m\s*(?:\|\|)?\s*)?\bShow\s*:\s*\d{1,2}(?::\d\d)?\s*[ap]m\b/i)?.[0]);
   const startDate=times.length===1&&clock.show&&!clock.conflicting&&dateFor(group.month,group.year,dm[3],dm[1],clock.show,clock.doors);
   if(!startDate)row=hold("Calendar weekday/date or explicit SHOW clock conflict");
   else row={title,fullUrl:url,venue,startDate,sourceVerifiedMusic:false,
    timeEvidence:"Official Doug Fir month/year and weekday agree with explicitly labeled SHOW time at the exact Portland room.",
    description:"Original Doug Fir event listing. "+(/\bsold out\b/i.test(text)?"Source marks this show sold out; check current availability. ":"")+"Event format and details require editorial review.",
    calendarDate:dm[0],calendarYear:group.year,calendarShow:clock.show};
  }
  const old=byUrl.get(url);
  if(old){
   if(old.startDate&&row.startDate&&old.startDate===row.startDate&&old.title===row.title)continue;
   if(old.package&&row.package)continue;
   // A second layout may contain an image-only link. Do not let that
   // supersede a complete dated record, but hold contradictory dates.
   if(old.startDate&&row.hold&& !dm)continue;
   if(row.startDate&&old.hold&&!old.title){byUrl.set(url,row);continue;}
   byUrl.set(url,hold("Conflicting repeated original performance links"));
  }else byUrl.set(url,row);
 }
 const rows=[...byUrl.values()];
 if(!rows.some(r=>r.startDate))throw Error("No individually verified Doug Fir performances: "+JSON.stringify(rows.slice(0,5)));
 return rows;
}
async function get(url,request){
 const r=await request(url,{headers:{Accept:"text/html","User-Agent":"SHOWS-event-review/0.1"},redirect:"error",signal:AbortSignal.timeout(20000)});
 if(!r.ok||!r.headers.get("content-type")?.includes("text/html"))throw Error("Doug Fir original page HTTP "+r.status);
 const html=await r.text();
 if(html.length>3000000)throw Error("Doug Fir original page oversized");
 return html;
}
function verifyDetail(html,row){
 const h=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
 const title=visible(h?.[1]||"");
 const body=visible(html);
 // An artist's explicitly dated relocation can appear in the biography.
 // Keep scanning the rest of the page, including the rest of that sentence.
 const statusText=body.replace(/\bin ((?:19|20)\d{2}),? (?:they|she|he|the band|the duo|the group) moved to\b/gi,
  (phrase,year)=>Number(year)<row.calendarYear ? "" : phrase);
 const date=/\b(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),?\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})\b/i.exec(body);
 const card=DATE.exec(row.calendarDate);
 const clock=clockText(body.slice(Math.max(0,date?.index||0)).match(/(?:\bDoors\s*:\s*\d{1,2}(?::\d\d)?\s*[ap]m\s*(?:\|\|)?\s*)?\bShow\s*:\s*\d{1,2}(?::\d\d)?\s*[ap]m\b/i)?.[0]);
 if(title.toLowerCase()!==row.title.toLowerCase()||!date||!card||date[1].slice(0,3).toLowerCase()!==card[1].toLowerCase()||date[2].slice(0,3).toLowerCase()!==card[2].toLowerCase()||Number(date[3])!==Number(card[3])||clock.show!==row.calendarShow||clock.conflicting||STATUS.test(statusText)||!/\b301\s+SE\s+MORRISON\s+ST\b/i.test(body))
  return {hold:"Official detail title, date, SHOW time, status or address differs from roster",title:row.title,url:row.fullUrl};
 const artwork=eventArtworkFromHtml(html,row.fullUrl,row.title);
 const {calendarDate,calendarYear,calendarShow,...event}=row;
 return {...event,...(artwork?{artwork}:{})};
}
async function fetchEvents(src,request=fetch){
 if(src?.id!=="doug-fir"||src.adapter!=="doug-fir-original-html"||src.url!==CALENDAR||src.baseUrl!==BASE)throw Error("Unexpected Doug Fir source configuration");
 const rows=parse(await get(CALENDAR,request)),results=[];
 for(let i=0;i<rows.length;i+=4){
  results.push(...await Promise.all(rows.slice(i,i+4).map(async row=>{
   if(row.hold)return row;
   try{return verifyDetail(await get(row.fullUrl,request),row);}
   catch(e){return {hold:"Original detail unavailable: "+String(e.message||e),title:row.title,url:row.fullUrl};}
  })));
 }
 if(!results.some(r=>r.startDate))throw Error("No corroborated Doug Fir performance details: "+JSON.stringify(results.slice(0,5)));
 return results;
}
module.exports={BASE,CALENDAR,eventUrl,parse,verifyDetail,fetchEvents};
