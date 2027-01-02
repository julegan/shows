const {test,expect}=require('@playwright/test');
const url='http://127.0.0.1:8000/about/';
for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]){
 test('About FAQ accordion '+viewport.width,async({page})=>{
  await page.setViewportSize(viewport);
  await page.goto(url);
  const faq=page.locator('.about-faq'), controls=faq.locator('.faq-toggle'), panels=faq.locator('.faq-answer');
  const all=faq.getByRole('button',{name:'Expand all'});
  await expect(faq.getByRole('heading',{name:'FAQ',level:2})).toBeVisible();
  await expect(faq.getByRole('heading',{level:3})).toHaveCount(9);
  await expect(controls).toHaveCount(9);
  await expect(panels.filter({visible:true})).toHaveCount(0);
  for(let i=0;i<9;i++){
   const button=controls.nth(i), panel=panels.nth(i);
   await expect(button).toHaveAttribute('aria-expanded','false');
   await expect(button).toHaveAttribute('aria-controls',await panel.getAttribute('id'));
   await expect(button.locator('.faq-icon')).toHaveText('+');
   await expect(button.locator('.faq-icon')).toHaveAttribute('aria-hidden','true');
   expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  // Tab skips concealed links; native button Enter and Space preserve focus.
  await controls.nth(3).focus();
  await page.keyboard.press('Tab');
  await expect(controls.nth(4)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(controls.nth(4)).toHaveAttribute('aria-expanded','true');
  await expect(controls.nth(4)).toBeFocused();
  await expect(controls.nth(4)).toHaveCSS('outline-style','solid');
  await expect(panels.nth(4).getByRole('link',{name:'Feedback, corrections & support'})).toHaveAttribute('href','../#participate');
  await controls.nth(3).focus();
  await page.keyboard.press('Space');
  await expect(controls.nth(3)).toBeFocused();
  await expect(panels.nth(3)).toBeVisible();
  await expect(panels.nth(4)).toBeVisible();
  await expect(controls.nth(3).locator('.faq-icon')).toHaveText('−');
  await expect(panels.nth(3).getByRole('link',{name:'Submit a show'})).toHaveAttribute('href','../#submit-show');
  await page.keyboard.press('Tab');
  await expect(panels.nth(3).getByRole('link',{name:'Submit a show'})).toBeFocused();
  await controls.nth(3).click();
  await expect(panels.nth(3)).toBeHidden();
  await expect(panels.nth(4)).toBeVisible();
  await all.click();
  await expect(panels.filter({visible:true})).toHaveCount(9);
  await expect(faq.getByRole('button',{name:'Collapse all'})).toBeFocused();
  await expect(panels.nth(7).getByRole('link',{name:'Privacy policy'})).toHaveAttribute('href','../privacy/');
  await expect(panels.nth(8).getByRole('link',{name:'our accessibility statement'})).toHaveAttribute('href','../accessibility/');
  await expect(panels.nth(5).getByRole('link',{name:'hello@shows.city'})).toHaveAttribute('href','mailto:hello@shows.city');
  await faq.getByRole('button',{name:'Collapse all'}).click();
  await expect(panels.filter({visible:true})).toHaveCount(0);
  await expect(all).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 });
}
test('About FAQ reduced motion and readable no-script fallback',async({browser,page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto(url);
 await page.locator('.faq-toggle').first().click();
 await expect(page.locator('.faq-answer').first()).toBeVisible();
 await expect(page.locator('.faq-answer').first()).toHaveCSS('animation-name','none');
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 try {
  const fallback=await context.newPage();
  await fallback.goto(url);
  const faq=fallback.locator('.about-faq');
  await expect(faq.getByRole('heading',{level:3})).toHaveCount(9);
  await expect(faq.locator('.faq-answer').filter({visible:true})).toHaveCount(9);
  await expect(faq.getByRole('button')).toHaveCount(0);
  await expect(faq.getByRole('link',{name:'Privacy policy'})).toBeVisible();
 } finally {await context.close();}
});
