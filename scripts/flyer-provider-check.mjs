// Owner-run loopback-only test of the real Images binding. This module is not
// imported by the public Worker, accepts no upload body, and has no R2, DO,
// Turnstile, GitHub, or production bindings. The only images are synthetic.
import { fixtures } from './flyer-provider-fixtures.mjs';
import { FLYER_LIMITS, preflightFlyer } from '../src/flyer-intake.mjs';
import { sanitizeFlyer, MAX_SANITIZED_BYTES } from '../src/flyer-processor.mjs';

const bytes = key => Uint8Array.from(atob(fixtures[key]), ch=>ch.charCodeAt(0));
const marker = 'SHOWS-SYNTHETIC-METADATA';
const colors = [[235,36,36],[36,200,36],[36,36,235],[235,225,36]];
function require(value, message) { if (!value) throw new Error(message); }
function webpChunks(b) {
  const view = new DataView(b.buffer,b.byteOffset,b.byteLength);
  const out=[];
  for (let i=12;i<b.length;) {
    const type=String.fromCharCode(...b.slice(i,i+4)), n=view.getUint32(i+4,true);
    out.push(type);
    i+=8+n+(n%2);
  }
  return out;
}
function base64(b) {
  let text='';
  for(let i=0;i<b.length;i+=8192) text+=String.fromCharCode(...b.subarray(i,i+8192));
  return btoa(text);
}
const positive = [
  {name:'JPEG metadata, EXIF orientation and color',key:'orientedJpeg',width:48,height:32,colors:[colors[2],colors[0],colors[3],colors[1]]},
  {name:'PNG metadata and color',key:'png',width:32,height:48,colors},
  {name:'WebP fresh re-encoding, metadata and color',key:'webp',width:32,height:48,colors},
  {name:'Resize a 3000 × 1000 image without stretching',key:'resize',width:2000,height:667,tolerance:1,colors}
];
const negative = [
  {name:'Reject valid JPEG over 20 megapixels',input:()=>bytes('oversizedJpeg'),code:'invalid-dimensions',provider:true},
  {name:'Reject a corrupt JPEG',input:()=>new Uint8Array([255,216,255,217]),provider:true},
  {name:'Reject animated PNG',input:()=>bytes('animatedPNG'),code:'animated-file'},
  {name:'Reject animated WebP',input:()=>bytes('animatedWEBP'),code:'animated-file'},
  {name:'Reject input above 5 MB',input:()=>new Uint8Array(FLYER_LIMITS.bytes+1),code:'file-too-large'},
  {name:'Reject disguised SVG',input:()=>new TextEncoder().encode('<svg/>'),code:'unsupported-file'}
];
export async function runProviderCheck(images) {
  require(typeof images?.info==='function' && typeof images?.input==='function','Images binding unavailable');
  const results=[];
  for(const item of positive) {
    try {
      const input=bytes(item.key);
      if(item.key!=='resize') require(new TextDecoder().decode(input).includes(marker),'Synthetic metadata marker absent from input');
      const clean=await sanitizeFlyer(images,input,preflightFlyer(input));
      require(Math.abs(clean.width-item.width)<=(item.tolerance||0) && Math.abs(clean.height-item.height)<=(item.tolerance||0),'Unexpected orientation or output dimensions: '+clean.width+'×'+clean.height);
      require(clean.bytes.length<=MAX_SANITIZED_BYTES,'Output exceeds 2 MB');
      require(preflightFlyer(clean.bytes)==='image/webp','Output is not a still WebP');
      require(webpChunks(clean.bytes).every(t=>['VP8X','VP8 ','VP8L','ALPH'].includes(t)),'Unexpected metadata chunk');
      require(!new TextDecoder().decode(clean.bytes).includes(marker),'Metadata marker survived sanitization');
      results.push({name:item.name,pass:true,width:clean.width,height:clean.height,bytes:clean.bytes.length,preview:base64(clean.bytes),colors:item.colors});
    } catch(e) { results.push({name:item.name,pass:false,reason:e?.code||e?.message||'Processing failed'}); }
  }
  for(const item of negative) {
    // The valid over-cap JPEG deliberately relies on trusted processor info:
    // preflight cannot infer JPEG decoded dimensions from the uploaded bytes.
    try {
      const input=item.input(),format=preflightFlyer(input);
      require(item.provider,'Unsafe input escaped local preflight');
      await sanitizeFlyer(images,input,format);
      results.push({name:item.name,pass:false,reason:'Unexpectedly accepted'});
    } catch(e) {
      // Provider rejection is safe, but the valid oversized JPEG must prove
      // the decoded geometry gate, not merely fail because the provider is down.
      const pass=item.code?e?.code===item.code:item.provider===true;
      results.push({name:item.name,pass,reason:pass?'Rejected as intended':e?.code||'Unexpected rejection'});
    }
  }
  return results;
}

