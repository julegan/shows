"use strict";
const assert=require("node:assert/strict");
const program=require("../program");
const now=new Date("2026-12-14T12:00:00-08:00");
const make=(id,styles,more={})=>({
 id,title:"Bill "+id,venue:"Venue "+id,category:"Music",musicStyles:styles,eventFormat:"live",
 startsAt:"2026-12-18T19:00:00-08:00",startTimeKind:"show",sourceCheckedAt:"2026-12-09",
 url:"https://example.invalid/"+id,sources:[{kind:"organizer",url:"https://example.invalid/"+id}],
 artwork:{url:"https://example.invalid/"+id+".jpg",sourceUrl:"https://example.invalid/"+id,origin:"official-event-page",usageApproved:true},...more
});
assert.deepEqual(program.weekBounds(now),["2026-12-14","2026-12-20"]);
assert.deepEqual(program.weekBounds(new Date("2026-12-21T07:59:00Z")),["2026-12-14","2026-12-20"]);
const rows=[make("metal",["Metal"]),make("punk",["Punk"]),make("hardcore",["Hardcore"]),make("goth",["Goth"]),make("jazz",["Jazz"]),make("rock",["Rock"]),
 make("blocked",["Metal"],{statusReview:"Unknown"}),make("stale",["Metal"],{sourceCheckedAt:"2026-11-01"}),make("noart",["Metal"],{artwork:null}),
 make("dj",["Metal"],{eventFormat:"dj"}),make("canceled",["Metal"],{status:"EventCancelled"}),make("old",["Metal"],{startsAt:"2026-12-13T19:00:00-08:00"})];
let chosen=program.selectFeatured(rows,now);
assert.equal(chosen.length,5);
assert.equal(chosen.filter(e=>e.musicStyles.some(t=>["Metal","Punk","Hardcore"].includes(t))).length,3);
assert(!chosen.some(e=>["blocked","stale","noart","dj","canceled","old"].includes(e.id)));
assert.deepEqual(chosen,program.selectFeatured([...rows].reverse(),now));
assert.equal(program.selectFeatured(rows,new Date("2026-12-19T12:00:00-08:00")).length,0);
const requested=program.prepare([make("auto-black-water-2026-12-18-b020152f227a",[],{venue:"Black Water",startsAt:"2026-12-18T00:00:00-08:00",url:"https://bar.blackwaterpdx.com/"})])[0];
assert.equal(requested.startsAt,"2026-12-18T19:00:00-08:00");
assert.equal(requested.startTimeKind,"listed");
assert(requested.artwork.url.includes("fg9vm5yq9yrm3ywau4lj.jpg"));
assert.equal(program.selectFeatured([requested,...rows],now)[0].id,requested.id);
console.log("PASS — weekly five-slot selection, priority mix, freshness, expiration, official flyer and requested feature");
