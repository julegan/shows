"use strict";
const assert=require("node:assert/strict");
const {parse,report,collect}=require("../scripts/high-limit-flyer-leads");
const id="evt_0123456789abcdefabcd", ticket="https://aftontickets.com/event/buyticket/qpxvngm19e", flyer="https://cdn2.aftontickets.com/event_images/29620_701x397.76761794712041.jpg";
const card='<article id="event-'+id+'" class="bill-entry"><time class="bill-start" dateTime="2026-12-29T01:30:00.000Z">5:30 PM</time><a href="'+ticket+'">Tickets</a><a href="/portland/venue/high-limit-room-1hiab46">High Limit Room</a></article>';
const payload={event_id:id,venue:{venue_id:"ven_high_limit_room_portland"},source_url:ticket,source_event_id:"qpxvngm19e",image_url:flyer};
const html=(c=card,p=payload)=>c+"<script>"+JSON.stringify(p).replace(/"/g,'\\"')+"</script>";
const result=parse(html());
assert.equal(result.complete,false);
assert.deepEqual(result.rows,[{date:"2026-12-28",ticket,flyer,publishable:false}]);
assert.throws(()=>parse(html(card,{...payload,image_url:flyer+"?redirect=x"})));
assert.throws(()=>parse(html(card,{...payload,source_event_id:"wrong"})));
assert.throws(()=>parse(html(card,{...payload,venue:{venue_id:"other"}})));
assert.throws(()=>parse(html(card.replace("High Limit Room</a>","Other Room</a>"))));
assert.throws(()=>parse(html(card+card)));
assert.throws(()=>parse("Access denied"));
assert.throws(()=>parse("x".repeat(512001)));
assert.match(report(null,new Error("challenge")),/Inventory unknown/);
assert.match(report(result),/unverified secondary leads/);
(async()=>{
 const r=await collect(async(u,options)=>{assert.equal(u,"https://indiedatebook.com/portland/venue/high-limit-room-1hiab46");assert.equal(options.redirect,"error");return new Response(html(),{headers:{"content-type":"text/html"}});});
 assert.equal(r.rows.length,1);
 await assert.rejects(collect(async()=>new Response("challenge",{status:403})));
 console.log("PASS — bounded visible-card/provider pairing, local date, mismatch, challenge and no-publication safeguards");
})().catch(e=>{console.error(e);process.exitCode=1;});


// A fetched secondary lead is never an addition or artwork authority.
// Match the exact original ticket/date/room while retaining multiple dated
// occurrences using one ticket (e.g. a two-day festival) and status holds.
{
 const {reconcile}=require("../scripts/high-limit-flyer-leads");
 const event={id:"exact",venue:"High Limit Room",url:ticket,startsAt:"2026-12-28T17:30:00-08:00",artwork:{url:flyer}};
 const day2={...event,id:"second-day",startsAt:"2026-12-29T14:00:00-08:00"};
 const check=(events,label)=>{const r=reconcile(result,events);assert.equal(r.rows[0].review,label);assert(!r.complete);assert(!r.rows[0].publishable);return r;};
 assert.equal(check([event],"known-ticket-and-artwork").rows[0].eventId,"exact");
 assert.deepEqual(check([event,day2],"known-ticket-and-artwork").rows[0].otherDates,["2026-12-29"]);
 assert.equal(check([day2],"date-conflict").rows[0].eventId,null);
 check([event,{...event,id:"duplicate"}],"ambiguous-exact-match");
 check([{...event,venue:"Other Room"}],"room-conflict");
 check([{...event,statusReview:"Status held"}],"status-hold");
 check([{...event,eventStatus:"EventCancelled"}],"status-hold");
 check([{...event,artwork:null}],"artwork-missing");
 check([{...event,artwork:{url:flyer+"-other"}}],"artwork-different");
 check([],"unmatched-ticket");
 check([{...event,url:"https://example.org/organizer",sources:[{kind:"official-ticketing",url:ticket}]}],"known-ticket-and-artwork");
 check([{...event,url:"https://example.org/organizer",sources:[{kind:"supporting-reference",url:ticket}]}],"unmatched-ticket");
 assert.match(report(check([event],"known-ticket-and-artwork")),/exact ticket and local date/);
 assert.throws(()=>reconcile(result,null),/snapshot unavailable/);
 console.log("PASS — High Limit review triage, date/room conflicts, multi-day tickets, status and artwork holds");
}
