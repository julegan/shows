"use strict";
const assert=require("node:assert/strict");
const {ACCOUNT_ID,ENDPOINT,QUERY,primaryTicketUrl,toEvent,parsePage,fetchCoffinEvents}=require("../scripts/coffin-venuepilot");
assert.equal(ACCOUNT_ID,3434,"Only official Coffin public account is queried");
assert.equal(ENDPOINT,"https://public.api.venuepilot.com/graphql");
assert(QUERY.includes("startTime")&&QUERY.includes("doorTime")&&QUERY.includes("canceled"),"Include official status and showtime evidence");
const ticket="https://tickets.venuepilot.com/e/soft-vein-2026-11-07-the-coffin-portland-7e7bbb";
assert.equal(primaryTicketUrl(ticket+"?direct=true"),ticket);
assert.equal(primaryTicketUrl("https://evil.example/e/soft-vein-2026-11-07-the-coffin-portland-7e7bbb"),null);
assert.equal(primaryTicketUrl("http://tickets.venuepilot.com/e/soft-vein-2026-11-07-the-coffin-portland-7e7bbb"),null);
const raw={id:123,slug:"soft-vein-2026-11-07-the-coffin-portland-7e7bbb",name:"Soft Vein + Modele + Chalice Sect",
 startTime:"2026-11-08T04:30:00Z",doorTime:"2026-11-08T04:00:00Z",canceled:false,ticketsUrl:ticket,
 venue:{name:"The Coffin",street1:"421 SE Grand Ave",city:"Portland",state:"OR",timezone:"America/Los_Angeles"},
 images:[{name:"Official Soft Vein event flyer",highlighted:true,variants:[{variant:"large",src:"https://s3.amazonaws.com/files.venuepilot.com/events/soft-vein.jpg"}]}]};
const e=toEvent(raw);
assert.equal(e.title,"Soft Vein + Modele + Chalice Sect");
assert.equal(e.venue,"The Coffin Club");
assert.equal(e.startDate,"2026-11-08T04:30:00Z");
assert.equal(e.artwork?.usageApproved,null);
assert.equal(e.artwork?.sourceUrl,ticket);
assert.match(toEvent({...raw,canceled:true}).hold,/canceled/);
assert.match(toEvent({...raw,venue:{...raw.venue,name:"Unknown Lounge"}}).hold,/identity/);
assert.match(toEvent({...raw,venue:{...raw.venue,city:"Seattle"}}).hold,/identity/);
assert.match(toEvent({...raw,venue:{...raw.venue,street1:"500 Wrong Street"}}).hold,/identity/);
assert.match(toEvent({...raw,venue:{...raw.venue,timezone:"America/New_York"}}).hold,/timezone/);
assert.match(toEvent({...raw,startTime:"2026-11-08T03:00:00Z"}).hold,/before its published door/);
assert.match(toEvent({...raw,startTime:null}).hold,/start time/);
assert.match(toEvent({...raw,ticketsUrl:"https://other-tickets.example/e/wrong"}).hold,/ticket URL/);
assert.throws(()=>parsePage({data:{events:{nodes:[],pageInfo:{}}}}),/schema changed/);
assert.throws(()=>parsePage({errors:[{message:"denied"}]}),/valid events connection/);
(async()=>{
 const calls=[],appId="a".repeat(64);
 const request=async(url,opts)=>{
  assert.equal(url,ENDPOINT);assert.equal(opts.headers["x-vp-app-id"],appId);
  const body=JSON.parse(opts.body);assert.deepEqual(body.variables.filter,{accountIds:[3434],startDate:"2026-10-21"});
  calls.push(body.variables.after);
  return {ok:true,status:200,json:async()=>({data:{events:{nodes:[{...raw,id:calls.length,ticketsUrl:ticket+(calls.length===2?"-alt":"")}],
   pageInfo:{hasNextPage:calls.length===1,endCursor:calls.length===1?"next":null}}}})};
 };
 const events=await fetchCoffinEvents({appId,request,startDate:"2026-10-21"});
 assert.deepEqual(calls,[null,"next"]);assert.equal(events.length,2);
 await assert.rejects(fetchCoffinEvents({appId:"not-an-app-id",request}),/missing or invalid/);
 await assert.rejects(fetchCoffinEvents({appId,request:async()=>({ok:false,status:500}),startDate:"2026-10-21"}),/API HTTP 500/);
 console.log("PASS — VenuePilot Coffin primary account, pagination, showtime, cancellation, venue identity, artwork and secret isolation");
})().catch(e=>{console.error(e);process.exitCode=1});

