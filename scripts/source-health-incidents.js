"use strict";
const fs=require("node:fs");
const {execFileSync}=require("node:child_process");
const {summarize}=require("./source-health-history");
const {diagnostic}=require("./source-diagnostics");
const marker=id=>"<!-- shows-source-health:"+id+" -->";
function plan(history,issues){
 const actions=[];
 for(const row of summarize(history)){
  if(!/^[a-z0-9-]+$/.test(row.id))throw Error("Invalid source ID");
  const issue=issues.find(i=>!i.pull_request&&i.user?.login==="github-actions[bot]"&&(i.body||"").includes(marker(row.id)));
  const flags=row.flags.filter(f=>f!=="Fetch recovered");
  if(flags.length)actions.push({kind:issue?"update":"create",number:issue?.number,row,flags});
  else if(issue&&row.status==="checked"&&row.streak>=2)actions.push({kind:"close",number:issue.number,row});
 }
 return actions;
}
async function run(history){
 const gh=(...args)=>execFileSync("gh",args,{encoding:"utf8",maxBuffer:16*1024*1024});
 const repo=process.env.GITHUB_REPOSITORY;
 const issues=JSON.parse(gh("api","--paginate","--slurp","repos/"+repo+"/issues?state=open&per_page=100")).flat();
 const url=process.env.GITHUB_SERVER_URL+"/"+repo+"/actions/runs/"+process.env.GITHUB_RUN_ID;
 const registry=JSON.parse(fs.readFileSync("discovery/sources.json","utf8"));
 const diagnostics=diagnostic(history,registry);
 const leads=await require("./source-migration").recover(history,registry);
 for(const a of plan(history,issues)){
  const {row}=a;
  if(a.kind==="close"){
   gh("issue","close",String(a.number),"--comment","Two consecutive successful observations without a current anomaly. Fetch recovery only; coverage completeness is not established. "+url);
   continue;
  }
  const d=diagnostics.find(x=>x.id===row.id);
  const lead=leads.find(x=>x.id===row.id);
  const body=[marker(row.id),...(lead?["Official base-page probe: "+lead.from+" — "+lead.status,"Unverified replacement leads (not fetched): "+[lead.redirect,...lead.leads].filter(Boolean).join(" , ")]:[]),...(d?["Priority: "+d.priority,"Adapter: "+d.adapter,"Endpoint: "+d.endpoint,"Diagnostic: "+d.diagnosis]:[]),"Source ID: "+row.id,"Signals: "+a.flags.join("; "),"Latest status: "+row.status,"Examined: "+row.examined,"Same-result streak: "+row.streak,"Prior checked median: "+(row.median??"unknown"),"Run: "+url,"","Investigate the original endpoint, publication changes and authorized alternatives. Do not retire a source or change published events based on this signal alone. Check existing source-specific issues before proposing a repair."].join("\n\n");
  if(a.kind==="update")gh("issue","edit",String(a.number),"--body",body);
  else gh("issue","create","--title","[Source health] "+row.id,"--body",body);
 }
}
if(require.main===module)run(JSON.parse(fs.readFileSync(process.argv[2],"utf8"))).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={plan,marker};
