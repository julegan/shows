const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {summarize}=require('./performance-history');
const marker='<!-- shows-performance-incident:v1 -->';
function plan(history,issues){
 const existing=issues.find(i=>!i.pull_request&&i.user?.login==='github-actions[bot]'&&i.body?.includes(marker));
 const rows=summarize(history), signals=rows.filter(r=>r.sustained);
 if(signals.length)return {action:existing?'update':'create',number:existing?.number,signals};
 if(existing&&history.length>=10&&rows.length&&rows.every(r=>r.baselineCount>=7&&Number.isFinite(r.current)&&r.current<r.median*1.5)){
  const previous=summarize(history.slice(0,-1));
  if(previous.length===rows.length&&previous.every(r=>r.baselineCount>=7&&Number.isFinite(r.current)&&r.current<r.median*1.5))return {action:'close',number:existing.number};
 }
 return {action:'none'};
}
function run(history){
 const repo=process.env.GITHUB_REPOSITORY;
 if(!repo||history.at(-1)?.runId!==process.env.GITHUB_RUN_ID)throw Error('Missing current run history');
 const gh=(...args)=>execFileSync('gh',args,{encoding:'utf8'});
 const issues=JSON.parse(gh('api','--paginate','--slurp','repos/'+repo+'/issues?state=open&per_page=100')).flat();
 const p=plan(history,issues),url='https://github.com/'+repo+'/actions/runs/'+process.env.GITHUB_RUN_ID;
 if(p.action==='none')return;
 if(p.action==='close'){gh('issue','close',String(p.number),'--repo',repo,'--comment','Two consecutive observations below the relative threshold with sufficient baseline data. This indicates measured recovery, not proof of production performance. '+url);return;}
 const body=[marker,'Sustained increases in controlled browser measurements; investigate before treating these as defects. Calendar growth and runner variability can contribute.','| Browser | Metric | Latest | Baseline median | Baseline samples |','|---|---|---:|---:|---:|',...p.signals.map(r=>'| '+[r.browser,r.metric,r.current,r.median,r.baselineCount].join(' | ')+' |'),'Latest run: '+url,'Compare dataset size, event count, recent changes and browser-specific behavior. Reproduce before proposing a tested fix. Do not reduce event coverage merely to improve measurements.'].join('\n\n').replace(/\n\n\|/g,'\n|');
 if(p.action==='update')gh('issue','edit',String(p.number),'--repo',repo,'--body',body);
 else gh('issue','create','--repo',repo,'--title','[Performance] Sustained browser measurement increases','--body',body);
}
if(require.main===module)run(JSON.parse(fs.readFileSync(process.argv[2])));
module.exports={plan,marker};
