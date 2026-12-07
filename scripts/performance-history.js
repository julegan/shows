const fs=require('node:fs');
const metrics=['readyMs','filterOpenMs','domContentLoadedMs','eventScriptBytes','domNodes'];
const engines=['chromium','webkit','firefox'];
function append(history,current){
 if(!Array.isArray(history)||!current.runId||!engines.every(e=>current.samples.filter(s=>s.browser===e).length===1)||current.samples.length!==3)throw Error('Incomplete performance observation');
 return [...history.filter(x=>x.runId!==current.runId),current].slice(-90);
}
function summarize(history){
 const latest=history.at(-1), rows=[];
 if(!latest)return rows;
 for(const browser of engines)for(const metric of metrics){
  const values=history.map(h=>h.samples.find(s=>s.browser===browser)?.[metric]);
  const recent=values.slice(-3), baseline=values.slice(-17,-3).filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
  const median=baseline.length?baseline[Math.floor(baseline.length/2)]:null;
  const floor=metric.endsWith('Ms')?100:metric==='eventScriptBytes'?32768:100;
  const sustained=baseline.length>=7&&recent.length===3&&recent.every(v=>Number.isFinite(v)&&v>=median*1.5&&v-median>=floor);
  rows.push({browser,metric,current:values.at(-1),median,baselineCount:baseline.length,sustained});
 }
 return rows;
}
if(require.main===module){
 const [previous,dir,out]=process.argv.slice(2);
 const samples=fs.readdirSync(dir).filter(n=>n.endsWith('.json')).map(n=>JSON.parse(fs.readFileSync(dir+'/'+n)));
 const history=append(fs.existsSync(previous)?JSON.parse(fs.readFileSync(previous)):[],{runId:process.env.GITHUB_RUN_ID,observedAt:new Date().toISOString(),samples});
 fs.writeFileSync(out,JSON.stringify(history,null,2));
 console.log('## Performance history — '+history.length+' observations\n\n| Engine | Metric | Latest | Historical median | Baseline count | Signal |\n|---|---|---:|---:|---:|---|');
 for(const r of summarize(history))console.log('| '+[r.browser,r.metric,r.current??'—',r.median??'—',r.baselineCount,r.sustained?'Sustained increase':'—'].join(' | ')+' |');
}
module.exports={append,summarize};
