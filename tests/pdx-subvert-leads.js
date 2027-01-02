"use strict";
const assert=require("node:assert/strict");
const s=require("../scripts/pdx-subvert-leads.js");
const now=new Date("2026-11-02T20:00:00Z");
function show(id,patch={}){
 return {id,imageUrl:"https://res.cloudinary.com/gksbz5nt/image/upload/v1790792382/subvert/gf76lswgfuohtgiloird.jpg",
  dateOfShow:"$D2026-11-07T20:00:00.000Z",isAllAges:true,
  bands:["Habak (San Diego)","Frenzy","Malakili"],location:"Black Water",cost:"15",
  other:"",notes:"",hasPreSale:false,preSaleUrl:null,isCancelled:false,...patch};
}
const id1="6abd5377faf2348b784a3aa6",id2="6ae4ef430441523ee4daa958",id3="6ad43f9dc3233ca8b8885264";
const sourceRows=[
 show(id1),
 show(id2,{dateOfShow:"$D2026-11-14T02:00:00.000Z",bands:["Huge Prick","Jab","Festering Estate","Zero Sanity"],location:"Ask A Idiot",notes:"Assuming its all ages"}),
 show(id3,{dateOfShow:"$D2026-11-14T19:00:00.000Z",bands:["Record Fair! + DJ sets"],location:"Black Water"})
];
const fragment="m:R[1,{\"children\":["+sourceRows.map(x=>'["$","$L1b","'+x.id+'",{"show":'+JSON.stringify(x)+'}]').join(",")+"]}]";
const page='<html><head></head><body>'+("realistic public RSC ".repeat(80))+
 '<script>self.__next_f.push([1,'+JSON.stringify(fragment)+'])</script>'+
 '<script>self.__next_f.push([1,'+JSON.stringify("some other app resources")+'])</script></body></html>';
assert.equal(s.getFlight(page).length,2);
assert.equal(s.extractRecords(page).length,3);
assert.equal(s.extractRecords(page.replace("</body>",'<script>self.__next_f.push([1,'+JSON.stringify(fragment)+'])</script></body>')).length,3,"Duplicate embedded records must be deduplicated by original id");
const found=s.parse(page,now);
assert.equal(found.total,3);
assert.equal(found.records[0].displayedClock,"12:00");
assert.equal(found.records[0].date,"2026-11-07");
assert.equal(found.records[0].flyerReference,sourceRows[0].imageUrl);
assert.equal(found.records[0].publishable,false);
assert.equal(found.records[0].hold,null);
assert.match(found.records[0].timeEvidence,/not independently confirmed/);
assert.match(found.records[1].hold,/explicit uncertainty/);
assert.match(found.records[2].hold,/Mixed record fair/);
assert.equal(found.records[1].localStartsAt,"2026-11-13T18:00:00-08:00","An early UTC hour can fall on the prior Portland evening");
assert.match(found.records[1].notes,/Assuming/);
assert(s.status(show(id1,{isCancelled:true}),now).hold.includes("canceled"));
assert.match(s.status(show(id1,{dateOfShow:"$D2026-11-31T20:00:00.000Z"}),now).hold,/Invalid/);
assert.match(s.status(show(id1,{dateOfShow:"$D2026-11-07T20:00:00.000Z",location:""}),now).hold,/missing/);
assert.match(s.status(show(id1,{dateOfShow:"$D2026-11-07T14:00:00.000Z"}),now).hold,/pre-8AM/);
assert.match(s.status(show(id1,{dateOfShow:"$D2026-11-07T14:60:00.000Z"}),now).hold,/Invalid/);
assert.equal(s.status(show(id1,{dateOfShow:"$D2027-04-02T02:00:00.000Z"}),now).localStartsAt,"2027-04-01T19:00:00-07:00");
assert.equal(s.status(show(id1,{imageUrl:"https://evil.example/flyer.png"}),now).flyerReference,null);
assert.match(s.report(found,null),/0 automatically approved/);
assert.match(s.report(found,null),/reuse rights unverified/i);
assert.match(s.report(found,null),/Original source flyer for manual review/);
assert.match(s.report(found,null),/res\.cloudinary\.com/);
const linked=s.matchBlackWaterFlyers(found.records,[
 {id:"fixture-blackwater-show",title:"Habak / Malakili / Frenzy",venue:"Black Water",startsAt:"2026-11-07T00:00:00-08:00"},
 {id:"wrong-venue",title:"Habak / Malakili",venue:"Twilight Cafe and Bar",startsAt:"2026-11-07T20:00:00-08:00"}
]);
assert.deepEqual(linked.map(x=>x.event.id),["fixture-blackwater-show"],"Original source flyer matches a uniquely identified Black Water bill, not merely a date or scene");
assert.match(s.report(found,null,linked),/fixture-blackwater-show/);
assert.deepEqual(s.matchBlackWaterFlyers(found.records,[...linked.map(x=>x.event),{id:"conflict",title:"Habak / Malakili",venue:"Black Water",startsAt:"2026-11-07T00:00:00-08:00"}]),[],"Ambiguous same-day matches cannot propose art");
assert.deepEqual(s.matchBlackWaterFlyers(found.records,[{...linked[0].event,artwork:{url:"https://example.org/existing.png"}}]),[],"Never overwrite existing art");

