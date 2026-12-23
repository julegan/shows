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

for (const width of [320,390,1280]) {
  test('recurrence indicator, standard row and stable chronology at '+width, async ({page}, info) => {
    await page.setViewportSize({width,height:844});
    // Even an old comparison URL must use the standard row now.
    await page.goto(site+(width===320?"?recurring=text":""));
    const rows=page.locator('.handbill-list > .preview-event');
    await expect(rows).toHaveCount(10);
    expect(await rows.evaluateAll(els=>els.map(el=>el.dataset.event))).toEqual([
      'no-time','monthly-2','moved','other-venue','only-two-b','uncertain','weekly-2','one-off','unconfirmed-2','varied-2'
    ]);
    await expect(page.locator('.preview-event-compact')).toHaveCount(0);
    await expect(rows.locator('.bill-frequency')).toHaveCount(2);
    const resident=page.locator('.preview-event[data-event="weekly-2"]');
    const guest=page.locator('.preview-event[data-event="one-off"]');
    await expect(resident).toHaveAccessibleName(/8:00 PM.*Resident DJ.*Fixture Hall.*Weekly.*View details/i);
    await expect(resident.locator('.preview-meta .bill-frequency')).toHaveText('Weekly');
    await expect(page.locator('.preview-event[data-event="monthly-2"] .bill-frequency')).toHaveText('Monthly');
    await expect(page.locator('.preview-event[data-event="monthly-2"] .preview-art')).toHaveCount(0);
    await expect(guest.locator('.bill-frequency')).toHaveCount(0);
    await expect(resident.locator('.bill-note')).toHaveText('$15 · 21+');
    const residentArt=resident.locator('.preview-art'), guestArt=guest.locator('.preview-art');
    await residentArt.scrollIntoViewIfNeeded();
    await expect.poll(()=>residentArt.locator('img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
    const a=await residentArt.boundingBox(), b=await guestArt.boundingBox();
    // Browsers may report fractional geometry with tiny floating-point differences.
    expect(a.width).toBeCloseTo(b.width,2);
    expect(a.height).toBeCloseTo(b.height,2);
    expect(await residentArt.locator('img').evaluate(img=>getComputedStyle(img).objectFit)).toBe('contain');
    await expect(residentArt).toHaveAttribute('aria-hidden','true');
    // Exact matching style rules for recurring and one-off listings. Content
    // may wrap to different heights, but typography and row density are equal.
    const styles=row=>row.evaluate(el=>{
      const rowStyle=getComputedStyle(el),titleStyle=getComputedStyle(el.querySelector('.preview-event-title'));
      return [rowStyle.minHeight,rowStyle.paddingBlockStart,rowStyle.paddingBlockEnd,
        titleStyle.fontSize,titleStyle.fontWeight,titleStyle.lineHeight,titleStyle.letterSpacing];
    });
    expect(await styles(resident)).toEqual(await styles(guest));
    await expect(guest.locator('img')).toHaveCount(1);
    await expect(page.locator('[data-event="moved"].preview-event .bill-notice')).toHaveText('Moved to Another Hall');
    await expect(page.locator('[data-event="uncertain"].preview-event .bill-notice')).toContainText('Postponed');
    await expect(page.locator('.handbill-list .preview-day-heading')).toHaveCount(1);
    await expect(page.locator('.preview-day-heading')).toContainText('10 listings');
    expect((await resident.boundingBox()).height).toBeGreaterThanOrEqual(44);
    const clocks=await rows.locator('.bill-clock').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().x));
    expect(new Set(clocks).size).toBe(1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByText('Resident DJ',{exact:true}).first().scrollIntoViewIfNeeded();
    await info.attach('recurrence-indicator-'+width,{body:await page.screenshot(),contentType:'image/png'});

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
    await expect(resident).toHaveClass('preview-event');
    await expect(resident.locator('.bill-frequency')).toHaveText('Weekly');
    await expect(resident.locator('img')).toHaveCount(1);
    await expect(guest).toHaveCount(0);
  });
}

test('reviewed Church of Hive Sundays retain Weekly across guest bills and categories', async ({page}) => {
  const url = n=>'https://www.startheaterportland.com/tm-event/church-of-hive'+(n?'-'+n:'')+'/';
  const hive=(id,title,date,n,extra={})=>listing(id,title,date,21,{
    venue:'Star Theater',category:'Music',url:url(n),
    sources:[{kind:'organizer',url:url(n),checkedAt:'2026-12-21'}],...extra});
  const dates=[
    hive('hive-guests','CHURCH OF HIVE : SKULLY : AURORA','2026-12-27','',{sourceBilling:'Skully and Aurora'}),
    hive('hive-jan3','CHURCH OF HIVE','2027-01-03',2,{sourcePerformers:[{name:'Different DJ'}]}),
    hive('hive-jan10','CHURCH OF HIVE','2027-01-10',3,{category:'Unclassified'}),
    hive('hive-jan17','CHURCH OF HIVE','2027-01-17',4),
    hive('hive-unverified','CHURCH OF HIVE','2026-12-27',5,{sources:[]}),
    hive('hive-status','CHURCH OF HIVE','2026-12-27',6,{statusReview:'Postponed'}),
    hive('hive-other-venue','CHURCH OF HIVE','2026-12-27',7,{venue:'Other Hall'}),
    hive('hive-other-url','CHURCH OF HIVE','2026-12-27',8,{url:'https://example.org/other',sources:[{kind:'organizer',url:'https://example.org/other',checkedAt:'2026-12-21'}]}),
    hive('hive-weekday','CHURCH OF HIVE','2026-12-28',9)
  ];
  await page.route('**/events.js',route=>route.fulfill({contentType:'application/javascript',body:'window.SHOWS_EVENTS='+JSON.stringify(dates)+';'}));
  await page.goto(site+'?date=2026-12-27');
  for (const id of ['hive-guests','hive-jan3','hive-jan10','hive-jan17']) {
    const row=page.locator('.preview-event[data-event="'+id+'"]');
    await expect(row.locator('.bill-frequency')).toHaveText('Weekly');
  }
  for (const id of ['hive-unverified','hive-status','hive-other-venue','hive-other-url','hive-weekday'])
    await expect(page.locator('.preview-event[data-event="'+id+'"] .bill-frequency')).toHaveCount(0);
  await expect(page.locator('.preview-event[data-event="hive-guests"]')).toContainText('SKULLY : AURORA');
  await page.goto(site+'?view=places&date=2026-12-27');
  const series=page.locator('.place-series').filter({hasText:'Church of Hive'});
  await expect(series).toHaveCount(1);
  await expect(series).toContainText('Weekly in listed dates · 4 upcoming');
});
