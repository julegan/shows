"use strict";
// Public secondary index: only recover original provider references for human review.
// Never a trusted source, event proposal, artwork copy or cancellation signal.
const fs = require("node:fs");
const URL = "https://indiedatebook.com/portland/venue/high-limit-room-1hiab46";
const TICKET = /^https:\/\/aftontickets\.com\/event\/buyticket\/([a-z0-9]{10})$/;
const FLYER = /^https:\/\/cdn2\.aftontickets\.com\/event_images\/\d+_701x397\.\d+\.jpg$/;
const LIMIT = 40, MAX_BYTES = 512000;
function parse(html) {
  if (Buffer.byteLength(html) > MAX_BYTES) throw Error("Public index exceeds response bound");
  const cards = [...html.matchAll(/<article id="event-(evt_[a-f0-9]{20})" class="bill-entry">([\s\S]*?)<\/article>/g)];
  if (!cards.length || cards.length > LIMIT) throw Error("No bounded recognizable venue cards; inventory unknown");
  // Public page state supplies the provider image that is not shown in the compact card.
  // Tie each result to its own visible venue card and exact ticket reference.
  const state = html.replace(/\\"/g, '"');
  const out = [], seen = new Set();
  for (const [, id, card] of cards) {
    if (!card.includes('href="/portland/venue/high-limit-room-1hiab46">High Limit Room</a>')) continue;
    const refs = [...new Set([...card.matchAll(/href="([^"]+)"/g)].map(m=>m[1]).filter(x=>TICKET.test(x)))];
    if (refs.length !== 1) continue;
    const ticket = refs[0], providerId = TICKET.exec(ticket)[1];
    // Records can also be followed by other JSON fields; extract only the exact event span.
    const starts = [...state.matchAll(new RegExp('\\{"event_id":"' + id + '"','g'))];
    if (starts.length !== 1) continue;
    const start = starts[0].index, next = state.indexOf('{"event_id":', start+1);
    const span = state.slice(start, Math.min(start+8000,next<0?state.length:next));
    const pattern = /"source_event_id":"([^"]+)"[\s\S]{0,2500}?"image_url":"([^"]+)"/;
    const m = pattern.exec(span);
    if (!m || m[1] !== providerId || !FLYER.test(m[2]) || !span.includes('"source_url":"'+ticket+'"') || !span.includes('"venue_id":"ven_high_limit_room_portland"')) continue;
    if (seen.has(ticket)) throw Error("Duplicate provider ticket reference; review manually");
    const datetime = /<time class="bill-start" dateTime="([^"]+)"/.exec(card)?.[1];
    if (!datetime || !/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(datetime) || !Number.isFinite(Date.parse(datetime))) continue;
    const date = new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(datetime));
    if (!/^20\d{2}-\d{2}-\d{2}$/.test(date)) throw Error("Unexpected local date format");
    seen.add(ticket);
    out.push({date,ticket,flyer:m[2],publishable:false});
  }
  if (!out.length) throw Error("No matching exact original provider references; inventory unknown");
  return {examined:cards.length,rows:out,complete:false};
}
async function collect(request=fetch) {
  const r=await request(URL,{redirect:"error",headers:{Accept:"text/html","User-Agent":"SHOWS-review-only/0.1"},signal:AbortSignal.timeout(10000)});
  if(!r.ok||!String(r.headers.get("content-type")||"").includes("text/html"))throw Error("Public index unavailable HTTP "+r.status);
  const reader=r.body?.getReader(); if(!reader)throw Error("Unreadable response");
  let bytes=0; const chunks=[];
  for(;;){const {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>MAX_BYTES){await reader.cancel();throw Error("Public index exceeds response bound");}chunks.push(Buffer.from(value));}
  return parse(Buffer.concat(chunks).toString("utf8"));
}
// Compare only the exact original Afton ticket and Portland-local date.
// A secondary date disagreement, different room, multiple exact matches or
// known status hold stays visible. A secondary index cannot confirm status,
// complete inventory, or authorize event/artwork changes.
function reconcile(result,events) {
 if (!Array.isArray(events)) throw Error("Canonical event snapshot unavailable; no reconciliation asserted");
 const rows=result.rows.map(lead=>{
  const ticketMatches=events.filter(e=>e.url===lead.ticket||(e.sources||[]).some(s=>s.kind==="official-ticketing"&&s.url===lead.ticket));
  const roomMatches=ticketMatches.filter(e=>e.venue==="High Limit Room");
  const dateMatches=roomMatches.filter(e=>String(e.startsAt||"").slice(0,10)===lead.date);
  const event=dateMatches.length===1?dateMatches[0]:null;
  let review;
  if(ticketMatches.length!==roomMatches.length)review="room-conflict";
  else if(dateMatches.length>1)review="ambiguous-exact-match";
  else if(!event)review=roomMatches.length?"date-conflict":"unmatched-ticket";
  else if(event.statusReview||/cancel|postpon|reschedul|withdrawn|unconfirmed/i.test([event.status,event.eventStatus].join(" ")))review="status-hold";
  else if(!event.artwork?.url)review="artwork-missing";
  else if(event.artwork?.url!==lead.flyer)review="artwork-different";
  else review="known-ticket-and-artwork";
  return {...lead,review,eventId:event?.id||null,otherDates:[...new Set(roomMatches.map(e=>String(e.startsAt||"").slice(0,10)).filter(x=>x!==lead.date))].sort(),publishable:false};
 });
 const counts={};
 for(const row of rows)counts[row.review]=(counts[row.review]||0)+1;
 return {...result,rows,counts,complete:false};
}
function report(result,error) {
 const lines=["# High Limit Room — original provider reference recovery","","Secondary public index, first visible page only. Dates are unverified secondary leads. Open the original flyer/ticket and confirm event, venue, date, bill and status before proposing anything. No image retrieval, auto-publishing or inference of cancellation.",""];
 if(error)return [...lines,"Source hold: public index or canonical comparison unavailable. Inventory unknown.",""].join("\n");
 lines.push(result.examined+" visible cards; "+result.rows.length+" exact original ticket/flyer pairs; full inventory unknown.","");
 if(result.counts){
  lines.push("Canonical comparison (exact ticket and local date; not confirmation of current status): "+Object.entries(result.counts).map(([k,n])=>n+" "+k).join("; ")+".","","| Lead date | Original ticket | Original artwork | Review | Canonical occurrence |","|---|---|---|---|---|");
  for(const x of [...result.rows].sort((a,b)=>a.date.localeCompare(b.date)||a.ticket.localeCompare(b.ticket))){
   lines.push("| "+x.date+" | [Ticket]("+x.ticket+") | [Artwork]("+x.flyer+") | "+x.review+" | "+(x.eventId||"—")+(x.otherDates.length?"; same ticket on "+x.otherDates.join(", "):"")+" |");
  }
 }else{
  lines.push("| Lead date | Original ticket | Original artwork |","|---|---|---|");
  for(const x of result.rows)lines.push("| "+x.date+" | [Ticket]("+x.ticket+") | [Artwork]("+x.flyer+") |");
 }
 return lines.join("\n")+"\n";
}
if(require.main===module) (async()=>{let result,error;try{
 const collected=await collect();
 const {parseFile}=require("./discover-events");
 const {events}=parseFile(fs.readFileSync("events.js","utf8"));
 result=reconcile(collected,events);
}catch(e){error=e;console.warn("High Limit flyer reference source hold:",e.message);}
fs.writeFileSync("discovery/high-limit-flyer-leads-review.md",report(result,error));})();
module.exports={parse,collect,report,reconcile};

