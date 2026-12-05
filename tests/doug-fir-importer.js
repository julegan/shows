"use strict";
const assert=require("node:assert/strict");
const doug=require("../scripts/doug-fir-importer");
const {extract,reconcile}=require("../scripts/discover-events");
const source=require("../discovery/sources.json").sources.find(s=>s.id==="doug-fir");
const link=slug=>"https://dougfirlounge.com/event/"+slug+"/doug-fir/portland-oregon/";
const header=m=>"<span class='rhp-events-list-separator-month d-flex'><span>"+m+"</span></span>";
function card(slug,title,date,time="Doors: 7 pm || Show: 8 pm"){
 return '<div class="col-12 eventWrapper rhpSingleEvent"><img src="https://dougfirlounge.com/wp-content/uploads/2026/12/test.jpg"><a href="'+link(slug)+'"><h2 class="rhp-event__title--list">'+title+'</h2></a><div id="eventDate">'+date+'</div><span class="rhp-event__time-text--list">'+time+'</span></div>';
}
function page(...cards){
 return "<html>"+ ".".repeat(1100)+'<div class="generalView rhp-mobile-list">'+cards.join("")+'<div class="generalView rhp-desktop-list"></div><footer>301 SE Morrison St, Portland, OR 97214</footer></html>';
}
const rows=doug.parse(page(header("February 2027"),card("band-a","Band A","Sat, Feb 20"),card("band-a-2","Band A","Sun, Feb 21"),card("band-package","Band A 2-SHOW PACKAGE","Sat, Feb 20"),header("June 2027"),card("band-b","Band B","Fri, Jun 04")));
assert.equal(rows.filter(x=>x.startDate).length,3);
assert.equal(rows[2].package,true);
assert.equal(rows[0].startDate,"2027-02-21T04:00:00.000Z");
assert.equal(rows[3].startDate,"2027-06-05T03:00:00.000Z");
assert.equal(rows[0].artwork.usageApproved,null);
assert.equal(doug.eventUrl("https://example.com/event/band-a/doug-fir/portland-oregon/"),null);
assert.equal(doug.eventUrl(link("band-a").replace("/doug-fir/","/jack-pine-room/")),null);
assert.match(doug.single(card("band","Band","Fri, Feb 20"),{month:2,year:2027}).hold,/conflict/);
assert.match(doug.single(card("band","Band","Sat, Feb 20","Doors: 7 pm"),{month:2,year:2027}).hold,/SHOW/);
assert.throws(()=>doug.parse(page(header("February 2027"),card("band","Band","Sat, Feb 20")).replace("301 SE Morrison","830 E Burnside")),/address/);
const records=rows.filter(x=>x.startDate).map(r=>extract(r,source,new Date("2026-12-05T12:00:00-08:00")));
assert.equal(records[0].event.address,"301 SE Morrison St, Portland, OR 97214");
assert.equal(reconcile([],records).accepted.length,3);
assert.equal(reconcile([records[0].event],[records[0]]).skipped.length,1);
console.log("PASS — Doug Fir original venue, year, distinct dates, packages, show time and reviewed artwork");
