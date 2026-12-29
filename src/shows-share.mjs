// Server-rendered sharing metadata for already-published SHOWS event records.
// Link crawlers cannot see URL fragments or JavaScript-only metadata.
import program from "../program.js";

const PATH = "/";
const CARD = "https://shows.city/share-card.png?v=2";
const CANONICAL = "https://shows.city" + PATH;
const ZONE = "America/Los_Angeles";
const dateFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: ZONE, weekday: "short", month: "short", day: "numeric"
});
const timeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: ZONE, hour: "numeric", minute: "2-digit"
});
const entity = value => String(value ?? "").replace(/[&<>"']/g, c =>
  ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const compact = value => String(value ?? "").replace(/\s+/g, " ").trim();
const truncate = (value, limit) => [...compact(value)].slice(0, limit).join("");

// A full Portland calendar grew past the former six-million-character guard.
// Keep a finite UTF-8 byte budget for the trusted static asset and reject
// oversized, malformed or executable snapshots rather than fabricate metadata.
export const MAX_PUBLISHED_SNAPSHOT_BYTES = 8 * 1024 * 1024;

export function parsePublishedSnapshot(source) {
  if (typeof source !== "string" || source.length > MAX_PUBLISHED_SNAPSHOT_BYTES ||
      new TextEncoder().encode(source).byteLength > MAX_PUBLISHED_SNAPSHOT_BYTES)
    throw Error("Unrecognized or oversized SHOWS snapshot");
  return parseSnapshotJson(source);
}

function parseSnapshotJson(source) {
  // Matches the strict reviewed JSON assignment used by trusted-shows-sync.cjs.
  const match = source.match(/window\.SHOWS_DATASET\s*=\s*(\{[\s\S]*?\});\s*window\.SHOWS_EVENTS\s*=\s*(\[[\s\S]*?\]);\s*$/);
  if (!match) throw Error("Unrecognized SHOWS snapshot format");
  if (!/^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*$/.test(source.slice(0, source.indexOf("window.SHOWS_DATASET"))))
    throw Error("Unexpected executable content");
  const info = JSON.parse(match[1]);
  const events = JSON.parse(match[2]);
  if (!Array.isArray(events) || info.totalOccurrences !== events.length) throw Error("Incomplete SHOWS snapshot");
  return events;
}

async function readPublishedSnapshot(response) {
  if (!response.body) throw Error("Missing SHOWS snapshot");
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", {fatal: true});
  let bytes = 0;
  const parts = [];
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_PUBLISHED_SNAPSHOT_BYTES) throw Error("Oversized SHOWS snapshot");
      parts.push(decoder.decode(value, {stream: true}));
    }
    parts.push(decoder.decode());
    return parseSnapshotJson(parts.join(""));
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

function approvedImage(event) {
  const artwork = event.artwork;
  // A visible source flyer is not necessarily licensed for third-party sharing.
  // Require an explicit separate approval for promotional social previews.
  if (artwork?.usageApproved !== true || artwork?.socialSharingApproved !== true) return CARD;
  try {
    const url = new URL(artwork.url);
    const source = new URL(artwork.sourceUrl);
    if (url.protocol !== "https:" || source.protocol !== "https:" || url.username || url.password ||
        source.username || source.password) return CARD;
    return url.toString();
  } catch { return CARD; }
}

export function eventMetadata(event) {
  if (!event || typeof event.id !== "string" || !event.id || event.id.length > 240 ||
      typeof event.title !== "string" || !event.title.trim() ||
      typeof event.venue !== "string" || !event.venue.trim()) return null;
  const date = new Date(event.startsAt);
  if (!Number.isFinite(date.valueOf())) return null;
  const time = event.startTimeKind === "date-only" ? "Time TBA" :
    (event.startTimeKind === "doors" ? "Doors " :
      event.startTimeKind === "listed" ? "Listed time " : "") + timeFmt.format(date);
  const venue = compact(event.venue);
  const place = compact(event.neighborhood) || "Portland";
  const subtitle = truncate(event.subtitle || "", 100);
  const description = truncate([dateFmt.format(date), time, venue, place].join(" · ") +
    (subtitle ? " — " + subtitle : ""), 280);
  return {
    title: truncate(event.title, 150) + " — SHOWS",
    description,
    url: CANONICAL + "?event=" + encodeURIComponent(event.id),
    image: approvedImage(event),
    card: {name: truncate(event.title, 160), venue, day: dateFmt.format(date), time}
  };
}

// Both the publisher and Worker derive the same safe, content-specific asset path.
export async function eventCardPath(card) {
  const data = new TextEncoder().encode(JSON.stringify(card));
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  const hash = Array.from(bytes.slice(0, 12), b => b.toString(16).padStart(2, "0")).join("");
  return "/flyers/bill-v1-" + hash + ".png";
}

export function addEventMetadata(html, metadata) {
  if (!metadata || !/<\/head>/i.test(html)) return html;
  const title = entity(metadata.title), description = entity(metadata.description);
  const url = entity(metadata.url), img = entity(metadata.image);
  const alt = entity(metadata.imageAlt || metadata.title);
  const tags = [
    '<link rel="canonical" href="' + url + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="SHOWS — Portland">',
    '<meta property="og:title" content="' + title + '">',
    '<meta property="og:description" content="' + description + '">',
    '<meta property="og:url" content="' + url + '">',
    '<meta property="og:image" content="' + img + '">',
    ...(metadata.imageAlt ? [
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">'
    ] : []),
    '<meta property="og:image:alt" content="' + alt + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + title + '">',
    '<meta name="twitter:description" content="' + description + '">',
    '<meta name="twitter:image" content="' + img + '">',
    '<meta name="twitter:image:alt" content="' + alt + '">'
  ].join("\n  ");
  return html
    .replace(/<link\b[^>]*\brel=["']canonical["'][^>]*>/gi, "")
    .replace(/<meta\b[^>]*\b(?:property|name)=["'](?:og:(?:type|site_name|title|description|url|image(?::alt|:width|:height)?)|twitter:(?:card|title|description|image(?::alt)?))["'][^>]*>/gi, "")
    .replace(/<title>[\s\S]*?<\/title>/i, '<title>' + title + '</title>')
    .replace(/<meta name="description" content="[^"]*">/i,
      '<meta name="description" content="' + description + '">')
    .replace(/<\/head>/i, '  ' + tags + '\n</head>');
}

export async function serveEventPreview(request, env) {
  // The ASSETS binding resolves static files without invoking this Worker again.
  const page = await env.ASSETS.fetch(new Request(new URL(PATH, request.url)));
  if (!page.ok) return page;
  const requestUrl = new URL(request.url);
  const id = requestUrl.searchParams.get("event");
  if (!id || id.length > 240) return page;

  try {
    const snapshot = await env.ASSETS.fetch(new Request(new URL(PATH + "events.js", request.url)));
    if (!snapshot.ok) return page;
    const events = program.prepare(await readPublishedSnapshot(snapshot));
    const destination = program.resolveId(id, events);
    const record = events.find(e => e && e.id === destination);
    const info = eventMetadata(record);
    if (!info) return page;

    const source = await page.text();
    if (info.image === CARD && source.includes("<!-- event cards published -->")) {
      info.image = "https://shows.city" + await eventCardPath(info.card);
      const {name, venue, day, time} = info.card;
      info.imageAlt = [name, venue, day, time, "SHOWS | PDX"].join(" · ");
    }
    const html = addEventMetadata(source, info);
    const headers = new Headers(page.headers);
    headers.set("Content-Type", "text/html; charset=utf-8");
    headers.set("Cache-Control", "no-store");
    headers.delete("ETag");
    headers.delete("Last-Modified");
    headers.delete("Content-Length");
    headers.delete("Content-Encoding");
    return new Response(html, {status: 200, headers});
  } catch {
    // Fail closed to the existing SHOWS calendar, never fabricate a preview.
    return env.ASSETS.fetch(new Request(new URL(PATH, request.url)));
  }
}