const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SHOWS | Flyer provider verification</title>
<style>body{background:#171717;color:#eeeae0;font:16px/1.5 system-ui,sans-serif;max-width:48rem;padding:1.2rem;margin:auto}h1{line-height:1.15}button{font:inherit;font-weight:700;padding:.65rem 1rem;min-height:44px;background:#eeeae0;color:#171717;border:0;border-radius:4px}button:disabled{opacity:.5}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#222;padding:1rem}li{margin-block:.7rem}img{display:block;width:auto;height:72px;margin:.4rem 0;background:#303030}small{color:#c1bbb0}.pass{color:#a4e59a}.fail{color:#f0a8ae}</style></head><body>
<h1>SHOWS flyer provider verification</h1><p>Run once from the owner’s computer with the remote Images binding. This uses only fixed, synthetic geometric images. No files, reports or production data are submitted.</p>
<button id="run" type="button">Run verification</button><p id="status" role="status"></p><ul id="results"></ul><pre id="report" hidden></pre>
<script>
const run=document.getElementById('run'),status=document.getElementById('status'),out=document.getElementById('results'),report=document.getElementById('report');
function checkPixels(item,img){
  if(img.naturalWidth!==item.width||img.naturalHeight!==item.height)throw Error('Browser decoded dimensions disagree');
  const canvas=document.createElement('canvas');canvas.width=item.width;canvas.height=item.height;
  const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(img,0,0);
  const points=[[.25,.25],[.75,.25],[.25,.75],[.75,.75]];
  for(let i=0;i<4;i++){
    const pixel=c.getImageData(Math.floor(points[i][0]*item.width),Math.floor(points[i][1]*item.height),1,1).data;
    if(item.colors[i].some((value,j)=>Math.abs(value-pixel[j])>40))throw Error('Color/orientation of sample quadrant '+(i+1)+' differs');
  }
}
run.addEventListener('click',async()=>{
 run.disabled=true;status.textContent='Checking the real image processor…';out.replaceChildren();report.hidden=true;
 try{
  const response=await fetch('/verify',{method:'POST'});
  if(!response.ok)throw Error('Verification unavailable: HTTP '+response.status);
  const results=await response.json();
  for(const item of results){
   const li=document.createElement('li');out.append(li);
   if(item.preview&&item.pass){
    const img=document.createElement('img');img.src='data:image/webp;base64,'+item.preview;img.alt='Synthetic four-color reference';li.append(img);
    try{await img.decode();checkPixels(item,img)}catch(e){item.pass=false;item.reason=e.message}
   }
   const text=document.createElement('div');text.className=item.pass?'pass':'fail';
   text.textContent=(item.pass?'PASS: ':'FAIL: ')+item.name+(item.reason?' — '+item.reason:'');li.prepend(text);
  }
  const n=results.filter(x=>x.pass).length;
  status.textContent=n+' / '+results.length+' passed.'+(n===results.length?' Image-processor verification passed.':' Do not enable flyer submissions.');
  report.textContent=JSON.stringify({passed:n,total:results.length,results:results.map(({name,pass,reason,width,height,bytes})=>({name,pass,reason,width,height,bytes}))},null,2);report.hidden=false;
 }catch(e){status.textContent='Verification failed: '+e.message}
});
</script></body></html>`;

const noStore={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, nofollow'};
export default {async fetch(request,env){
  const url=new URL(request.url);
  if(url.origin!=='http://127.0.0.1:8787')return new Response('Not found',{status:404,headers:noStore});
  if(request.method==='GET'&&url.pathname==='/')return new Response(page,{headers:{...noStore,'Content-Type':'text/html; charset=utf-8'}});
  if(request.method!=='POST'||url.pathname!=='/verify'||request.headers.get('Origin')!==url.origin||(request.body!==null&&request.headers.get('Content-Length')!=='0'))
    return new Response('Not found',{status:404,headers:noStore});
  try {
    const result=await runProviderCheck(env.FLYER_IMAGES);
    return Response.json(result,{headers:noStore});
  } catch(e) {return new Response('Images binding unavailable or verification failed',{status:503,headers:noStore});}
}};
