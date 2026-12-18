import test from 'node:test';
import assert from 'node:assert/strict';
import { readFlyerBytes, preflightFlyer, assertDecodedFlyer, FLYER_LIMITS } from '../src/flyer-intake.mjs';

// Original synthetic 8x12 solid-color fixtures, generated offline; the test
// suite never reaches remote image processing, storage or live submissions.
const fixtures = {
  jpeg: '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAMAAgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDy+iiitjI//9k=',
  png: 'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAMCAIAAADQ/GvKAAAAFElEQVR4nGPUMLJhwAaYsIqOaAkAvcQArqG8n1EAAAAASUVORK5CYII=',
  webp: 'UklGRi4AAABXRUJQVlA4ICIAAABwAQCdASoIAAwAAUAmJZQCdAFAAAD++U8tstEn9pEEAAAA',
  animatedPNG: 'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAMCAIAAADQ/GvKAAAACGFjVEwAAAACAAAAAPONk3AAAAAaZmNUTAAAAAAAAAAIAAAADAAAAAAAAAAAAAEACgAAeDLfAQAAABRJREFUeJxj1DCyYcAGmLCKjmgJAL3EAK6hvJ9RAAAAGmZjVEwAAAABAAAACAAAAAwAAAAAAAAAAAABAAoAAONBNdUAAAAYZmRBVAAAAAJ4nGPkEpFjwAaYsIqOaAkAVQAAVHW4Rt0AAAAASUVORK5CYII=',
  animatedWEBP: 'UklGRqgAAABXRUJQVlA4WAoAAAACAAAABwAACwAAQU5JTQYAAAAAAAAAAABBTk1GOgAAAAAAAAAAAAcAAAsAAGQAAAJWUDggIgAAADABAJ0BKggADAABQCYllAADcAD++U8/tstEoH3J+iMAAABBTk1GOgAAAAAAAAAAAAcAAAsAAGQAAABWUDggIgAAADQBAJ0BKggADAAAACYllAADcAD+/DeL22WiUD7k/RGAAAA=',
};
const bytes = key => new Uint8Array(Buffer.from(fixtures[key], 'base64'));
const code = expected => error => error.name === 'FlyerIntakeError' && error.code === expected;
function stream(chunks) {
  return new ReadableStream({ start(controller) {
    for (const chunk of chunks) controller.enqueue(chunk);
    controller.close();
  }});
}

test('flyer bytes: chunked upload, empty payload, actual byte cap', async () => {
  const file = bytes('png');
  const result = await readFlyerBytes(stream([file.subarray(0,5), file.subarray(5)]), { maxBytes:file.length });
  assert.deepEqual(result, file);
  await assert.rejects(readFlyerBytes(stream([])), code('missing-file'));
  await assert.rejects(readFlyerBytes(stream([file.subarray(0,5), file.subarray(5)]), { maxBytes:file.length-1 }), code('file-too-large'));
  await assert.rejects(readFlyerBytes(stream([file]), { maxBytes:FLYER_LIMITS.bytes+1 }), code('invalid-limit'));
  await assert.rejects(readFlyerBytes(stream(['not bytes'])), code('invalid-file'));
});

test('flyer bytes: stalled streams time out; overflowing streams are canceled', async () => {
  let canceled = 0;
  const stall = new ReadableStream({ cancel() { canceled++; } });
  await assert.rejects(readFlyerBytes(stall, { timeoutMs:20 }), code('read-timeout'));
  const flood = new ReadableStream({ start(c) { c.enqueue(new Uint8Array(11)); }, cancel() { canceled++; } });
  await assert.rejects(readFlyerBytes(flood, { maxBytes:10 }), code('file-too-large'));
  assert.equal(canceled, 2);
  const trickle = new ReadableStream({ pull(c) { c.enqueue(new Uint8Array(0)); } });
  await assert.rejects(readFlyerBytes(trickle), code('too-many-chunks'));
});

test('flyer preflight: allowlisted genuine static image signatures', () => {
  for (const format of ['jpeg','png','webp']) {
    assert.equal(preflightFlyer(bytes(format)), 'image/'+format);
  }
});

test('flyer preflight: no SVG, PDF, GIF, disguised text, or animation', () => {
  for (const text of ['<svg xmlns="http://www.w3.org/2000/svg"/>','%PDF-1.7','GIF89a','jpg: not an image']) {
    assert.throws(()=>preflightFlyer(new TextEncoder().encode(text)), code('unsupported-file'));
  }
  for (const format of ['animatedPNG','animatedWEBP']) {
    assert.throws(()=>preflightFlyer(bytes(format)), code('animated-file'));
  }
});

test('flyer preflight: truncated, appended, and oversized containers', () => {
  for (const format of ['png','webp']) {
    const file=bytes(format);
    assert.throws(()=>preflightFlyer(file.slice(0,-1)), code('invalid-file'));
    assert.throws(()=>preflightFlyer(new Uint8Array([...file,0])), code('invalid-file'));
  }
  const png=bytes('png');
  new DataView(png.buffer).setUint32(16, 100_000);
  new DataView(png.buffer).setUint32(20, 100_000);
  assert.throws(()=>preflightFlyer(png), code('invalid-dimensions'));
  assert.throws(()=>preflightFlyer(new Uint8Array(FLYER_LIMITS.bytes+1)), code('file-too-large'));
});

test('flyer decoded geometry/type check: fail closed for mismatches or invalid dimensions', () => {
  assert.doesNotThrow(()=>assertDecodedFlyer('image/png',{mediaType:'image/png',width:4000,height:5000}));
  for (const [width,height] of [[4001,5000],[0,10],[-1,10],[2.5,10],[Infinity,1],[undefined,1]]) {
    assert.throws(()=>assertDecodedFlyer('image/png',{mediaType:'image/png',width,height}), code('invalid-dimensions'));
  }
  assert.throws(()=>assertDecodedFlyer('image/png',{mediaType:'image/jpeg',width:8,height:12}), code('decoder-mismatch'));
  assert.throws(()=>assertDecodedFlyer('image/png',null), code('decoder-mismatch'));
});
