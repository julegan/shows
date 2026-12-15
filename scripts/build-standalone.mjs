import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const output = 'public-build';
export const assets = [
  'index.html', 'about', 'privacy', 'accessibility', '_headers', 'robots.txt', 'sitemap.xml',
  'app.js', 'feedback.js', 'analytics.js', 'calendar-publication.js',
  'events.js', 'listing-tags.js', 'places.js', 'program.js', 'styles.css', 'preview.css',
  'theme.css', 'handbill.css', 'beta.css', 'favicon.svg', 'shows-wordmark.svg',
  'apple-touch-icon.png', 'social-avatar.png', 'share-card.png', 'flyers', 'organ-manuals.png'
];

function gitBlobVersion(bytes) {
  return createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex').slice(0, 12);
}

export function publicationFor(previous, datasetSha256, releaseSha, now = new Date()) {
  if (previous && (!/^[a-f0-9]{64}$/.test(previous.datasetSha256) ||
      !/^[a-f0-9]{40}$/.test(previous.releaseSha) ||
      !Number.isFinite(Date.parse(previous.publishedAt)))) {
    throw Error('Previous calendar publication metadata is invalid');
  }
  const publishedAt = previous?.datasetSha256 === datasetSha256 ? previous.publishedAt : now.toISOString();
  return {datasetSha256, publishedAt, releaseSha};
}

async function build() {
  const releaseSha = execFileSync('git', ['rev-parse', 'HEAD'], {encoding:'utf8'}).trim();
  const ga4 = process.env.SHOWS_GA4_MEASUREMENT_ID || '';
  if (ga4 && !/^G-[A-Z0-9]{6,20}$/.test(ga4)) throw Error('Invalid SHOWS_GA4_MEASUREMENT_ID');
  const previousPath = process.env.SHOWS_PREVIOUS_PUBLICATION;
  const previous = previousPath ? JSON.parse(await readFile(previousPath, 'utf8')) : null;
  const datasetHash = createHash('sha256');
  for (const path of ['events.js', 'places.js', 'program.js', 'listing-tags.js']) {
    const bytes = await readFile(path);
    datasetHash.update(`${path}\0${bytes.length}\0`).update(bytes);
  }
  const datasetSha256 = datasetHash.digest('hex');
  const publication = publicationFor(previous, datasetSha256, releaseSha);

  await rm(output, {recursive:true, force:true});
  await mkdir(output);
  for (const path of assets) await cp(path, join(output, path), {recursive:true});
  const home = join(output, 'index.html');
  let html = await readFile(home, 'utf8');
  for (const asset of assets.filter(path => /\.(js|css)$/.test(path))) {
    const version = gitBlobVersion(await readFile(asset));
    html = html.replace(new RegExp(`\\./${asset.replace('.', '\\.')}([?][^" ]+)?"`, 'g'), `./${asset}?v=${version}"`);
  }
  await writeFile(home, html);
  await writeFile(join(output, 'site-settings.js'), `window.SHOWS_GA4_ID = ${JSON.stringify(ga4)};\n`);
  // Local and branch previews have no real production publication timestamp.
  if (process.env.SHOWS_PUBLISH === '1') {
    await writeFile(join(output, 'calendar-publication.json'), JSON.stringify(publication) + '\n');
  }
  return publication;
}

if (import.meta.url === new URL(process.argv[1], 'file:').href) await build();
