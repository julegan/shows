import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import worker from '../src/worker.mjs';
import reviewWorker from '../src/review-worker.mjs';
import { FlyerAdmission } from '../src/flyer-admission.mjs';
import { stripWebpMetadata, sanitizeFlyer } from '../src/flyer-processor.mjs';
import { preflightFlyer } from '../src/flyer-intake.mjs';

const base='https://shows.city/api/shows/flyers';
const png=Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAMCAIAAADQ/GvKAAAAFElEQVR4nGPUMLJhwAaYsIqOaAkAvcQArqG8n1EAAAAASUVORK5CYII=','base64'));
const webp=Uint8Array.from(Buffer.from('UklGRi4AAABXRUJQVlA4ICIAAABwAQCdASoIAAwAAUAmJZQCdAFAAAD++U8tstEn9pEEAAAA','base64'));
const hash=ch=>ch.repeat(64);

function ledger(env={}) {
  const db=new DatabaseSync(':memory:');
  let alarm=null;
  const ctx={storage:{
    sql:{exec(query,...params){const rows=db.prepare(query).all(...params);return {toArray:()=>rows};}},
    transactionSync(fn){db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}},
    async getAlarm(){return alarm;},async setAlarm(time){alarm=time;}
  }};
  const object=new FlyerAdmission(ctx,env);
  const fetch=(url,opts)=>object.fetch(new Request(url,opts));
  const call=async(action,data)=>(await fetch('https://internal.flyers/'+action,{method:'POST',body:JSON.stringify(data)})).json();
  return {db,object,call,fetch,close:()=>db.close()};
}

test('admission atomically caps daily/per-visitor quota, concurrent processing and ticket replay',async()=>{
  const l=ledger({SHOWS_FLYER_DAILY_LIMIT:'4',SHOWS_FLYER_VISITOR_LIMIT:'2',SHOWS_FLYER_CONCURRENT_LIMIT:'1'});
  try {
    const reserve=visitor=>l.call('reserve',{visitor,payload:'{"details":"test"}'});
    const visitor=hash('a');
    const results=await Promise.all(Array.from({length:6},()=>reserve(visitor)));
    const tickets=results.filter(r=>r.id);
    assert.equal(tickets.length,2);
    assert.equal(results.filter(r=>r.error==='limit').length,4);
    assert.ok((await reserve(hash('b'))).id);
    assert.ok((await reserve(hash('c'))).id);
    assert.equal((await reserve(hash('d'))).error,'limit');
    const first=tickets[0].id, second=tickets[1].id;
    assert.equal((await l.call('consume',{id:first,visitor:hash('b')})).error,'expired');
    const races=await Promise.all([l.call('consume',{id:first,visitor}),l.call('consume',{id:first,visitor})]);
    assert.equal(races.filter(r=>r.payload).length,1);
    assert.equal((await l.call('consume',{id:second,visitor})).error,'busy');
    assert.equal(l.db.prepare('SELECT payload FROM tickets WHERE id=?').get(first).payload,null);
    const digest=hash('f');
    assert.equal((await l.call('claim',{id:first,hash:digest})).claimed,true);
    assert.equal((await l.call('finish',{id:first,accepted:true})).finished,true);
    assert.ok((await l.call('consume',{id:second,visitor})).payload);
    assert.equal((await l.call('claim',{id:second,hash:digest})).duplicate,true);
    assert.equal((await l.call('finish',{id:second,accepted:false})).finished,true);
    assert.equal((await l.call('consume',{id:first,visitor})).error,'expired');
  } finally {l.close();}
});

test('admission releases failed digests, rejects stale tickets and prunes private metadata',async()=>{
  const l=ledger();
  try {
    const visitor=hash('b');
    const reserve=()=>l.call('reserve',{visitor,payload:'{"details":"private"}'});
    const a=(await reserve()).id,b=(await reserve()).id,c=(await reserve()).id;
    await l.call('consume',{id:a,visitor});
    await l.call('consume',{id:b,visitor});
    assert.equal((await l.call('claim',{id:a,hash:hash('e')})).claimed,true);
    assert.equal((await l.call('claim',{id:b,hash:hash('e')})).error,'busy');
    await l.call('finish',{id:a,accepted:false});
    assert.equal((await l.call('claim',{id:b,hash:hash('e')})).claimed,true);
    l.db.prepare('UPDATE tickets SET expires=0 WHERE id=?').run(c);
    await l.object.alarm();
    assert.equal(l.db.prepare('SELECT COUNT(*) AS n FROM tickets WHERE id=?').get(c).n,0);
    assert.equal((await l.call('consume',{id:c,visitor})).error,'expired');
  } finally {l.close();}
});

