const {test,expect}=require('@playwright/test');
const {day,events,dataset}=require('./fixtures/visual-calendar.cjs');

async function openCalendar(page, listings = events) {
  await page.clock.setFixedTime(new Date(day+'T12:00:00-08:00'));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://127.0.0.1:8000') return route.abort();
    if (url.pathname !== '/events.js') return route.continue();
    const metadata = {...dataset, totalOccurrences: listings.length};
    return route.fulfill({contentType:'application/javascript',
      body:'window.SHOWS_DATASET='+JSON.stringify(metadata)+';window.SHOWS_EVENTS='+JSON.stringify(listings)+';'});
  });
  await page.goto('http://127.0.0.1:8000/');
  await expect(page.locator('#results')).toContainText('Punk showcase');
}

for(const width of [320,679,680,681,949,950,951,1440]){
 test('responsive layout at '+width+'px',async({page})=>{
  await page.setViewportSize({width,height:900});
  await openCalendar(page);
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

for (const viewport of [{width:390, height:844}, {width:1280, height:800}]) {
  test('scrolling keeps the current day below navigation at '+viewport.width+'px', async ({page}) => {
    await page.setViewportSize(viewport);
    const listings = [day, '2026-12-16', '2026-12-17'].flatMap(date => events.map(event => ({
      ...event, id:event.id+'-'+date, startsAt:date+event.startsAt.slice(10)
    })));
    await openCalendar(page, listings);
    const days = page.locator('.preview-day');
    await expect(days).toHaveCount(3);

    // Scroll into consecutive days, then back across the same boundary.
    for (const index of [0, 1, 0]) {
      const group = days.nth(index);
      const card = group.locator('[data-event]').nth(2);
      await card.evaluate(el => el.scrollIntoView({block:'start'}));
      await expect.poll(() => group.evaluate(el => {
        const nav = document.querySelector('.handbill-masthead').getBoundingClientRect();
        const heading = el.querySelector('.preview-day-heading');
        const box = heading.getBoundingClientRect();
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return Math.abs(nav.top) <= 1 && Math.abs(box.top - nav.bottom) <= 1 && heading.contains(hit);
      })).toBe(true);
      const heading = await group.locator('.preview-day-heading').boundingBox();
      expect((await card.boundingBox()).y).toBeGreaterThanOrEqual(heading.y + heading.height - 1);
    }
  });
}
