"use strict";
// The calendar is linked by Friends of Noise's official event-calendar page.
const {resolve:resolveLocation,key:venueKey}=require('./venue-location');
const {wallToPacific}=require('./priority-importers');
const {eventSchema}=require('./turnturnturn-opendate');
function localTime(value){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'longOffset'}).formatToParts(new Date(value)).map(x=>[x.type,x.value]));
 return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}${parts.timeZoneName.replace('GMT','')}`;
}

const CALENDAR_URL='https://calendar.friendsofnoise.org/';
const VENUE='The Off Beat';
function textOf(html){return String(html||'').replace(/<(?:script|style)\b[^>]*>[\s\S]*?<\/(?:script|style)>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&(?:amp|quot|apos|nbsp);/g,x=>({'&amp;':'&','&quot;':'"','&apos;':"'",'&nbsp;':' '}[x])).replace(/&#(\d+);/g,(_,n)=>Number(n)<=0x10ffff?String.fromCodePoint(Number(n)):' ').replace(/\s+/g,' ').trim();}
function eventUrl(raw){try{const u=new URL(raw,CALENDAR_URL);return u.origin===CALENDAR_URL.slice(0,-1)&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/shows\/[a-z0-9-]+-20\d{2}-\d{5,12}$/.test(u.pathname.replace(/\/$/,''))?u.href.replace(/\/$/,''):null;}catch{return null;}}
function validStart(value){
 if(!/^20\d{2}-\d\d-\d\dT\d\d:\d\d:\d\d-0[78]:00$/.test(value||''))return false;
 try{const [y,m,d]=value.slice(0,10).split('-').map(Number);return localTime(wallToPacific(y,m,d,value.slice(11,16)))===value;}catch{return false;}
}
function parseRoster(html){
 if(!String(html).includes('Upcoming Events — Friends of Noise'))throw Error('Unexpected Friends of Noise calendar');
 const cards=[...String(html).matchAll(/<article\b[^>]*class="card"[^>]*>([\s\S]*?)<\/article>/g)];
 if(!cards.length||cards.length>110)throw Error('Missing or oversized Off Beat roster; review source template');
 const seen=new Set();return cards.map(m=>{
 const c=m[1],heading=c.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)?.[1]||'';
 const a=heading.match(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
 const url=a&&eventUrl(a[1]),title=a&&textOf(a[2]),start=c.match(/<time\b[^>]*datetime="([^"]+)"/)?.[1];
 if(!url||!title||title.length>300||!validStart(start))return {hold:'Friends of Noise card title, URL or Pacific time cannot be verified',title,url};
 const venue=textOf(c).match(/Venue:\s*(.+?)\s*Organized By:/i)?.[1]?.trim();
 if(!venue)return {hold:'Friends of Noise card venue cannot be verified',title,url,date:start.slice(0,10)};
 if(seen.has(url))return {hold:'Duplicate Off Beat event permalink',title,url};seen.add(url);
 return {title,fullUrl:url,startDate:start,venue:/^The Off Beat$/i.test(venue)?VENUE:venue,timeEvidence:'Venue-owned calendar publishes an explicit Pacific starting time; confirm show versus doors on the event detail.',description:'Venue-listed event; format and style require event-specific evidence.'};
 });
}
function parseDetail(html,card){
 const fail=hold=>({hold,title:card.title,url:card.fullUrl,date:card.startDate?.slice(0,10),venue:card.venue});
 const schema=eventSchema(html),text=textOf(html),heading=textOf(String(html).match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]);
 if(!schema||!eventUrl(card.fullUrl))return fail('Missing original Off Beat event schema or URL');
 if(/cancel|postpon|resched|moved/i.test(String(schema.eventStatus)))return fail('Official status requires cancellation/reschedule review');
 if(schema.eventStatus!=='https://schema.org/EventScheduled')return fail('Missing explicit scheduled event status');
 if(textOf(schema.name)!==card.title||heading!==card.title||localTime(schema.startDate)!==card.startDate)return fail('Event title or start time disagrees with official roster');
 let location;
 if(card.venue===VENUE){
  if(schema.location?.name!=='Friends of Noise / The Off Beat'||schema.location?.address!=='Portland, OR'||!/\b8440\s+N\s+Interstate\s+Ave\b/i.test(text))return fail('Official event venue/address does not match The Off Beat');
  location={venue:VENUE,address:"8440 N Interstate Ave, Portland, OR 97217",neighborhood:"Kenton"};
 }else{
  if(venueKey(schema.location?.name)!==venueKey(card.venue))return fail('Original roster and event detail disagree on venue');
  const address=schema.location?.address;
  location=resolveLocation({name:card.venue,city:typeof address==="string"&&/^Portland,\s*OR$/i.test(address)?"Portland":address?.addressLocality,state:typeof address==="string"&&/^Portland,\s*OR$/i.test(address)?"OR":address?.addressRegion,street:address?.streetAddress,postalCode:address?.postalCode});
  if(!location)return fail('Original event location not verified inside Portland');
 }
 const show=text.match(/(\d{1,2}(?::\d\d)?)\s+Show\b/i);
 // Source prose prints e.g. "6:30 Doors 7:00 Show"; the dated schema
 // independently establishes AM/PM. Require the printed clock to agree.
 const clockAgrees=!!show&&Number(show[1].split(':')[0])===((Number(card.startDate.slice(11,13))+11)%12+1)&&Number(show[1].split(':')[1]||0)===Number(card.startDate.slice(14,16));
 // Only a separately printed AM/PM doors label from the event details can
 // supply the doors clock; an unlabeled clock cannot be substituted.
 const date=card.startDate.slice(0,10),[year,month,day]=date.split('-').map(Number);
 const doorLabel=text.match(/\bDoors\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
 let doorsDate;
 if(clockAgrees&&doorLabel){const h=Number(doorLabel[1]),m=Number(doorLabel[2]||0);
  if(h>=1&&h<=12&&m<60){const clock=String(h%12+(doorLabel[3].toLowerCase()==='pm'?12:0)).padStart(2,'0')+':'+String(m).padStart(2,'0');
   const door=wallToPacific(year,month,day,clock);if(door&&Date.parse(door)<=Date.parse(card.startDate))doorsDate=door;}
 }
 // Capture only an explicit, unambiguous advertised advance/door pair from
 // the verified Off Beat event detail. Do not treat the checkout total as the
 // advertised cover or infer availability from a price.
 const coverPairs=[...text.matchAll(/\$(\d{1,3}(?:\.\d{2})?)\s*(?:ADV|advance)\s*\/\s*\$(\d{1,3}(?:\.\d{2})?)\s*(?:DOS|door)\b/gi)];
 const uniquePairs=[...new Set(coverPairs.map(m=>m[1]+"|"+m[2]))];
 const sourcePrice=card.venue===VENUE&&clockAgrees&&uniquePairs.length===1&&
  Number(coverPairs[0][1])>0&&Number(coverPairs[0][2])>=Number(coverPairs[0][1])?
  "$"+coverPairs[0][1]+" advance / $"+coverPairs[0][2]+" door":undefined;
 const sourceAge=/\bAges\s+All Ages\s+Price\b/i.test(text)?'All ages':/\bAges\s+21\+\s+Price\b/i.test(text)?'21+':undefined;
 const slug=new URL(card.fullUrl).pathname.split('/').pop();
 const ticketLinks=[...String(html).matchAll(/href="(https:\/\/app\.opendate\.io\/e\/[^"<>]+)"/g)].map(m=>m[1]);
 if(!ticketLinks.some(raw=>{try{const u=new URL(raw.replace(/&amp;/g,'&'));return u.hostname==='app.opendate.io'&&u.pathname==='/e/'+slug&&!u.username&&!u.password;}catch{return false;}}))return fail('Missing matching organizer ticket permalink');
 let artwork=null;const raw=Array.isArray(schema.image)?schema.image[0]:schema.image;
 try{const u=new URL(raw),id=slug.match(/-(\d+)$/)[1].padStart(9,'0').match(/.{3}/g).join('/');
 if(u.protocol==='https:'&&u.hostname==='s3.amazonaws.com'&&!u.username&&!u.password&&!u.port&&u.pathname.startsWith('/opendate-aws-assets/confirms/website_event_images/'+id+'/compressed/')&&/\.(?:jpg|jpeg|png|webp)$/i.test(u.pathname))artwork={url:u.href,sourceUrl:card.fullUrl,origin:'official-event-page',credit:'Friends of Noise / The Off Beat — source-provided event image',usageApproved:null};
 }catch{}
 return {...card,...location,sourceEventType:schema['@type'],sourceVerifiedMusic:schema['@type']==='MusicEvent',verifiedOriginalShowTime:clockAgrees,...(clockAgrees?{doorsDate,sourceAge,sourcePrice}:{}),
 // Roster, detail, status, location and ticket identity already agree. Stage a
 // review-only date without a clock; never expose a disputed show/doors time.
 ...(clockAgrees?{}:{startDate:undefined,sourceDateOnly:true,dateOnly:card.startDate.slice(0,10)}),
 timeEvidence:clockAgrees?'Official event schema and source description agree on the dated Pacific performance time; doors are separate.':'Original roster, detail and ticket identity confirm the date; printed performance clock is missing or contradictory. Start time unconfirmed.',
 description:clockAgrees?text.slice(text.indexOf('When'),text.indexOf('Ticketing needs JavaScript')>0?text.indexOf('Ticketing needs JavaScript'):undefined).slice(0,1200):'Check original organizer listing for confirmed doors and performance time.',...(artwork?{artwork}:{})};
}
async function request(url,depth=0){
 const u=new URL(url);
 if(depth>2||u.origin!==CALENDAR_URL.slice(0,-1)||u.username||u.password||u.search||u.hash||(u.pathname!=='/'&&!eventUrl(url)))throw Error('Unapproved Off Beat calendar URL');
 const response=await fetch(u,{signal:AbortSignal.timeout(18000),redirect:'manual',headers:{Accept:'text/html','User-Agent':'SHOWS-event-review/0.1'}});
 if([301,302,307,308].includes(response.status)){
 const next=new URL(response.headers.get('location'),u);
 if(next.origin!==u.origin||next.pathname.replace(/\/$/,'')!==u.pathname.replace(/\/$/,''))throw Error('Off Beat redirect changed event identity');
 return request(next.href,depth+1);
 }
 if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))throw Error('Off Beat calendar HTTP '+response.status);
 const body=await response.text();if(body.length>1800000)throw Error('Off Beat calendar document too large');return body;
}
async function fetchEvents(source){
 if(source.url!==CALENDAR_URL||source.baseUrl!==CALENDAR_URL.slice(0,-1))throw Error('Unapproved Off Beat source configuration');
 const cards=parseRoster(await request(CALENDAR_URL)),out=[];let restricted=false;
 for(const card of cards){
  if(card.hold){out.push(card);continue;}
  if(restricted){out.push({hold:"Remaining detail pages not requested after access restriction",title:card.title,url:card.fullUrl});continue;}
  try{out.push(parseDetail(await request(card.fullUrl),card));}
  catch(e){if(/HTTP (?:401|403|429)\b/.test(e.message))restricted=true;
   out.push({hold:"Official Off Beat detail unavailable: "+e.message,title:card.title,url:card.fullUrl});}
 }
 if(!out.some(x=>x.startDate||x.sourceDateOnly))throw Error("No verified Off Beat detail records");
 if(out.some(x=>x.hold))out.partialError="Off Beat original detail coverage incomplete; inspect held records";
 return out;
}
module.exports={CALENDAR_URL,VENUE,textOf,eventUrl,validStart,parseRoster,parseDetail,fetchEvents};
