const {test, expect} = require('@playwright/test');
const {day, events, dataset} = require('./fixtures/visual-calendar.cjs');
const site = 'http://127.0.0.1:8000';

test.beforeEach(async ({page}) => {
  await page.clock.setFixedTime(new Date(day+'T12:00:00-08:00'));
  await page.route('**/events.js*', route => route.fulfill({contentType:'application/javascript',
    body:`window.SHOWS_DATASET=${JSON.stringify(dataset)};window.SHOWS_EVENTS=${JSON.stringify(events)};`}));
  await page.route('**/api/shows/feedback/config', route => route.fulfill({json:{enabled:true,sitekey:'test-sitekey'}}));
  await page.route('https://challenges.cloudflare.com/**', route => route.fulfill({contentType:'application/javascript',
    body:'window.turnstile = {render:()=>0, reset:()=>{}, getResponse:()=>"fixture-token"};'}));
  await page.route('**/calendar-publication.json', route => route.fulfill({json:{
    datasetSha256:'d'.repeat(64),publishedAt:'2026-12-14T23:10:00Z'}}));
});

for (const width of [320,390,1440]) {
  test('The full masthead stays in place during browsing and search at '+width, async ({page}) => {
    await page.setViewportSize({width,height:844});
    await page.goto(site);
    const masthead = page.locator('.handbill-masthead');
    await expect(masthead.getByText('PDX',{exact:true})).toBeVisible();
    await expect(masthead).not.toHaveClass(/is-compact/);
    const expanded = await masthead.boundingBox();
    await page.locator('footer').scrollIntoViewIfNeeded();
    await expect(masthead.locator('.masthead-line')).toBeInViewport();
    await expect(masthead.getByText('PDX',{exact:true})).toBeInViewport();
    expect((await masthead.boundingBox()).height).toBe(expanded.height);
    const published = page.locator('#calendarFreshness time');
    await expect(published).toBeVisible();
    await page.locator('#searchToggle').click();
    const field = page.locator('#search');
    await expect(field).toBeFocused();
    expect(await field.evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBeGreaterThanOrEqual(16);
    await expect.poll(async () => (await field.boundingBox()).y).toBeGreaterThanOrEqual(expanded.height);
    await expect(published).toHaveAttribute('datetime','2026-12-14T23:10:00.000Z');
  });
}

test('the calendar links to About without a named footer credit', async ({page}) => {
  await page.goto(site);
  const footer = page.locator('footer');
  await expect(footer.getByText(/Julie Owens|Built by/i)).toHaveCount(0);
  const about = footer.getByRole('link', {name:'About SHOWS'});
  await expect(about).toBeVisible();
  await about.click();
  await expect(page).toHaveURL(site+'/about/');
  await expect(page.getByRole('heading',{name:'Why SHOWS exists'})).toBeVisible();
  await expect(page.getByRole('link',{name:'Read the story behind SHOWS'})).toHaveAttribute('href','https://julieowens.me/projects/shows-case-study/');
  await expect(page.getByText(/independent project by Julie Owens/)).toBeVisible();
  await expect(page.locator('main')).not.toContainText('GitHub');
  await expect(page.locator('a[href*="github.com/julegan/shows"]')).toHaveCount(0);
});

test('Starday listing opens the venue website, while calendar export stays separate', async ({page}) => {
  const original = 'https://www.google.com/calendar/event?eid=fixture';
  const listing = {...events[0],id:'starday-link',title:'Deer Lodge',venue:'Starday Tavern',url:original,
    sources:[{name:'Starday Tavern',url:original,kind:'organizer'}],discovery:{sourceId:'starday-tavern'}};
  await page.route('**/events.js*',route=>route.fulfill({contentType:'application/javascript',
    body:'window.SHOWS_EVENTS='+JSON.stringify([listing])+';'}));
  await page.goto(site+'/?event=starday-link');
  const dialog = page.locator('#eventDialog');
  await expect(dialog.getByRole('link',{name:'Venue calendar',exact:true})).toHaveAttribute('href','https://stardaytavern.com/');
  await dialog.getByText('Sources & listing notes',{exact:true}).click();
  await expect(dialog.getByRole('link',{name:'Starday Tavern — venue calendar'})).toHaveAttribute('href','https://stardaytavern.com/');
  await dialog.getByText('Add to calendar',{exact:true}).click();
  await expect(dialog.getByRole('link',{name:'Google Calendar'})).toHaveAttribute('href',/calendar\.google\.com\/calendar\//);
});

for (const width of [320, 1440]) {
  test('quiet footer analytics disclosure leads to the local opt-out at '+width, async ({page}) => {
    await page.setViewportSize({width,height:844});
    await page.goto(site);
    const notice = page.locator('footer .shows-analytics-notice');
    await expect(notice).toHaveText('This site uses Google Analytics. Google Analytics opt-out');
    await expect(notice).toBeVisible();
    expect(await notice.evaluate(el=>el.scrollWidth <= el.clientWidth+1)).toBe(true);
    await notice.getByRole('link',{name:'Google Analytics opt-out'}).click();
    await expect(page).toHaveURL(site+'/privacy/#analytics');
    await expect(page.getByRole('heading',{name:'Analytics',exact:true})).toBeVisible();
    await expect(page.locator('#analyticsStatus')).toHaveText('Analytics is not active on this version of SHOWS.');
    await expect(page.locator('#analyticsOptOut')).toBeHidden();
  });
}

test('standalone analytics opt-out persists across visits without loading the vendor tag again', async ({page}) => {
  const fs = require('node:fs');
  const calls = [];
  // Simulate the production hostname using real local HTML and loader; no live analytics traffic.
  await page.route('https://shows.city/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/privacy/') return route.fulfill({contentType:'text/html',body:fs.readFileSync('privacy/index.html','utf8')});
    if (path === '/site-settings.js') return route.fulfill({contentType:'application/javascript',body:"window.SHOWS_GA4_ID='G-TEST12345';"});
    if (path === '/analytics.js') return route.fulfill({contentType:'application/javascript',body:fs.readFileSync('analytics.js','utf8')});
    if (path.endsWith('.css')) return route.fulfill({contentType:'text/css',body:''});
    return route.fulfill({status:404,body:''});
  });
  await page.route('https://www.googletagmanager.com/**', route => {
    calls.push(route.request().url());
    return route.fulfill({contentType:'application/javascript',body:''});
  });
  await page.goto('https://shows.city/privacy/#analytics');
  const control = page.getByRole('button',{name:'Turn off analytics in this browser'});
  await expect(control).toBeVisible();
  await expect.poll(()=>calls.length).toBe(1);
  await control.click();
  await expect(page.locator('#analyticsStatus')).toHaveText('Analytics is off in this browser.');
  await expect(control).toBeHidden();
  expect(await page.evaluate(()=>localStorage.getItem('shows.analytics.choice.v1'))).toBe('deny');
  expect(await page.evaluate(()=>window['ga-disable-G-TEST12345'] && !window.showsAnalytics.enabled)).toBe(true);
  await page.reload();
  await expect(page.locator('#analyticsStatus')).toHaveText('Analytics is off in this browser.');
  await expect(control).toBeHidden();
  expect(await page.evaluate(()=>window.showsAnalytics.enabled)).toBe(false);
  await expect(page.locator('#shows-google-tag')).toHaveCount(0);
  expect(calls.length).toBe(1);
});

