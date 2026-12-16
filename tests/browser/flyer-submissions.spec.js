const {test,expect}=require('@playwright/test');
const {day,events,dataset}=require('./fixtures/visual-calendar.cjs');
const site='http://127.0.0.1:8000';
const file={name:'fixture-flyer.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAMCAIAAADQ/GvKAAAAFElEQVR4nGPUMLJhwAaYsIqOaAkAvcQArqG8n1EAAAAASUVORK5CYII=','base64')};
const ticket='12345678-1234-1234-1234-123456789abc';
async function setup(page,config) {
  await page.clock.setFixedTime(new Date(day+'T12:00:00-08:00'));
  await page.route('**/events.js*',route=>route.fulfill({contentType:'application/javascript',body:
    `window.SHOWS_DATASET=${JSON.stringify(dataset)};window.SHOWS_EVENTS=${JSON.stringify(events)};`}));
  await page.route('**/api/shows/feedback/config',route=>route.fulfill({json:{enabled:true,sitekey:'fixture',...config}}));
  await page.route('https://challenges.cloudflare.com/**',route=>route.fulfill({contentType:'application/javascript',
    body:'window.turnstile = {render:(_,o)=>{window.action=o.action;return 0},reset:()=>{},remove:()=>{},getResponse:()=> "fixture-token"};'}));
  await page.goto(site);
  await expect.poll(()=>page.evaluate(()=>window.SHOWS_FEEDBACK_READY)).toBe(true);
  await page.getByRole('link',{name:'Submit a show'}).click();
  await expect(page.locator('#feedbackSubmit')).toBeEnabled();
  return page.locator('#feedbackDialog');
}
for(const width of [320,390,1280]) {
  test('flyer choice, privacy, retry and private upload on '+width,async({page},info)=>{
    await page.setViewportSize({width,height:740});
    let reservations=0, uploads=0, publicReports=0;
    await page.route('**/api/shows/feedback',r=>{publicReports++;return r.fulfill({status:201,json:{success:true}});});
    await page.route('**/api/shows/flyers/authorize',r=>{
      reservations++;
      expect(r.request().postDataJSON()).toEqual({
        category:'missing-event',details:'Fixture show at Fixture Hall on Friday',link:'https://example.org/announcement',
        eventId:'',token:'fixture-token',rights:true
      });
      return r.fulfill({status:201,json:{ticket}});
    });
    await page.route('**/api/shows/flyers/upload',r=>{
      uploads++;
      expect(r.request().headers()['x-shows-flyer-ticket']).toBe(ticket);
      expect(r.request().headers()['content-type']).toBe('application/octet-stream');
      expect(r.request().postDataBuffer().equals(file.buffer)).toBe(true);
      return uploads===1?r.fulfill({status:503,json:{error:'processing-failed'}}):r.fulfill({status:201,json:{success:true}});
    });
    const dialog=await setup(page,{flyersEnabled:true});
    const chooser=dialog.getByLabel('Event flyer (optional)');
    const details=dialog.getByLabel('Details (required)');
    await details.fill('Fixture show at Fixture Hall on Friday');
    await dialog.getByLabel('Original event or announcement link').fill('https://example.org/announcement');
    await expect(dialog.getByText('Your report will be public.',{exact:false})).toBeVisible();
    await chooser.setInputFiles({name:'bad.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg/>')});
    await expect(dialog.locator('#feedbackFlyerError')).toContainText('JPG, PNG or WebP');
    await dialog.getByRole('button',{name:'Send report'}).click();
    expect(reservations).toBe(0);expect(publicReports).toBe(0);
    await chooser.setInputFiles(file);
    await expect.poll(()=>page.evaluate(()=>window.action)).toBe('shows_flyer');
    await expect(dialog.getByText('Your flyer submission is held privately for review.',{exact:false})).toBeVisible();
    await expect(dialog.getByText('Your report will be public.',{exact:false})).toBeHidden();
    const rights=dialog.getByRole('checkbox',{name:/I have permission/});
    await expect(rights).not.toBeChecked();
    await dialog.getByRole('button',{name:'Send report'}).click();
    expect(reservations).toBe(0);
    await rights.check();
    await expect(rights).toBeChecked();
    expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    await info.attach('flyer-form-'+width,{body:await page.screenshot(),contentType:'image/png'});
    await dialog.getByRole('button',{name:'Send report'}).click();
    await expect(dialog.locator('#feedbackStatus')).toContainText("couldn't be processed");
    await expect(details).toHaveValue('Fixture show at Fixture Hall on Friday');
    await expect(rights).toBeChecked();
    expect(await chooser.evaluate(el=>el.files.length)).toBe(1);
    await dialog.getByRole('button',{name:'Send report'}).click();
    await expect(dialog.locator('#feedbackStatus')).toContainText('Publication is not guaranteed');
    await dialog.getByRole('button',{name:'Done'}).click();
    await expect(page.getByRole('link',{name:'Submit a show'})).toBeFocused();
    expect(reservations).toBe(2);expect(uploads).toBe(2);expect(publicReports).toBe(0);
  });
}
test('text-only submission still works when uploads are disabled or flyer is removed',async({page})=>{
  const reports=[];
  await page.route('**/api/shows/feedback',r=>{reports.push(r.request().postDataJSON());return r.fulfill({status:201,json:{success:true}});});
  let dialog=await setup(page,{flyersEnabled:false});
  await expect(dialog.getByLabel('Event flyer (optional)')).toBeHidden();
  await dialog.getByLabel('Details (required)').fill('Fixture show with no flyer');
  await dialog.getByRole('button',{name:'Send report'}).click();
  await dialog.getByRole('button',{name:'Done'}).click();
  dialog=await setup(page,{flyersEnabled:true});
  await dialog.getByLabel('Event flyer (optional)').setInputFiles(file);
  await expect.poll(()=>page.evaluate(()=>window.action)).toBe('shows_flyer');
  await dialog.getByRole('button',{name:'Remove flyer'}).click();
  await expect.poll(()=>page.evaluate(()=>window.action)).toBe('shows_feedback');
  await expect(dialog.getByLabel('Event flyer (optional)')).toBeFocused();
  await dialog.getByLabel('Report type').selectOption('idea');
  await expect(dialog.getByLabel('Event flyer (optional)')).toBeHidden();
  await dialog.getByLabel('Details (required)').fill('Fixture text report without file');
  await dialog.getByRole('button',{name:'Send report'}).click();
  await dialog.getByRole('button',{name:'Done'}).click();
  expect(reports.length).toBe(2);
  expect(reports.every(report=>!('rights' in report)&&!('flyer' in report))).toBe(true);
});
test('hosted preview exercises attachment UX without sending image bytes',async({page})=>{
  let reports=0,uploads=0;
  await page.route('**/api/shows/flyers/**',r=>{uploads++;return r.abort();});
  await page.route('**/api/shows/feedback',r=>{
    reports++;expect(r.request().postDataJSON().rights).toBeUndefined();
    return r.fulfill({status:201,json:{success:true,preview:true}});
  });
  const dialog=await setup(page,{preview:true});
  await dialog.getByLabel('Event flyer (optional)').setInputFiles(file);
  await dialog.getByRole('checkbox',{name:/I have permission/}).check();
  await dialog.getByLabel('Details (required)').fill('Fixture preview details only');
  await expect(dialog.getByText('Selected flyers stay on your device.',{exact:false})).toBeVisible();
  await dialog.getByRole('button',{name:'Send report'}).click();
  await expect(dialog.locator('#feedbackStatus')).toContainText('Your flyer stayed on your device');
  expect(reports).toBe(1);expect(uploads).toBe(0);
});
