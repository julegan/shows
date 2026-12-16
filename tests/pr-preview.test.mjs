import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { previousPreview, previewName, previewURL, verify, buildReview } from '../scripts/pr-preview.mjs';
import review from '../src/review-worker.mjs';

test('numeric PR names and matching Cloudflare deployment URLs only', () => {
  const name = previewName('314');
  assert.equal(name, 'pr-314');
  for (const input of ['0','main','-1','3/4','1.2']) assert.throws(()=>previewName(input));
  assert.throws(()=>previewURL(JSON.stringify({type:'deploy',worker_name:'shows-city',targets:['shows.city']}),name));
  assert.throws(()=>previewURL(JSON.stringify({type:'preview',worker_name:'shows-city',preview_name:name,preview_urls:[]}),name));
  const host = name+'-shows-city.account.workers.dev';
  const output = (target,worker_name='shows-city')=>JSON.stringify({
    type:'preview',worker_name,preview_name:name,preview_urls:[target],
    deployment_urls:['https://other-shows-city.account.workers.dev']
  });
  for (const route of [host,'https://'+host+'/'])
    assert.equal(previewURL(output(route),name),'https://'+host);
  for (const target of ['shows.city',host+'.invalid',host+'/path',host.replace('314','315')])
    assert.throws(()=>previewURL(output(target),name));
  assert.throws(()=>previewURL(output(host,'unrelated'),name));
});

test('trusted asset builder and isolated Worker verify the actual PR revision',async t=>{
  const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  const dir = mkdtempSync('.review-test-');
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const output = dir+'/assets';
  buildReview(sha,output);
  assert.equal(readFileSync(output+'/site-settings.js','utf8').trim(),'window.SHOWS_GA4_ID = "";');
  const url='https://pr-314-shows-city.account.workers.dev';
  const env={ASSETS:{fetch:async request=>{
    const path=new URL(request.url).pathname;
    return new Response(readFileSync(output+(path==='/'?'/index.html':path)));
  }}};
  t.mock.method(globalThis,'fetch',async target=>review.fetch(new Request(target),env));
  await verify(url,sha,output);
  await assert.rejects(verify(url,'0'.repeat(40),output));
  await assert.rejects(verify('https://shows.city',sha,output));
  await assert.rejects(verify('https://pr-main-shows-city.account.workers.dev',sha,output));
});

test('first preview has no bot comment and later runs can reuse one', () => {
  assert.equal(previousPreview(''), null);
  const verified = {id:123, body:'<!-- verified abc -->'};
  assert.deepEqual(previousPreview(Buffer.from(JSON.stringify(verified)).toString('base64')),verified);
});
