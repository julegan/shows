"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

class Element {
  constructor(dataset={}) {this.dataset=dataset;this.listeners={};this.children=[];this.value="";this.innerHTML="";this.textContent="";this.hidden=false;this.attrs={};}
  addEventListener(type,fn){this.listeners[type]=fn;}
  setAttribute(k,v){this.attrs[k]=v;}
  appendChild(child){this.children.push(child);}
  append(...children){this.children.push(...children);}
  click(){this.listeners.click?.({target:this});}
  change(value){this.value=value;this.listeners.change?.({target:this});}
  input(value){this.value=value;this.listeners.input?.({target:this});}
  remove(){}
}
const nodes=new Map();
const el=id=>{if(!nodes.has(id))nodes.set(id,new Element());return nodes.get(id);};
const views=["dates","places","month"].map(view=>new Element({view}));
const downloads=[];
const document={
  getElementById:el,
  querySelectorAll:selector=>selector==="[data-view]"?views:[],
  createElement:()=>new Element(),
  addEventListener(){},
  body:{appendChild(){}}
};
const NativeDate=Date;
class FixedDate extends NativeDate {constructor(...args){super(...(args.length?args:["2026-10-18T12:00:00-07:00"]));}}
class TestURL extends URL {static createObjectURL(blob){downloads.push(blob);return "blob:calendar";}static revokeObjectURL(){}}
const context={window:{},document,Date:FixedDate,Intl,URL:TestURL,Blob:class{constructor(parts){this.text=parts.join("");}},
 localStorage:{getItem:()=>null,setItem(){}},
 location:new URL("https://shows.city/"),history:{replaceState(){}},
 setTimeout(){},clearTimeout(){},HTMLImageElement:class{}
};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(__dirname,"..","listing-tags.js"),"utf8"),context);
// A venue's primary listing is not invisible just because its genre/format is unknown.
vm.runInContext(fs.readFileSync(path.join(__dirname,"..","events.js"),"utf8"),context);
const fixtureBase=context.window.SHOWS_EVENTS.find(e=>e.category==="Music");
assert(fixtureBase,"Need a known music fixture to model a source-listed venue record");
context.window.SHOWS_EVENTS.push(
  {...fixtureBase,id:"fixture-unclassified-venue",title:"Unverified local bill",category:"Unclassified",
    musicStyles:[],startsAt:"2026-10-18T13:00:00-07:00"},
  {...fixtureBase,id:"fixture-other-night",title:"Venue dance night",category:"Other",
    musicStyles:[],startsAt:"2026-10-18T13:05:00-07:00"},
  {...fixtureBase,id:"fixture-performance",title:"Cabaret show",category:"Performance",
    musicStyles:[],startsAt:"2026-10-18T13:10:00-07:00"},
  {...fixtureBase,id:"fixture-workshop",title:"Risograph workshop",category:"Workshops",
    musicStyles:[],startsAt:"2026-10-18T13:15:00-07:00"},
  {...fixtureBase,id:"fixture-scene-market",title:"Independent record market",category:"Markets",
    musicStyles:[],startsAt:"2026-10-18T13:20:00-07:00"},
  {...fixtureBase,id:"fixture-farmers-market",title:"PSU Farmers Market",category:"Markets",
    musicStyles:[],startsAt:"2026-10-18T13:25:00-07:00"},
  {...fixtureBase,id:"fixture-venue-closed",title:"CLOSED",category:"Unclassified",
    musicStyles:[],startsAt:"2026-10-18T13:30:00-07:00"},
  {...fixtureBase,id:"fixture-closed-mistagged",title:"Closed Merry Christmas",category:"Music",
    musicStyles:[],startsAt:"2026-10-18T13:35:00-07:00"},
  {...fixtureBase,id:"fixture-canceled-concert",title:"Canceled Americana concert",category:"Music",eventStatus:"canceled",
    musicStyles:["Americana"],startsAt:"2026-11-04T18:00:00-08:00"},
  {...fixtureBase,id:"fixture-country-concert",title:"Country concert",category:"Music",
    musicStyles:["Country"],startsAt:"2026-11-04T19:00:00-08:00"},
  {...fixtureBase,id:"fixture-americana-concert",title:"Americana concert",category:"Music",
    musicStyles:["Americana"],startsAt:"2026-11-04T20:00:00-08:00"},
  {...fixtureBase,id:"fixture-legacy-country-americana",title:"Older combined genre",category:"Music",
    musicStyles:["Country & Americana"],startsAt:"2026-11-05T20:00:00-08:00"}
);
// Repeated dates may be condensed in Places but remain complete in By date.
for (let n=0;n<4;n++){
  const day=String(4+7*n).padStart(2,"0");
  context.window.SHOWS_EVENTS.push({...fixtureBase,id:"fixture-weekly-karaoke-"+n,
    title:"Karaoke from Hell",category:"Karaoke",venue:"Fixture Karaoke",musicStyles:[],
    sources:[{kind:"organizer",url:"https://example.test/karaoke",checkedAt:"2026-10-18"}],
    artwork:{url:"https://example.test/karaoke.png",sourceUrl:"https://example.test/karaoke",origin:"official-event-page"},
    startsAt:"2026-11-"+day+"T20:00:00-08:00"});
}
context.window.SHOWS_EVENTS.push({...fixtureBase,id:"fixture-special-karaoke",
  title:"Karaoke from Hell — Special Guest Night",category:"Karaoke",venue:"Fixture Karaoke",
  musicStyles:[],startsAt:"2026-11-07T20:00:00-08:00"});
