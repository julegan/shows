import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync, renameSync, mkdtempSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { assets } from './build-standalone.mjs';

const marker = '<!-- shows-cloudflare-review -->';
const { GITHUB_REPOSITORY: repo, PR_NUMBER: number, GITHUB_EVENT_NAME: event,
  CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token } = process.env;

const parentWorker = 'shows-city';

export function previewName(n) {
  if (!/^[1-9][0-9]{0,9}$/.test(n)) throw Error('Invalid PR number');
  return 'pr-' + n;
}

export function previewURL(output, name) {
  const entries = output.trim().split('\n').map(line => JSON.parse(line));
  const deployment = entries.find(item => item.type === 'preview' &&
    item.worker_name === parentWorker && item.preview_name === name);
  if (!deployment?.preview_urls?.length)
    throw Error('No native Preview URL. Check workers.dev and preview_urls on the deployed shows-city Worker.');
  for (const target of deployment.preview_urls) {
    const host = target.replace(/^https:\/\//, '').replace(/\/$/, '');
    if (host.startsWith(name + '-' + parentWorker + '.') && /^[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(host))
      return 'https://' + host;
  }
  throw Error('Wrangler did not return the expected workers.dev URL');
}

// Read regular blobs only. Never check out a PR, run its build scripts, load its
// Worker config, or allow a symlink to pull runner files into the upload.
export function buildReview(sha, output = 'public-build') {
  if (!/^[0-9a-f]{40}$/.test(sha)) throw Error('Invalid commit');
  const dir = mkdtempSync('.review-');
  try {
    const files = execFileSync('git', ['ls-tree','-rz',sha,'--',...assets], {encoding:'utf8'});
    for (const record of files.split('\0').filter(Boolean)) {
      const match = /^100(?:644|755) blob ([a-f0-9]{40})\t([a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)?(?:\.[a-zA-Z0-9]+)?)$/.exec(record);
      if (!match) throw Error('Unexpected file or symlink in preview assets');
      const [,oid,path] = match;
      if (!assets.includes(path) && !/^(?:about|privacy|accessibility)\/index\.html$|^flyers\/[a-z0-9-]+\.png$/.test(path))
        throw Error('Unexpected nested preview asset');
      mkdirSync(dirname(dir+'/'+path), {recursive:true});
      writeFileSync(dir+'/'+path, execFileSync('git', ['cat-file','blob',oid], {maxBuffer:25*1024*1024}));
    }
    execFileSync(process.execPath, [resolve('scripts/build-standalone.mjs')], {
      cwd:dir, env:{PATH:process.env.PATH}, stdio:'inherit'
    });
    writeFileSync(dir+'/public-build/preview-revision.txt', sha);
    renameSync(dir+'/public-build',output);
  } finally { rmSync(dir,{recursive:true,force:true}); }
}

export async function verify(url, sha, output = 'public-build') {
  for (const [path, valid] of [
    ['/preview-revision.txt', text=>text===sha],
    ['/', text=>text===readFileSync(output+'/index.html','utf8')],
    ['/api/shows/feedback/config', text=>JSON.parse(text).preview===true]
  ]) {
    const response = await fetch(url+path, {redirect:'error',signal:AbortSignal.timeout(12000)});
    if (!response.ok || !response.headers.get('x-robots-tag')?.includes('noindex') || !valid(await response.text()))
      throw Error('Unexpected preview response at '+path);
  }
}

export function previousPreview(encoded) {
  return encoded ? JSON.parse(Buffer.from(encoded,'base64').toString()) : null;
}

async function run() {
  const name = previewName(number);
  const api = (...args) => execFileSync('gh',['api',...args],{encoding:'utf8'}).trim();
  const pr = () => JSON.parse(api('repos/'+repo+'/pulls/'+number));
  const current = pr();
  if (current.base.ref !== 'main') return;
  const sha = current.head.sha;
  const comments = 'repos/'+repo+'/issues/'+number+'/comments';
  const previous = api('--paginate',comments,'--jq',
    '.[] | select(.user.login == "github-actions[bot]" and (.body | startswith("'+marker+'"))) | @base64').split('\n')[0];
  const prior = previousPreview(previous);
  const existing = prior?.id;
  function update(text) {
    const path = existing ? 'repos/'+repo+'/issues/comments/'+existing : comments;
    api(path,'-X',existing?'PATCH':'POST','-f','body='+marker+'\n'+text,'--silent');
  }
  const closed = current.state==='closed';
  if (!closed && current.head.repo?.full_name !== repo &&
      !(event==='workflow_dispatch' && process.env.APPROVED_SHA===sha)) {
    update('Cloudflare preview pending maintainer review of this fork. Run **SHOWS Cloudflare PR preview** from main with the PR number and reviewed commit.');
    return;
  }
  if (!closed && event==='workflow_run' && prior?.body?.includes('<!-- verified '+sha+' -->')) return;
  const log = process.env.GITHUB_SERVER_URL+'/'+repo+'/actions/runs/'+process.env.GITHUB_RUN_ID;
  try {
    if (!account || !token) throw Error('Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in GitHub Actions');
    if (closed) {
      // Only delete the named Preview. Never delete a Worker script.
      const response = await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/workers/'+parentWorker+'/previews/'+name,
        {method:'DELETE', headers:{Authorization:'Bearer '+token},redirect:'error'});
      if (!response.ok && response.status!==404) throw Error('Preview cleanup failed: '+response.status);
      if (existing) update('Cloudflare preview retired when this PR closed.');
      return;
    }
    if (existing) update('Building the Cloudflare preview for `'+sha.slice(0,8)+'`. [Follow progress]('+log+').');
    execFileSync('git',['fetch','--no-tags','--depth=1','origin','refs/pull/'+number+'/head']);
    if (execFileSync('git',['rev-parse','FETCH_HEAD'],{encoding:'utf8'}).trim()!==sha)
      throw Error('PR changed during source retrieval');
    buildReview(sha);
    const output = resolve(process.env.RUNNER_TEMP,'wrangler-output.jsonl');
    const env = {...process.env, WRANGLER_OUTPUT_FILE_PATH:output};
    delete env.GH_TOKEN;
    execFileSync('npm',['exec','--yes','--package','wrangler@4.173.1','--','wrangler','preview',
      '--config','wrangler.preview.jsonc','--worker-name',parentWorker,'--name',name,
      '--ignore-base-config','--message','SHOWS PR #'+number+' '+sha], {stdio:'inherit',env});
    const url = previewURL(readFileSync(output,'utf8'),name);
    for(let attempt=1; ; attempt++) {
      try { await verify(url,sha); break; }
      catch(error) { if (attempt>=8) throw error; await sleep(5000); }
    }
    const latest = pr();
    if (latest.state!=='open' || latest.head.sha!==sha) return;
    update('### [Preview SHOWS on Cloudflare ↗]('+url+')\n\nVerified commit `'+sha.slice(0,8)+'`. Test reports are discarded. This link updates with the PR and expires when it closes.\n<!-- verified '+sha+' -->');
  } catch(error) {
    const reason = !account || !token ? 'Missing GitHub Actions credentials.' :
      error.message.startsWith('No native Preview URL') ? 'No workers.dev URL returned for this preview.' :
      error.message.startsWith('Unexpected preview response') ? 'The served revision or test settings did not match.' :
      closed ? 'Cloudflare could not retire this preview.' : 'Check the build and Cloudflare access in the job log.';
    update('Cloudflare '+(closed?'cleanup':'preview')+' failed for `'+sha.slice(0,8)+'`. '+reason+' [View the workflow run]('+log+').');
    throw error;
  }
}

if (import.meta.url===pathToFileURL(process.argv[1]).href) await run();
