const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {compare,observe,resolveMonitorTarget}=require('../scripts/live-dataset');
// A missing/empty Actions override must exercise the standalone public beta.
for(const value of [undefined,'','  '])assert.equal(resolveMonitorTarget(value),'https://shows.city/');
assert.equal(resolveMonitorTarget('https://shows.city'),'https://shows.city/');
assert.equal(resolveMonitorTarget('https://example.com/projects/shows/'),'https://example.com/projects/shows/');
assert.throws(()=>resolveMonitorTarget('http://shows.city/'),/HTTPS/);
assert.throws(()=>resolveMonitorTarget('https://user:pass@example.com/'),/credentials/);
const a=Buffer.from('events a'),b=Buffer.from('events b');
const v=createHash('sha1').update('blob '+a.length+'\0').update(a).digest('hex').slice(0,12);
const url='https://julieowens.me/projects/shows/events.js?v='+v;
assert.equal(compare(a,a,url).status,'match');
assert.equal(compare(a,a,new URL('events.js?v='+v,resolveMonitorTarget()).href).assetVersionMatches,true);
assert.equal(compare(a,b,url).status,'different');
assert.equal(compare(a,b,url).assetVersionMatches,true);
assert.equal(compare(a,a,url.replace(v,'bad')).assetVersionMatches,false);
(async()=>{assert.equal((await observe(null)).status,'unknown'); console.log('Live dataset fixtures passed');})().catch(e=>{console.error(e);process.exitCode=1;});
