"use strict";
const fs=require("node:fs");
const {summarize}=require("./source-health-history");
// No extra network requests: use the collector's actual failure evidence.
function classify(error,status){
 if(status==="empty")return "Empty adapter output; inspect source schedule and parser fixtures";
 if(/\b(?:401|403|429)\b|forbidden|captcha|rate.limit/i.test(error))return "Access restriction or rate limit; verify authorized access, do not bypass";
 if(/\b(?:404|410)\b/i.test(error))return "Endpoint missing; investigate official replacement";
 if(/\b5\d\d\b|timeout|timed out|ECONN|ENOTFOUND|fetch failed/i.test(error))return "Transport or upstream failure; check provider availability";
 if(/parse|schema|json|array|unexpected token/i.test(error))return "Possible format or adapter change; compare primary source with parser fixtures";
 return "Unresolved failure; inspect collector logs";
}
function diagnostic(history,registry){
 const latest=history.at(-1);
 return summarize(history).filter(r=>r.flags.some(f=>f!=="Fetch recovered")).map(r=>{
  const source=registry.sources.find(s=>s.id===r.id);
  const observed=latest.sources.find(s=>s.id===r.id);
  return {id:r.id,priority:source?.priority||"unknown",adapter:source?.adapter||"unknown",endpoint:source?.url?new URL(source.url).origin+new URL(source.url).pathname:"unknown",diagnosis:r.status==="checked"?"Volume decline; compare original listings and adapter output":classify(observed.errorCode||"",r.status)};
 });
}
function errorCode(error){
 const value=String(error);
 const status=value.match(/\b(?:401|403|404|410|429|5\d\d)\b/);
 if(status)return status[0];
 for(const token of ["forbidden","captcha","rate limit","timeout","timed out","ECONN","ENOTFOUND","fetch failed","parse","schema","json","array","unexpected token"])if(value.toLowerCase().includes(token.toLowerCase()))return token;
 return "unknown";
}
if(require.main===module){
 const h=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),r=JSON.parse(fs.readFileSync(process.argv[3],"utf8"));
 console.log("## Source recovery diagnostics\n");
 for(const d of diagnostic(h,r))console.log("- "+d.id+" ("+d.priority+", "+d.adapter+"): "+d.diagnosis+" — "+d.endpoint);
}
// Preserve the specific, bounded hold rows when no event detail verifies.
class DetailBatchError extends Error {
 constructor(message,rows){
  const held=rows.filter(r=>r&&typeof r.hold==="string"&&!r.startDate);
  const counts=new Map();
  for(const row of held){
   const reason=row.hold.replace(/[\r\n|]/g," ").slice(0,180);
   counts.set(reason,(counts.get(reason)||0)+1);
  }
  const summary=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,5)
   .map(([reason,n])=>n+" × "+reason).join("; ");
  const context=held.find(r=>typeof r.clockContext==="string"&&r.clockContext)?.clockContext;
  const template=context?"; public date/clock context: "+context.replace(/[\r\n|]/g," ").slice(0,140):"";
  super(message+" ("+held.length+" detail holds"+(summary?": "+summary:"")+template+")");
  this.name="DetailBatchError";
  this.held=held;
  this.examined=rows.length;
 }
}
module.exports={classify,diagnostic,errorCode,DetailBatchError};