test('submission and event correction send only review data and restore focus', async ({page}) => {
  const reports = [];
  await page.route('**/api/shows/feedback', async route => {
    reports.push(route.request().postDataJSON());
    await route.fulfill({status:201,json:{success:true}});
  });
  await page.goto(site);
  const submitShow = page.getByRole('link',{name:'Submit a show'});
  await expect.poll(() => page.evaluate(()=>window.SHOWS_FEEDBACK_READY)).toBe(true);
  await submitShow.click();
  const dialog = page.locator('#feedbackDialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Your report will be public.',{exact:false})).toBeVisible();
  await expect(dialog.locator('#feedbackCategory')).toHaveValue('missing-event');
  await expect(dialog.locator('#feedbackCategory')).toBeHidden();
  await dialog.getByLabel('Original event or announcement link').fill('https://example.com/announcement');
  await dialog.getByLabel('Show details (required)').fill('Fixture show missing from the test calendar.');
  await dialog.getByRole('button',{name:'Send for review'}).click();
  await expect(dialog.locator('#feedbackStatus')).toContainText('within a few days');
  await dialog.getByRole('button',{name:'Done'}).click();
  await expect(submitShow).toBeFocused();
  expect(reports[0]).toEqual({category:'missing-event',details:'Fixture show missing from the test calendar.',link:'https://example.com/announcement',eventId:'',token:'fixture-token'});

  const card = page.locator('#results [data-event]').filter({hasText:'Punk showcase'}).first();
  const id = await card.getAttribute('data-event');
  await card.click();
  const sheet = page.locator('#eventDialog');
  await sheet.getByText('Sources & listing notes',{exact:true}).click();
  const report = sheet.getByRole('button',{name:'Report a correction'});
  await report.click();
  await expect(dialog.getByText('Listing:',{exact:false})).toContainText('Punk showcase');
  await expect(dialog.locator('#feedbackCategory')).toHaveValue('correction');
  await dialog.locator('#feedbackCategory').selectOption('cancellation');
  await dialog.getByLabel('Details (required)').fill('The organizer announced this fixture show was canceled.');
  await dialog.getByRole('button',{name:'Send feedback'}).click();
  await dialog.getByRole('button',{name:'Done'}).click();
  await expect(report).toBeFocused();
  expect(reports[1].category).toBe('cancellation');
  expect(reports[1].eventId).toBe(id);
});

