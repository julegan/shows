"use strict";
const assert=require("node:assert/strict");
const doug=require("../scripts/doug-fir-importer");
const {extract,reconcile}=require("../scripts/discover-events");
const source=require("../discovery/sources.json").sources.find(s=>s.id==="doug-fir");
const link=slug=>"https://dougfirlounge.com/event/"+slug+"/doug-fir/portland-oregon/";
const header=m=>"<div class='monthHeader'><span>"+m+"</span></div>";
function card(slug,title,date,time="Doors: 7 pm || Show: 8 pm"){
 const url=link(slug);
 return '<article><a href="'+url+'"><span>'+date+'</span></a><span>Just Announced</span><h3><a href="'+url+'">'+title+'</a></h3><div>'+time+'</div><a href="https://www.etix.com/ticket/p/12345">BUY TICKETS</a><a href="'+url+'">MORE INFO</a></article>';
}
function page(...cards){
 return "<html>"+ ".".repeat(1100)+cards.join("")+'<footer>301 SE Morrison St, Portland, OR 97214</footer></html>';
}
function detail(title,date,time="Doors: 7 pm || Show: 8 pm"){
 return '<h1>'+title+'</h1><img src="https://dougfirlounge.com/wp-content/uploads/2026/12/test.jpg" alt="'+title+'"><div>'+date+'</div><div>'+time+'</div><footer>301 SE Morrison St, Portland, OR 97214</footer>';
}
const rows=doug.parse(page(header("February 2027"),card("band-a","Band A","Sat, Feb 20"),card("band-a-2","Band A","Sun, Feb 21"),card("band-package","Band A 2-SHOW PACKAGE","Sat, Feb 20"),header("June 2027"),card("band-b","Band B","Fri, Jun 04")));
assert.equal(rows.filter(x=>x.startDate).length,3);
assert.equal(rows[2].package,true);
assert.equal(rows[0].startDate,"2027-02-21T04:00:00.000Z");
assert.equal(rows[3].startDate,"2027-06-05T03:00:00.000Z");
assert.equal(doug.verifyDetail(detail("Band A","Saturday, February 20"),rows[0]).artwork.usageApproved,null);
assert.match(doug.verifyDetail(detail("Band A","Sunday, February 21"),rows[0]).hold,/differs/);
assert.match(doug.verifyDetail(detail("Band A","Saturday, February 20","Doors: 7 pm || Show: 9 pm"),rows[0]).hold,/differs/);
const scheduled=detail("Band A","Saturday, February 20");
const biography="<p>They met at school, and in 2018, they moved to Portland.</p>";
assert.equal(doug.verifyDetail(scheduled+biography,rows[0]).startDate,rows[0].startDate);
for(const notice of ["Moved to a new room","This show is cancelled","Postponed","Rescheduled",
 "In 2018, the show moved to another venue.","In 2027, they moved to a different venue."]){
 assert.ok(doug.verifyDetail(scheduled+biography+"<p>"+notice+"</p>",rows[0]).hold,notice);
}
assert.equal(doug.eventUrl("https://example.com/event/band-a/doug-fir/portland-oregon/"),null);
assert.equal(doug.eventUrl(link("band-a").replace("/doug-fir/","/jack-pine-room/")),null);
assert.throws(()=>doug.parse(page(header("February 2027"),card("band","Band","Fri, Feb 20"))),/No individually verified/);
assert.throws(()=>doug.parse(page(header("February 2027"),card("band","Band","Sat, Feb 20","Doors: 7 pm"))),/No individually verified/);
assert.throws(()=>doug.parse(page(header("February 2027"),card("band","Band","Sat, Feb 20")).replace("301 SE Morrison","830 E Burnside")),/address/);
const records=rows.filter(x=>x.startDate).map(r=>extract(r,source,new Date("2026-12-05T12:00:00-08:00")));
assert.equal(records[0].event.address,"301 SE Morrison St, Portland, OR 97214");
assert.equal(reconcile([],records).accepted.length,3);
assert.equal(reconcile([records[0].event],[records[0]]).skipped.length,1);
console.log("PASS — Doug Fir linked dates, original details, packages, show time and artwork evidence");
