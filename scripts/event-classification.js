"use strict";
/* Classification from event-specific ORIGINAL source evidence.
 * The venue's reputation, poster artwork, and artist familiarity alone
 * are never enough to claim a genre or a concert format.
 */
const verifiedPrograms=require("./verified-programs");
const STYLES=[
 {label:"Post-punk", rx:/\bpost[\s-]?punk\b/i},
 {label:"Emo",rx:/\bemo (?:music|show|night|punk)\b/i},
 {label:"Singer-songwriter",rx:/\bsinger[ -]songwriter\b/i},
 {label:"Hardcore", rx:/\b(?:hardcore(?:\s+punk)?|powerviolence|power[ -]violence)\b/i},
 {label:"Goth & darkwave", rx:/\b(?:goth(?:ic)?|dark[ -]?wave|cold[ -]?wave|death[ -]?rock)\b/i},
 {label:"Industrial & EBM",rx:/\b(?:industrial\s+(?:music|DJ|night|dance|techno)|EBM|electronic body music)\b/i},
 {label:"Metal",rx:/\b(?:metal|metalcore|deathcore|djent|doom metal|black metal|thrash metal|death metal|sludge metal)\b/i},
 {label:"Punk",rx:/\b(?:punk|crust[ -]punk|d[ -]beat)\b/i},
 {label:"Noise & experimental",rx:/\b(?:noise\s+(?:rock|music|show)|experimental\s+(?:music|sound|rock))\b/i},
 {label:"Rock",rx:/\b(?:rock\s+(?:music|show|concert|band|night)|rock[ -]?(?:n[ -]?)?roll)\b/i},
 {label:"Jazz",rx:/\b(?:jazz|bebop|hard bop|free jazz|jazz fusion|swing music)\b/i},
 {label:"Blues",rx:/\b(?:blues(?:\s+(?:music|band|show))?|delta blues)\b/i},
 {label:"Hip-hop & rap",rx:/\b(?:hip[\s-]?hop|rap(?:pers?|ping)?(?:\s+(?:music|show|concert|artist|night))?|emcees?|boom[\s-]?bap)\b/i},
 {label:"R&B & soul",rx:/\b(?:r\s*(?:&|and|n)\s*b|rnb|rhythm\s+(?:and|&)\s+blues|neo[\s-]?soul|soul(?:\s+(?:music|night|band|show|revu[e]e))?)\b/i},
 {label:"Funk & disco",rx:/\b(?:funk|funky|disco|boogie)\b/i},
 {label:"Folk & bluegrass",rx:/\b(?:folk(?:\s+music)?|bluegrass|old[\s-]?time\s+music|acoustic\s+(?:music|show|duo))\b/i},
 {label:"Country",rx:/\b(?:country\s+(?:music|show|band|concert|artist|night|singer|songwriter)|country\s*(?:&|and)\s*americana|alt[\s-]?country|outlaw\s+country|honky[\s-]?tonk|country[\s-]?western)\b/i},
 {label:"Americana",rx:/\bamericana\b/i},
 {label:"Electronic & dance",rx:/\b(?:electronica|electronic\s+(?:music|show|set)|techno|trance|drum\s*(?:and|&)\s*bass|dnb|jungle\s+music|house\s+(?:music|DJ|night)|breakbeat|ambient\s+music)\b/i},
 {label:"Reggae & ska",rx:/\b(?:reggae|ska|dub\s+music|dancehall)\b/i},
 {label:"Global & traditional",rx:/\b(?:afrobeat|afro[\s-]?cuban|cumbia|salsa\s+(?:music|band)|balkan\s+music|traditional\s+(?:music|folk)|world\s+music)\b/i},
 {label:"Classical & chamber",rx:/\b(?:classical\s+music|chamber\s+music|string\s+quartet|symphony|symphonic)\b/i},
 {label:"Indie & alternative",rx:/\b(?:indie\s+(?:music|rock|pop|band)|alternative\s+(?:music|rock)|shoegaze|dream\s+pop|art\s+pop)\b/i},
 {label:"Pop",rx:/\b(?:pop\s+(?:music|show|concert)|synth[\s-]?pop|hyperpop|indie\s+pop|art\s+pop|dream\s+pop)\b/i}
];
const NON_MUSIC=/\b(?:trivia|karaoke|open[\s-]?mic|comedy|stand[\s-]?up|bingo|quiz|brunch|screening|movie|film|happy hour|tournament|board games?|game night)\b/i;
const EVENT_TYPES={
 Karaoke:/\bkaraoke\b/i,
 Workshops:/\b(?:workshop|class|lesson|seminar|skillshare)\b/i,
 "Arts & DIY":/\b(?:craft night|mask making|zine making|gallery|exhibition|art opening|craft fair)\b/i,
 Markets:/\b(?:market|bazaar|swap meet|record fair|vintage fair|pop[\s-]?up shop)\b/i,
 Performance:/\b(?:comedy|burlesque|drag show|film screening|movie night|theater performance|improv night|stand[\s-]?up)\b/i,
 Other:/\b(?:trivia|bingo|quiz|happy hour|tournament|game night|board game)\b/i
};
const MUSIC_CLAIM=/\b(?:live music|live bands?|music show|concert|live bands?|bands?\s+performing|rock show|gig|record release|album release|DJ(?:\s+set)?|rave|grindcore|deathgrind)\b/i;
function clean(v){return String(v??"").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();}
function eventWords(item){
 // Title and source-specific tags/categories ONLY. Do not mine general venue descriptions.
 return [item.title,...(Array.isArray(item.categories)?item.categories:[]),...(Array.isArray(item.tags)?item.tags:[])]
 .filter(x=>typeof x==="string").map(clean).join(" ").slice(0,1250);
}
// Artist names may contain genre words. Mask the name span, not actual
// source categories/tags or separate descriptive wording. The lexical
// Disco Biscuits guard prevents the known false positive even on old feeds
// without structured performers; it does not positively identify the artist.
function genreWords(item){
 let title=clean(item.title).slice(0,1250).replace(/\b(?:the\s+)?disco biscuits\b/gi," ");
 for(const performer of Array.isArray(item.sourcePerformers)?item.sourcePerformers.slice(0,30):[]){
  const name=clean(performer?.name);
  if(!name || name.length>200 || !Array.isArray(performer.urls) || !performer.urls.some(url=>/^https:\/\//i.test(url)))continue;
  const literal=name.replace(/[.*+?^$(){}|[\]\\]/g,"\\$&");
  title=title.replace(new RegExp("(^|[^\\p{L}\\p{N}])"+literal+"(?=$|[^\\p{L}\\p{N}])","giu"),"$1 ");
 }
 return eventWords({...item,title});
}
function musicStylesFromSource(item){
 const words=genreWords(item);
 // A documented rap/hip-hop/R&B/soul performance open mic is music, but a
 // generic, poetry or comedy open mic must not acquire a guessed genre.
 const musicOpenMic=/\bopen[\s-]?mic\b/i.test(words)&&
  /\b(?:hip[\s-]?hop|rap(?:pers?|ping)?|r\s*(?:&|and|n)\s*b|rnb|neo[\s-]?soul|soul)\b/i.test(words);
 const nonMusicWords=musicOpenMic?words.replace(/\bopen[\s-]?mic\b/gi,""):words;
 const forbidden=Object.values(EVENT_TYPES).some(rx=>rx.test(words))||NON_MUSIC.test(nonMusicWords);
 if(forbidden)return [];
 const explicit=[];
 for(const style of STYLES){
  if(!style.rx.test(words))continue;
  // Avoid using a venue/brand name such as "School of Rock" as a style claim.
  if(style.label==="Rock"&&/\bschool of rock\b/i.test(words))continue;
  if(style.label==="Industrial & EBM"&&/\bindustrial(?: design| district| warehouse)\b/i.test(words))continue;
  if(style.label==="Noise & experimental"&&/\bnoise (?:complaint|ordinance)\b/i.test(words))continue;
  explicit.push(style.label);
 }
 return explicit.filter(v=>v!=="Punk"||!explicit.includes("Post-punk"));
}
function classifyEvent(item){
 const words=eventWords(item),title=clean(item.title);
 const fromSource=musicStylesFromSource(item);
 // Event-specific first-party schema.org type is a direct format assertion.
 const type=item.sourceEventType;
 if(type==="ComedyEvent")return {category:"Performance",musicStyles:[],evidence:"Source event type: ComedyEvent"};
 for(const [category,regex] of Object.entries(EVENT_TYPES)){
  // A named performing band can include "Happy Hour Band" in its
  // actual original bill. Do not treat that exact program as drink specials.
  if(category==="Other"&&item.sourceId==="starday-tavern"&&/\bhappy hour band$/i.test(title)&&
      /(?:&|\band\b|\bwith\b)\s+(?:the\s+)?[^\n]{0,100}happy hour band$/i.test(title)&&
      !/\b(?:trivia|quiz|bingo|tournament|game night)\b/i.test(words))
   return {category:"Music",musicStyles:[],evidence:"Original venue title names a performing Happy Hour Band"};
  if(regex.test(words))return {category,musicStyles:[],evidence:"Event-specific source wording"};
 }
 const program=verifiedPrograms.forEvent(item);
 if(program)return {...program,musicStyles:[...new Set([...program.musicStyles,...fromSource])],
  evidence:program.evidence+(fromSource.length?"; plus event-specific source genre wording":"")};
 if(fromSource.length)return {category:"Music",musicStyles:fromSource,evidence:"Event-specific source genre wording"};
 if(type==="MusicEvent")return {category:"Music",musicStyles:[],evidence:"Source event type: MusicEvent"};
 if(item.sourceVerifiedMusic===true||MUSIC_CLAIM.test(words)||[...(Array.isArray(item.categories)?item.categories:[]),...(Array.isArray(item.tags)?item.tags:[])].some(x=>/^(?:Music|Concert|Live Music)$/i.test(String(x).trim()))){
  return {category:"Music",musicStyles:[],evidence:item.sourceVerifiedMusic===true?"Original source explicitly verifies music":"Event-specific source wording"};
 }
 return {category:"Unclassified",musicStyles:[],evidence:"No verified event type or genre"};
}
module.exports={classifyEvent,musicStylesFromSource,eventWords,STYLE_LABELS:STYLES.map(x=>x.label)};