// Public event pages can exist without a configured ticket link. Validate
// the exact year, town/room, and official local show or doors clock first.
const {SOURCE_CALENDAR,slugPage,publicPageMatches,publicPageFailure}=require("../scripts/coffin-venuepilot");
const {extract,reconcile}=require("../scripts/discover-events");
const source=require("../discovery/sources.json").sources.find(s=>s.id==="coffin-club");
const trust=require("../discovery/trusted-sources.json");
const unticketed={...raw,id:553,slug:"church-of-sound-2026-12-20-the-coffin-portland-abcdef",name:"Church of Sound & Friends",
 startTime:"2026-12-21T05:00:00Z",doorTime:"2026-12-21T04:30:00Z",ticketsUrl:null,images:[]};
const publicUrl=slugPage(unticketed.slug);
const detail='<add-to-calendar-button data-testid="header-add-to-calendar" name="Church of Sound &amp; Friends" description="Purchase tickets or view event details here: '+publicUrl+'" startDate="2026-12-20" startTime="20:30" timezone="America/Los_Angeles" location="The Coffin, 421 SE Grand Ave, Portland, OR"></add-to-calendar-button><p>No tickets are currently configured for this event</p>';
assert.equal(source.status,"pilot-enabled");
assert.equal(trust.sources.some(s=>s.id===source.id),false);
assert.equal(slugPage("../../bad"),null);
assert.equal(publicPageMatches(detail,unticketed,publicUrl),true);
assert.equal(publicPageMatches(detail.replaceAll('"',"'"),unticketed,publicUrl),true,"HTML attribute quote style does not change evidence");
assert.equal(publicPageMatches(detail.replace('startDate="2026-12-20"','startDate="2026-12-20" STARTDATE="2026-12-21"'),unticketed,publicUrl),false);
assert.equal(publicPageFailure(detail.replace("20:30","19:00"),unticketed,publicUrl),"public clock differs from API start and doors");
assert.equal(publicPageFailure(detail.replace("Portland, OR","Seattle, WA"),unticketed,publicUrl),"public room/address differs");
assert.equal(publicPageFailure("<html>Not found</html>",unticketed,publicUrl),"event-specific calendar control missing");
assert.equal(publicPageMatches(detail.replace("20:30","21:00"),unticketed,publicUrl),true);
assert.equal(publicPageMatches(detail.replace("20:30","19:00"),unticketed,publicUrl),false);
assert.equal(publicPageMatches(detail.replace("2026-12-20","2025-12-20"),unticketed,publicUrl),false);
assert.equal(publicPageMatches(detail.replace("Portland, OR","Seattle, WA"),unticketed,publicUrl),false);
assert.equal(publicPageMatches(detail.replace("Church of Sound","Different Show"),unticketed,publicUrl),false);
assert.equal(publicPageMatches(detail+'<div data-testid="event-canceled">Canceled</div>',unticketed,publicUrl),false);
// Observed server-rendered public hero: the JS calendar control is absent.
const hero='<a data-testid="checkout-breadcrumb-tickets" aria-current="page" href="/e/'+unticketed.slug+'">Tickets</a>'+
 '<div data-testid="event-hero-text"><p>The Coffin presents:</p><div><h2>Church of Sound &amp; Friends</h2>'+
 '<ul><li data-testid="event-hero-chip-date"><span>Sun, Dec 20, 2026</span></li>'+
 '<li data-testid="event-hero-chip-times"><span>8:30 PM Doors, 9:00 PM Show</span></li></ul>'+
 '<address data-testid="event-hero-venue"><span>The Coffin, </span><span>421 SE Grand Ave, Portland, OR</span></address></div></div>';
