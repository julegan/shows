"use strict";
// Candidate extraction only: never interpret punctuation as proof of an artist
// identity, genre, or complete roster. Original source fields stay unchanged.
function normalize(value){
 return typeof value==="string"?value.normalize("NFC").replace(/&amp;/gi,"&").replace(/\s+/g," ").trim():"";
}
function same(a,b){return normalize(a).toLowerCase()===normalize(b).toLowerCase();}
function splitCommas(value){
 const parts=[]; let depth=0,start=0;
 for(let i=0;i<value.length;i++){
  const ch=value[i];
  if(ch==="(")depth++;
  if(ch===")")depth--;
  if(depth<0)return null;
  if(ch===","&&depth===0){parts.push(value.slice(start,i));start=i+1;}
 }
 if(depth!==0)return null;
 parts.push(value.slice(start));
 return parts;
}
const PROGRAM=/\b(?:benefit|fundraiser|fest(?:ival)?|dance party|dance night|club night|karaoke|trivia|open mic|dj night|rave|tribute night|a night of|themed night|party)\b|\bnight[!.]?$/i;
const PLACEHOLDER=/^(?:special\s+)?(?:guests?|support|tba|tbd|more|and more|to be announced)[!.]?$/i;
const ANNOTATION=/\s*\((?:(?:\d+\s+year\s+)?reunion(?:\s+show)?|(?:record|album|ep)\s+release(?:\s+show)?|release show|all ages|21\+)\)\s*$/i;
function extractLineupCandidates(title){
 const raw=normalize(title);
 const empty=reason=>({status:reason,candidates:[]});
 if(!raw||raw.length>500)return empty("unsupported-title");
 // Only explicit with/w/ and comma-separated lineups; never split generic
 // ampersands, plus signs, or hyphens inside artist names.
 const parts=raw.split(/\s+(?:w\/|with)\s+/i);
 if(parts.length>2)return empty("ambiguous-billing");
 let chunks=[];
 if(parts.length===2){
  const head=parts[0].trim();
  if(!PROGRAM.test(head)&&!/\b(?:tour|presents)\b/i.test(head)&&!head.includes('"'))chunks.push(head);
  // Program titles may still explicitly name billed artists after with/w/.
  const support=parts[1].replace(/\s+(?:&|and)\s+(?:special\s+)?guests?[!.]?$/i,"");
  const supports=splitCommas(support);
  if(!supports)return empty("ambiguous-billing");
  chunks.push(...supports);
 }else{
  // Themed programs with commas are not comma-separated artist bills.
  if(PROGRAM.test(raw)||/\b(?:tour|presents)\b/i.test(raw)||raw.includes('"'))return empty("program-review");
  const pieces=splitCommas(raw);
  if(!pieces||pieces.length<2)return empty("ambiguous-single-title");
  chunks=pieces;
 }
 const candidates=[],seen=new Set();
 for(let part of chunks){
  part=normalize(part).replace(ANNOTATION,"").trim();
  if(!part||PLACEHOLDER.test(part)||PROGRAM.test(part)||part.length>160)continue;
  // Preserve exact spelling, including accents and band-internal ampersands.
  const key=part.toLowerCase();
  if(!seen.has(key)){seen.add(key);candidates.push(part);}
 }
 return candidates.length&&candidates.length<=30?{status:"candidate-lineup",candidates}:empty("manual-review");
}
function collapsedLineup(event){
 const performers=event?.sourcePerformers;
 if(event?.category!=="Music"||!Array.isArray(performers)||performers.length!==1)return null;
 const performer=performers[0];
 if(performer?.urls?.length||!same(performer?.name,event.title))return null;
 return extractLineupCandidates(event.title);
}
module.exports={extractLineupCandidates,collapsedLineup};
