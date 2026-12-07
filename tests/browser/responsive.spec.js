const {test,expect}=require('@playwright/test');
const {day,events,dataset}=require('./fixtures/visual-calendar.cjs');
for(const width of [320,679,680,681,949,950,951,1440]){
 test('responsive layout at '+width+'px',async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.clock.setFixedTime(new Date(day+'T12:00:00-08:00'));
  await page.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin!=='http://127.0.0.1:8000')return route.abort();
   if(u.pathname==='/events.js')return route.fulfill({contentType:'application/javascript',body:'window.SHOWS_DATASET='+JSON.stringify(dataset)+';window.SHOWS_EVENTS='+JSON.stringify(events)+';'});
   return route.continue();
  });
  await page.goto('http://127.0.0.1:8000/');
  await expect(page.locator('#results')).toContainText('Punk showcase');
  const noOverflow=()=>expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await noOverflow();
  if(!await page.locator('#filterPanel').isVisible())await page.locator('#filterToggle').click();
  await expect(page.locator('#filterPanel')).toBeVisible();
  await noOverflow();
  await page.locator('#results [data-event]').first().click();
  await expect(page.locator('#eventDialog')).toBeVisible();
  await noOverflow();
  await page.keyboard.press('Escape');
  await expect(page.locator('#eventDialog')).not.toBeVisible();
 });
}
