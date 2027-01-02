"use strict";
const assert=require("node:assert/strict");
const { chromium }=require("playwright");
const axePath=require.resolve("axe-core/axe.min.js");
const isPortfolio=process.env.SHOWS_PORTFOLIO==="1";
const origin="http://127.0.0.1:4173";
const standards=["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"];
async function audit(page,label){
  await page.addScriptTag({path:axePath});
  const results=await page.evaluate(tags=>window.axe.run(document,{
    runOnly:{type:"tag",values:tags},
    rules:{"color-contrast":{enabled:true}}
  }),standards);
  const violations=results.violations.map(v=>({
    id:v.id,impact:v.impact,help:v.help,where:v.nodes.map(n=>n.target.join(" ")).slice(0,12)
  }));
  console.log(JSON.stringify({view:label,violations,passes:results.passes.length}));
  return violations.map(v=>({view:label,...v}));
}
async function assertFavicon(page,label){
  const href=await page.locator('link[rel="icon"]').getAttribute("href");
  assert(href, label+" must declare a favicon");
  const result=await page.evaluate(async url=>{
    const response=await fetch(url,{cache:"no-store"});
    return {ok:response.ok,status:response.status,text:await response.text()};
  },new URL(href,page.url()).href);
  assert(result.ok&&result.text.includes("<svg"),label+" favicon resource must load as an SVG");
}
async function showsViews(browser,viewport){
  const page=await browser.newPage({viewport});
  const pageErrors=[];
  const errors=[];
  page.on("pageerror",e=>pageErrors.push(e.message));
  const response=await page.goto(origin+(isPortfolio?"/projects/shows/":"/"),{waitUntil:"domcontentloaded"});
  assert.equal(response.status(),200,"SHOWS homepage must load");
  assert.equal(await page.locator("main h1").count(),1,"Event browsing page has one primary heading");
  assert.equal(await page.locator("main h1 img").getAttribute("alt"),isPortfolio ? "SHOWS." : "SHOWS","Wordmark has a text equivalent");
  assert(await page.locator("main h1 img").evaluate(img=>img.complete && img.naturalWidth>0),"Wordmark loads");
  assert.equal(await page.locator("#filterPanel").isVisible(),false,"Listings lead on every screen size");
  assert.equal(await page.locator("#searchPanel").isVisible(),false,"Search opens on demand");
  assert(await page.locator(".preview-event").first().evaluate(el=>el.getBoundingClientRect().top < innerHeight),
    "A bill is visible before scrolling");
  await page.evaluate(() => window.scrollTo(0, innerHeight * 2));
  assert(await page.locator(".handbill-masthead").evaluate(header => {
    const bounds = header.getBoundingClientRect();
    return window.scrollY > innerHeight && Math.abs(bounds.top) <= 1 && bounds.bottom < innerHeight;
  }), "The masthead stays in view after scrolling the listings");
  await page.locator("#searchToggle").click();
  assert(await page.locator("#search").evaluate(input => {
    const header = document.querySelector(".handbill-masthead").getBoundingClientRect();
    const field = input.getBoundingClientRect();
    return input === document.activeElement && field.top >= header.bottom && field.bottom <= innerHeight;
  }), "Search opens in view below the sticky masthead");
  await page.locator("#searchToggle").click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await assertFavicon(page,"SHOWS");
  const ymd=()=>{
    const fields=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
    const p=t=>fields.find(x=>x.type===t).value;return p("year")+"-"+p("month")+"-"+p("day");
  };
  const start=ymd();
  assert.equal(await page.locator("#fromDate").inputValue(),start,"Homepage defaults to today's Portland-local date");
  assert.equal(await page.locator('[data-view="dates"]').getAttribute("aria-pressed"),"true","Chronological list is default");
  assert.equal(await page.locator("#monthControls").isVisible(),false,"Month controls should not dominate the landing page");
  assert.equal(await page.locator(".shows-month-grid").count(),0,"Month overview should not load by default");
  assert(!(/mobile-first experiment|compare these two working layouts/i).test(await page.locator("body").innerText()),"No test copy in released homepage");
  errors.push(...await audit(page,"SHOWS date-first "+viewport.width));
  await page.locator("#filterToggle").focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.evaluate(()=>document.activeElement.id),"filterToggle","Opening Filters preserves keyboard focus");
  const visibleChips = page.locator("#styleChips button:visible");
  assert(await visibleChips.evaluateAll(chips=>chips.length > 0 && chips.every(chip=>{
    const box=chip.getBoundingClientRect();
    return box.width >= 24 && box.height >= 24;
  })),"Music style targets meet the WCAG 2.2 minimum size");
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(()=>document.activeElement.id),"fromDate","The date field remains first in the panel tab order");
  await page.locator("#searchToggle").click();
  assert(await page.locator("#search").evaluate(el=>el===document.activeElement),"Search receives focus on opening");
  // Exercise the approved source URL independently of third-party hotlink or expiry behavior.
  const flyerSource = await page.evaluate(()=>window.SHOWS_EVENTS.find(e=>e.title.includes("Gilla Band")).artwork.url);
  await page.route(flyerSource,route=>route.fulfill({contentType:"image/svg+xml",body:'<svg xmlns="http://www.w3.org/2000/svg" width="4" height="5"/>'}));
  await page.locator("#fromDate").fill("2026-10-30");
  await page.locator("#search").fill("Gilla Band");
  assert(await page.locator(".preview-event").count()>0,"Music from venue calendar appears in feed");
  assert(await page.locator(".preview-event .preview-art img").count()>0,
    "Attributed official-venue-calendar image renders on event card");

  await page.locator(".preview-event").first().click();
  assert(await page.locator(".sheet-poster img").evaluate(img=>img.complete && img.naturalWidth>0),"Source artwork loads in the open bill");
  await page.locator("[data-close]").click();
  await page.locator("#search").fill("");
  await page.locator("#jumpToday").click();
  // Browsing earlier dates is possible without loading them by default.
  await page.locator("#fromDate").fill("2026-10-17");
  assert.equal(await page.locator("#fromDate").inputValue(),"2026-10-17");
  const list=page.locator(".preview-event");
  assert(await list.count()>0,"Historical events can be browsed intentionally");
  assert(!(await page.locator("#results").innerText()).includes("Lents Farmers Market"),"Routine farmers markets stay out of the feed");
  await list.first().click();
  assert(await page.locator("#eventDialog").evaluate(el=>el.open),"Event dialog opens");
  // Capture the position frozen by the modal, after the click has brought
  // the targeted card into view (Playwright may scroll the list to click).
  const originalListY=await page.locator("body").evaluate(el=>
    -parseFloat(el.style.getPropertyValue("--shows-event-page-top")));
  await page.getByText("Add to calendar",{exact:true}).click();
  await page.getByText("Sources & listing notes",{exact:true}).click();
  // Regression: the event sheet must take the wheel/touch scroll, not the list.
  const eventSheet=page.locator("#eventDialog");
  const modalSize=await eventSheet.evaluate(el=>({
    inner:el.clientHeight,content:el.scrollHeight,overflow:getComputedStyle(el).overflowY
  }));
  assert.equal(modalSize.overflow,"auto","Event details have their own scrollable surface");
  assert(modalSize.content>modalSize.inner+20,"A long event fits inside a scrollable detail sheet");
  assert(await page.locator("body").evaluate(el=>
    el.classList.contains("shows-event-modal-open") && getComputedStyle(el).position==="fixed"),
    "The event sheet locks the underlying page");
  const frozenWindowY=await page.evaluate(()=>window.scrollY);
  const sheetBox=await eventSheet.boundingBox();
  await eventSheet.evaluate(el=>{el.scrollTop=0;});
  await page.mouse.move(sheetBox.x+sheetBox.width/2,sheetBox.y+Math.min(sheetBox.height/2,160));
  await page.mouse.wheel(0,360);
  await page.waitForFunction(()=>document.getElementById("eventDialog").scrollTop>20,null,{timeout:2500});
  assert.equal(await page.evaluate(()=>window.scrollY),frozenWindowY,
    "Scrolling the event card leaves the background listings stationary");

  const dialogFits=await page.locator("#eventDialog").evaluate(el=>el.scrollWidth<=el.clientWidth+1);
  assert(dialogFits,"Flyer and event details fit the dialog width");
  const google=await page.locator("#eventDialog a").filter({hasText:"Google Calendar"}).getAttribute("href");
  assert(google&&google.includes("calendar.google.com"),"Google Calendar export exists");
  const dl=page.waitForEvent("download");
  await page.locator("[data-ics]").first().click();
  const file=await dl;
  assert(file.suggestedFilename().endsWith(".ics"),"Apple/Outlook export downloads a calendar file");
  errors.push(...await audit(page,"SHOWS event detail "+viewport.width));
  const eventTitle=await page.locator("#dialogTitle").innerText();
  await page.locator("[data-save]").first().click();
  assert.equal(await page.locator("[data-save]").getAttribute("aria-pressed"),"true");
  assert.match(await page.locator("#sheetStatus").innerText(),/Saved on this device/);
  await page.locator("[data-close]").click();
  assert(!await page.locator("body").evaluate(el=>el.classList.contains("shows-event-modal-open")),
    "Closing event restores normal page scrolling");
  assert(Math.abs(await page.evaluate(()=>window.scrollY)-originalListY)<=2,
    "Closing event returns to the same list position");
  assert(await list.first().evaluate(el=>el===document.activeElement),"Closing restores focus to the same bill");
  await list.first().click();
  assert(await page.locator("body").evaluate(el=>el.classList.contains("shows-event-modal-open")),
    "Reopened event locks the list again");
  await page.keyboard.press("Escape");
  await page.waitForFunction(()=>
    !document.getElementById("eventDialog").open &&
    !document.body.classList.contains("shows-event-modal-open"));
  assert(Math.abs(await page.evaluate(()=>window.scrollY)-originalListY)<=2,
    "Escape also restores scrolling and list position");
  await page.locator("#savedOnly").click();
  assert.equal(await page.locator("#savedOnly").getAttribute("aria-pressed"),"true");
  assert((await page.locator("#results").innerText()).includes(eventTitle),"Saved filter returns the saved event");
  await page.locator("#clearFilters").click();
  assert.equal(await page.locator("#savedOnly").getAttribute("aria-pressed"),"false");
  await page.locator("#freeOnly").click();
  assert.equal(await page.locator("#freeOnly").getAttribute("aria-pressed"),"true");
  await page.locator("#clearFilters").click();
  await page.locator('[data-view="places"]').click();
  assert.equal(await page.locator('[data-view="places"]').getAttribute("aria-pressed"),"true");
  assert(await page.locator(".preview-place").count()>0,"Places still groups events by venue");
  assert(await page.locator(".place-highlights,.place-regular").count()>0,"Places prioritizes upcoming bills and recurring programming");
  const toggle=page.locator(".place-toggle").first();
  if(await toggle.count()){
    const place=toggle.locator("xpath=ancestor::article");
    const count=await place.locator("[data-event]").count();
    await toggle.click();
    assert.equal(await place.locator(".place-full-list").count(),1,"Expanded place shows its full chronological lineup");
    assert((await place.locator("[data-event]").count())>=count,"Expanded place does not lose dates");
    assert.equal(await place.locator(".place-toggle").getAttribute("aria-expanded"),"true");
    await place.locator(".place-toggle").click();
    assert.equal(await place.locator(".place-toggle").getAttribute("aria-expanded"),"false");
  }
  errors.push(...await audit(page,"SHOWS places "+viewport.width));
  await page.locator('[data-view="month"]').click();
  assert.equal(await page.locator('[data-view="month"]').getAttribute("aria-pressed"),"true");
  assert(await page.locator("#monthControls").isVisible(),"Month navigation visible in month mode");
  assert(await page.locator(".shows-month-date").count()>=28,"Month overview has navigable dates");
  if(viewport.width>=1024){
    const previews=page.locator(".shows-month-event");
    assert(await previews.count()>0,"Desktop month displays real event previews");
    assert(await previews.first().isVisible(),"Desktop event previews are actually visible");
    assert(await page.locator(".shows-month-event-title").first().innerText(),"Desktop month includes an event title");
    const id=await previews.first().getAttribute("data-event");
    await previews.first().click();
    assert(await page.locator("#eventDialog").evaluate(el=>el.open),"Clicking a month event opens that event's detail directly");
    assert(id,"Every preview has a stable event id");
    await page.locator("#eventDialog [data-close]").click();
  }
  // Audit the settled view at its entry point. A partial off-screen strip of
  // a filter button at an arbitrary scroll offset is not its target size.
  await page.evaluate(() => window.scrollTo(0,0));
  await page.waitForFunction(() => window.scrollY === 0 && !document.querySelector(".handbill-masthead.is-compact"));
  errors.push(...await audit(page,"SHOWS optional month "+viewport.width));
  if(viewport.width<=680){
    const gridFits=await page.locator(".shows-month-grid").evaluate(el=>el.scrollWidth<=el.clientWidth+1);
    assert(gridFits,"Mobile month grid must not scroll horizontally");
    assert(!await page.locator(".shows-month-event").first().isVisible(),"Mobile month retains compact date cells");
  }
  await page.locator("#nextMonth").click();
  assert.match(await page.locator("#monthPeriod").innerText(),/November|December|January|February|March|April|May|June|July|August|September|October/);
  const day=page.locator(".shows-month-day").first();
  const selected=await day.getAttribute("data-day");
  await day.click();
  assert.equal(await page.locator("#fromDate").inputValue(),selected,"Selecting month day opens the date-first list");
  assert.equal(await page.locator('[data-view="dates"]').getAttribute("aria-pressed"),"true");
  await page.locator("#search").fill("nonexistent--show--query--987987");
  assert.match(await page.locator("#results").innerText(),/No listings found/,"Empty search has an explanation");
  await page.locator("#jumpToday").click();
  assert.equal(await page.locator("#fromDate").inputValue(),start,"Today button restores default date");
  assert.deepEqual(pageErrors,[],"No uncaught browser errors");
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  assert.equal(overflow,false,"Homepage must fit horizontally at "+viewport.width);
  await page.close();
  return errors;
}
async function main(){
 const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 const issues=[];
 try{
  if(isPortfolio){
   for(const viewport of [{width:1440,height:900},{width:390,height:844}]){
    const page=await browser.newPage({viewport});
    await page.goto(origin+"/",{waitUntil:"networkidle"});
    issues.push(...await audit(page,"Portfolio home "+viewport.width));
    await assertFavicon(page,"Portfolio home");
    await page.goto(origin+"/projects/",{waitUntil:"networkidle"});
    issues.push(...await audit(page,"Portfolio projects "+viewport.width));
    await assertFavicon(page,"Projects");
    await page.close();
   }
  }
  for(const viewport of [{width:1440,height:900},{width:390,height:844}]) {
   issues.push(...await showsViews(browser,viewport));
   if (!isPortfolio) {
    const page=await browser.newPage({viewport});
    for (const route of ["about", "privacy", "accessibility"]) {
     await page.goto(origin + "/" + route + "/");
     issues.push(...await audit(page,route + " " + viewport.width));
     if(route==="about"){
      await page.getByRole("button",{name:"Expand all",exact:true}).click();
      issues.push(...await audit(page,"about FAQ expanded "+viewport.width));
     }
    }
    // The static server has no receiver. Exercise the real dialog without a live challenge.
    await page.route("**/api/shows/feedback/config", route=>route.fulfill({json:{enabled:true,sitekey:"fixture",flyersEnabled:true}}));
    await page.route("https://challenges.cloudflare.com/**", route=>route.fulfill({
      contentType:"application/javascript",body:"window.turnstile={render:()=>0,reset:()=>{},remove:()=>{}};"
    }));
    await page.goto(origin+"/",{waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>window.SHOWS_FEEDBACK_READY);
    await page.getByRole("link",{name:"Submit a show"}).click();
    await page.locator("#feedbackDialog[open] #feedbackSubmit:enabled").waitFor();
    issues.push(...await audit(page,"SHOWS submission form "+viewport.width));
    await page.locator("#feedbackFlyer").setInputFiles({name:"fixture.png",mimeType:"image/png",buffer:Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAMCAIAAADQ/GvKAAAAFElEQVR4nGPUMLJhwAaYsIqOaAkAvcQArqG8n1EAAAAASUVORK5CYII=","base64")});
    await page.locator("#feedbackFlyerRights").waitFor({state:"visible"});
    issues.push(...await audit(page,"SHOWS submission with flyer "+viewport.width));
    await page.close();
   }
  }
 }finally{await browser.close();}
 if(issues.length){
  console.error("WCAG 2.2 AA automated scan: "+issues.length+" violation types across states.");
  process.exitCode=1;
 }else console.log("WCAG 2.2 AA automated scan passed in all tested pages and states.");
}
main().catch(e=>{console.error(e);process.exitCode=1;});
