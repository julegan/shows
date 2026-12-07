"use strict";
const fs=require("node:fs");
function append(history, snapshot){
 if(!Array.isArray(history)||!snapshot.runId||!Array.isArray(snapshot.sources))throw Error("Invalid source health input");
 return [...history.filter(r=>r.runId!==snapshot.runId),snapshot].slice(-90);
}
function summarize(history){
 const latest=history.at(-1);
 if(!latest)return [];
 return latest.sources.map(source=>{
  const previous=history.slice(0,-1).map(r=>r.sources.find(s=>s.id===source.id)).filter(Boolean);
  const observations=[...previous,source];
  let streak=0;
  for(const s of observations.slice().reverse()){if(s.status!==source.status)break;streak++;}
  const counts=previous.filter(s=>s.status==="checked"&&s.examined>0).slice(-14).map(s=>s.examined).sort((a,b)=>a-b);
  const median=counts.length?counts[Math.floor(counts.length/2)]:null;
  const flags=[];
  if(source.status==="failed"&&streak>=3)flags.push("Repeated failure");
  if(source.status==="empty"&&streak>=3)flags.push("Repeated empty result");
  if(source.status==="checked"&&counts.length>=5&&median>=10&&source.examined<=median/4)flags.push("Large decline in examined records");
  if(source.status==="checked"&&previous.at(-1)&&previous.at(-1).status!=="checked")flags.push("Fetch recovered");
  return {id:source.id,status:source.status,examined:source.examined,streak,median,flags};
 });
}
function report(history){
 const rows=summarize(history);
 return ["## Source health trends","","Retained observations: "+history.length+". Thresholds are investigation signals, not proof of missing events or grounds for retirement.","","| Source ID | Latest | Examined | Same-result streak | Prior checked median | Signals |","| --- | --- | ---: | ---: | ---: | --- |",...rows.map(r=>[r.id,r.status,r.examined,r.streak,r.median??"—",r.flags.join("; ")||"—"].join(" | ")).map(s=>"| "+s+" |")].join("\n")+"\n";
}
if(require.main===module){
 const [previous,current,output]=process.argv.slice(2);
 const history=fs.existsSync(previous)?JSON.parse(fs.readFileSync(previous,"utf8")):[];
 const snapshot=JSON.parse(fs.readFileSync(current,"utf8"));
 const next=append(history,snapshot);
 fs.writeFileSync(output,JSON.stringify(next,null,2)+"\n");
 process.stdout.write(report(next));
}
module.exports={append,summarize,report};
