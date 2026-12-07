const fs=require('node:fs');
const {parseFile}=require('./discover-events');
function measure(base,proposed,accepted){
 const ids=new Set(base.map(e=>e.id));
 const additions=proposed.filter(e=>!ids.has(e.id));
 const acceptedIds=new Set(accepted.map(e=>e.id));
 const published=additions.filter(e=>acceptedIds.has(e.id)).length;
 return {baselineRecords:base.length,proposedNew:additions.length,canonicalAutoAccepted:published,remainingNewProposals:additions.length-published};
}
if(require.main===module){
 const [base,draft,accepted,out]=process.argv.slice(2);
 const read=p=>parseFile(fs.readFileSync(p,'utf8')).events;
 const m={runId:process.env.GITHUB_RUN_ID,attempt:process.env.GITHUB_RUN_ATTEMPT,...measure(read(base),read(draft),read(accepted))};
 fs.writeFileSync(out,JSON.stringify(m,null,2)+'\n');
 console.log('## Canonical discovery outcomes\n\n| Measure | Count |\n|---|---:|\n'+Object.entries(m).filter(([k])=>!['runId','attempt'].includes(k)).map(([k,v])=>'| '+k+' | '+v+' |').join('\n')+'\n\nRemaining proposals may recur across runs; do not sum them as unique discoveries. Canonical acceptance is not deployed publication.');
}
module.exports={measure};
