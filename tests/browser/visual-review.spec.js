const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const vm=require('node:vm');
const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync('events.js','utf8'),sandbox);
const dates=sandbox.window.SHOWS_EVENTS.map(e=>e.startsAt.slice(0,10)).sort();
const day=dates[Math.floor(dates.length/2)];
for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
 test('visual review '+viewport.width,async({page},info)=>{
  await page.setViewportSize(viewport);
  await page.clock.setFixedTime(new Date(day+'T12:00:00-08:00'));
  await page.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin!=='http://127.0.0.1:8000')return route.abort();
   return route.continue();
  });
  await page.goto('http://127.0.0.1:8000/');
  await expect(page.locator('#results [data-event]').first()).toBeVisible();
  await page.evaluate(()=>document.fonts.ready);
  const capture=async name=>{
   const image=await page.screenshot({animations:'disabled',caret:'hide',mask:[page.locator('#results img')]});
   await info.attach(viewport.width+'-'+name,{body:image,contentType:'image/png'});
  };
  await capture('dates');
  if(!await page.locator('#filterPanel').isVisible())await page.locator('#filterToggle').click();
  await capture('filters');
  await page.locator('#results [data-event]').first().click();
  await expect(page.locator('#eventDialog')).toBeVisible();
  await capture('event');
  await page.keyboard.press('Escape');
  await page.locator('[data-view="places"]').click();
  await capture('places');
  await page.locator('[data-view="month"]').click();
  await capture('month');
 });
}
