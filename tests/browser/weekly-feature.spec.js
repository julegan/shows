const {test,expect}=require('@playwright/test');
test('weekly featured shows rotate manually and honor active filters',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.clock.setFixedTime(new Date("2026-12-14T12:00:00-08:00"));
 const events=["Metal","Punk","Hardcore","Goth","Noise & experimental","Jazz"].map((style,i)=>({
 id:"weekly-"+i,title:"Weekly "+style,venue:"Venue "+i,category:"Music",musicStyles:[style],eventFormat:"live",startTimeKind:"show",
 startsAt:"2026-12-18T19:00:00-08:00",sourceCheckedAt:"2026-12-14",url:"https://example.invalid/"+i,
 sources:[{kind:"organizer",name:"Fixture",url:"https://example.invalid/"+i,checkedAt:"2026-12-14"}],
 artwork:{url:"https://example.invalid/"+i+".jpg",sourceUrl:"https://example.invalid/"+i,origin:"official-event-page",usageApproved:true},
 price:"$15",age:"All ages",free:false,description:"Synthetic test fixture",source:"Fixture",tags:[style],address:"Portland, OR"
 }));
 await page.route('**/events.js*',route=>route.fulfill({contentType:'application/javascript',body:'window.SHOWS_EVENTS='+JSON.stringify(events)+';'}));
 await page.route('https://example.invalid/**',route=>route.abort());
 await page.goto('http://127.0.0.1:8000/');
 const feature=page.getByRole('region',{name:'On the bill this week'});
 await expect(feature.locator('.feature-slide')).toHaveCount(5);
 await expect(feature.locator('.feature-counter')).toHaveText('1 / 5');
 await expect(feature.locator('.feature-slide').filter({hasText:'Weekly Jazz'})).toHaveCount(0);
 await feature.getByRole('button',{name:'Next featured show'}).click();
 await expect(feature.locator('.feature-counter')).toHaveText('2 / 5');
 await feature.getByRole('button',{name:'Previous featured show'}).click();
 await expect(feature.locator('.feature-counter')).toHaveText('1 / 5');
 const slides=feature.locator('.feature-slide');
 await slides.first().press('ArrowRight');
 await expect(slides.nth(1)).toBeFocused();
 await expect(feature.locator('.feature-slide[tabindex="0"]')).toHaveCount(1);
 const title=await slides.nth(1).locator('strong').textContent();
 await page.keyboard.press('Enter');
 await expect(page.locator('#dialogTitle')).toContainText(title);
 await page.keyboard.press('Escape');
 await expect(slides.nth(1)).toBeFocused();
 await page.locator('#filterToggle').click();
 await page.locator('#styleChips button[data-style="Metal"]').click();
 await expect(feature.locator('.feature-slide')).toHaveCount(1);
 await expect(feature.locator('.feature-slide')).toContainText("Weekly Metal");
});
