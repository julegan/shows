import { FLYER_LIMITS, FlyerIntakeError, readFlyerBytes, preflightFlyer } from './flyer-intake.mjs';
import { sanitizeFlyer } from './flyer-processor.mjs';
import { admissionLimits } from './flyer-admission.mjs';

const ROOT='/api/shows/flyers';
const ACTION='shows_flyer';
const textEncoder=new TextEncoder();
const idPattern=/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
const error=(code,status)=>json({error:code},status);
const hex=bytes=>Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
const sha=async bytes=>hex(await crypto.subtle.digest('SHA-256',bytes));

export function flyersConfigured(env) {
  return env.SHOWS_FLYERS_ENABLED === '1' && Boolean(admissionLimits(env)) &&
    typeof env.SHOWS_FLYER_VISITOR_SECRET === 'string' && env.SHOWS_FLYER_VISITOR_SECRET.length>=32 &&
    Boolean(env.SHOWS_FEEDBACK_TURNSTILE_SECRET && env.FLYER_ADMISSION?.get && env.FLYER_ADMISSION?.idFromName &&
      env.FLYER_BUCKET?.put && env.FLYER_BUCKET?.delete && env.FLYER_IMAGES?.info && env.FLYER_IMAGES?.input);
}
async function visitorKey(env,request) {
  const ip=request.headers.get('CF-Connecting-IP');
  if (!ip || !/^[0-9a-f.:]{3,45}$/i.test(ip)) throw new Error('missing edge identity');
  const key=await crypto.subtle.importKey('raw',textEncoder.encode(env.SHOWS_FLYER_VISITOR_SECRET),
    {name:'HMAC',hash:'SHA-256'},false,['sign']);
  const day=Math.floor(Date.now()/86_400_000);
  return hex(await crypto.subtle.sign('HMAC',key,textEncoder.encode(day+'|'+ip)));
}
async function admission(env,action,data) {
  const stub=env.FLYER_ADMISSION.get(env.FLYER_ADMISSION.idFromName('shows-flyer-intake-v1'));
  const res=await stub.fetch('https://internal.flyers/'+action,{method:'POST',
    headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  if (!res.ok) throw new Error('admission unavailable');
  return res.json();
}
function validMetadata(data) {
  if (!data || data.category!=='missing-event' || data.rights!==true ||
      data.eventId!=='' || typeof data.details!=='string' || typeof data.link!=='string' ||
      typeof data.token!=='string') return false;
  const details=data.details.trim(),link=data.link.trim();
  if (details.length<10 || details.length>2000 || link.length>500 || !data.token || data.token.length>2048) return false;
  if (/[\w.+%-]+@[\w.-]+\.[a-z]{2,}/i.test(details+' '+link)) return false;
  if (link) {
    try {
      const url=new URL(link);
      if (url.protocol!=='https:' || url.username || url.password) return false;
    } catch {return false;}
  }
  return {details,link,rights:true,category:'missing-event'};
}
async function verify(env,token) {
  try {
    const res=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
      method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},
      signal:AbortSignal.timeout(10_000),body:new URLSearchParams({
        secret:env.SHOWS_FEEDBACK_TURNSTILE_SECRET,response:token
      })
    });
    if (!res.ok) return false;
    const result=await res.json();
    return result.success===true && result.action===ACTION && result.hostname==='shows.city';
  } catch {return false;}
}

