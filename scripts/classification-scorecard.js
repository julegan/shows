const fs=require('node:fs');
function render(m){
 const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'Not applicable';
 const lines=['## Approved calendar classification — Portland from '+m.from,'','| Measure | Count | Coverage |','|---|---:|---:|','| Eligible upcoming listings | '+m.listings+' | — |','| Meaningful interest classification | '+m.withInterest+' | '+pct(m.withInterest,m.listings)+' |','| Missing specific interest | '+m.missingInterest+' | — |','| Listings with genre | '+m.withStyle+' | '+pct(m.withStyle,m.listings)+' |','| Known music listings | '+m.confirmedMusic+' | — |','| Known music with genre | '+m.withStyle+' | '+pct(m.withStyle,m.confirmedMusic)+' |','| Known music missing genre | '+m.missingMusicGenre+' | — |','','Known music excludes unresolved event types; research queues overlap. Approved SHOWS main snapshot only, not proof of deployed portfolio content.'];
 if(Array.isArray(m.priorities)){
  lines.push('', '### Rolling date priorities — classification of existing listings','',
   '| Priority | Portland dates (inclusive) | Listings | Meaningful | Known music with genre | Distinct gaps | Source completeness |',
   '|---|---|---:|---:|---:|---:|---|');
  for(const w of m.priorities)lines.push('| '+[w.priority,w.from+' to '+(w.through??'end of published horizon'),w.listings,w.withInterest+'/'+w.listings,w.withStyle+'/'+w.confirmedMusic,w.distinctQueued,'Unknown (see discovery reconciliation)'].join(' | ')+' |');
  lines.push('', 'Classification counts describe the inspected snapshot, not calendar completeness or independently verified tag correctness. Zero gaps alone cannot close a priority.');
 }
 if(m.genreAccuracy){
  lines.push('', '### Documented genre accuracy review (not an accuracy percentage)','',
   '| Priority | All displayed genres supported by exact review | Partial | Open review / hold | Explicit holds |',
   '|---|---:|---:|---:|---:|');
  for(const w of m.priorities??[m]){const a=w.genreAccuracy||{};lines.push('| '+[w.priority||'Full horizon',a.allVisibleStylesReviewed??0,a.someVisibleStylesReviewed??0,a.needsReviewOccurrences??0,a.explicitHolds??0].join(' | ')+' |');}
  lines.push('', 'Exact review references named performer/program evidence. A reviewed tag does not establish every artist or missing genre; holds may overlap fully supported visible styles. Unreviewed tags are candidates, not confirmed errors.');
 }
 lines.push('', '### Artist evidence and research queues','',
  '- Known music occurrences with artist genre evidence: '+(m.musicWithArtistEvidence??0),
  '- Known music occurrences with structured performers: '+(m.structuredMusic??0),
  '- Explicitly incomplete artist rosters: '+(m.incompleteRosterOccurrences??0),
  '- Core-scene review candidates: '+(m.coreReviewOccurrences??0),
  '', 'These are distinct measures; a genre or structured roster is not proof of a complete lineup.',
  '', '### Genre coverage by format','',
  '| Genre | Occurrences | Venue/title groups | Live | DJ | Mixed | Unverified/other |',
  '|---|---:|---:|---:|---:|---:|---:|');
 const cell=v=>String(v).replace(/[|\r\n]/g,' ');
 for(const g of m.genres??[])lines.push('| '+[cell(g.genre),g.occurrences,g.bills,g.live,g.dj,g.mixed,g.unverifiedOrOther].join(' | ')+' |');
 lines.push('', 'Venue/title groups are a recurrence proxy, not verified unique lineups. Multi-genre listings count once within each genre; genres must not be summed as total listings.',
  '', '### Genre gaps by venue','',
  '| Venue | Listings | Known music | With genre | Missing genre | Unresolved type | Incomplete roster | Core review |',
  '|---|---:|---:|---:|---:|---:|---:|---:|');
 for(const v of m.venues??[])lines.push('| '+[cell(v.venue),v.listings,v.knownMusic,v.withGenre,v.knownMusic-v.withGenre,v.unresolvedType,v.incompleteRoster,v.coreReview].join(' | ')+' |');
 return lines.join('\n');
}
if(require.main===module)console.log(render(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))));
module.exports={render};