assert.match(s.report(null,"HTTP 403"),/Source hold/);
assert.throws(()=>s.parse("broken source",now),/HTML missing/);
assert.throws(()=>s.parse("<html>"+(" ".repeat(1500))+"</html>",now),/Next.js/);
assert.throws(()=>s.parse(page.replace("6abd5377faf2348b784a3aa6","BAD_ID").replace("6abd5377faf2348b784a3aa6","BAD_ID"),now),/no stable id/);
(async()=>{
 const request=async url=>{assert.equal(url,s.SOURCE);return {ok:true,status:200,headers:{get:()=>"text/html"},
  body:new ReadableStream({start(ctrl){ctrl.enqueue(new TextEncoder().encode(page));ctrl.close();}})};};
 assert.equal((await s.fetchLeads({request,now})).records.length,3);
 await assert.rejects(s.fetchLeads({request:async()=>({ok:false,status:403,headers:{get:()=>"text/html"}}),now}),/HTTP 403/);
 console.log("PASS — PDX SUBVERT direct RSC records, Portland dates, source holds, flyer evidence and fetch failure");
})().catch(e=>{console.error(e);process.exitCode=1});

const hlRows=[
 {id:"past",venue:"High Limit Room",date:"2026-12-09",bands:["Band A","Band B"]},
 {id:"p0",venue:"The High Limit Room",date:"2026-12-10",bands:["Band A","Band B"]},
 {id:"late",venue:"High Limit Room",date:"2026-12-11",bands:["Late Show"],hold:"Verify time"},
 {id:"p1",venue:"HLR",date:"2026-12-12",bands:["Other Band","Other Support"]},
 {id:"p2",venue:"High Limit Room",date:"2026-12-17",bands:["Future Bill"]},
 {id:"wrong",venue:"Black Water",date:"2026-12-10",bands:["Band A","Band B"]}
];
const hlBase=[{id:"existing",venue:"High Limit Room",title:"Band A / Band B",startsAt:"2026-12-10T19:00:00-08:00"}];
const hl=s.highLimitWorklist(hlRows,hlBase,"2026-12-10");
assert.deepEqual(hl.map(x=>[x.id,x.priority]),[["p0","P0"],["late","P0"],["p1","P1"],["p2","P2"]]);
assert.equal(hl[0].matchedId,"existing");assert.match(hl[0].disposition,/possible represented/);
assert.equal(hl[1].disposition,"source hold");assert.match(hl[2].disposition,/no same-date/);
assert(hl.every(x=>!x.publishable));assert.match(s.highLimitLines([]).join("\n"),/coverage remains unknown/);
assert.match(s.highLimitLines(null).join("\n"),/unavailable/);
assert.match(s.report(found,null,[],hl),/High Limit Room — integrated date-first lead queue/);
console.log("PASS — High Limit Room scene-source reconciliation and rolling priorities");

const december=new Date("2026-12-14T17:00:00Z");
const sourcePig=show("6af911e3a0c677939de78fad",{
 dateOfShow:"$D2026-12-16T03:00:00.000Z",location:"High Limit Room",bands:["Pig City","FTC","Arsenal Mall"],
 imageUrl:"https://res.cloudinary.com/gksbz5nt/image/upload/v1794707858/subvert/c1bw7ggheqhpffwzhodo.jpg"
});
const pig=s.status(sourcePig,december);
const conflict=s.status(show("6b13468dff81c22f9a654a52",{dateOfShow:"$D2027-01-08T03:00:00.000Z"}),december);
const unknown=s.status(show(id1,{dateOfShow:"$D2027-01-05T02:00:00.000Z"}),december);
const snapshot=events=>"window.SHOWS_DATASET = {};\nwindow.SHOWS_EVENTS = "+JSON.stringify(events)+";\n";
const result=s.reconcile([pig,conflict,unknown],snapshot([]),"2026-12-14");
assert.equal(result.accepted.length,1);
const [candidate]=result.accepted;
assert.equal(candidate.startsAt,"2026-12-15T19:00:00-08:00");
assert.equal(candidate.startTimeKind,"listed");
assert.match(candidate.title,/Ayoko Na/);
assert.deepEqual(candidate.musicStyles,["Hardcore","Punk"]);
assert(!candidate.discovery&&!candidate.artwork,"Use the editorial lane and leave artwork rights for separate review");
assert.deepEqual(result.rows.map(x=>x.disposition),[
 "Proposed in rolling calendar PR",
 "Hold: Submitted Portland date is January 7. The original flyer says January 17, 7 PM doors and 8 PM music. Confirm the date with Black Water before adding.",
 "Needs original flyer or venue confirmation before staging"
]);
assert.equal(s.reconcile([pig],result.output,"2026-12-14").rows[0].disposition,"Already in the approved calendar");
assert.equal(s.reconcile([pig],result.output,"2026-12-14",snapshot([])).rows[0].disposition,"Already proposed by another source");
const changed=s.status({...sourcePig,dateOfShow:"$D2026-12-17T03:00:00.000Z"},december);
assert.match(s.reconcile([changed],snapshot([]),"2026-12-14").rows[0].disposition,/Reviewed submission changed/);
const sameRoom=snapshot([{...candidate,id:"different",title:"Another bill",url:"https://example.org/other"}]);
assert.match(s.reconcile([pig],sameRoom,"2026-12-14").rows[0].disposition,/same venue\/date/);
assert.match(s.reconcile([s.status({...sourcePig,isCancelled:true},december)],snapshot([]),"2026-12-14").rows[0].disposition,/canceled/);
console.log("PASS — corroborated Subvert listings stage once; changed, unverified, canceled and conflicting records stay in review");

