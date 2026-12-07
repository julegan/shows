const {test,expect}=require('@playwright/test');
const {day,events,dataset}=require('./fixtures/visual-calendar.cjs');
for(const viewport of [{width:320,height:568},{width:390,height:844},{width:430,height:932},{width:768,height:1024},{width:1280,height:800},{width:1440,height:900}]){
 test('visual review '+viewport.width,async({page},info)=>{
  await page.setViewportSize(viewport);
  await page.clock.setFixedTime(new Date(day+'T12:00:00-08:00'));
  await page.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin!=='http://127.0.0.1:8000')return route.abort();
   if(u.pathname==='/events.js')return route.fulfill({contentType:'application/javascript',body:'window.SHOWS_DATASET='+JSON.stringify(dataset)+';window.SHOWS_EVENTS='+JSON.stringify(events)+';'});
   return route.continue();
  });
  await page.goto('http://127.0.0.1:8000/');
  await expect(page.locator('#results')).toContainText('Punk showcase');
  await expect(page.locator('#results [data-event]').first()).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  const capture=async name=>{
   const image=await page.screenshot({animations:'disabled',caret:'hide',mask:[page.locator('#results img')]});
   await info.attach(viewport.width+'-'+name,{body:image,contentType:'image/png'});
   if(process.env.SHOWS_VISUAL_COMPARE==='1')await expect(page).toHaveScreenshot(viewport.width+'-'+name+'.png',{animations:'disabled',caret:'hide',maxDiffPixelRatio:0.001,mask:[page.locator('#results img')]});
  };
  await capture('dates');
  if(!await page.locator('#filterPanel').isVisible())await page.locator('#filterToggle').click();
  await capture('filters');
  // Exercise a music event: SHOWS is music-first and the synthetic first card is a market.
  const musicCard=page.locator('#results [data-event]').filter({hasText:'Punk showcase'}).first();
  await expect(musicCard).toBeVisible();
  await musicCard.click();
  await expect(page.locator('#eventDialog')).toBeVisible();
  await capture('event');
  await page.keyboard.press('Escape');
  await expect(page.locator('#eventDialog')).not.toBeVisible();

  // Capture Places and Month as actual browsing views, not screens obscured by open filters.
  await page.locator('#filterToggle').click();
  await expect(page.locator('#filterPanel')).toBeHidden();
  await page.locator('[data-view="places"]').click();
  await expect(page.locator('#venueJump')).toBeVisible();
  await expect(page.locator('#venueJump')).toBeInViewport();
  await capture('places');
  await page.locator('[data-view="month"]').click();
  await expect(page.locator('#monthControls')).toBeVisible();
  await expect(page.locator('#monthControls')).toBeInViewport();
  await capture('month');
 });
}