assert.equal(publicPageFailure(hero,unticketed,publicUrl),null,"The original public hero independently confirms the API when the calendar control is absent");
assert.match(publicPageFailure(hero.replace("9:00 PM Show","9:30 PM Show"),unticketed,publicUrl),/show clock differs/);
assert.match(publicPageFailure(hero.replace("8:30 PM Doors","7:30 PM Doors"),unticketed,publicUrl),/doors clock differs/);
assert.equal(publicPageFailure(hero,{...unticketed,doorTime:null},publicUrl),null,"An exact show clock is sufficient when API does not supply a doors clock");
assert.match(publicPageFailure(hero.replace(", 9:00 PM Show",""),{...unticketed,doorTime:null},publicUrl),/doors clock lacks/);
assert.match(publicPageFailure(hero.replace("Sun, Dec 20, 2026","Sun, Dec 20, 2027"),unticketed,publicUrl),/local date differs/);
assert.match(publicPageFailure(hero.replace("Portland, OR","Seattle, WA"),unticketed,publicUrl),/room\/address/);
assert.match(publicPageFailure(hero.replace("Church of Sound","Another event"),unticketed,publicUrl),/title differs/);
assert.match(publicPageFailure(hero.replace(unticketed.slug,"wrong"),unticketed,publicUrl),/breadcrumb permalink/);
assert.match(publicPageFailure(hero.replace('aria-current="page"','aria-current="step"'),unticketed,publicUrl),/breadcrumb permalink/);
assert.match(publicPageFailure(hero,{...unticketed,venue:{...unticketed.venue,timezone:null}},publicUrl),/timezone unverified/);
assert.match(publicPageFailure(hero+'<div data-testid="event-canceled">Canceled</div>',unticketed,publicUrl),/cancellation/);
assert.match(publicPageFailure(hero.replace('data-testid="event-hero-chip-date"','data-testid="event-hero-chip-date" data-testid="duplicate"'),unticketed,publicUrl),/ambiguous or missing/);
assert.match(publicPageFailure(hero+detail.replace("20:30","19:00"),unticketed,publicUrl),/clock differs/,"Do not use the alternative hero to bypass a contradictory calendar control");

assert.match(toEvent(unticketed).hold,/verify the event-specific/);
assert.equal(toEvent(unticketed).date,"2026-12-20","API date is preserved on a review hold, not treated as published evidence");
assert.match(toEvent({...unticketed,ticketsUrl:"https://example.org/e/invalid"},publicUrl).hold,/Unusable/);

(async()=>{
 const calls=[];
 const request=async()=>({ok:true,json:async()=>({data:{events:{nodes:[
  unticketed,{...unticketed,id:"553"},
  {...unticketed,id:554,slug:"different-2026-12-20-the-coffin-portland-abc"},
  {...unticketed,id:555,slug:"canceled-2026-12-20-the-coffin-portland-abc",canceled:true},
  {...unticketed,id:556,slug:"conflicting-2026-12-20-the-coffin-portland-abc"},
  {...unticketed,id:556,slug:"conflict-2026-12-20-the-coffin-portland-abc",name:"Mismatch"}
 ],pageInfo:{hasNextPage:false}}}})});
 const rows=await fetchCoffinEvents({appId:"b".repeat(64),request,detailRequest:async(url,options)=>{
  calls.push(url);
  assert.deepEqual(Object.keys(options.headers).sort(),["Accept","User-Agent"]);
  assert.equal(options.redirect,"error");
  return {ok:true,text:async()=>detail};
 }});
 assert.equal(rows.length,4);
 assert.equal(calls.length,2,"Only valid, unique no-link rows trigger public page checks");
 assert.equal(rows.find(x=>x.originalEventId==="553")?.fullUrl,publicUrl);
 assert.equal(rows.filter(x=>x.hold).length,3);
 assert(rows.some(x=>/Conflicting records/.test(x.hold||"")));
 assert(rows.some(x=>/did not corroborate.*permalink differs/.test(x.hold||"")));
 const denied=await fetchCoffinEvents({appId:"b".repeat(64),request,detailRequest:async()=>({ok:false,status:403})});
 assert.equal(denied.filter(x=>/HTTP 403/.test(x.hold||"")).length,2,"Access denial is distinguishable from mismatched evidence");
 assert(denied.filter(x=>/HTTP 403/.test(x.hold||"")).every(x=>x.date==="2026-12-20"),"Portland-local source date remains available for date-first review");
 assert.equal(denied.filter(x=>x.startDate).length,0,"An access failure never authorizes an unticketed record");
 const now=new Date("2026-12-16T00:00:00Z");
 const record=extract(rows.find(x=>x.originalEventId==="553"),source,now);
 assert.equal(record.event.sourceEventId,"553");
 assert.equal(record.event.sourceCalendar,SOURCE_CALENDAR);
 assert.equal(record.event.price,"See organizer for current admission");
 assert.equal(record.event.free,null);
 assert.equal(record.event.startsAt.slice(0,16),"2026-12-20T21:00","Do not substitute the earlier doors time");
 assert.equal(reconcile([], [record]).accepted.length,1);
 assert.equal(reconcile([record.event], [record]).skipped.length,1);
 assert.equal(reconcile([{...record.event,startsAt:"2026-12-21T21:00:00-08:00"}],[record]).held.length,1);
 assert.equal(reconcile([{...record.event,sourceEventId:"999"}],[record]).held.length,1);
 console.log("PASS — Coffin Club no-ticket pages, provider IDs, clocks, scope and review staging");
})().catch(e=>{console.error(e);process.exitCode=1;});

