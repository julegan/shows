const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const vm = require('node:vm');
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync('events.js','utf8'), sandbox);
// Freeze only Date, not timers, to a date with actual snapshot records.
const dates = sandbox.window.SHOWS_EVENTS.map(e => e.startsAt.slice(0,10)).sort();
const day = dates[Math.floor(dates.length/2)];
const base = process.env.SHOWS_URL || 'http://127.0.0.1:8000/';
test.use({ timezoneId: 'America/Los_Angeles' });
test.beforeEach(async ({page}) => {
  await page.clock.setFixedTime(new Date(day+'T12:00:00-08:00'));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === new URL(base).origin ? route.continue() : route.abort();
  });
  await page.goto(base);
  await expect(page.locator('#results [data-event]').first()).toBeVisible();
});
test('mobile filters do not activate date picker; multiple genres and reset', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(() => {
    window.pickerCalls=0;
    HTMLInputElement.prototype.showPicker=function(){window.pickerCalls++;};
  });
  await page.locator('#filterToggle').click();
  await expect(page.locator('#filterPanel')).toBeVisible();
  await expect(page.locator('#fromDate')).not.toBeFocused();
  const chips=page.locator('#styleChips button:visible');
  const first=chips.nth(0), second=chips.nth(1);
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed','true');
  await second.click();
  await expect(second).toHaveAttribute('aria-pressed','true');
  await expect(first).toHaveAttribute('aria-pressed','true');
  expect(await page.evaluate(()=>window.pickerCalls)).toBe(0);
  await page.locator('#clearFilters').click();
  await expect(page.locator('#styleChips [aria-pressed="true"]')).toHaveCount(0);
  await expect(page.locator('#results [data-event]').first()).toBeVisible();
});
for (const touch of [false, true]) {
  test.describe(touch ? 'touch date filter' : 'desktop date filter', () => {
    test.use({hasTouch:touch, viewport:{width:touch ? 390 : 1280, height:844}});
    test('the center of From date opens the native calendar only on activation', async ({page, browserName}) => {
      const input=page.locator('#fromDate');
      const toggle=page.locator('#filterToggle');
      // Chromium exposes the native popup state. Other engines may use OS UI.
      if(browserName!=='chromium') {
        await input.evaluate(el => { el.showPicker=()=>{ el.dataset.requested='yes'; }; });
      }
      const opened=()=>input.evaluate((el,native)=>native ? el.matches(':open') : el.dataset.requested==='yes',browserName==='chromium');
      if(touch) await toggle.tap();
      else await toggle.click();
      await expect(input).toBeVisible();
      expect(await opened()).toBe(false);
      await input.focus();
      expect(await opened()).toBe(false);
      if(touch) await input.tap();
      else await input.click();
      await expect.poll(opened).toBe(true);
    });
  });
}
test('mobile masthead remains visible and document does not overflow', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>window.scrollTo(0,Math.min(1200,document.documentElement.scrollHeight-innerHeight)));
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(0);
  await expect(page.locator('#filterToggle')).toBeInViewport();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1)).toBe(true);
});
test('event dialog keyboard dismissal restores focus', async ({page}) => {
  const card=page.locator('#results [data-event]').first();
  await card.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#eventDialog')).toBeVisible();
  await expect(page.locator('#dialogTitle')).not.toBeEmpty();
  await page.keyboard.press('Escape');
  await expect(page.locator('#eventDialog')).not.toBeVisible();
  await expect(card).toBeFocused();
});
test('Places and Month navigation retain usable controls', async ({page}) => {
  await page.locator('[data-view="places"]').click();
  await expect(page.locator('#venueJump')).toBeVisible();
  await page.locator('[data-view="month"]').click();
  await expect(page.locator('#monthControls')).toBeVisible();
  const month=await page.locator('#monthPeriod').innerText();
  await page.locator('#nextMonth').click();
  await expect(page.locator('#monthPeriod')).not.toHaveText(month);
  await page.locator('[data-view="dates"]').click();
  await expect(page.locator('[data-view="dates"]')).toHaveAttribute('aria-pressed','true');
});