// Canonical venue aliases resolve to one identity instead of fragmenting cards.
context.window.SHOWS_EVENTS.push({...fixtureBase,id:"fixture-alias",title:"Alternate name bill",
  venue:"Fixture Hall",musicStyles:["Punk"],startsAt:"2026-11-02T17:00:00-08:00"});
// Ensure the Places preview cap is exercised even when the live venue roster changes.
for (let n=0;n<9;n++) {
  context.window.SHOWS_EVENTS.push({...fixtureBase,
    id:"fixture-nine-punk-shows-"+n,title:"Venue test punk bill "+n,
    venue:"Fixture Venue",category:"Music",musicStyles:["Punk"],
    startsAt:"2026-11-02T14:"+String(n).padStart(2,"0")+":00-08:00"
  });
}
vm.runInContext(fs.readFileSync(path.join(__dirname,"..","places.js"),"utf8"),context);
context.window.SHOWS_PLACES.push({id:"fixture-venue",name:"Fixture Venue",aliases:["Fixture Hall"],calendarUrl:null});
context.window.SHOWS_EVENTS = context.window.SHOWS_EVENTS.map(context.window.SHOWS_TAGS.apply);
vm.runInContext(fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8"),context);
const events=context.window.SHOWS_EVENTS;
const eById=new Map(events.map(e=>[e.id,e]));
const styles=[...new Set([...["Jazz","Blues","Hip-hop & rap","R&B & soul","Funk & disco","Folk & bluegrass","Country","Americana","Electronic & dance","Reggae & ska","Global & traditional","Classical & chamber","Indie & alternative","Pop"],...events.flatMap(e=>e.musicStyles||[])])].sort();
assert(styles.includes("Punk")&&styles.includes("Metal")&&styles.includes("Hardcore"),"Core underground styles retained");
assert(styles.includes("Jazz")&&styles.includes("Hip-hop & rap")&&styles.includes("R&B & soul"),"Broad music genres available in filter even before imports");
assert(styles.includes("Country")&&styles.includes("Americana"),"Country and Americana are independently selectable genres");
assert(styles.includes("Country & Americana"),"Previously approved combined taxonomy remains visible while present in the dataset");
const markup=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
assert.match(markup,/<section class="preview-style-filter" aria-labelledby="styleHeading">/,
 "Music discovery has a visible labelled container");
assert.match(markup,/id="styleChips" role="group" aria-labelledby="styleHeading" aria-describedby="styleHelp"/,
 "Chip group has an accessible group label and instructions");
assert.match(markup,/id="showStyles" aria-expanded="false"/,
 "Full taxonomy is available from the disclosure control");
assert.match(markup,/placeholder="Band, venue, genre, artist…"/,"Search hint uses genre terminology");
const chips=el("styleChips").children;
const findChip=name=>chips.find(button=>button.dataset.style===name);
const clickStyle=name=>{const chip=findChip(name);assert(chip,"Missing style "+name);chip.click();};
assert.deepEqual(chips.map(chip=>chip.dataset.style).sort(),styles,"All styles are available as pills");
assert.equal(el("fromDate").value,"2026-10-18","Starts today in Portland");
assert.match(markup, /type="date" id="fromDate"/, "Filters retain the native calendar picker");
assert.equal(views.find(v=>v.dataset.view==="dates").attrs["aria-pressed"],"true","Chronological view is default");
assert.equal(el("monthControls").hidden,true,"Month is secondary");
assert.equal(el("styleCount").textContent,"All styles","No styles selected by default");
assert.equal(el("showStyles").hidden,false,"Full taxonomy is available");
const hiddenChip=chips.find(chip=>chip.hidden);
assert(hiddenChip,"Long taxonomy is collapsed initially");
hiddenChip.click();
assert.equal(hiddenChip.hidden,false,"Selected pill stays visible when collapsed");
assert.equal(hiddenChip.attrs["aria-pressed"],"true","Selected pill communicates state");
el("showStyles").click();
assert.equal(el("showStyles").attrs["aria-expanded"],"true","Full list expands");
el("showStyles").click();
assert.equal(hiddenChip.hidden,false,"Selected pill survives collapsing the full list");
el("clearFilters").click();
assert.equal(hiddenChip.hidden,true,"Clear resets disclosure and selections");
function renderedIds(){return [...el("results").innerHTML.matchAll(/data-event="([^"]+)"/g)].map(m=>m[1]).sort();}
const past=new Set(events.filter(e=>e.startsAt.slice(0,10)<"2026-10-18").map(e=>e.id));
assert(!renderedIds().some(id=>past.has(id)),"Past events excluded from default feed");
assert(renderedIds().includes("fixture-unclassified-venue"),"Unclassified primary venue listing remains visible in the default mixed feed");
for(const id of ["fixture-other-night","fixture-performance","fixture-workshop","fixture-scene-market"])
  assert(renderedIds().includes(id),id+" is visible without genre or category approval");
assert(!renderedIds().includes("fixture-farmers-market"),"Routine farmers markets remain an explicit editorial exclusion");
assert(!renderedIds().includes("fixture-venue-closed"),"Operational closure notice is not shown as a show");
assert(!renderedIds().includes("fixture-closed-mistagged"),"Closure notice stays hidden even when incorrectly tagged Music");
assert(!el("results").innerHTML.includes("Type unconfirmed"),"Unknown classification does not take the place of a bill on a listing");
assert(el("results").innerHTML.includes("View details"),"Event cards explicitly invite opening details");
assert(!renderedIds().some(id=>/farmers? market/i.test(eById.get(id)?.title||"")),"Routine farmers market listings excluded");
el("fromDate").change("2026-11-01");
for(const style of ["Metal","Punk","Hardcore","Country","Americana","Country & Americana"]){
  clickStyle(style);
  const expected=Array.from(events.filter(e=>e.startsAt.slice(0,10)>="2026-11-01"&&(e.musicStyles||[]).includes(style)&&context.window.SHOWS_TAGS.eligible(e)),e=>e.id).sort();
  for (let i=60; i<expected.length; i+=60) el("showMore").click();
  assert.deepEqual(renderedIds(),expected,"Chronological feed respects "+style+" filter");
  assert(!renderedIds().includes("fixture-canceled-concert"),"Explicitly canceled show never appears in filtered timeline");
  views.find(v=>v.dataset.view==="places").click();
  // Highlight/compact previews show at most six one-off events per place;
  // recurring series surface a representative occurrence, never phantom dates.
  const visiblePlaceIds=renderedIds();
  assert(!visiblePlaceIds.includes("fixture-canceled-concert"),"Explicitly canceled show never appears in Places");
  const matchAll=events.filter(e=>e.startsAt.slice(0,10)>="2026-11-01"&&(e.musicStyles||[]).includes(style)&&context.window.SHOWS_TAGS.eligible(e));
  const allMatchingIds=new Set(matchAll.map(e=>e.id));
  assert(visiblePlaceIds.every(id=>allMatchingIds.has(id)),
    "Places may not leak events outside the selected genre "+style);
  assert.equal(new Set(visiblePlaceIds).size,visiblePlaceIds.length,"A Place preview must not repeat events");
  assert.equal(parseInt(el("summary").textContent.match(/· (\d+) matching listings?\b/)?.[1],10),expected.length,
    "Places summary accounts for all matching "+style+" events, not just visible previews");
  if(style==="Punk"){
    const markup=el("results").innerHTML;
    assert(markup.includes('id="place-heading-venue-fixture-venue"'),
      "Canonical alias resolves into Fixture Venue");
    assert(!markup.includes('id="place-heading-unlisted-fixturehall"'),
      "An alternate name must not become a second venue");
    for(let n=0;n<6;n++)
      assert(visiblePlaceIds.includes("fixture-nine-punk-shows-"+n),
        "First six distinct shows remain in the collapsed lineup");
    assert(!visiblePlaceIds.includes("fixture-nine-punk-shows-8"),
      "Collapsed Places does not dump an unbounded roster");
    assert(markup.includes('data-place-toggle="venue-fixture-venue"'),
      "An inline all-dates action is present");
    const target={closest(selector){return selector==="[data-place-toggle]"?
      {dataset:{placeToggle:"venue-fixture-venue"}}:null;}};
    el("results").listeners.click({target});
    for(let n=0;n<9;n++)assert(renderedIds().includes("fixture-nine-punk-shows-"+n),
      "Expanded venue exposes all nine original dates");
    assert(el("results").innerHTML.includes("Back to highlights"));
    el("results").listeners.click({target});
  }
  views.find(v=>v.dataset.view==="dates").click();
  el("exportVisible").click();
  if(expected.length){
    const output=downloads.at(-1).text;
    assert.equal((output.match(/BEGIN:VEVENT/g)||[]).length,expected.length,"ICS export respects "+style+" filter");
  }
  clickStyle(style);
}
el("clearFilters").click();
views.find(v=>v.dataset.view==="places").click();
assert(el("results").innerHTML.includes("Regular programming"),
  "Recurrence summary appears within Places");
assert(el("results").innerHTML.includes("Weekly in listed dates · 4 upcoming"),
  "Only four verified future dates are presented, not an infinite schedule");
assert(renderedIds().includes("fixture-weekly-karaoke-0"),
  "The recurring program opens its next verified occurrence");
assert(!renderedIds().includes("fixture-weekly-karaoke-3"),
  "Later weekly occurrences are collapsed from Places, not deleted");
assert(renderedIds().includes("fixture-special-karaoke"),
  "Special edition remains a distinct prominent event");
const target={closest(selector){return selector==="[data-place-toggle]"?
  {dataset:{placeToggle:"unlisted-fixturekaraoke"}}:null;}};
el("results").listeners.click({target});
for(let n=0;n<4;n++)assert(renderedIds().includes("fixture-weekly-karaoke-"+n),
  "All recurring instances become available when expanded");
views.find(v=>v.dataset.view==="dates").click();
el("search").input("Karaoke from Hell");
for(let n=0;n<4;n++)assert(renderedIds().includes("fixture-weekly-karaoke-"+n),
  "By date never hides instances of recurring shows");
const timelineMarkup=el("results").innerHTML;
const recurringRows=[...timelineMarkup.matchAll(/<button type="button" class="preview-event" data-event="fixture-weekly-karaoke-[^"]+">([\s\S]*?)<\/button>/g)];
assert.equal(recurringRows.length,4,"All source-backed weekly occurrences retain normal row treatment");
for (const row of recurringRows) {
  assert.match(row[1],/class="bill-frequency">Weekly<\/span>/,"Source-backed recurrence is visible alongside time metadata");
  assert.match(row[1],/class="preview-art"><img/, "Recurring rows retain original approved artwork");
}
const specialRow=timelineMarkup.match(/class="preview-event" data-event="fixture-special-karaoke">([\s\S]*?)<\/button>/);
assert(specialRow,"A special edition remains in the chronological timeline");
assert(!specialRow[1].includes("bill-frequency"),"Unknown recurrence is not labeled");
assert(!timelineMarkup.includes("preview-event-compact"),"All timeline rows have the existing normal treatment");
assert(!timelineMarkup.includes("Regular programming"),"By date does not split programming into sections");
el("fromDate").change("2026-11-24");
assert.match(el("results").innerHTML,/class="preview-event" data-event="fixture-weekly-karaoke-3">[\s\S]*?class="bill-frequency">Weekly<\/span>/,
  "Changing date range does not reclassify a known recurrence");
el("fromDate").change("2026-11-01");
el("clearFilters").click();
assert(chips.every(chip=>chip.attrs["aria-pressed"]==="false"),"Clear resets all style buttons");
clickStyle("Country");
assert(renderedIds().includes("fixture-country-concert"),"Country finds country listings");
assert(!renderedIds().includes("fixture-americana-concert"),"Country filter does not imply Americana");
assert(!renderedIds().includes("fixture-legacy-country-americana"),
 "Do not silently assume the legacy combined label definitively means Country");
clickStyle("Country");
clickStyle("Americana");
assert(renderedIds().includes("fixture-americana-concert"),"Americana finds its own listings");
assert(!renderedIds().includes("fixture-country-concert"),"Americana filter does not imply Country");
clickStyle("Country");
assert(renderedIds().includes("fixture-country-concert") && renderedIds().includes("fixture-americana-concert"),
 "Two styles match either one (OR, not AND)");
assert.equal(findChip("Country").attrs["aria-pressed"],"true","Country is pressed");
assert.equal(findChip("Americana").children[0].textContent,"✓","Selected pill displays a check");
el("clearFilters").click();
assert.equal(el("styleCount").textContent,"All styles","Clear restores all styles");
el("freeOnly").click();
assert.equal(el("freeOnly").attrs["aria-pressed"],"true");
assert(renderedIds().every(id=>eById.get(id).free===true),"Free filter excludes priced events");
el("clearFilters").click();
el("savedOnly").click();
assert.equal(renderedIds().length,0,"Saved filter is empty before any saved events");
el("clearFilters").click();
views.find(v=>v.dataset.view==="month").click();
assert.equal(el("monthControls").hidden,false,"Month controls appear only on request");
assert(el("results").innerHTML.includes('class="shows-month-grid"'),"Optional month grid is rendered");
assert(el("results").innerHTML.includes('class="shows-month-event"'),"Month view previews actual event listings, not only day counts");
assert(el("results").innerHTML.includes('class="shows-month-day"'),"Full-day navigation remains available");
assert(el("results").innerHTML.includes('class="shows-month-event-title"'),"Month preview exposes meaningful event names");
assert(!el("results").innerHTML.includes('<button type="button" class="shows-month-date'),"Day and event controls are not nested buttons");
el("nextMonth").click();
assert(el("monthPeriod").textContent.includes("November 2026"),"Month navigation works");
views.find(v=>v.dataset.view==="dates").click();
el("fromDate").change("2026-11-01");
assert.match(el("activeFilters").innerHTML,/From Nov 1, 2026/,"Date remains visible when Filters is closed");
el("search").input("Country concert");
assert.match(el("activeFilters").innerHTML,/Country concert/,"Active search is visible outside search field");
assert.equal(findChip("Country").children[1].textContent,"Country (1)");
assert.equal(findChip("Punk").children[1].textContent,"Punk (0)");
clickStyle("Punk");
assert.equal(renderedIds().length,0);
assert.equal(findChip("Country").children[1].textContent,"Country (1)","Counts include available OR choices");
clickStyle("Country");
assert.deepEqual(renderedIds(),["fixture-country-concert"]);
el("clearFilters").click();
assert.equal(el("filterToggleCount").textContent,"");
assert.equal(el("fromDate").value,"2026-10-18","Clear includes the active start date");
el("jumpToday").click();
assert.equal(el("fromDate").value,"2026-10-18","Today button restores initial date");
assert.equal(views.find(v=>v.dataset.view==="dates").attrs["aria-pressed"],"true");


el("clearFilters").click();
el("eventType").change("Karaoke");
assert(renderedIds().includes("fixture-weekly-karaoke-0"),"Karaoke is findable by event type");
assert(!renderedIds().includes("fixture-country-concert"));
assert.match(el("activeFilters").innerHTML,/Karaoke/);
clickStyle("Country");
assert(!renderedIds().includes("fixture-weekly-karaoke-0"));
assert(!renderedIds().includes("fixture-country-concert"));
el("clearFilters").click();
assert.equal(el("eventType").value,"");

console.log("PASS — music and event-type filters, dates, Places, free/saved, exclusions and exports.");

 // December 15 review: exact venue/date/title/source binding, including an
 // independently verified date-only listing and two distinct same-date sets.
 const reviewIds=[
  "auto-holocene-2026-12-15-d32ebc8c623a",
  "auto-star-theater-2026-12-18-49b1a4c8cb0d",
  "auto-the-1905-2026-12-19-047d5065ca51",
  "auto-the-1905-2026-12-19-9a54e89f200c",
  "auto-the-off-beat-2026-12-19-31c5b51ea705",
  "auto-the-off-beat-2026-12-21-064fe0f81f04",
  "auto-soundcontrol-pdx-2027-02-05-1ad5f024f25a",
  "auto-the-off-beat-2027-01-12-2aaa80e79f3a",
  "auto-the-off-beat-2027-01-25-9525ae173c54",
  "auto-the-off-beat-2027-01-26-31fabe60e0f2"
];
 for(const id of reviewIds){
  const raw=events.find(e=>e.id===id);assert(raw,"Reviewed occurrence remains present: "+id);
  const reviewed=context.window.SHOWS_TAGS.apply({...raw,musicStyles:[],eventTypes:[]});
  assert(reviewed.tagReview,"Exact reviewed evidence present: "+id);
  const changed=context.window.SHOWS_TAGS.apply({...raw,venue:"Different venue",musicStyles:[],eventTypes:[]});
  assert(!changed.tagReview,"Evidence cannot transfer to another room: "+id);
 }
 const missingShow=eById.get("auto-the-off-beat-2026-12-18-313a4740b464");
 assert(missingShow&&missingShow.startTimeKind==="date-only"&&missingShow.startsAt==="2026-12-18T00:00:00-08:00");
 assert(missingShow.musicStyles.includes("Indie & alternative"));
 const gothmas=eById.get("auto-holocene-2026-12-20-c93e88590fa5");
 assert.equal(gothmas.startTimeKind,"doors");assert.equal(gothmas.startsAt,"2026-12-20T18:00:00-08:00");
 const revisedPerennial=eById.get("auto-the-off-beat-2027-01-12-2aaa80e79f3a");
 assert(revisedPerennial.title.includes("The Mistons")&&revisedPerennial.musicStyles.includes("Punk"));
 assert.equal(events.filter(e=>e.url.endsWith("-758117")).length,1);
 assert.equal(events.filter(e=>e.url.endsWith("-805744")).length,1);
 assert.equal(events.filter(e=>e.url.endsWith("-799242")).length,1);
 assert.equal(events.filter(e=>e.url.endsWith("-796876")).length,1);
 console.log("PASS — December 15 reviewed genre evidence, distinct jazz sets, date-only recovery, doors label and unchanged source occurrence IDs");
