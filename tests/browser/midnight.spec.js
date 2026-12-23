const { test, expect } = require('@playwright/test');
const { events, dataset } = require('./fixtures/visual-calendar.cjs');

const site = 'http://127.0.0.1:8000/';
test.use({ timezoneId: 'Asia/Tokyo', viewport: { width: 390, height: 844 } });

test.beforeEach(async ({ page }) => {
  await page.route('**/events.js*', route => route.fulfill({
    contentType: 'application/javascript',
    body: `window.SHOWS_DATASET=${JSON.stringify(dataset)};window.SHOWS_EVENTS=${JSON.stringify(events)};`
  }));
});

test('Midnight switches on and off in Portland time on an open calendar', async ({ page }) => {
  const button = page.getByRole('button', { name: 'Spin the disco ball' });
  const home = page.locator('h1 a');
  await page.clock.install({ time: new Date('2026-12-23T07:59:00Z') });
  await page.clock.pauseAt(new Date('2026-12-23T07:59:59Z'));
  await page.goto(site);
  await expect(button).toHaveCount(0);
  const height = (await page.locator('header.handbill-masthead').boundingBox()).height;
  await page.clock.fastForward(1000);
  await expect(button).toBeVisible();
  await expect(home).toHaveAttribute('href', './');
  await expect(page.locator('footer img[alt="SHOWS"]')).toHaveAttribute('src', './shows-wordmark.svg');
  expect((await page.locator('header.handbill-masthead').boundingBox()).height).toBe(height);
  await page.clock.fastForward(10 * 86400000 - 1000);
  await expect(button).toBeVisible();
  await button.focus();
  await page.clock.fastForward(1000);
  await expect(page.locator('.midnight')).toHaveCount(0);
  await expect(home).toBeFocused();
  await expect(home.locator('img')).toBeVisible();
  await page.reload();
  await expect(button).toHaveCount(0);
});

test('the mirror ball spins independently of the link and respects reduced motion', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-01T23:00:00-08:00'));
  await page.goto(site);
  const spin = page.getByRole('button', { name: 'Spin the disco ball' });
  const canvas = page.locator('.midnight canvas');
  await expect(spin).toBeVisible();
  // WebKit may report the rendered SVG width as naturalWidth. Check the
  // source dimensions separately from the decoded image and responsive fit.
  const art = page.locator('.midnight-art');
  await expect(art).toBeVisible();
  const source = await art.evaluate(img => {
    const svg = new DOMParser().parseFromString(atob(img.src.split(',')[1]), 'image/svg+xml').documentElement;
    return [img.complete, img.naturalWidth > 0, svg.getAttribute('width'), svg.getAttribute('height')];
  });
  expect(source).toEqual([true, true, '462', '120']);
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(async () => {
      const target = await spin.boundingBox();
      const logo = await page.locator('h1 img').boundingBox();
      const image = await art.boundingBox();
      return target.width >= 44 && Math.abs(target.x + target.width / 2 - logo.x - logo.width * .4697) < 1 &&
        Math.abs(image.width - logo.width) < 1 && Math.abs(image.height - image.width * 120 / 462) < 1 &&
        Math.abs(target.y + target.height / 2 - image.y - image.height * .5292) < 1;
    }).toBe(true);
  }
  await spin.click();
  await expect(canvas).toHaveCSS('opacity', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(canvas).toHaveCSS('opacity', '0');
  await spin.press('Space');
  await expect(canvas).toHaveCSS('opacity', '1');
  await expect(canvas).toHaveCSS('opacity', '0');
  await expect(page).toHaveURL(site);
  await page.locator('#searchToggle').click();
  await expect(page.locator('#search')).toBeFocused();
});
