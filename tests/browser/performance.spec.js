const {test,expect}=require('@playwright/test');
test('record calendar performance observations',async({page},info)=>{
 await page.setViewportSize({width:390,height:844});
 await page.route('**/*',route=>new URL(route.request().url()).origin==='http://127.0.0.1:8000'?route.continue():route.abort());
 const start=Date.now();
 await page.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});
 await expect(page.locator('#results [data-event]').first()).toBeVisible();
 const readyMs=Date.now()-start;
 const metrics=await page.evaluate(()=>{
  const nav=performance.getEntriesByType('navigation')[0];
  const resources=performance.getEntriesByType('resource');
  return {domContentLoadedMs:nav?.domContentLoadedEventEnd,resourceCount:resources.length,encodedBodyBytes:resources.reduce((n,r)=>n+r.encodedBodySize,0),eventScriptBytes:resources.filter(r=>new URL(r.name).pathname==='/events.js').reduce((n,r)=>n+r.encodedBodySize,0),domNodes:document.querySelectorAll('*').length};
 });
 const filterStart=Date.now();
 if(!await page.locator('#filterPanel').isVisible())await page.locator('#filterToggle').click();
 await expect(page.locator('#filterPanel')).toBeVisible();
 const result={browser:info.project.name,readyMs,filterOpenMs:Date.now()-filterStart,...metrics};
 if(process.env.SHOWS_PERFORMANCE_DIR){
  const fs=require('node:fs');
  fs.mkdirSync(process.env.SHOWS_PERFORMANCE_DIR,{recursive:true});
  fs.writeFileSync(process.env.SHOWS_PERFORMANCE_DIR+'/'+info.project.name+'.json',JSON.stringify(result));
 }
 await info.attach('performance-observation',{body:JSON.stringify(result,null,2),contentType:'application/json'});
 console.log('SHOWS performance '+JSON.stringify(result));
});
