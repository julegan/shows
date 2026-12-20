import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.mjs";
import "./flyer-intake.test.mjs";
import "./flyer-submissions.test.mjs";
import "./flyer-configuration.test.mjs";

const address = "https://shows.city/api/shows/feedback";
const enabled = {
  SHOWS_FEEDBACK_GITHUB_TOKEN: "test-token",
  SHOWS_FEEDBACK_TURNSTILE_SECRET: "test-secret",
  SHOWS_FEEDBACK_TURNSTILE_SITEKEY: "test-sitekey"
};
function submission(payload, origin = "https://shows.city") {
  return new Request(address, {
    method: "POST",
    headers: { "Origin": origin, "Content-Type": "application/json" },
    body: JSON.stringify({ category: "idea", details: "More underground concerts, please.", link: "", token: "captcha", ...payload })
  });
}
test("feedback endpoint is disabled until both private credentials are present", async () => {
  const res = await worker.fetch(new Request(address + "/config"), {});
  assert.deepEqual(await res.json(), { enabled: false });
  assert.equal((await worker.fetch(submission({}), {})).status, 503);
  assert.deepEqual(await (await worker.fetch(new Request(address + "/config"), { SHOWS_FEEDBACK_TURNSTILE_SECRET: "test-secret" })).json(), { enabled: false });
  assert.deepEqual(await (await worker.fetch(new Request(address + "/config"), { SHOWS_FEEDBACK_GITHUB_TOKEN: "test-token" })).json(), { enabled: false });
  assert.deepEqual(await (await worker.fetch(new Request("https://preview.example/api/shows/feedback/config"), enabled)).json(), { enabled: false });
});
test("server publishes only public sitekey, never credentials", async () => {
  const res = await worker.fetch(new Request(address + "/config"), enabled);
  assert.deepEqual(await res.json(), { enabled: true, sitekey: "test-sitekey" });
  assert.equal(res.headers.get("Cache-Control"), "no-store");
});
test("form rejects malformed or cross-origin data without calling third parties", async () => {
  assert.equal((await worker.fetch(submission({}, "https://other.example"), enabled)).status, 403);
  assert.equal((await worker.fetch(submission({ category: "secret" }), enabled)).status, 400);
  assert.equal((await worker.fetch(submission({ details: "short" }), enabled)).status, 400);
  assert.equal((await worker.fetch(submission({ link: "javascript:alert(1)" }), enabled)).status, 400);
});
test("verified submissions become public GitHub issues; invalid challenges are rejected", async () => {
  const prior = globalThis.fetch;
  let calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    if (url.includes("siteverify")) return new Response(JSON.stringify({ success: true, hostname: "shows.city", action: "shows_feedback" }), { status: 200 });
    return new Response("{}", { status: 201 });
  };
  try {
    const result = await worker.fetch(submission({ category: "correction", link: "https://example.org/event" }), enabled);
    assert.equal(result.status, 201);
    assert.equal((await result.json()).success, true);
    assert.equal(calls.length, 2);
    assert.match(calls[1].url, /api.github.com\/repos\/julegan\/shows\/issues/);
    const issue = JSON.parse(calls[1].options.body);
    assert.match(issue.title, /Listing correction/);
    assert.match(issue.body, /example.org\/event/);
    calls = [];
    globalThis.fetch = async () => new Response(JSON.stringify({ success: false }), { status: 200 });
    assert.equal((await worker.fetch(submission({}), enabled)).status, 403);
    assert.equal(calls.length, 0);
  } finally {
    globalThis.fetch = prior;
  }
});

test("siteverify rejects wrong action, hostname and reused tokens", async () => {
  const prior = globalThis.fetch;
  let githubIssues = 0;
  let verifiedTokens = new Set();
  let siteResult = { success: true, hostname: "shows.city", action: "other_action" };
  globalThis.fetch = async (url, options) => {
    if (url.includes("siteverify")) {
      const data = new URLSearchParams(options.body);
      const token = data.get("response");
      if (verifiedTokens.has(token)) return new Response(JSON.stringify({ success: false, "error-codes": ["timeout-or-duplicate"] }));
      verifiedTokens.add(token);
      return new Response(JSON.stringify(siteResult));
    }
    githubIssues++;
    return new Response("{}", { status: 201 });
  };
  try {
    assert.equal((await worker.fetch(submission({ token: "bad-action" }), enabled)).status, 403);
    siteResult = { success: true, hostname: "evil.example", action: "shows_feedback" };
    assert.equal((await worker.fetch(submission({ token: "bad-host" }), enabled)).status, 403);
    siteResult = { success: true, hostname: "shows.city", action: "shows_feedback" };
    assert.equal((await worker.fetch(submission({ token: "single-use" }), enabled)).status, 201);
    assert.equal((await worker.fetch(submission({ token: "single-use" }), enabled)).status, 403);
    assert.equal(githubIssues, 1);
  } finally {
    globalThis.fetch = prior;
  }
});

