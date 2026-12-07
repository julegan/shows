const {execFileSync}=require('node:child_process');
function summarize(runs){
 const groups=new Map();
 for(const r of runs){
  if(r.event!=='schedule'||r.status!=='completed')continue;
  const g=groups.get(r.workflow_id)||{name:r.name,total:0,success:0,other:0,rerun:0};
  g.total++;if(r.conclusion==='success')g.success++;else g.other++;
  if(r.run_attempt>1)g.rerun++;
  groups.set(r.workflow_id,g);
 }
 return [...groups.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
function report(repo,days=30){
 const gh=(...args)=>JSON.parse(execFileSync('gh',args,{encoding:'utf8',maxBuffer:32*1024*1024}));
 const since=new Date(Date.now()-days*86400000).toISOString();
 // Split into daily windows to avoid the API's 1,000-result search limit.
 const runs=[];
 for(let i=0;i<days;i++){
  const from=new Date(Date.parse(since)+i*86400000).toISOString();
  const to=new Date(Date.parse(since)+(i+1)*86400000).toISOString();
  const pages=gh('api','--paginate','--slurp','-X','GET','repos/'+repo+'/actions/runs','-f','event=schedule','-f','branch=main','-f','created='+from+'..'+to,'-f','per_page=100');
  if(pages[0]?.total_count>=1000)throw Error('Run query may be truncated');
  runs.push(...pages.flatMap(p=>p.workflow_runs));
 }
 const unique=[...new Map(runs.map(r=>[r.id,r])).values()];
 const rows=summarize(unique);
 console.log('## '+repo+' — scheduled workflow reliability (last '+days+' days)\n');
 console.log('| Workflow | Completed | Successful | Other outcomes | Rerun | Success rate |\n|---|---:|---:|---:|---:|---:|');
 for(const r of rows)console.log('| '+[r.name.replace(/[|\r\n]/g,' '),r.total,r.success,r.other,r.rerun,(100*r.success/r.total).toFixed(1)+'%'].join(' | ')+' |');
 console.log('\nIncomplete runs: '+unique.filter(r=>r.status!=='completed').length);
 console.log('\nReruns are a proxy for intervention, not a human/AI attribution. Successful workflows may do no useful work; skipped schedules are not observable here. No independence percentage is inferred.');
}
if(require.main===module)report(process.env.GITHUB_REPOSITORY);
module.exports={summarize};
