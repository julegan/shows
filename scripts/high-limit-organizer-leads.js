"use strict";
// Review-only pilot: public organizer posts, never a complete venue calendar.
// No authentication, checkout requests, private data or image downloads.
const fs=require("node:fs");
const path=require("node:path");
const {priorityWindows,priorityFor}=require("./report-tag-coverage");
const DID="did:plc:q7zdy4nukgxl2hy3otgyh7wa";
const URL_BASE="https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed";
const MAX_BYTES=1000000, LIMIT=30;
const clean=v=>String(v||"").replace(/[|<>\r\n]+/g," ").replace(/\s+/g," ").trim().slice(0,260);
function dates(text){
 const result=new Set();
 for(const m of text.matchAll(/\b(20\d{2})-(\d{2})-(\d{2})\b/g)){
  const value=m[0],d=new Date(value+"T12:00:00Z");
  if(Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===value)result.add(value);
 }
 for(const m of text.matchAll(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/g)){
  const value=m[3]+"-"+m[1].padStart(2,"0")+"-"+m[2].padStart(2,"0"),d=new Date(value+"T12:00:00Z");
  if(Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===value)result.add(value);
 }
 const months="january february march april may june july august september october november december".split(" ");
 for(const m of text.matchAll(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(20\d{2})\b/gi)){
  const value=m[3]+"-"+String(months.indexOf(m[1].toLowerCase())+1).padStart(2,"0")+"-"+m[2].padStart(2,"0"),d=new Date(value+"T12:00:00Z");
  if(Number.isFinite(d.valueOf())&&d.toISOString().slice(0,10)===value)result.add(value);
 }
 return [...result];
}
function parse(data,today){
 if(!Array.isArray(data?.feed)||data.feed.length>LIMIT)throw Error("Unexpected public author feed response");
 const windows=priorityWindows(today),seen=new Set(),rows=[];
 for(const entry of data.feed){
  const post=entry?.post,r=post?.record;
  if(entry?.reason||post?.author?.did!==DID||r?.reply||r?.$type!=="app.bsky.feed.post")continue;
  const uri=String(post.uri||""),prefix="at://"+DID+"/app.bsky.feed.post/";
  if(!uri.startsWith(prefix)||!/^[a-zA-Z0-9_-]{1,80}$/.test(uri.slice(prefix.length))||seen.has(uri))continue;
  seen.add(uri);
  // Read only the organizer's authored text and its own flyer alt text.
  // No media retrieval, reposted/quoted third-party contents or attendee data.
  const alt=r.embed?.$type==="app.bsky.embed.images"&&Array.isArray(r.embed.images)?r.embed.images.map(x=>String(x.alt||"")).join(" "):"";
  const text=String(r.text||"")+" "+alt;
  if(!/\b(?:the )?high limit room\b|\b720\s+SE\s+Hawthorne\b/i.test(text))continue;
  if(!/\b(?:show|tickets?|doors|music|goth|dance|DJ[s]?|rave|lineup|benefit|cancel(?:led|ed)?|postponed|rescheduled)\b/i.test(text))continue;
  const ds=dates(text),date=ds.length===1?ds[0]:null;
  if(date&&date<today)continue;
  const hold=/\b(?:cancel(?:led|ed)?|postponed|rescheduled|moved)\b/i.test(text)?"Status/change language — verify current organizer announcement":!date?"Explicit event year/date absent or ambiguous — verify; do not infer from post date":"Review original post for event identity, time semantics, genre and status";
  rows.push({id:uri,date,priority:date?priorityFor(date,windows):null,url:"https://bsky.app/profile/"+DID+"/post/"+uri.slice(prefix.length),excerpt:clean(r.text),flyerText:clean(alt),postedAt:/^20\d{2}-\d{2}-\d{2}T/.test(String(r.createdAt||""))?String(r.createdAt).slice(0,30):null,hold,publishable:false});
 }
 return {rows:rows.sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999")||a.id.localeCompare(b.id)),examined:data.feed.length,cursorPresent:!!data.cursor};
}
async function fetchFeed({request=fetch,today}={}){
 const u=new URL(URL_BASE);u.searchParams.set("actor",DID);u.searchParams.set("limit",String(LIMIT));u.searchParams.set("filter","posts_no_replies");
 const res=await request(u.href,{redirect:"error",headers:{Accept:"application/json","User-Agent":"SHOWS-review-only/0.1"},signal:AbortSignal.timeout(10000)});
 if(!res.ok||!String(res.headers.get("content-type")||"").includes("application/json"))throw Error("Public author feed unavailable HTTP "+res.status);
 const reader=res.body?.getReader();if(!reader)throw Error("Unreadable public author feed");
 const chunks=[];let size=0;
 for(;;){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES){await reader.cancel();throw Error("Public author feed exceeds size bound");}chunks.push(Buffer.from(value));}
 return parse(JSON.parse(Buffer.concat(chunks).toString("utf8")),today);
}
function report(result,error){
 const lines=["# High Limit Room — public organizer announcement pilot","","Feral Kickz public author feed, exact verified account DID. Bounded recent posts only; source inventory and complete venue coverage remain unknown. No automatic publication or image copying.",""];
 if(error)return [...lines,"Source hold: "+clean(error),"No event or cancellation inferred.",""].join("\n");
 lines.push("Examined "+result.examined+" public feed entries; "+result.rows.length+" venue-specific review leads. Additional pages: "+(result.cursorPresent?"not examined":"none indicated")+".","","| Priority | Date | Original organizer post | Review |","|---|---|---|---|");
 for(const x of result.rows)lines.push("| "+(x.priority||"unknown")+" | "+(x.date||"unverified")+" | [Original post]("+x.url+") — "+x.excerpt+(x.flyerText?"; flyer text: "+x.flyerText:"")+(x.postedAt?"; posted: "+x.postedAt:"")+" | "+clean(x.hold)+" |");
 if(!result.rows.length)lines.push("No matching leads in this bounded response; actual venue inventory is unknown.");
 return lines.join("\n")+"\n";
}
// Carry unresolved original announcements across the bounded feed window.
const MAX_HISTORY=500, UNDATED_DAYS=90;
const validDay=v=>typeof v==="string"&&/^20\d{2}-\d{2}-\d{2}$/.test(v)&&dates(v)[0]===v;
function reconcile(previous,result,today){
 if(!validDay(today))throw Error("Invalid observation day");
 if(previous&&(!Array.isArray(previous.rows)||previous.version!==1||previous.rows.length>MAX_HISTORY))throw Error("Invalid prior organizer history");
 const windows=priorityWindows(today),rows=new Map();
 const cutoff=new Date(Date.parse(today+"T12:00:00Z")-UNDATED_DAYS*86400000).toISOString().slice(0,10);
 const prefix="at://"+DID+"/app.bsky.feed.post/";
 function put(row,firstSeen,lastSeen,observation){
  if(typeof row.id!=="string"||!row.id.startsWith(prefix)||!/^[a-zA-Z0-9_-]{1,80}$/.test(row.id.slice(prefix.length))||!validDay(firstSeen)||!validDay(lastSeen)||firstSeen>lastSeen||lastSeen>today)throw Error("Invalid organizer history row");
  if(row.date!==null&&!validDay(row.date))throw Error("Invalid organizer history event date");
  if(row.date?row.date<today:lastSeen<cutoff)return;
  const date=row.date;
  rows.set(row.id,{id:row.id,date,priority:date?priorityFor(date,windows):null,url:"https://bsky.app/profile/"+DID+"/post/"+row.id.slice(prefix.length),excerpt:clean(row.excerpt),flyerText:clean(row.flyerText),postedAt:/^20\d{2}-\d{2}-\d{2}T/.test(String(row.postedAt||""))?String(row.postedAt).slice(0,30):null,hold:clean(row.hold),firstSeen,lastSeen,observation,publishable:false});
 }
 for(const row of previous?.rows||[])put(row,row.firstSeen,row.lastSeen,result?"not_in_current_window":"source_unavailable");
 for(const row of result?.rows||[])put(row,rows.get(row.id)?.firstSeen||today,today,"observed");
 if(rows.size>MAX_HISTORY)throw Error("Organizer history exceeds bound; review retention before proceeding");
 return {version:1,asOf:today,sourceStatus:result?"checked":"source-hold",complete:false,rows:[...rows.values()].sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999")||a.id.localeCompare(b.id))};
}
function historyReport(history){
 const rows=history.rows;
 const lines=["","## Retained original organizer leads","",rows.length+" retained; "+rows.filter(x=>x.observation==="observed").length+" observed in this fetch; "+rows.filter(x=>x.observation!=="observed").length+" carried forward. Prior absence is not cancellation or proof of current status. Undated leads retained for 90 days since last observation; dated past occurrences leave the active queue.","","| Priority | Date | Original post | First / last seen | Observation | Review |","|---|---|---|---|---|---|"];
 for(const x of rows)lines.push("| "+(x.priority||"unknown")+" | "+(x.date||"unverified")+" | [Original post]("+x.url+") — "+x.excerpt+(x.flyerText?"; flyer text: "+x.flyerText:"")+" | "+x.firstSeen+" / "+x.lastSeen+" | "+x.observation+" | "+x.hold+" |");
 return lines.join("\n")+"\n";
}
async function main(){
 const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 let result=null,error=null;try{result=await fetchFeed({today:p.year+"-"+p.month+"-"+p.day});}catch(e){error=e?.message||String(e);}
 let output=report(result,error);
 const historyPath=process.argv[2];
 if(historyPath){
  const previous=fs.existsSync(historyPath)?JSON.parse(fs.readFileSync(historyPath,"utf8")):null;
  const history=reconcile(previous,result,p.year+"-"+p.month+"-"+p.day);
  fs.writeFileSync(historyPath+".next",JSON.stringify(history,null,2)+"\n");
  fs.renameSync(historyPath+".next",historyPath);
  output+=historyReport(history);
 }
 fs.writeFileSync(path.join(__dirname,"../discovery/high-limit-organizer-leads-review.md"),output);
 console.log("High Limit organizer pilot: "+JSON.stringify({status:error?"source-hold":"checked",examined:result?.examined??null,leads:result?.rows.length??null,error:error?clean(error):null,complete:false}));
 // Explicit source hold is an observable outcome, never a zero inventory.
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={DID,URL_BASE,dates,parse,fetchFeed,report,reconcile,historyReport};