const escaped=JSON.stringify(show(id1,{other:'Quote " and backslash \\'}));
const stream='x:{"show":'+escaped+'}';
const boundary=stream.indexOf('\\\"');
assert(boundary>=0);
const pageParts=parts=>'<html>'+(' '.repeat(1200))+parts.map(p=>'<script>self.__next_f.push([1,'+JSON.stringify(p)+'])</script>').join('')+'</html>';
assert.equal(s.extractRecords(pageParts([stream.slice(0,boundary+1),stream.slice(boundary+1)]))[0].other,'Quote " and backslash \\');
assert.equal(s.extractRecords(pageParts([stream.slice(0,4),stream.slice(4,75),stream.slice(75)]))[0].id,id1);
assert.throws(()=>s.extractRecords(pageParts([stream.slice(0,-4)])),/malformed original show object/);
assert.throws(()=>s.extractRecords(pageParts([stream])+'<script>self.__next_f.push([1,"broken</script>'),/malformed serialized Flight chunk/);
assert.throws(()=>s.extractRecords(pageParts([stream,'x:{"show":'+JSON.stringify(show(id1,{cost:"20"}))+'}'])),/conflicting duplicate/);
const original=linked[0].event;
const staged=s.stageBlackWaterArtwork(found.records,snapshot([original]),"2026-11-07");
assert.equal(staged.proposed.length,1);
assert.equal(staged.proposed[0].event.artwork.usageApproved,null);
assert.equal(staged.proposed[0].event.startsAt,original.startsAt);
assert.equal(s.stageBlackWaterArtwork(found.records,staged.output,"2026-11-07").output,staged.output);
assert.equal(s.stageBlackWaterArtwork(found.records,snapshot([original]),"2026-11-08").proposed.length,0);
assert.equal(s.stageBlackWaterArtwork(found.records,snapshot([{...original,statusReview:"Unconfirmed"}]),"2026-11-07").proposed.length,0);
const direct={...original,title:"Unusual spelling",url:found.records[0].flyerReference,sources:[{kind:"organizer",url:found.records[0].flyerReference}]};
assert.equal(s.stageBlackWaterArtwork(found.records,snapshot([direct]),"2026-11-07").proposed.length,1);
assert.equal(s.stageBlackWaterArtwork(found.records,snapshot([{...direct,artwork:{usageApproved:false}}]),"2026-11-07").proposed.length,0);
assert.equal(s.stageBlackWaterArtwork(found.records,snapshot([{...original,title:"Changed pending roster"}]),"2026-11-07",snapshot([original])).proposed.length,0);
console.log("PASS — split Flight records and review-only approved flyer proposals, no-op replay, conflict and rights safeguards");

const correctedGiallo=s.status(show("6b13468dff81c22f9a654a52",{
 dateOfShow:"$D2027-01-18T03:00:00.000Z",location:"Black Water 5115 NE Sandy Blvd",
 bands:["Giallo","Dry Socket","World IHate","Culprit","Chopping Block"],
 imageUrl:"https://res.cloudinary.com/gksbz5nt/image/upload/v1796425272/subvert/osmtkwoeynt4ej5kyhej.jpg"
}),new Date("2027-01-02T16:00:00Z"));
const giallo={id:"giallo",title:"GIALLO (MN) / DRY SOCKET / WORLD I HATE (WI) / CULPRIT / CHOPPING BLOCK (WA)",venue:"Black Water",startsAt:"2027-01-17T00:00:00-08:00"};
assert.equal(s.stageBlackWaterArtwork([correctedGiallo],snapshot([giallo]),"2027-01-02").proposed.length,1);
assert.equal(s.reconcile([correctedGiallo],snapshot([]),"2027-01-02").accepted.length,0,"Resolved stale source-date hold is not permission to stage a new listing");
assert.equal(s.stageBlackWaterArtwork([{...correctedGiallo,localStartsAt:"2027-01-07T19:00:00-08:00"}],snapshot([giallo]),"2027-01-02").proposed.length,0);

assert.equal(s.stageBlackWaterArtwork([{...found.records[0],sourceNotCancelled:false}],snapshot([original]),"2026-11-07").proposed.length,0);
