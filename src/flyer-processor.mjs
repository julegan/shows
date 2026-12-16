import { FLYER_LIMITS, FlyerIntakeError, preflightFlyer, readFlyerBytes, assertDecodedFlyer } from './flyer-intake.mjs';

export const MAX_SANITIZED_BYTES = 2_000_000;
const bytesStream = bytes => new Blob([bytes]).stream();
const fail = code => { throw new FlyerIntakeError(code); };

// Images binding does not expose metadata=none. Retain only validated WebP
// pixel/container chunks from its re-encoded response, strip all metadata
// (including EXIF/XMP/ICC/unknown chunks) and clear those VP8X flags.
// Never use this to process arbitrary input as an alternative to decoding.
export function stripWebpMetadata(bytes) {
  if (preflightFlyer(bytes) !== 'image/webp') fail('processor-output');
  const data = new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const chunks = [];
  let size = 12;
  for (let i=12;i<bytes.length;) {
    const type=String.fromCharCode(...bytes.slice(i,i+4));
    const n=data.getUint32(i+4,true);
    const length=8+n+(n%2);
    if (['VP8X','VP8 ','VP8L','ALPH'].includes(type)) {
      const chunk=bytes.slice(i,i+length);
      if (type==='VP8X') chunk[8] &= 0x10; // alpha only
      if (n%2) chunk[length-1]=0; // do not preserve unused pad byte
      chunks.push(chunk);
      size+=length;
    }
    i+=length;
  }
  const result=new Uint8Array(size);
  result.set(bytes.slice(0,12));
  new DataView(result.buffer).setUint32(4,size-8,true);
  let offset=12;
  for (const chunk of chunks) { result.set(chunk,offset); offset+=chunk.length; }
  preflightFlyer(result);
  return result;
}

// Provider calls get a bounded wait; the platform controls decoder CPU/memory.
// A timeout does not promise cancellation of the provider's in-flight work.
async function withDeadline(promise, ms=12_000) {
  let timer;
  try {
    return await Promise.race([promise,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new FlyerIntakeError('processor-timeout')),ms);
    })]);
  } finally {clearTimeout(timer);}
}
const info = raw => ({mediaType:raw?.format,width:raw?.width,height:raw?.height});
function sameBytes(a,b) { return a.length===b.length && a.every((byte,i)=>byte===b[i]); }

export async function sanitizeFlyer(images, bytes, inputType) {
  const source = info(await withDeadline(images.info(bytesStream(bytes))));
  assertDecodedFlyer(inputType,source);
  // WebP input goes through a different encoded format first, to ensure a
  // no-op transform cannot leave the submission's original WebP bitstream.
  // The intermediate PNG stream is bounded and never stored. For high-detail
  // files that exceed the intermediate or final cap, fail closed.
  let decoderInput=bytes;
  if (inputType==='image/webp') {
    const intermediate=(await withDeadline(images.input(bytesStream(bytes))
      .transform({width:FLYER_LIMITS.longestSide,height:FLYER_LIMITS.longestSide,fit:'scale-down'})
      .output({format:'image/png',anim:false}))).response();
    if (!intermediate.ok || intermediate.headers.get('content-type')!=='image/png') fail('processor-output');
    decoderInput=await readFlyerBytes(intermediate.body);
    if (preflightFlyer(decoderInput)!=='image/png') fail('processor-output');
  }
  const response=(await withDeadline(images.input(bytesStream(decoderInput))
    .transform({width:FLYER_LIMITS.longestSide,height:FLYER_LIMITS.longestSide,fit:'scale-down'})
    .output({format:'image/webp',quality:82,anim:false}))).response();
  if (!response.ok || response.headers.get('content-type')!=='image/webp') fail('processor-output');
  const reencoded=await readFlyerBytes(response.body,{maxBytes:MAX_SANITIZED_BYTES});
  if (sameBytes(bytes,reencoded)) fail('processor-output');
  const clean=stripWebpMetadata(reencoded);
  const output=info(await withDeadline(images.info(bytesStream(clean))));
  assertDecodedFlyer('image/webp',output);
  if (Math.max(output.width,output.height)>FLYER_LIMITS.longestSide) fail('processor-output');
  // EXIF orientation may swap width/height. Permit rounding by a pixel.
  const proportional=(w,h)=>Math.abs(output.width*h-output.height*w)<=Math.max(w,h);
  if ((!proportional(source.width,source.height) && !proportional(source.height,source.width)) ||
      Math.max(output.width,output.height)>Math.max(source.width,source.height)) fail('processor-output');
  return {bytes:clean,width:output.width,height:output.height};
}
