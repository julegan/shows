"use strict";
const assert=require("node:assert/strict");
const {parseRealm,parseOcc,parseSos,eventUrl,fetchEvents}=require("../scripts/scene-calendar-importers");
const {extract,reconcile}=require("../scripts/discover-events");
const sources=require("../discovery/sources.json").sources;
const now=new Date("2026-12-15T01:00:00Z");
const realm=sources.find(s=>s.id==="realm-pdx");
const occ=sources.find(s=>s.id==="oregon-convention-center");
const row={name:"Example (DJ SET)",start:"2027-02-05",end:"2027-02-06",shortUrl:"https://realmpdx.com/example/"};
const html=`<div class="ue-event-list-item elementor-repeater-item-c0ffee1"><div class="ue-event-list-item-details-attributes-location"><div>SYNTH POP, DREAM POP</div></div></div>
<script>window.realmEventDesk = ${JSON.stringify({rows:{c0ffee1:row,b0b:{...row,name:"Not in the visible roster"}}})};</script>`;
const rows=parseRealm(html);
assert.deepEqual(rows.map(r=>r.dateOnly),["2027-02-05","2027-02-06"]);
assert.equal(rows[0].sourceFormat,"dj");
assert(rows[0].tags.includes("SYNTH POP"));
const realmBills=rows.map(r=>extract(r,realm,now));
assert.equal(realmBills[0].event.eventFormat,"dj");
assert.equal(realmBills[0].event.startTimeKind,"date-only");
assert.equal(reconcile([realmBills[0].event],realmBills).accepted.length,1);
assert.equal(reconcile([{...realmBills[0].event,startsAt:"2027-01-18T19:00:00-08:00"}],realmBills).held.length,2,
 "A date outside the current published span stays in reschedule review");
assert.throws(()=>parseRealm("<h1>Unavailable</h1>"),/metadata/);
assert.equal(eventUrl("https://example.com/example/","realm-calendar"),null);
assert.equal(eventUrl("https://realmpdx.com/go?to=anything","realm-calendar"),null);
const venueFeed=`<rss><channel><title>calendar of events</title>
<item><title>World Oddities Expo</title><link>https://www.oregoncc.org/attend/events/2027/01/world-oddities-expo</link>
<description>&lt;time datetime="2027-01-23T06:00:00-08:00"&gt;6 AM&lt;/time&gt;&lt;time datetime="2027-01-24T23:59:00-08:00"&gt;11:59 PM&lt;/time&gt;</description></item>
<item><title>Trade conference</title><link>https://www.oregoncc.org/attend/events/2027/01/conference</link></item>
</channel></rss>`;
const expo=parseOcc(venueFeed).map(r=>extract(r,occ,now));
assert.deepEqual(expo.map(x=>x.event.startsAt.slice(0,10)),["2027-01-23","2027-01-24"]);
assert(expo.every(x=>x.event.category==="Markets"&&x.event.startTimeKind==="date-only"));
assert.equal(reconcile([],expo).accepted.length,2);
assert.equal(reconcile(expo.map(x=>x.event),expo).accepted.length,0);
assert.match(parseOcc(venueFeed.replace("2027-01-24","2027-02-24"))[0].hold,/date span/);
const portland={title:"An original show",fullUrl:"/booking/2027/1/28/portland-show",startDate:Date.parse("2027-01-29T03:00:00Z"),
 location:{addressTitle:"HIGH LIMIT ROOM",addressLine1:"720 SE Hawthorne Blvd",addressLine2:"Portland, OR, 97214"}};
const payload={collection:{urlId:"booking",typeName:"events",fullUrl:"/"},upcoming:[portland,
 {...portland,location:{...portland.location,addressLine2:"Portland, ME"}},
 {...portland,location:{...portland.location,addressTitle:"TBA"}}]};
const sos=parseSos(payload);
assert.equal(sos.length,2);
assert.equal(sos[0].venue,"High Limit Room");
assert(sos[1].hold);
assert.deepEqual(parseSos({...payload,upcoming:[]}),[]);
(async()=>{
 await assert.rejects(fetchEvents({...realm,url:"https://example.com/"}),/Unapproved/);
 await assert.rejects(fetchEvents(realm,async()=>new Response("forbidden",{status:403})),/HTTP 403/);
 console.log("PASS — original REALM, OCC and SOS calendars, explicit dates, venue bounds, two-day dedupe and fetch safeguards");
})().catch(error=>{console.error(error);process.exitCode=1;});
