// First boundary for #333: only call after server-side challenge validation
// and atomic quota reservation. This is not an upload endpoint or a decoder.
// No original bytes returned here may be stored publicly or rendered.
export const FLYER_LIMITS = Object.freeze({
  bytes: 5_000_000,
  pixels: 20_000_000,
  longestSide: 2000,
  readTimeoutMs: 10_000,
  containerChunks: 4096,
  streamChunks: 16_384,
});

export class FlyerIntakeError extends Error {
  constructor(code) {
    super(code);
    this.name = 'FlyerIntakeError';
    this.code = code;
  }
}

function reject(code) { throw new FlyerIntakeError(code); }

// A fixed-size buffer avoids attacker-controlled chunk-list growth. Never
// trust Content-Length (or client-side file size) instead of actual bytes.
export async function readFlyerBytes(stream, {
  maxBytes = FLYER_LIMITS.bytes, timeoutMs = FLYER_LIMITS.readTimeoutMs,
} = {}) {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || maxBytes > FLYER_LIMITS.bytes ||
      !Number.isSafeInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > FLYER_LIMITS.readTimeoutMs)
    reject('invalid-limit');
  if (!stream || typeof stream.getReader !== 'function') reject('missing-file');
  const reader = stream.getReader();
  let timer;
  const until = performance.now() + timeoutMs;
  const deadline = new Promise((_, fail) => {
    timer = setTimeout(() => fail(new FlyerIntakeError('read-timeout')), timeoutMs);
  });
  const bytes = new Uint8Array(maxBytes);
  const read = async () => {
    let size = 0, chunks = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (performance.now() >= until) reject('read-timeout');
      if (done) break;
      if (++chunks > FLYER_LIMITS.streamChunks) reject('too-many-chunks');
      if (!(value instanceof Uint8Array)) reject('invalid-file');
      if (value.byteLength > maxBytes - size) reject('file-too-large');
      bytes.set(value, size);
      size += value.byteLength;
    }
    if (!size) reject('missing-file');
    return bytes.slice(0, size);
  };
  try {
    // Race once for the entire read; a race per chunk would accumulate
    // pending handlers on the deadline promise under adversarial input.
    return await Promise.race([read(), deadline]);
  } catch (error) {
    // Do not let a hostile or stalled stream's cancellation delay rejection.
    void reader.cancel().catch(() => {});
    if (error instanceof FlyerIntakeError) throw error;
    reject('invalid-file');
  } finally {
    clearTimeout(timer);
    reader.releaseLock();
  }
}

const ascii = (bytes, start, count) =>
  String.fromCharCode(...bytes.subarray(start, start + count));
const pngSignature = [137,80,78,71,13,10,26,10];
const view = bytes => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

export function assertFlyerDimensions(width, height) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) ||
      width < 1 || height < 1 || width > FLYER_LIMITS.pixels / height)
    reject('invalid-dimensions');
}

function inspectPng(bytes) {
  const data = view(bytes);
  let offset = 8, count = 0, image = false;
  while (offset < bytes.length) {
    if (++count > FLYER_LIMITS.containerChunks || bytes.length - offset < 12)
      reject('invalid-file');
    const size = data.getUint32(offset);
    const type = ascii(bytes, offset + 4, 4);
    if (size > bytes.length - offset - 12) reject('invalid-file');
    if (count === 1) {
      if (type !== 'IHDR' || size !== 13) reject('invalid-file');
      assertFlyerDimensions(data.getUint32(offset + 8), data.getUint32(offset + 12));
    } else if (type === 'IHDR') reject('invalid-file');
    if (['acTL','fcTL','fdAT'].includes(type)) reject('animated-file');
    if (type === 'IDAT') image = true;
    offset += size + 12;
    if (type === 'IEND') {
      if (!image || size !== 0 || offset !== bytes.length) reject('invalid-file');
      return;
    }
  }
  reject('invalid-file');
}

function inspectWebp(bytes) {
  const data = view(bytes);
  if (bytes.length < 20 || data.getUint32(4, true) !== bytes.length - 8)
    reject('invalid-file');
  let offset = 12, count = 0, images = 0;
  while (offset < bytes.length) {
    if (++count > FLYER_LIMITS.containerChunks || bytes.length - offset < 8)
      reject('invalid-file');
    const type = ascii(bytes, offset, 4);
    const size = data.getUint32(offset + 4, true);
    const padded = size + (size % 2);
    if (padded > bytes.length - offset - 8) reject('invalid-file');
    if (type === 'VP8X') {
      if (count !== 1 || size !== 10) reject('invalid-file');
      if (bytes[offset + 8] & 2) reject('animated-file');
      const u24 = pos => bytes[pos] + 256 * bytes[pos + 1] + 65536 * bytes[pos + 2];
      assertFlyerDimensions(u24(offset + 12) + 1, u24(offset + 15) + 1);
    }
    if (type === 'ANIM' || type === 'ANMF') reject('animated-file');
    if (type === 'VP8 ' || type === 'VP8L') {
      if (++images !== 1 || !size) reject('invalid-file');
    }
    offset += 8 + padded;
  }
  if (images !== 1 || offset !== bytes.length) reject('invalid-file');
}

// Reject unsupported signatures, obvious malformed containers and APNG/WebP
// animation before decoder work. This deliberately does NOT assert that any
// compressed payload is a safe, decodable image. A maintained decoder with
// resource limits must validate and re-encode it, and its output must be checked.
export function preflightFlyer(bytes) {
  if (!(bytes instanceof Uint8Array) || !bytes.length) reject('missing-file');
  if (bytes.length > FLYER_LIMITS.bytes) reject('file-too-large');
  if (pngSignature.every((byte, i) => bytes[i] === byte)) {
    inspectPng(bytes);
    return 'image/png';
  }
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
    inspectWebp(bytes);
    return 'image/webp';
  }
  if (bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 &&
      bytes[2] === 255 && bytes[bytes.length - 2] === 255 && bytes[bytes.length - 1] === 217)
    return 'image/jpeg';
  reject('unsupported-file');
}

// Adapter contract: mediaType and dimensions MUST come from the trusted
// processor, never request fields or container-only metadata.
export function assertDecodedFlyer(inputType, info) {
  if (!['image/jpeg','image/png','image/webp'].includes(inputType) ||
      !info || info.mediaType !== inputType) reject('decoder-mismatch');
  assertFlyerDimensions(info.width, info.height);
}