// VenuePilot can mark operational calendar cards public, even though they
// are not events. Keep closure handling narrow and hold bare holiday greetings.
assert.match(toEvent({...unticketed,name:"CLOSED for XMAS EVE"}).skip,/closure notice/);
assert.match(toEvent({...unticketed,name:"HAPPY NEW YEAR!",description:"<p>&nbsp;</p>"}).hold,/Holiday greeting/);
assert(toEvent({...raw,name:"Closed Casket"}).fullUrl,"Do not suppress a band or bill with Closed in the name");
assert(toEvent({...raw,name:"HAPPY NEW YEAR!",description:"DJ show, doors at 8"}).fullUrl,
 "Do not conflate real holiday programming with an empty greeting");

// A renamed ticket link on a manually curated bill is not a new show.
const {coffinIdentity,detectPublishedChanges,validatePublished}=require("../scripts/source-change-review");
const current={id:"auto-coffin-current",title:"KRAMPUS NACHT",venue:"The Coffin Club",
 startsAt:"2026-12-18T20:30:00-08:00",startTimeKind:"listed",
 url:"https://tickets.venuepilot.com/e/krampus-nacht-2026-12-18-the-coffin-portland-96812d",
 sourceCalendar:SOURCE_CALENDAR,sourceEventId:"987",discovery:{sourceId:"coffin-club"}};
const previous={id:"manually-curated",title:"Krampus Nacht: Earlier Lineup",venue:current.venue,
 startsAt:current.startsAt,startTimeKind:"show",url:current.url.replace("krampus-nacht","krampus-ball")};
const observation={event:current,sourceId:"coffin-club"};
assert.equal(coffinIdentity(previous),"96812d");
assert.equal(coffinIdentity(observation),"96812d");
assert.equal(coffinIdentity({...previous,venue:"Other Room"}),null);
assert.equal(coffinIdentity({...previous,url:previous.url.replace("tickets.venuepilot.com","example.com")}),null);
assert.equal(coffinIdentity({...previous,url:previous.url+"?unsafe=1"}),null);
assert.equal(coffinIdentity({...previous,url:previous.url.replace("96812d","96812d-extra")}),null);
const renamed=reconcile([previous],[observation]);
assert.equal(renamed.accepted.length,0);
assert.equal(renamed.held.length,1);
assert.match(renamed.held[0].hold,/matches an existing event/);
const opts={today:"2026-12-18"};
assert.equal(detectPublishedChanges([previous],[observation],opts).changes[0].kind,"Original Coffin ticket link changed");
assert.equal(validatePublished([previous],[observation],[],opts).rows[0].status,"changed");
assert.equal(validatePublished([previous],[observation,observation],[],opts).rows[0].status,"ambiguous");
assert.equal(detectPublishedChanges([previous],[observation,observation],opts).changes.length,0);
const corrected={...previous,url:current.url,title:"Krampus Nacht: Current Lineup"};
assert.equal(validatePublished([corrected],[observation],[],opts).rows[0].status,"observed");
assert.equal(detectPublishedChanges([corrected],[observation],opts).changes.length,0);
console.log("PASS — Coffin renamed permalink is linked to existing listing and flagged for review, not added again");