test('public feedback rejects contact fields in text and rejects oversized bodies', async () => {
  assert.equal((await worker.fetch(submission({details:'Contact me at example@example.com, please.'}), enabled)).status,400);
  assert.equal((await worker.fetch(submission({details:'a'.repeat(8100)}), enabled)).status,413);
  assert.equal((await worker.fetch(submission({eventId:'bad\nissue id'}), enabled)).status,400);
});

test('a cancellation report creates only a review issue with its listing ID', async () => {
  const prior = globalThis.fetch;
  let issue;
  globalThis.fetch = async (url, options) => {
    if (url.includes('siteverify')) return Response.json({success:true, hostname:'shows.city', action:'shows_feedback'});
    assert.equal(url, 'https://api.github.com/repos/julegan/shows/issues');
    issue = JSON.parse(options.body);
    return Response.json({}, {status:201});
  };
  try {
    const response = await worker.fetch(submission({category:'cancellation', eventId:'auto-show-1',
      link:'https://example.com/announcement', email:'contact@example.com'}), enabled);
    assert.equal(response.status,201);
    assert.match(issue.title,/Cancellation report/);
    assert.match(issue.body,/`auto-show-1`/);
    assert.doesNotMatch(issue.body,/contact@example.com/);
  } finally { globalThis.fetch = prior; }
});

test('only a changed published dataset refreshes the timestamp', async () => {
  const {publicationFor} = await import('../scripts/build-standalone.mjs');
  const then = new Date('2026-12-14T19:00:00-08:00');
  const now = new Date('2026-12-15T10:00:00-08:00');
  const first = publicationFor(null, 'a'.repeat(64), 'a'.repeat(40), then);
  const codeOnly = publicationFor(first,'a'.repeat(64),'b'.repeat(40),now);
  assert.equal(codeOnly.publishedAt,then.toISOString());
  assert.equal(codeOnly.releaseSha,'b'.repeat(40));
  assert.equal(publicationFor(first,'b'.repeat(64),'b'.repeat(40),now).publishedAt,now.toISOString());
  assert.throws(() => publicationFor({},'b'.repeat(64),'b'.repeat(40),now),/invalid/);
});

test('event previews use approved records and previews are excluded from indexing', async () => {
  const {readFile} = await import('node:fs/promises');
  const [html, data] = await Promise.all(['index.html','events.js'].map(path=>readFile(path,'utf8')));
  const {parsePublishedSnapshot} = await import('../src/shows-share.mjs');
  const event = parsePublishedSnapshot(data).find(e=>e.id && e.title && e.startsAt);
  const env={ASSETS:{fetch:async request=>new Response(new URL(request.url).pathname==='/events.js' ? data : html)}};
  const response=await worker.fetch(new Request('https://shows-city.example.workers.dev/?event='+encodeURIComponent(event.id)),env);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('x-robots-tag'),'noindex, nofollow');
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.match(await response.text(),/https:\/\/shows.city\/\?event=/);
});