test('sanitized WebP removes metadata chunks and fixes RIFF length',()=>{
  const tagged=new Uint8Array(webp.length+12);
  tagged.set(webp);tagged.set(new TextEncoder().encode('EXIF'),webp.length);
  const data=new DataView(tagged.buffer);
  data.setUint32(webp.length+4,4,true);tagged.set([1,2,3,4],webp.length+8);
  data.setUint32(4,tagged.length-8,true);
  assert.deepEqual(stripWebpMetadata(tagged),webp);
});

function mockImages({badOutput=false,badDimensions=false}={}) {
  return {
    calls:[],
    async info(stream) {
      const file=new Uint8Array(await new Response(stream).arrayBuffer());
      const format=preflightFlyer(file);
      return {format,width:badDimensions?10000000:8,height:12};
    },
    input(stream) {
      const self=this;
      return {transform(options){self.calls.push(options);return this;},async output(options){
        self.calls.push(options);
        await new Response(stream).arrayBuffer();
        return {response:()=>new Response(badOutput?png:options.format==='image/png'?png:webp,{
          headers:{'Content-Type':options.format}
        })};
      }};
    }
  };
}
function fixture(options={}) {
  const l=ledger();
  const objects=new Map();
  const images=mockImages(options);
  let storageCalls=0;
  const env={
    SHOWS_FEEDBACK_GITHUB_TOKEN:'fixture-token',
    SHOWS_FEEDBACK_TURNSTILE_SECRET:'fixture-turnstile',
    SHOWS_FEEDBACK_TURNSTILE_SITEKEY:'fixture-sitekey',
    SHOWS_FLYERS_ENABLED:'1',
    SHOWS_FLYER_VISITOR_SECRET:'fixture-secret-only-for-testing-not-real',
    FLYER_ADMISSION:{idFromName:()=>1,get:()=>({fetch:l.fetch})},
    FLYER_BUCKET:{
      async put(key,value,opts){storageCalls++;assert.equal(opts.onlyIf.get('If-None-Match'),'*');
        if (options.failManifest && key.endsWith('/submission.json')) throw new Error('unavailable');
        if(objects.has(key))return null;
        objects.set(key,value);return {key};
      },
      async delete(key){objects.delete(key);}
    },
    FLYER_IMAGES:images
  };
  return {l,objects,env,images,get storageCalls(){return storageCalls;}};
}

function authorize(overrides={},headers={}) {
  return new Request(base+'/authorize',{method:'POST',headers:{Origin:'https://shows.city',
    'CF-Connecting-IP':'192.0.2.1','Content-Type':'application/json',...headers},
    body:JSON.stringify({category:'missing-event',eventId:'',details:'Test event on Friday at venue',link:'https://example.org/event',
      rights:true,token:'challenge-1',...overrides})});
}
function upload(ticket,body=png,headers={}) {
  return new Request(base+'/upload',{method:'POST',headers:{Origin:'https://shows.city','CF-Connecting-IP':'192.0.2.1',
    'Content-Type':'application/octet-stream','X-SHOWS-Flyer-Ticket':ticket,...headers},body});
}
function stubTurnstile() {
  const original=globalThis.fetch,calls=[],tokens=new Set();
  globalThis.fetch=async(url,options)=>{
    calls.push(String(url));
    assert.match(String(url),/challenges\.cloudflare\.com\/turnstile/);
    const token=options.body.get('response');
    const success=!tokens.has(token)&&token!=='invalid';tokens.add(token);
    return Response.json({success,action:token==='wrong-action'?'shows_feedback':'shows_flyer',hostname:token==='wrong-host'?'other.example':'shows.city'});
  };
  return {calls,restore:()=>{globalThis.fetch=original;}};
}

