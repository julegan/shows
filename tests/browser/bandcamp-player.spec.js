const {test, expect} = require('@playwright/test');

test('featured artist embeds load on request and unload on switch and close', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.clock.setFixedTime(new Date('2026-12-14T12:00:00-08:00'));
  await page.addInitScript(() => {
    window.musicEvents = [];
    window.showsAnalytics = {track: (name, params) => window.musicEvents.push({name, params})};
  });
  await page.route('**/analytics.js*', route => route.fulfill({contentType:'application/javascript',body:''}));
  const eventId = 'auto-black-water-2026-12-18-b020152f227a';
  const fixture = {
    id: eventId, title: 'NIGHTFELL / SPIRIT POSSESSION / PUERTA NEGRA', venue: 'Black Water',
    category: 'Music', startsAt: '2026-12-18T19:00:00-08:00',
    url: 'https://bar.blackwaterpdx.com/', sources: [], tags: []
  };
  await page.route('**/events.js*', route => route.fulfill({
    contentType: 'application/javascript',
    body: 'window.SHOWS_EVENTS = ' + JSON.stringify([fixture]) + ';'
  }));
  const playerRequests = [];
  await page.route('https://bandcamp.com/EmbeddedPlayer/**', async route => {
    playerRequests.push(route.request().url());
    // Simulate the provider's width-dependent cover visibility; this is not
    // a live provider-rendering test. A genuinely narrow iframe hides the art.
    await route.fulfill({contentType: 'text/html', body: `<!doctype html>
      <style>
        * { box-sizing: border-box; }
        body { margin: 0; }
        main { display: flex; height: 120px; }
        [role="img"] { flex: 0 0 120px; background: #8e8575; }
        section { flex: 1; padding: 8px; display: grid; align-content: space-between; }
        @media (max-width: 399px) { [role="img"] { display: none; } }
      </style>
      <main><div role="img" aria-label="Album cover"></div>
        <section><div>Release title</div>
          <div><button>Play preview</button> <button>Previous track</button> <button>Next track</button></div>
          <input type="range" aria-label="Seek">
        </section>
      </main>`});
  });
  await page.route('https://**/*', route => {
    if (route.request().url().startsWith('https://bandcamp.com/EmbeddedPlayer/')) return route.fallback();
    return route.abort();
  });
  await page.goto('http://127.0.0.1:8000/');
  const feature = page.getByRole('region', {name: 'On the bill this week'});
  const show = feature.getByRole('button', {name: /Spirit Possession/});
  await show.click();
  const dialog = page.locator('#eventDialog');
  const lineup = dialog.getByRole('region', {name: 'Listen to the lineup'});
  await expect(lineup.getByRole('heading')).toBeVisible();
  await expect(lineup.getByRole('link', {name: 'Open on Bandcamp'})).toHaveCount(3);
  await expect(lineup.locator('iframe')).toHaveCount(0);
  expect(playerRequests).toHaveLength(0);

  const spirit = lineup.getByRole('button', {name: 'Load player for Spirit Possession'});
  await spirit.focus();
  await page.keyboard.press('Enter');
  const frame = lineup.locator('iframe');
  await expect(frame).toHaveAttribute('title', /Spirit Possession/);
  await expect(lineup.getByRole('button', {name: 'Close player for Spirit Possession'})).toBeFocused();
  await expect(lineup.frameLocator('iframe').getByRole('button', {name: 'Play preview'})).toBeVisible();
  await expect(frame).toHaveAttribute('src', /size=large\/tracklist=false\/artwork=small\/$/);
  const mount = lineup.locator('.sheet-player:not([hidden])');
  const provider = lineup.frameLocator('iframe');
  const cover = provider.getByRole('img', {name:'Album cover'});
  for (const width of [320, 390, 430, 1024, 390]) {
    await page.setViewportSize({width, height: 844});
    // ResizeObserver runs after layout. Check the whole frame fits its mount.
    await expect.poll(async () => {
      const [box, slot] = await Promise.all([frame.boundingBox(), mount.boundingBox()]);
      return Math.max(Math.abs(box.width-slot.width), Math.abs(box.height-slot.height));
    }).toBeLessThan(0.75);
    const box = await frame.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width + 0.75);
    expect(box.height).toBeCloseTo(box.width * 120 / 400, 0);
    expect(await frame.evaluate(node => [node.offsetWidth, node.offsetHeight])).toEqual([400, 120]);
    await expect(cover).toBeVisible();
    const artwork = await cover.boundingBox();
    expect(artwork.width).toBeCloseTo(artwork.height, 0);
    expect(artwork.width).toBeCloseTo(box.width * 120 / 400, 0);
    // Check all the full-layout controls, including the last one on the right,
    // remain inside the visible transformed iframe rather than being clipped.
    for (const control of [provider.getByRole('button', {name:'Play preview'}),
      provider.getByRole('button', {name:'Previous track'}), provider.getByRole('button', {name:'Next track'}),
      provider.getByRole('slider', {name:'Seek'})]) {
      await expect(control).toBeVisible();
      const c = await control.boundingBox();
      expect(c.x).toBeGreaterThanOrEqual(box.x - 0.75);
      expect(c.y).toBeGreaterThanOrEqual(box.y - 0.75);
      expect(c.x+c.width).toBeLessThanOrEqual(box.x+box.width+0.75);
      expect(c.y+c.height).toBeLessThanOrEqual(box.y+box.height+0.75);
    }
  }
  expect(playerRequests).toHaveLength(1);

  await lineup.getByRole('button', {name: 'Load player for Nightfell'}).click();
  await expect(frame).toHaveCount(1);
  await expect(frame).toHaveAttribute('title', /Nightfell/);
  await expect(lineup.frameLocator('iframe').getByRole('button', {name: 'Play preview'})).toBeVisible();
  expect(playerRequests).toHaveLength(2);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(dialog.locator('iframe')).toHaveCount(0);
  await expect(show).toBeFocused();

  const signals = await page.evaluate(() => window.musicEvents.filter(record => record.name.startsWith('shows_music_')));
  expect(signals.map(record => record.name)).toEqual([
    'shows_music_impression', 'shows_music_impression', 'shows_music_impression',
    'shows_music_request', 'shows_music_request'
  ]);
  expect(signals.at(-1).params).toMatchObject({artist_id: 'nightfell-pdx', provider: 'bandcamp', featured: true});

  await page.goto('http://127.0.0.1:8000/?event=' + eventId);
  await expect(lineup.getByRole('heading')).toBeVisible();
  await expect(dialog.locator('iframe')).toHaveCount(0);
  await page.clock.setFixedTime(new Date('2026-12-21T12:00:00-08:00'));
  await page.goto('http://127.0.0.1:8000/?event=' + eventId);
  await expect(dialog).toBeVisible();
  await expect(lineup).toHaveCount(0);
});
