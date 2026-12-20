const {test,expect}=require('@playwright/test');
const http=require('node:http');
const {day,events,dataset}=require('./fixtures/visual-calendar.cjs');
const site='http://127.0.0.1:8000';
const file={name:'fixture-flyer.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAMCAIAAADQ/GvKAAAAFElEQVR4nGPUMLJhwAaYsIqOaAkAvcQArqG8n1EAAAAASUVORK5CYII=','base64')};
const ticket='12345678-1234-1234-1234-123456789abc';
// Playwright WebKit can report null for intercepted Blob request bodies.
// Use a real same-origin loopback receiver to assert the actual wire bytes
// in every engine, rather than relaxing the assertion for WebKit.
async function uploadReceiver() {
  const uploads=[];
  const server=http.createServer((req,res)=>{
    if(req.url==='/api/shows/flyers/upload' && req.method==='POST') {
      let n=0;
      const chunks=[];
      req.on('data',chunk=>{
        n+=chunk.length;
        if(n>5_000_000){req.destroy();return;}
        chunks.push(chunk);
      });
      req.on('end',()=>{
        uploads.push({headers:req.headers,body:Buffer.concat(chunks)});
        res.writeHead(uploads.length===1?503:201,{'Content-Type':'application/json','Cache-Control':'no-store'});
        res.end(JSON.stringify(uploads.length===1?{error:'processing-failed'}:{success:true}));
      });
      return;
    }
    // Proxy only to the existing local static test server, never user URLs.
    const upstream=http.request({host:'127.0.0.1',port:8000,path:req.url,method:req.method},response=>{
      res.writeHead(response.statusCode,response.headers);
      response.pipe(res);
    });
    upstream.on('error',()=>{if(!res.headersSent)res.writeHead(502);res.end();});
    req.pipe(upstream);
  });
  await new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',resolve);
  });
  return {uploads,url:'http://127.0.0.1:'+server.address().port,
    close:()=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections();})};
}
async function setup(page,config,origin=site) {
  await page.clock.setFixedTime(new Date(day+'T12:00:00-08:00'));
  await page.route('**/events.js*',route=>route.fulfill({contentType:'application/javascript',body:
    `window.SHOWS_DATASET=${JSON.stringify(dataset)};window.SHOWS_EVENTS=${JSON.stringify(events)};`}));
  await page.route('**/api/shows/feedback/config',route=>route.fulfill({json:{enabled:true,sitekey:'fixture',...config}}));
  await page.route('https://challenges.cloudflare.com/**',route=>route.fulfill({contentType:'application/javascript',
    body:'window.turnstile = {render:(_,o)=>{window.action=o.action;return 0},reset:()=>{},remove:()=>{},getResponse:()=> "fixture-token"};'}));
  await page.goto(origin);
  await expect.poll(()=>page.evaluate(()=>window.SHOWS_FEEDBACK_READY)).toBe(true);
  await page.getByRole('link',{name:'Submit a show'}).click();
  await expect(page.locator('#feedbackSubmit')).toBeEnabled();
  return page.locator('#feedbackDialog');
}
for(const width of [320,390,1280]) {
  test('flyer choice, privacy, retry and private upload on '+width,async({page},info)=>{
    await page.setViewportSize({width,height:740});
    let reservations=0, publicReports=0;
    const receiver=await uploadReceiver();
    try {
      await page.route('**/api/shows/feedback',r=>{publicReports++;return r.fulfill({status:201,json:{success:true}});});
      await page.route('**/api/shows/flyers/authorize',r=>{
        reservations++;
        expect(r.request().postDataJSON()).toEqual({
          category:'missing-event',details:'Fixture show at Fixture Hall on Friday',link:'https://example.org/announcement',
          eventId:'',token:'fixture-token',rights:true
        });
        return r.fulfill({status:201,json:{ticket}});
      });
      const dialog=await setup(page,{flyersEnabled:true},receiver.url);
      const chooser=dialog.getByLabel('Event flyer (optional)');
      const details=dialog.getByLabel('Show details (required)');
      await details.fill('Fixture show at Fixture Hall on Friday');
      await dialog.getByLabel('Original event or announcement link').fill('https://example.org/announcement');
      await expect(dialog.getByText('Your report will be public.',{exact:false})).toBeVisible();
      await chooser.setInputFiles({name:'bad.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg/>')});
      await expect(dialog.locator('#feedbackFlyerError')).toContainText('JPG, PNG or WebP');
      await dialog.getByRole('button',{name:'Send for review'}).click();
      expect(reservations).toBe(0);expect(publicReports).toBe(0);
      await chooser.setInputFiles(file);
      await expect.poll(()=>page.evaluate(()=>window.action)).toBe('shows_flyer');
      await expect(dialog.getByText('Your flyer submission is held privately for review.',{exact:false})).toBeVisible();
      await expect(dialog.getByText('Your report will be public.',{exact:false})).toBeHidden();
      const rights=dialog.getByRole('checkbox',{name:/I have permission/});
      await expect(rights).not.toBeChecked();
      await dialog.getByRole('button',{name:'Send for review'}).click();
      expect(reservations).toBe(0);
      await rights.check();
      await expect(rights).toBeChecked();
      expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
      await info.attach('flyer-form-'+width,{body:await page.screenshot(),contentType:'image/png'});
      await dialog.getByRole('button',{name:'Send for review'}).click();
      await expect(dialog.locator('#feedbackRecovery')).toContainText("couldn't be processed");
      await expect(details).toHaveValue('Fixture show at Fixture Hall on Friday');
      await expect(rights).toBeChecked();
      expect(await chooser.evaluate(el=>el.files.length)).toBe(1);
      await dialog.getByRole('button',{name:'Retry submission'}).click();
      await expect(dialog.locator('#feedbackStatus')).toContainText('Publication is not guaranteed');
      await expect(dialog.locator('#feedbackStatus')).toContainText('within a few days');
      await dialog.getByRole('button',{name:'Done'}).click();
      await expect(page.getByRole('link',{name:'Submit a show'})).toBeFocused();
      expect(reservations).toBe(2);expect(receiver.uploads).toHaveLength(2);expect(publicReports).toBe(0);
      for(const received of receiver.uploads) {
        expect(received.headers['x-shows-flyer-ticket']).toBe(ticket);
        expect(received.headers['content-type']).toBe('application/octet-stream');
        expect(received.body).toEqual(file.buffer);
      }
    } finally {await receiver.close();}
  });
}
test('text-only submission still works when uploads are disabled or flyer is removed',async({page})=>{
  const reports=[];
  await page.route('**/api/shows/feedback',r=>{reports.push(r.request().postDataJSON());return r.fulfill({status:201,json:{success:true}});});
  let dialog=await setup(page,{flyersEnabled:false});
  await expect(dialog.getByLabel('Event flyer (optional)')).toBeHidden();
  await dialog.getByLabel('Show details (required)').fill('Fixture show with no flyer');
  await dialog.getByRole('button',{name:'Send for review'}).click();
  await dialog.getByRole('button',{name:'Done'}).click();
  dialog=await setup(page,{flyersEnabled:true});
  await dialog.getByLabel('Event flyer (optional)').setInputFiles(file);
  await expect.poll(()=>page.evaluate(()=>window.action)).toBe('shows_flyer');
  await dialog.getByRole('button',{name:'Remove flyer'}).click();
  await expect.poll(()=>page.evaluate(()=>window.action)).toBe('shows_feedback');
  await expect(dialog.getByLabel('Event flyer (optional)')).toBeFocused();
  await dialog.getByLabel('Show details (required)').fill('Fixture text report without file');
  await dialog.getByRole('button',{name:'Send for review'}).click();
  await dialog.getByRole('button',{name:'Done'}).click();
  await page.getByRole('link',{name:'Feedback, corrections & support'}).click();
  await expect(dialog.getByRole('heading',{name:'Feedback & support'})).toBeVisible();
  await expect(dialog.getByLabel('Report type')).toBeVisible();
  await expect(dialog.locator('#feedbackCategory option[value="missing-event"]')).toHaveCount(0);
  await expect(dialog.getByLabel('Event flyer (optional)')).toBeHidden();
  await dialog.getByLabel('Report type').selectOption('idea');
  await dialog.getByLabel('Details (required)').fill('Fixture general feedback without flyer');
  await dialog.getByRole('button',{name:'Send feedback'}).click();
  await dialog.getByRole('button',{name:'Done'}).click();
  expect(reports.length).toBe(3);
  expect(reports[2].category).toBe('idea');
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
  const camera=dialog.getByLabel('Take photo');
  await expect(camera).toHaveAttribute('capture','environment');
  await camera.setInputFiles(file);
  await expect(dialog.locator('#feedbackFlyerName')).toHaveText(file.name);
  await expect(dialog.locator('#feedbackFlyerPreview')).toBeVisible();
  await dialog.getByRole('checkbox',{name:/I have permission/}).check();
  await dialog.getByLabel('Show details (required)').fill('Fixture preview details only');
  await expect(dialog.getByText('Selected flyers stay on your device.',{exact:false})).toBeVisible();
  await dialog.getByRole('button',{name:'Send for review'}).click();
  await expect(dialog.locator('#feedbackStatus')).toContainText('Your flyer stayed on your device');
  expect(reports).toBe(1);expect(uploads).toBe(0);
});