test('standalone analytics sanitizes URLs and honors browser privacy signals', async ({page}) => {
  const fs = require('node:fs');
  const calls = [];
  await page.route('https://shows.city/**', route => route.fulfill({contentType:'text/html',
    body:'<!doctype html><main></main>'}));
  await page.route('https://www.googletagmanager.com/**', route => { calls.push(route.request().url()); return route.fulfill({body:''}); });
  await page.goto('https://shows.city/?event=fixture#event=fixture');
  await page.evaluate(()=>{window.SHOWS_GA4_ID='G-TEST12345';});
  await page.addScriptTag({content:fs.readFileSync('analytics.js','utf8')});
  await expect.poll(()=>calls.length).toBe(1);
  expect(await page.evaluate(()=>Array.from(window.dataLayer[2])[2].page_location)).toBe('https://shows.city/');
  await page.addInitScript(()=>Object.defineProperty(navigator,'globalPrivacyControl',{value:true}));
  await page.reload();
  await page.evaluate(()=>{window.SHOWS_GA4_ID='G-TEST12345';});
  await page.addScriptTag({content:fs.readFileSync('analytics.js','utf8')});
  expect(await page.evaluate(()=>window.showsAnalytics.enabled)).toBe(false);
  expect(calls.length).toBe(1);
});

test('small-screen reports explain requirements and keep input through errors', async ({page}) => {
  await page.setViewportSize({width:320,height:568});
  let sent = 0;
  await page.route('**/api/shows/feedback', route => {
    sent++;
    return route.fulfill({status:201,json:{success:true}});
  });
  await page.goto(site);
  await expect.poll(() => page.evaluate(()=>window.SHOWS_FEEDBACK_READY)).toBe(true);
  await page.getByRole('link',{name:'Submit a show'}).click();
  const dialog = page.locator('#feedbackDialog');
  expect(await dialog.evaluate(el=>el.scrollWidth <= el.clientWidth)).toBe(true);
  const showDetails = dialog.getByLabel('Show details (required)');
  await expect(showDetails).toHaveAccessibleDescription(/lineup.*10–2,000.*public/);
  await expect(dialog.getByLabel('Report type')).toBeHidden();
  await page.keyboard.press('Escape');
  await page.getByRole('link',{name:'Feedback, corrections & support'}).click();
  const details = dialog.getByLabel('Details (required)');
  await details.fill('Fixture listing on Friday');
  await dialog.getByLabel('Report type').selectOption('cancellation');
  await expect(dialog).toHaveAccessibleName('Feedback & support');
  await expect(details).toHaveAccessibleDescription(/canceled/);
  const link = dialog.locator('#feedbackLink');
  await link.fill('http://example.com/event');
  await dialog.locator('#feedbackSubmit').click();
  await expect(link).toBeFocused();
  expect(await link.evaluate(el=>el.validity.customError)).toBe(true);
  await expect(details).toHaveValue('Fixture listing on Friday');
  expect(sent).toBe(0);
  await link.fill('https://example.com/event');
  await dialog.locator('#feedbackSubmit').click();
  await expect(dialog.locator('#feedbackDone')).toBeFocused();
  expect(sent).toBe(1);
});

test('Escape returns to controls and more events continues at the next listing', async ({page}) => {
  const rows = Array.from({length:61},(_,i)=>({...events[0],id:'show-'+i,title:'Punk show '+i}));
  await page.route('**/events.js*',route=>route.fulfill({contentType:'application/javascript',
    body:'window.SHOWS_EVENTS='+JSON.stringify(rows)+';'}));
  await page.goto(site);
  await page.locator('#searchToggle').click();
  await page.locator('#search').fill('Punk');
  await page.keyboard.press('Escape');
  await expect(page.locator('#searchToggle')).toBeFocused();
  await expect(page.locator('#search')).toHaveValue('Punk');
  await page.locator('#filterToggle').click();
  await page.locator('#freeOnly').press('Escape');
  await expect(page.locator('#filterToggle')).toBeFocused();
  await expect(page.locator('#filterPanel')).toBeHidden();
  await page.getByRole('button',{name:'Show 1 more event ↓'}).press('Enter');
  const last = page.locator('#results .preview-event').nth(60);
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport();
  await expect(page.locator('#showMore')).toBeHidden();
});