export async function handleFlyers(request,env,{review=false}={}) {
  const url=new URL(request.url);
  // Production apex only. PR previews never receive actual file bytes.
  if (review || url.origin!=='https://shows.city' || !flyersConfigured(env)) return error('unavailable',503);
  if (request.method!=='POST' || ![ROOT+'/authorize',ROOT+'/upload'].includes(url.pathname))
    return error('not-found',404);
  if (request.headers.get('Origin')!==url.origin) return error('origin',403);
  let visitor;
  try {visitor=await visitorKey(env,request);} catch {return error('unavailable',503);}
  if (url.pathname===ROOT+'/authorize') {
    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')
      return error('format',415);
    let data;
    try {data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await readFlyerBytes(request.body,{maxBytes:8000})));}
    catch {return error('invalid-fields',400);}
    const payload=validMetadata(data);
    if (!payload) return error('invalid-fields',400);
    if (!await verify(env,data.token)) return error('verification',403);
    try {
      const result=await admission(env,'reserve',{visitor,payload:JSON.stringify(payload)});
      if (result.error==='limit') return error('limit',429);
      if (!idPattern.test(result.id)) return error('unavailable',503);
      return json({ticket:result.id},201);
    } catch {return error('unavailable',503);}
  }

  const ticket=request.headers.get('X-SHOWS-Flyer-Ticket')||'';
  if (!idPattern.test(ticket)) return error('verification',403);
  if (request.headers.get('Content-Type')!=='application/octet-stream') return error('format',415);
  if (Number(request.headers.get('Content-Length')||0)>FLYER_LIMITS.bytes) return error('file-too-large',413);
  let payload;
  try {
    const result=await admission(env,'consume',{id:ticket,visitor});
    if (result.error==='busy') return error('busy',429);
    if (!result.payload) return error('verification',403);
    payload=result.payload;
  } catch {return error('unavailable',503);}
  const prefix='pending/'+ticket+'/';
  let storedImage=false, storedManifest=false, accepted=false, release=true;
  try {
    const input=await readFlyerBytes(request.body);
    const fileType=preflightFlyer(input);
    const cleaned=await sanitizeFlyer(env.FLYER_IMAGES,input,fileType);
    const imageHash=await sha(cleaned.bytes);
    const digest=await sha(textEncoder.encode(JSON.stringify([imageHash,payload.details,payload.link])));
    const claim=await admission(env,'claim',{id:ticket,hash:digest});
    if (claim.duplicate) return json({success:true,duplicate:true},201);
    if (claim.error==='busy') return error('busy',429);
    if (!claim.claimed) return error('unavailable',503);
    // Only sanitized bytes and a separate immutable review manifest reach the
    // private bucket. No public object URL or raw input ever leaves this route.
    const image=await env.FLYER_BUCKET.put(prefix+'flyer.webp',cleaned.bytes,{
      httpMetadata:{contentType:'image/webp',cacheControl:'no-store'},onlyIf:new Headers({'If-None-Match':'*'})
    });
    if (!image) throw new Error('image write refused');
    storedImage=true;
    const manifest={version:1,id:ticket,state:'pending',receivedAt:new Date().toISOString(),
      details:payload.details,sourceUrl:payload.link,rightsAttested:payload.rights,
      rightsVerified:false,artwork:{key:prefix+'flyer.webp',sha256:imageHash,width:cleaned.width,height:cleaned.height,
        bytes:cleaned.bytes.length,mediaType:'image/webp'},source:'public-flyer-submission'};
    const record=await env.FLYER_BUCKET.put(prefix+'submission.json',JSON.stringify(manifest),{
      httpMetadata:{contentType:'application/json',cacheControl:'no-store'},onlyIf:new Headers({'If-None-Match':'*'})
    });
    if (!record) throw new Error('manifest write refused');
    storedManifest=true;
    accepted=true;
    // A successful manifest is the review commit marker, even if bookkeeping
    // fails afterwards. Avoid deleting an accepted record on an ambiguous reply.
    return json({success:true},201);
  } catch (e) {
    if (e instanceof FlyerIntakeError) {
      // Provider waits may have timed out without cancellation. Do not free
      // the processing lease early on timeout; its bounded expiry handles it.
      if (e.code==='processor-timeout') release=false;
      if (e.code==='file-too-large') return error(e.code,413);
      if (['unsupported-file','animated-file','invalid-file','invalid-dimensions','missing-file','too-many-chunks','read-timeout','decoder-mismatch'].includes(e.code))
        return error(e.code,400);
    }
    return error('processing-failed',503);
  } finally {
    if (storedImage && !storedManifest) {
      try {await env.FLYER_BUCKET.delete(prefix+'flyer.webp');} catch {} // lifecycle removes orphan
    }
    if (release) {
      try {await admission(env,'finish',{id:ticket,accepted});} catch {} // bounded lease expires
    }
  }
}
