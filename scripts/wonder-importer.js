"use strict";
/* Wonder Ballroom primary event-page importer.
 * Visible cards omit the year. Use the event page's year-bearing Official Info
 * document title or an explicit calendar month/year and matching dated permalink,
 * AND matching visible detail weekday/month/day and showtime. Never infer a year.
 */
const {wallToPacific,time24,eventArtworkFromHtml}=require("./priority-importers");
const months={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
const fullMonths=["January","February","March","April","May","June","July","August","September","October","November","December"];
function clean(text){
 return String(text||"").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi," ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi," ")
 .replace(/<[^>]*>/g," ").replace(/&(?:amp|nbsp|quot|apos|lt|gt);/gi,t=>({"&amp;":"&","&nbsp;":" ","&quot;":'"',"&apos;":"'","&lt;":"<","&gt;":">"}[t.toLowerCase()]||t))
 .replace(/&#(?:x([0-9a-f]+)|(\d+));/gi,(_,h,d)=>{const n=parseInt(h||d,h?16:10);return n>0&&n<=0x10ffff?String.fromCodePoint(n):" "})
 .replace(/\s+/g," ").trim();
}
function safeWonderUrl(raw,source){
 try{
  const url=new URL(String(raw).replace(/&amp;/gi,"&"),source.baseUrl);
  if(url.protocol!=="https:"||url.hostname!==new URL(source.baseUrl).hostname||url.username||url.password||url.port||url.search||url.hash)return null;
  return /^\/event\/[a-z0-9][a-z0-9-]*\/wonder-ballroom\/portland-oregon\/?$/i.test(url.pathname)?url.href:null;
 }catch(_){return null}
}
function parseWonderLinks(html,source){
 const links=[],seen=new Set();
 for(const m of String(html).matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)){
  const url=safeWonderUrl(m[1],source);
  if(url&&!seen.has(url)){seen.add(url);links.push(url)}
 }
 if(!links.length)throw Error("Wonder Ballroom source has no first-party event links; layout requires review");
 if(links.length>100)throw Error("Wonder Ballroom calendar has more than 100 links; pagination coverage needs inspection");
 return links;
}
// Bind the displayed month/year to the date-bearing link, never infer from today
// or apply a heading's year to an unrelated event. Duplicate conflicting dates
// for the same exact URL remain explicit holds.
function parseWonderCalendar(html,source){
 const links=parseWonderLinks(html,source),evidence=new Map();
 const markup=String(html).replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>/gi," ");
 const tokens=markup.matchAll(/>\s*(January|February|March|April|May|June|July|August|September|October|November|December)\s+(20\d{2})\s*(?=<)|<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi);
 let section=null;
 for(const m of tokens){
  if(m[1]){section={month:months[m[1].slice(0,3).toLowerCase()],year:Number(m[2])};continue;}
  if(!section)continue;
  const url=safeWonderUrl(m[3],source),date=clean(m[4]).match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:day|sday|nesday|rsday|urday)?\s*,?\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2})$/i);
  if(!url||!date)continue;
  const month=months[date[2].toLowerCase()],day=Number(date[3]),year=section.year;
  if(month!==section.month||day<1||day>31)continue;
  const stamp=new Date(Date.UTC(year,month-1,day));
  if(stamp.getUTCMonth()!==month-1||stamp.getUTCDate()!==day)continue;
  const weekday=new Intl.DateTimeFormat("en-US",{timeZone:"UTC",weekday:"short"}).format(stamp);
  if(weekday.toLowerCase()!==date[1].toLowerCase())continue;
  const record={year,month,day,url};
  const prior=evidence.get(url);
  if(!prior)evidence.set(url,record);
  else if(prior.conflict||prior.year!==year||prior.month!==month||prior.day!==day)evidence.set(url,{url,conflict:true});
 }
 return {links,evidence};
}
function parseWonderDetail(html,detailUrl,source,calendarDate=null){
 const url=safeWonderUrl(detailUrl,source);
 if(!url)return {hold:"Not a first-party Wonder Ballroom event page",url:detailUrl};
 const page=String(html||"");
 const heading=page.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
 const pageTitle=clean(page.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||"");
 const title=clean(heading?.[1]||pageTitle.split(/\s+[I|]\s+Official Info\b/i)[0]).replace(/\s+[-–—]\s+Wonder Ballroom\s*$/i,"");
 if(!title||/^All Shows$|^Wonder Ballroom$|^Events$/i.test(title))return {hold:"No event-specific primary-page title",url};
 if(/\b(?:moved to|postponed|cancelled|canceled|rescheduled)\b/i.test(title))return {hold:"Moved, postponed or canceled show; not at Wonder Ballroom",title,url};
 if(/\b(?:VIP upgrade|upgrade only|ticket not included|entry not included)\b/i.test(title))return {hold:"Admission add-on, not a show listing",title,url};
 // "Oct 21, 2026" in this primary EVENT document's title supplies the
 // year; the body must independently confirm the date and showtime.
 const inTitle=pageTitle.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{1,2}),\s*(20\d{2})\b/i);
 if(calendarDate?.conflict)return {hold:"Calendar lists conflicting dates for this exact event URL",title,url};
 const titleDate=inTitle&&/Wonder Ballroom/i.test(pageTitle)?{month:months[inTitle[1].slice(0,3).toLowerCase()],day:Number(inTitle[2]),year:Number(inTitle[3])}:null;
 const linkedDate=calendarDate?.url===url&&!calendarDate.conflict?calendarDate:null;
 if(titleDate&&linkedDate&&(titleDate.month!==linkedDate.month||titleDate.day!==linkedDate.day||titleDate.year!==linkedDate.year))return {hold:"Calendar and event page publish conflicting dates",title,url};
 const date=titleDate||linkedDate;
 if(!date)return {hold:"Primary event title does not publish a full dated year and no exact calendar date link verifies it",title,url};
 const {month,day,year}=date;
 const text=clean(page),dateRx=new RegExp("\\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\\s+"+fullMonths[month-1]+"\\s+"+(day<10?"0?"+day:day)+"\\b","i");
 const visibleDate=dateRx.exec(text);
 if(!visibleDate)return {hold:"Event body date does not match the official title date",title,url};
 const expected=new Intl.DateTimeFormat("en-US",{timeZone:"UTC",weekday:"long"}).format(new Date(Date.UTC(year,month-1,day)));
 if(visibleDate[1].toLowerCase()!==expected.toLowerCase())return {hold:"Event weekday does not match the published year",title,url};
 const afterDate=text.slice(visibleDate.index+visibleDate[0].length,visibleDate.index+visibleDate[0].length+240);
 const show=afterDate.match(/\bShow\s*:\s*(\d{1,2}(?::\d{2})?\s*[ap]m)\b/i);
 if(!show)return {hold:"No showtime associated with this dated event card",title,url};
 const tm=time24(show[1]);
 const startDate=tm&&wallToPacific(year,month,day,tm);
 if(!startDate)return {hold:"Invalid showtime or Pacific local date",title,url};
 const image=eventArtworkFromHtml(page,url);
 return {title,fullUrl:url,venue:"Wonder Ballroom",startDate,sourceVerifiedMusic:false,
  timeEvidence:titleDate?"Official event-specific page title publishes year; visible dated event card publishes performance time":"Official calendar month/year and exact dated event link match the event detail weekday/date and performance time",
  description:"Official Wonder Ballroom event page; review lineup, date, cancellation status and genre before publishing",
  ...(image?{artwork:image}:{})};
}
module.exports={safeWonderUrl,parseWonderLinks,parseWonderCalendar,parseWonderDetail};
