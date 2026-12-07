"use strict";
const {summarize}=require("./source-health-history");
function safe(raw){
 try{const u=new URL(raw);if(u.protocol!=="https:"||u.username||u.password||u.port||u.search||u.hash||!/^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(u.hostname)||/\.(local|internal|localhost|test)$/i.test(u.hostname))return null;return u.href;}catch{return null;}
}
function links(html,base){
 const result=new Set();
 for(const m of String(html).matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)){
  if(!/\b(calendar|events?|shows?|concerts?|tickets?|live music)\b/i.test(m[2].replace(/<[^>]+>/g," ")))continue;
  try{const u=safe(new URL(m[1].replace(/&amp;/g,"&"),base).href);if(u&&u!==base)result.add(u);}catch{}
  if(result.size>=8)break;
 }
 return [...result];
}
async function probe(url,fetcher=fetch){
 const response=await fetcher(url,{redirect:"manual",signal:AbortSignal.timeout(10000),headers:{"User-Agent":"SHOWS source health review"}});
 try{
  if(response.status>=300&&response.status<400){
   const location=response.headers.get("location");
   let target=null;try{target=safe(new URL(location,url).href);}catch{}
   return {status:response.status,redirect:target===url?null:target,leads:[]};
  }
  if(!response.ok||!response.headers.get("content-type")?.includes("text/html"))return {status:response.status,leads:[]};
  const reader=response.body.getReader();let bytes=0,html="";const decoder=new TextDecoder();
  try{while(bytes<262144){const {done,value}=await reader.read();if(done)break;const part=value.subarray(0,262144-bytes);bytes+=part.length;html+=decoder.decode(part,{stream:true});}}finally{await reader.cancel();}
  return {status:response.status,leads:links(html,url)};
 }finally{if(response.body&&!response.body.locked)await response.body.cancel();}
}
async function recover(history,registry,fetcher=fetch){
 const candidates=summarize(history).filter(r=>r.flags.some(f=>f!=="Fetch recovered")).map(r=>({row:r,source:registry.sources.find(s=>s.id===r.id),observation:history.at(-1).sources.find(s=>s.id===r.id)})).filter(x=>x.source?.status==="pilot-enabled"&&!/^(401|403|429|forbidden|captcha|rate limit)$/.test(x.observation.errorCode||""));
 candidates.sort((a,b)=>Number(b.source.priority==="highest")-Number(a.source.priority==="highest")||a.row.id.localeCompare(b.row.id));
 const cache=new Map(),out=[];
 for(const {row,source} of candidates.slice(0,5)){
  const url=safe(source.baseUrl);
  if(!url)continue;
  if(!cache.has(url))cache.set(url,probe(url,fetcher).catch(()=>({status:"probe failed",leads:[]})));
  out.push({id:row.id,from:url,...await cache.get(url)});
 }
 return out;
}
module.exports={safe,links,probe,recover};
