const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const {observe,resolveMonitorTarget}=require('../../scripts/live-dataset');
const url=resolveMonitorTarget(process.env.SHOWS_LIVE_URL);
const eventsPath=new URL('events.js',url).pathname;
test.use({timezoneId:'America/Los_Angeles',viewport:{width:390,height:844}});
test.beforeEach(async ({page})=>{
  await page.context().setExtraHTTPHeaders({'Sec-GPC':'1'});
  await page.route('**/*',r=>new URL(r.request().url()).origin===new URL(url).origin?r.continue():r.abort());
});
test('deployed calendar loads and core controls work',async({page})=>{
  const errors=[];
  let eventAsset;
  page.on('response',r=>{if(new URL(r.url()).origin===new URL(url).origin&&new URL(r.url()).pathname===eventsPath)eventAsset=r;});
  page.on('pageerror',e=>errors.push(e.message));
  console.log('Live monitor target: '+new URL(url).origin+new URL(url).pathname);
  const response=await page.goto(url,{waitUntil:'domcontentloaded'});
  expect(response.status()).toBe(200);
  expect(new URL(page.url()).origin,'Live calendar must load on the configured origin').toBe(new URL(url).origin);
  await expect(page.locator('#results [data-event]').first()).toBeVisible({timeout:15000});
  // Compare the actual asset loaded by this browser, not an independent cache-busting request.
  const observation=await observe(eventAsset);
  const result={runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,observedAt:new Date().toISOString(),...observation};
  if(process.env.SHOWS_LIVE_DATASET_OUT)fs.writeFileSync(process.env.SHOWS_LIVE_DATASET_OUT,JSON.stringify(result,null,2)+'\n');
  if(observation.status!=='match'||!observation.assetVersionMatches)console.log('Live dataset observation: '+JSON.stringify(observation));
  await page.locator('#filterToggle').click();
  await expect(page.locator('#filterPanel')).toBeVisible();
  await expect(page.locator('#fromDate')).not.toBeFocused();
  const chip=page.locator('#styleChips button:visible').first();
  await chip.click();
  await expect(chip).toHaveAttribute('aria-pressed','true');
  await page.locator('#clearFilters').click();
  await page.locator('#filterToggle').click();
  await page.locator('#results [data-event]').first().click();
  await expect(page.locator('#eventDialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#eventDialog')).not.toBeVisible();
  expect(errors).toEqual([]);
});
