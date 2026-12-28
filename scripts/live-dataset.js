const {createHash}=require('node:crypto');
// The standalone public beta is now canonical; an empty Actions variable is normal.
function resolveMonitorTarget(value){
 const target=new URL((value||'').trim()||'https://shows.city/');
 if(target.protocol!=='https:'||target.username||target.password)throw new Error('SHOWS live monitor requires a public HTTPS target without credentials');
 return target.href;
}
const sha256=b=>createHash('sha256').update(b).digest('hex');
function compare(live,approved,assetUrl){
 const assetVersion=new URL(assetUrl).searchParams.get('v');
 const blobVersion=createHash('sha1').update('blob '+live.length+'\0').update(live).digest('hex').slice(0,12);
 return {status:live.equals(approved)?'match':'different',liveSha256:sha256(live),approvedSha256:sha256(approved),assetVersion,assetVersionMatches:assetVersion===blobVersion};
}
async function observe(response){
 if(!response||response.status()!==200)return {status:'unknown',reason:'No successful event asset response'};
 try{
  const live=await response.body();
  const reference = new URL(response.url()).pathname === '/events.js'
    ? 'https://raw.githubusercontent.com/julegan/shows/main/events.js'
    : 'https://raw.githubusercontent.com/julegan/portfolio/main/dist/projects/shows/events.js';
  const approved=await fetch(reference,{signal:AbortSignal.timeout(10000),cache:'no-store',redirect:'error'});
  if(!approved.ok)return {status:'unknown',reason:'Approved reference unavailable: HTTP '+approved.status};
  return compare(live,Buffer.from(await approved.arrayBuffer()),response.url());
 }catch{return {status:'unknown',reason:'Event asset or approved reference could not be read'};}
}
module.exports={compare,observe,resolveMonitorTarget};
