const fs=require('node:fs');
function render(m){
 const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'Not applicable';
 return ['## Approved calendar classification — Portland from '+m.from,'','| Measure | Count | Coverage |','|---|---:|---:|','| Eligible upcoming listings | '+m.listings+' | — |','| Meaningful interest classification | '+m.withInterest+' | '+pct(m.withInterest,m.listings)+' |','| Missing specific interest | '+m.missingInterest+' | — |','| Listings with genre | '+m.withStyle+' | '+pct(m.withStyle,m.listings)+' |','| Known music listings | '+m.confirmedMusic+' | — |','| Known music with genre | '+m.withStyle+' | '+pct(m.withStyle,m.confirmedMusic)+' |','| Known music missing genre | '+m.missingMusicGenre+' | — |','','Known music excludes unresolved event types; research queues overlap. Approved SHOWS main snapshot only, not proof of deployed portfolio content.'].join('\n');
}
if(require.main===module)console.log(render(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))));
module.exports={render};
