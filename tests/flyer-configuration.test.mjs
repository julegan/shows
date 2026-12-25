import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import checkWorker from '../scripts/flyer-provider-check.mjs';
import { fixtures } from '../scripts/flyer-provider-fixtures.mjs';
import { preflightFlyer } from '../src/flyer-intake.mjs';

const config = name => JSON.parse(readFileSync(new URL('../'+name, import.meta.url), 'utf8'));

test('private intake production configuration binds only the intended resources without enabling uploads', () => {
  const prod = config('wrangler.jsonc');
  assert.deepEqual(prod.r2_buckets, [{binding:'FLYER_BUCKET',bucket_name:'shows-flyer-intake'}]);
  assert.deepEqual(prod.images, {binding:'FLYER_IMAGES'});
  assert.deepEqual(prod.durable_objects, {bindings:[{name:'FLYER_ADMISSION',class_name:'FlyerAdmission'}]});
  assert.deepEqual(prod.migrations,[{tag:'flyer-admission-v1',new_sqlite_classes:['FlyerAdmission']}]);
  assert.equal(prod.vars?.SHOWS_FLYERS_ENABLED, undefined);
  assert.equal(prod.vars?.SHOWS_FLYER_VISITOR_SECRET, undefined);
  const preview = config('wrangler.preview.jsonc');
  for (const key of ['r2_buckets','images','durable_objects','migrations']) assert.equal(preview[key],undefined);
});

test('provider verification is isolated and refuses arbitrary uploads',async () => {
  const local = config('wrangler.flyer-check.jsonc');
  assert.deepEqual(local.dev, {ip:'127.0.0.1',port:8787});
  assert.deepEqual(local.images, {binding:'FLYER_IMAGES',remote:true});
  assert.equal(local.workers_dev,false);
  assert.equal(local.preview_urls,false);
  for (const key of ['r2_buckets','durable_objects','migrations','vars','routes','assets']) assert.equal(local[key],undefined);
  const base = 'http://127.0.0.1:8787';
  const request = (url, options) => checkWorker.fetch(new Request(url,options),{});
  assert.equal((await request(base)).status,200);
  assert.equal((await request('https://shows.city/')).status,404);
  assert.equal((await request(base+'/verify',{method:'POST',headers:{Origin:'https://shows.city'}})).status,404);
  assert.equal((await request(base+'/verify',{method:'POST',headers:{Origin:base},body:'untrusted bytes'})).status,404);
  assert.equal((await request(base+'/verify',{method:'POST',headers:{Origin:base}})).status,503);
});

test('synthetic provider samples contain expected formats and metadata; animation rejected', () => {
  for (const [key,type] of [['orientedJpeg','image/jpeg'],['png','image/png'],['webp','image/webp']]) {
    const bytes = Buffer.from(fixtures[key],'base64');
    assert.equal(preflightFlyer(bytes),type);
    assert.ok(bytes.includes('SHOWS-SYNTHETIC-METADATA'));
  }
  for (const key of ['animatedPNG','animatedWEBP']) assert.throws(()=>preflightFlyer(Buffer.from(fixtures[key],'base64')), {code:'animated-file'});
});
