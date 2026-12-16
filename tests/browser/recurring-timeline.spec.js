const { test, expect } = require('@playwright/test');
const {events: base} = require('./fixtures/visual-calendar.cjs');
const day = '2026-12-15';
const site = 'http://127.0.0.1:8000/';
const artwork = {url:'https://example.invalid/flyer.png',sourceUrl:'https://example.invalid/original',origin:'official-event-page'};
function listing(id,title,date,hour,extra={}) {
  return {...base[1],id,title,startsAt:date+'T'+String(hour).padStart(2,'0')+':00:00-08:00',
    venue:'Fixture Hall',startTimeKind:'show',musicStyles:['Electronic & dance'],artwork,...extra};
}
const weekly = ['2026-12-01','2026-12-08',day].map((date,i)=>listing('weekly-'+i,'Resident DJ',date,20));
const monthly = ['2026-10-15','2026-11-15',day].map((date,i)=>listing('monthly-'+i,'Record Night',date,12,{artwork:{...artwork,usageApproved:false}}));
const unconfirmed = ['2026-12-01','2026-12-08',day].map((date,i)=>listing('unconfirmed-'+i,'Unconfirmed recurrence',date,22,{sources:[]}));
const differentBill = ['2026-12-01','2026-12-08',day].map((date,i)=>listing('varied-'+i,'Guest showcase',date,23,{sourcePerformers:[{name:'Guest '+i}]}));
const events = [...weekly,...monthly,...unconfirmed,...differentBill,
  listing('one-off','Guest DJ: Cold Signal',day,21),
  listing('moved','Resident DJ',day,16,{venue:'Another Hall',movedFrom:'Fixture Hall'}),
  listing('only-two-a','Two listed dates','2026-12-08',18),
  listing('only-two-b','Two listed dates',day,18),
  listing('other-venue','Resident DJ',day,17,{venue:'Other Fixture Hall'}),
  listing('no-time','No time confirmed',day,0,{startTimeKind:'date-only'}),
  listing('uncertain','Status review',day,19,{statusReview:'Postponed — details pending'})];

test.beforeEach(async ({page}) => {
  await page.clock.setFixedTime(new Date(day+'T10:00:00-08:00'));
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if (url.href===artwork.url) return route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="120"><rect width="100" height="120" fill="white"/></svg>'});
    if(url.origin!==new URL(site).origin)return route.abort();
    if(url.pathname==='/events.js')return route.fulfill({contentType:'application/javascript',body:'window.SHOWS_EVENTS='+JSON.stringify(events)+';'});
    return route.continue();
  });
});

for (const width of [320,390,1280]) for (const mode of ['thumbnail','text']) {
  test('mixed timeline ('+mode+'), details and stable recurrence at '+width, async ({page}, info) => {
    await page.setViewportSize({width,height:844});
    await page.goto(site+(mode==="text"?"?recurring=text":""));
    const rows=page.locator('.handbill-list > .preview-event');
    await expect(rows).toHaveCount(10);
    expect(await rows.evaluateAll(els=>els.map(el=>el.dataset.event))).toEqual([
      'no-time','monthly-2','moved','other-venue','only-two-b','uncertain','weekly-2','one-off','unconfirmed-2','varied-2'
    ]);
    await expect(page.locator('.preview-event-compact')).toHaveCount(2);
    const resident=page.locator('.preview-event[data-event="weekly-2"]');
    const guest=page.locator('.preview-event[data-event="one-off"]');
    await expect(resident).toHaveAccessibleName(/8:00 PM.*Resident DJ.*Fixture Hall.*Weekly.*View details/i);
    await expect(page.locator('.preview-event[data-event="monthly-2"]')).toContainText('Monthly');
    await expect(page.locator('.preview-event-compact img')).toHaveCount(mode==='thumbnail'?1:0);
    await expect(page.locator('.preview-event[data-event="monthly-2"] .preview-art')).toHaveCount(0);
    if (mode==='thumbnail') {
      const thumbnail=resident.locator('.preview-art');
      await thumbnail.scrollIntoViewIfNeeded();
      await expect(thumbnail.locator('img')).toHaveJSProperty('complete',true);
      await expect.poll(()=>thumbnail.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
      const compactArt=await thumbnail.boundingBox(), fullArt=await guest.locator('.preview-art').boundingBox();
      expect(compactArt.width).toBeLessThan(fullArt.width);
      expect(compactArt.height).toBeLessThan(fullArt.height);
      expect(await thumbnail.locator('img').evaluate(img=>getComputedStyle(img).objectFit)).toBe('contain');
      await expect(thumbnail).toHaveAttribute('aria-hidden','true');
    }
    await expect(guest.locator('img')).toHaveCount(1);
    await expect(page.locator('[data-event="moved"].preview-event .bill-notice')).toHaveText('Moved to Another Hall');
    await expect(page.locator('[data-event="uncertain"].preview-event .bill-notice')).toContainText('Postponed');
    await expect(page.locator('.handbill-list .preview-day-heading')).toHaveCount(1);
    await expect(page.locator('.preview-day-heading')).toContainText('10 listings');
    expect((await resident.boundingBox()).height).toBeGreaterThanOrEqual(44);
    expect((await resident.boundingBox()).height).toBeLessThan((await guest.boundingBox()).height);
    const clocks=await rows.locator('.bill-clock').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().x));
    expect(new Set(clocks).size).toBe(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByText('Resident DJ',{exact:true}).first().scrollIntoViewIfNeeded();
    await info.attach('mixed-timeline-'+mode+'-'+width,{body:await page.screenshot(),contentType:'image/png'});

    await resident.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#eventDialog')).toBeVisible();
    await expect(page.locator('#dialogTitle')).toHaveText('Resident DJ');
    await expect(page.locator('.sheet-poster img')).toHaveCount(1);
    await expect(page.locator('.sheet-poster img')).toHaveJSProperty('complete',true);
    await expect(page.locator('#eventDialog [data-share="weekly-2"]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(resident).toBeFocused();
    await page.locator('#searchToggle').click();
    await page.locator('#search').fill('Resident DJ');
    await expect(resident).toHaveClass(/preview-event-compact/);
    await expect(resident.locator('img')).toHaveCount(mode==='thumbnail'?1:0);
    await expect(guest).toHaveCount(0);
  });
}
