// Run after the standalone build. Only published text and the SHOWS mark are painted.
import {createRequire} from 'node:module';
import {readFile, writeFile} from 'node:fs/promises';
import program from '../program.js';
import {eventCardPath, eventMetadata, parsePublishedSnapshot} from '../src/shows-share.mjs';
const {createCanvas, loadImage} = createRequire(import.meta.url)('@napi-rs/canvas');

const root = 'public-build';
const records = program.prepare(parsePublishedSnapshot(await readFile(root+'/events.js','utf8')));
const mark = await loadImage(await readFile(root+'/shows-wordmark.svg'));
const canvas = createCanvas(1200,630);
const ctx = canvas.getContext('2d');
const width = 1080;
const bold = size => { ctx.font = 'bold '+size+'px "DejaVu Sans"'; };

function headline(title) {
  // Fit whole words first. Constrain unusually long single words to the print area.
  for (let size = 164; size >= 44; size -= 4) {
    bold(size);
    const lines = [''];
    const splitActs = title.split(' / ').length <= 4;
    for (const word of title.split(' ')) {
      // A slash between acts becomes a line break so the next act starts together.
      if (splitActs && word === '/' && lines.at(-1)) {
        lines.push('');
        continue;
      }
      const last = lines.length - 1;
      const next = (lines[last]+' '+word).trim();
      if (lines[last] && ctx.measureText(next).width > width) lines.push(word);
      else lines[last] = next;
    }
    if (lines.length * size <= 296 || size === 44) {
      const step = Math.min(size, 296/lines.length);
      lines.forEach((line, i) => ctx.fillText(line, 60, 310+(i-(lines.length-1)/2)*step, width));
      return;
    }
  }
}

function draw({name, venue, day, time}) {
  ctx.fillStyle = '#171717';
  ctx.fillRect(0,0,1200,630);
  ctx.fillStyle = '#eeeae0';
  ctx.textBaseline = 'middle';
  ctx.drawImage(mark,60,48,242,48);
  ctx.fillRect(315,52,2,40);
  bold(30);
  ctx.fillText('PDX',334,72);
  ctx.textAlign = 'right';
  ctx.font = 'bold 40px "DejaVu Sans Mono"';
  ctx.fillText(day.toUpperCase(),1140,72,680);
  ctx.textAlign = 'left';
  ctx.fillRect(60,126,width,4);
  headline(name.toUpperCase());
  ctx.fillRect(60,486,width,4);
  ctx.font = 'bold 44px "DejaVu Sans Mono"';
  const label = time.toUpperCase();
  const space = Math.min(ctx.measureText(label).width, 510);
  ctx.fillText(label,1140-space,550,space);
  bold(56);
  ctx.fillText(venue,60,550,width-space-40);
}

const paths = new Set();
for (const record of records) {
  const info = eventMetadata(record);
  if (!info) continue;
  const path = await eventCardPath(info.card);
  if (paths.has(path)) continue;
  paths.add(path);
  draw(info.card);
  await writeFile(root+path, await canvas.encode('png'));
}
if (!paths.size) throw Error('No event cards generated');
// Only advertise event-specific images when the complete set ships with this HTML.
const home = root+'/index.html';
const html = await readFile(home,'utf8');
await writeFile(home, html.replace('</head>', '<!-- event cards published -->\n</head>'));
console.log('Built '+paths.size+' event cards');