test('production flyer capability is off by default; preview and alternate hosts cannot upload',async()=>{
  const f=fixture();const turnstile=stubTurnstile();
  try {
    const disabled={...f.env,SHOWS_FLYERS_ENABLED:'0'};
    assert.equal((await worker.fetch(authorize(),disabled)).status,503);
    const config='https://shows.city/api/shows/feedback/config';
    assert.equal((await (await worker.fetch(new Request(config),disabled)).json()).flyersEnabled,undefined);
    assert.equal((await (await worker.fetch(new Request(config),f.env)).json()).flyersEnabled,true);
    assert.equal((await worker.fetch(authorize(),{...f.env,FLYER_BUCKET:undefined})).status,503);
    assert.equal((await worker.fetch(authorize(),{...f.env,SHOWS_FLYER_DAILY_LIMIT:'1000'})).status,503);
    assert.equal((await worker.fetch(authorize({}, {Origin:'https://other.example'}),f.env)).status,403);
    assert.equal((await reviewWorker.fetch(new Request('https://pr-334-shows-city.example.workers.dev/api/shows/flyers/authorize',{method:'POST'}),f.env)).status,503);
    assert.equal(turnstile.calls.length,0);assert.equal(f.storageCalls,0);
  } finally {turnstile.restore();f.l.close();}
});

test('private flyer submission verifies challenge, burns ticket once, and stores sanitized image plus private manifest only',async()=>{
  const f=fixture();const turnstile=stubTurnstile();
  try {
    for(const token of ['invalid','wrong-action','wrong-host']) assert.equal((await worker.fetch(authorize({token}),f.env)).status,403);
    assert.equal((await worker.fetch(authorize({rights:false}),f.env)).status,400);
    assert.equal((await worker.fetch(authorize({details:'Contact test@example.org'}),f.env)).status,400);
    const ready=await worker.fetch(authorize(),f.env);assert.equal(ready.status,201);
    const ticket=(await ready.json()).ticket;
    assert.equal((await worker.fetch(authorize(),f.env)).status,403);
    assert.equal((await worker.fetch(upload(ticket,png,{'CF-Connecting-IP':'192.0.2.2'}),f.env)).status,403);
    const res=await worker.fetch(upload(ticket),f.env);
    assert.equal(res.status,201);assert.deepEqual(await res.json(),{success:true});
    assert.equal((await worker.fetch(upload(ticket),f.env)).status,403);
    assert.equal(f.objects.size,2);
    const prefix='pending/'+ticket+'/';
    assert.deepEqual(f.objects.get(prefix+'flyer.webp'),webp);
    const manifest=JSON.parse(f.objects.get(prefix+'submission.json'));
    assert.equal(manifest.state,'pending');assert.equal(manifest.rightsAttested,true);assert.equal(manifest.rightsVerified,false);
    assert.equal(manifest.details,'Test event on Friday at venue');assert.equal(manifest.artwork.sha256.length,64);
    assert.doesNotMatch(JSON.stringify(manifest),/challenge-1|192\.0\.2\.1|fixture-secret/);
    const duplicate=await worker.fetch(authorize({token:'challenge-2'}),f.env);
    const same=await worker.fetch(upload((await duplicate.json()).ticket),f.env);
    assert.deepEqual(await same.json(),{success:true,duplicate:true});
    assert.equal(f.objects.size,2);
    assert.equal(f.storageCalls,2);
    assert.equal((await worker.fetch(new Request(base+'/pending/'+ticket+'/flyer.webp'),f.env)).status,404);
  } finally {turnstile.restore();f.l.close();}
});

test('malformed, oversized and processor-failed uploads never create a review manifest',async()=>{
  for(const [options,file,expected] of [[{},new TextEncoder().encode('<svg/>'),400],[{},new Uint8Array(5000001),413],
    [{badOutput:true},png,503],[{badDimensions:true},png,400],[{failManifest:true},png,503]]) {
    const f=fixture(options);const t=stubTurnstile();
    try {
      const ticket=(await (await worker.fetch(authorize(),f.env)).json()).ticket;
      assert.equal((await worker.fetch(upload(ticket,file),f.env)).status,expected);
      assert.equal(f.objects.size,0);
      assert.equal((await worker.fetch(upload(ticket,png),f.env)).status,403);
    } finally {t.restore();f.l.close();}
  }
});