test('review Worker accepts only test reports and stays isolated from live services', async () => {
  const {default: reviewWorker} = await import('../src/review-worker.mjs');
  const preview = 'https://shows-city-preview.account.workers.dev';
  const endpoint = '/api/shows/feedback';
  const prior = globalThis.fetch;
  globalThis.fetch = () => assert.fail('Review must never contact a third party');
  try {
    const config = await reviewWorker.fetch(new Request(preview + endpoint + '/config'), enabled);
    assert.deepEqual(await config.json(), { enabled:true, preview:true, sitekey:'1x00000000000000000000AA' });
    assert.equal(config.headers.get('x-robots-tag'), 'noindex, nofollow');
    const form = (token, origin = preview) => new Request(preview + endpoint, {
      method:'POST', headers:{Origin:origin,'Content-Type':'application/json'},
      body:JSON.stringify({category:'correction',details:'A sample listing correction.',eventId:'auto-example',token})
    });
    const result = await reviewWorker.fetch(form('XXXX.DUMMY.TOKEN.XXXX'), enabled);
    assert.deepEqual(await result.json(), {success:true,preview:true});
    assert.equal(result.status,201);
    assert.equal((await reviewWorker.fetch(form('real-token'),enabled)).status,403);
    assert.equal((await reviewWorker.fetch(form('XXXX.DUMMY.TOKEN.XXXX','https://shows.city'),enabled)).status,403);
    assert.equal((await reviewWorker.fetch(new Request('https://shows.city'+endpoint+'/config'),enabled)).status,404);
    assert.equal((await reviewWorker.fetch(new Request('https://unrelated.account.workers.dev'+endpoint+'/config'),enabled)).status,404);
    assert.equal((await worker.fetch(new Request(preview+endpoint+'/config'),enabled)).status,200);
    assert.equal((await (await worker.fetch(new Request(preview+endpoint+'/config'),enabled)).json()).enabled,false);
  } finally {
    globalThis.fetch = prior;
  }
});

test('calendar and event cards have distinct, consistent social metadata', async () => {
  const {readFile} = await import('node:fs/promises');
  const {eventCardPath,eventMetadata} = await import('../src/shows-share.mjs');
  const home = await readFile('index.html','utf8');
  const event = {id:'fixture',title:'A & B',venue:'Portland Hall',startsAt:'2026-12-18T20:00:00-08:00',
    startTimeKind:'doors', artwork:{usageApproved:true,url:'https://example.org/art.png',sourceUrl:'https://example.org/show'}};
  async function render(record, built=true) {
    const data = 'window.SHOWS_DATASET = {"totalOccurrences":1}; window.SHOWS_EVENTS = '+JSON.stringify([record])+';';
    const html = built ? home.replace('</head>','<!-- event cards published -->\n</head>') : home;
    const env = {ASSETS:{fetch:async req=>new Response(new URL(req.url).pathname==='/events.js'?data:html)}};
    return (await worker.fetch(new Request('https://shows.city/?event=fixture'),env)).text();
  }
  const html = await render(event);
  const src = 'https://shows.city'+await eventCardPath(eventMetadata(event).card);
  for (const tag of ['og:image','twitter:image']) {
    assert.ok(home.includes('"'+tag+'" content="https://shows.city/share-card.png?v=2"'));
    assert.equal(html.split('"'+tag+'"').length,2);
    assert.ok(html.includes('"'+tag+'" content="'+src+'"'));
    assert.ok(html.includes('"'+tag+':alt" content="A &amp; B · Portland Hall · Fri, Dec 18 · Doors 8:00 PM'));
  }
  assert.doesNotMatch(html,/example.org|share-card.png/);
  assert.equal(html.split('"og:image:width"').length,2);
  assert.ok(!(await render({...event,venue:'New Room'})).includes(src));
  assert.match(await render(event,false),/share-card.png/);
  const approved = await render({...event,artwork:{...event.artwork,socialSharingApproved:true}});
  assert.match(approved,/https:\/\/example.org\/art.png/);
  assert.doesNotMatch(approved,/og:image:width|og:image:height/);
});


test("public text reports escape user-supplied Markdown and HTML image embeds", async () => {
  const prior=globalThis.fetch;
  let issue;
  globalThis.fetch=async(url,options)=>{
    if(url.includes("siteverify")) return Response.json({success:true,hostname:"shows.city",action:"shows_feedback"});
    issue=JSON.parse(options.body);
    return new Response("{}",{status:201});
  };
  try {
    const res=await worker.fetch(submission({details:'Example report ![unreviewed](https://example.org/bogus.png) <img src="https://example.org/bogus.png">'}),enabled);
    assert.equal(res.status,201);
    assert.ok(issue.body.includes('\\!\\[unreviewed\\]'));
    assert.ok(issue.body.includes('\\<img'));
  } finally {globalThis.fetch=prior;}
});
