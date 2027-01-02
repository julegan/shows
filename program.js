// Editorial program notes. IDs refer to existing listings in the published snapshot.
// Keep these separate from automated imports so the next refresh retains the reviews.
(() => {
  const listingTags = typeof module !== "undefined" && module.exports ? require("./listing-tags") : window.SHOWS_TAGS;
  const frost = "auto-roseland-2026-12-06-a591690035b5";
  const formerFrost = "auto-wonder-ballroom-2026-12-06-8f2936b90f3e";
  const mel = "auto-jack-london-revue-2026-12-10-eac29624fe87";
  const yob = "auto-revolution-hall-2026-12-17-30c067f000a2";
  const sagal = "auto-revolution-hall-2026-12-21-5527a62d0366";
  const sagalUrl = "https://www.etix.com/ticket/p/58804940/an-evening-with-peter-sagal-host-of-wait-wait-dont-tell-me-portland-revolution-hall";
  const sagalOriginal = e => e.id === sagal && e.title === "An Evening with Peter Sagal - Host of Wait Wait Don't Tell me" &&
    e.venue === "Revolution Hall" && e.startsAt.slice(0,10) === "2026-12-21" && e.url === sagalUrl;
  const sagalDestination = records => records.find(e => e.id !== sagal && e.title === "An Evening with Peter Sagal - Host of Wait Wait Don't Tell me" &&
    e.venue === "Revolution Hall" && e.startsAt.slice(0,10) === "2027-04-11" && e.url === sagalUrl);
  const wonderNotice = "https://wonderballroom.com/event/moved-to-roseland-theater-frost-children/wonder-ballroom/portland-oregon/";
  const notes = {
    "auto-high-water-2026-12-06-7f26094d8c9d": {
      title: "High Water Mark Winter Market",
      subtitle: "20+ artisan vendors and live astrology readings",
      tags: ["HWM Holiday Market!", "Zines", "Punk gear", "Crafts"],
      endsAt: "2026-12-06T19:00:00-08:00", price: "Free", free: true, age: "All ages",
      description: "Shop for zines, hand-pulled prints, stained glass, ceramics, and new and vintage punk gear. The full menu is available. ID is required at the bar.",
      artwork: {
        url: "./flyers/high-water-mark-winter-market-2026.png",
        sourceUrl: "https://www.treetix.com/event/204962/highwatermark",
        origin: "official-event-page", credit: "High Water Mark Lounge via TreeTix", usageApproved: true
      },
      verificationMethod: "High Water Mark's event flyer and TreeTix listing",
      sourceCheckedAt: "2026-12-06"
    },
    [frost]: {
      title: "Frost Children with Kuru", movedFrom: "Wonder Ballroom",
      address: "8 NW 6th Ave, Portland, OR 97209", startTimeKind: "show",
      doorsAt: "2026-12-06T19:00:00-08:00", age: "All ages on the floor · 21+ in the balcony",
      subtitle: "Moved to Roseland Theater",
      description: "Roseland will honor tickets bought for the original show at Wonder Ballroom.",
      sourceCheckedAt: "2026-12-06"
    },
    [mel]: {
      title: "Mel Brown B3 Organ Group", subtitle: "Jazz Titan Thursdays",
      startTimeKind: "show", doorsAt: "2026-12-10T18:00:00-08:00",
      age: "21+", price: "$26.24–$206.49", free: false,
      description: "The group’s Thursday residency began at Jimmy Mak’s in 1997 and continues at Jack London Revue.",
      sourceCheckedAt: "2026-12-06"
    }
  };
  const featuredExclusions = new Set(["auto-the-off-beat-2026-12-12-ccaeaa88a3da"]); // #288: unresolved status
  const coffinNYE = "the-coffin-club-new-years-eve-ball-2026-12-31";
  const coffinNYEUrl = "https://tickets.venuepilot.com/e/new-year-s-eve-ball-2026-12-31-the-coffin-portland-24ef1a";
  const coffinNYEIdentity = e => e.id===coffinNYE && e.title==="New Year's Eve Ball: Altar De Fey / Deathcharge" &&
    e.venue==="The Coffin Club" && e.url===coffinNYEUrl && String(e.startsAt||"").slice(0,10)==="2026-12-31";
  // Exact owner-picked December 31 bills; both retain the normal status,
  // freshness, artwork and expiry checks. Afton is the venue's original
  // ticket listing, not a general source-trust exception.
  const bloodyNYE = "high-limit-room-bloody-new-year-s-eve-2026-12-31";
  const bloodyNYEUrl = "https://aftontickets.com/event/buyticket/el95045mj2";
  const bloodyNYEIdentity = e => e.id===bloodyNYE && e.title==="Bloody New Year’s Eve" &&
    e.venue==="High Limit Room" && e.url===bloodyNYEUrl && e.startsAt==="2026-12-31T19:00:00-08:00";
  const bloodyNYEOriginal = (e,cutoff,today) => bloodyNYEIdentity(e) &&
    (e.sources||[]).some(s=>s.kind==="official-ticketing"&&s.url===bloodyNYEUrl&&s.checkedAt>=cutoff&&s.checkedAt<=today) &&
    (e.sources||[]).some(s=>s.kind==="organizer"&&s.url==="https://highlimitroompdx.com/shows/"&&s.checkedAt>=cutoff&&s.checkedAt<=today);
  const showdownNYE = "auto-showdown-2026-12-31-bc329fec9475";
  const showdownNYEUrl = "https://www.showdownpdx.com/tm-event/tropical-latin-goth-club-nye-pari/";
  const showdownNYEIdentity = e => e.id===showdownNYE && e.title==="Tropical Latin Goth Club NYE Pari" &&
    e.venue==="The Showdown" && e.url===showdownNYEUrl && e.startsAt==="2026-12-31T21:00:00-08:00";
  const kentonNYE = "review-kenton-club-2026-12-31-new-years-brawl";
  const kentonNYEUrl = "https://www.travelportland.com/event/6b1a0e38dce1fa2a9f2352cf/";
  const kentonNYEIdentity = e => e.id===kentonNYE && e.title==="New Years Brawl: Lab Rat / Conspire / War Hero" &&
    e.venue==="Kenton Club" && e.url===kentonNYEUrl && e.startsAt==="2026-12-31T20:00:00-08:00";
  // Owner-authorized Jan 2 weekend pick; retain ordinary evidence and expiry gates.
  const fakeDustJan2 = "pdx-subvert-6b1f75a21a000ff53db909bd";
  const fakeDustJan2Identity=e=>e.title==="Fake Dust / Level / Verdant Force / Zero Sanity"&&e.venue==="Black Water"&&e.startsAt==="2027-01-02T20:00:00-08:00"&&e.url==="https://res.cloudinary.com/gksbz5nt/image/upload/v1797223734/subvert/vabgbvs1jkkswv5as1as.jpg";
  const featuredOverrides = [
    coffinNYE,
    bloodyNYE,
    showdownNYE,
    kentonNYE,
    fakeDustJan2,
    "auto-black-water-2026-12-18-b020152f227a",
    "auto-twilight-2026-12-17-0e8fa286da6f",
    yob,
    "auto-mississippi-polaris-2026-12-18-2e5d18953a3c"
  ];
  const featuredRank = new Map(featuredOverrides.map((id, index) => [id, index]));
  const overrideRank = id => featuredRank.get(id) ?? featuredOverrides.length;
  const localDay = d => {
    const parts=new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d);
    const p=t=>parts.find(x=>x.type===t).value;
    return p("year")+"-"+p("month")+"-"+p("day");
  };
  const shiftDay=(day,n)=>{const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
  const weekBounds=now=>{const day=localDay(now),dow=new Date(day+"T12:00:00Z").getUTCDay(),start=shiftDay(day,-(dow+6)%7);return [start,shiftDay(start,6)];};
  const core=/^(metal|punk|hardcore|metalcore|death metal|black metal|doom metal|thrash metal|crust|grindcore|post-hardcore|crossover|goth|darkwave|goth & darkwave|deathrock|coldwave|industrial|industrial & ebm|ebm|post-punk)$/i;
  const adjacent=/^(noise|noise & experimental|experimental|experimental & avant-garde|emo|indie & alternative|shoegaze)$/i;
  const tier=e=>(e.musicStyles||[]).some(t=>core.test(t))?0:(e.musicStyles||[]).some(t=>adjacent.test(t))?1:2;
  // Use the existing canonical venue preference groups. Browser and reports
  // resolve the same exact names/aliases; unknown or ambiguous names remain
  // eligible on genre merit, not demoted to the secondary group.
  const serverPlaces=typeof module !== "undefined" && module.exports ? require("./discovery/venues.json").venues : null;
  const venueName=s=>String(s||"").normalize("NFC").trim().toLowerCase().replace(/\s+/g," ");
  function featureVenue(e) {
    const name=venueName(e.venue),directory=serverPlaces||(typeof window!=="undefined"?window.SHOWS_PLACES:[])||[];
    const matches=directory.filter(v=>[v.name,...(v.aliases||[])].some(n=>venueName(n)===name));
    return matches.length===1 ? {id:matches[0].id,group:matches[0].editorialPreference||"unregistered"} :
      {id:name,group:"unregistered"};
  }
  const venueRank=e=>({preferred:0,scene:1,unregistered:1,secondary:2})[featureVenue(e).group]??1;
  function coreDanceEvidence(e) {
    const r=e.tagReview, types=r?.types||[],styles=r?.styles||[];
    // A core-scene dance night needs explicit dated, original-source
    // repertoire and format, not a genre inferred from the club or a title.
    return !!(r?.title===e.title && r.venue===e.venue && r.date===String(e.startsAt||"").slice(0,10) &&
      r.eventUrl===e.url && r.url===e.url && r.basis &&
      types.some(t=>t==="DJ sets"||t==="Dance parties") && !types.includes("Karaoke") &&
      styles.some(t=>core.test(t)) && (styles.every(t=>core.test(t)||adjacent.test(t)) ||
        // Owner-approved exact original goth dance bill with documented
        // Latin/electronic crossover. Keep its specific set format unknown.
        (showdownNYEIdentity(e)&&types.includes("Dance parties")&&
         styles.includes("Goth & darkwave")&&styles.includes("Electronic & dance")&&styles.includes("Global & traditional")&&
         styles.every(t=>["Goth & darkwave","Electronic & dance","Global & traditional"].includes(t)))));
  }
  const explicitEventOverride=e=>featuredRank.has(e.id) &&
    (e.id!==coffinNYE || coffinNYEIdentity(e)) &&
    (e.id!==bloodyNYE || bloodyNYEIdentity(e)) &&
    (e.id!==showdownNYE || showdownNYEIdentity(e)) &&
    (e.id!==kentonNYE || kentonNYEIdentity(e)) &&
    (e.id!==fakeDustJan2 || fakeDustJan2Identity(e));
  const priorityArtists=e=>listingTags.priorityArtistMatches(e);
  const featureOverride=e=>explicitEventOverride(e)||priorityArtists(e).length>0;
  const billKey=e=>String(e.title||"").toLowerCase().replace(/\s*[—–-]\s*\d{1,2}:\d{2}\s*(?:am|pm)\s*show\s*$/i,"").trim();
  const hash=s=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;};
  function featuredFailures(e,now=new Date()) {
    const [start,end]=weekBounds(now),today=localDay(now),cutoff=shiftDay(today,-14);
    const time=Date.parse(e.startsAt);
    if(!Number.isFinite(time))return ["invalid-date"];
    const day=localDay(new Date(time)),finish=e.endsAt?Date.parse(e.endsAt):time;
    const failed=[];
    if(day<start||day>end||day<today||(e.startTimeKind!=="date-only"&&!(finish>now.getTime())))failed.push("outside-remaining-week");
    if(!listingTags.eligible(e))failed.push("not-calendar-eligible");
    if(featuredExclusions.has(e.id)||listingTags.isCanceled(e)||e.statusReview||
       /(cancel|postpon|reschedul|unconfirmed|withdrawn)/i.test(String(e.status||e.eventStatus||""))||
       /\b(cancelled|canceled|postponed)\b/i.test(e.title||""))failed.push("status-review");
    // Exact Jan 2 flyer and roster recheck is fresh occurrence evidence, not a new genre review.
    const recheckedFlyer=fakeDustJan2Identity(e)&&e.id===fakeDustJan2&&e.artwork?.url===e.url&&
      (e.sources||[]).some(s=>s.kind==="organizer"&&s.url===e.url&&s.checkedAt==="2027-01-02");
    if(!(e.sourceCheckedAt>=cutoff&&e.sourceCheckedAt<=today)&&!(recheckedFlyer&&"2027-01-02">=cutoff&&"2027-01-02"<=today))failed.push("source-recheck");
    if(!(/^https:\/\//i.test(e.url||"")&&((e.sources||[]).some(s=>s.kind==="organizer"&&s.url===e.url)||bloodyNYEOriginal(e,cutoff,today))))failed.push("original-source");
    const styles=e.musicStyles||[],types=e.eventTypes||[];
    if(!styles.length)failed.push("genre-review");
    else if(tier(e)===2&&!featureOverride(e))failed.push("editorial-review");
    const live=e.eventFormat==="live"||types.includes("Live music")||types.includes("Acoustic sets");
    const dance=e.eventFormat==="dj"||types.some(t=>t==="DJ sets"||t==="Dance parties");
    if(e.category==="Karaoke"||types.includes("Karaoke"))failed.push("dj-or-karaoke");
    else if(dance&&!coreDanceEvidence(e)&&(!live||e.eventFormat==="dj"))failed.push(tier(e)===0?"dj-format-review":"dj-or-karaoke");
    else if(!live&&!coreDanceEvidence(e))failed.push("format-review");
    if(!(e.artwork&&e.artwork.usageApproved!==false&&
       (e.artwork.usageApproved===true||["official-event-page","official-venue-calendar"].includes(e.artwork.origin))&&
       /^https:\/\//i.test(e.artwork.sourceUrl||"")&&
       (/^https:\/\//i.test(e.artwork.url||"")||/^\.\/flyers\/[a-z0-9-]+\.png$/i.test(e.artwork.url||""))))failed.push("artwork-review");
    return failed;
  }
  function selectFeatured(records,now=new Date()) {
    const [start]=weekBounds(now);
    const candidates=records.filter(e=>!featuredFailures(e,now).length).sort((a,b)=>tier(a)-tier(b)||venueRank(a)-venueRank(b)||
      Number(!!b.tagReview)-Number(!!a.tagReview)||hash(start+a.id)-hash(start+b.id)||a.id.localeCompare(b.id));
    const chosen=[],bills=new Set(),venues=new Set();
    function add(pool,diversify=true){
      for(const distinct of diversify?[true,false]:[false])for(const e of pool){
        if(chosen.length>=5)return;
        const key=billKey(e),venue=featureVenue(e).id;
        if(bills.has(key)||(distinct&&venues.has(venue)))continue;
        chosen.push(e);bills.add(key);venues.add(venue);
      }
    }
    // Explicit owner ordering wins, but never bypasses the evidence gates.
    const activeExplicit=e=>explicitEventOverride(e)&&(e.id!==fakeDustJan2||localDay(now)==="2027-01-02");
    add(candidates.filter(activeExplicit).sort((a,b)=>overrideRank(a.id)-overrideRank(b.id)),false);
    // A verified named priority artist is a standing owner override, not an
    // inferred local act. Exact occurrence overrides remain most specific.
    add(candidates.filter(e=>!activeExplicit(e)&&priorityArtists(e).length),true);
    // Exhaust the stronger genre tier before broadening or favoring variety.
    for(const t of [0,1])add(candidates.filter(e=>tier(e)===t&&!featureOverride(e)));
    // A broad verified show is a review option, not an automatic filler.
    return chosen;
  }
  // Release IDs come from Bandcamp's published players, including artist/label
  // pages and documented public editorial embeds with the matching Bandcamp
  // release link. New records preserve the publication or player URL as evidence.
  const recordingCheckedAt = "2026-12-12";
  const bandcampRecordings = {
  "western-union-hall-pdx": {
    "name": "Western Union Hall",
    "release": "No More Feelings",
    "trackId": "2572225554",
    "checkedAt": "2026-12-29",
    "url": "https://westernunionhall.bandcamp.com/track/no-more-feelings",
    "evidenceUrl": "https://westernunionhall.bandcamp.com/track/no-more-feelings",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/track=2572225554/size=large/tracklist=false/artwork=small/"
  },
  "allison-graves-pdx": {
    "name": "Allison Graves",
    "release": "parhelion",
    "albumId": "3180066578",
    "checkedAt": "2026-12-29",
    "url": "https://allisongraves.bandcamp.com/album/parhelion",
    "evidenceUrl": "https://allisongraves.bandcamp.com/album/parhelion",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3180066578/size=large/tracklist=false/artwork=small/"
  },
  "someday-diamonds-pdx": {
    "name": "Someday Diamonds",
    "release": "Lonely Mansion",
    "albumId": "2810550108",
    "checkedAt": "2026-12-29",
    "url": "https://somedaydiamonds.bandcamp.com/album/lonely-mansion",
    "evidenceUrl": "https://somedaydiamonds.bandcamp.com/album/lonely-mansion",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2810550108/size=large/tracklist=false/artwork=small/"
  },
  "ravines-pdx": {
    "name": "Ravines",
    "release": "Fog of War/The Underground",
    "albumId": "1717129790",
    "checkedAt": "2026-12-29",
    "url": "https://ravines.bandcamp.com/album/fog-of-war-the-underground",
    "evidenceUrl": "https://ravines.bandcamp.com/album/fog-of-war-the-underground",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1717129790/size=large/tracklist=false/artwork=small/"
  },
  "three-ds-pdx": {
    "name": "The Three Ds",
    "release": "A Night Like This",
    "albumId": "2223443415",
    "checkedAt": "2026-12-29",
    "url": "https://johndover.bandcamp.com/album/a-night-like-this",
    "evidenceUrl": "https://johndover.bandcamp.com/album/a-night-like-this",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2223443415/size=large/tracklist=false/artwork=small/"
  },
  "madeline-hawthorne-mt": {
    "name": "Madeline Hawthorne",
    "release": "Boots",
    "albumId": "573139580",
    "checkedAt": "2026-12-29",
    "url": "https://madelinehawthorne.bandcamp.com/album/boots-2",
    "evidenceUrl": "https://madelinehawthorne.bandcamp.com/album/boots-2",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=573139580/size=large/tracklist=false/artwork=small/"
  },
  "blair-borax-pdx": {
    "name": "Blair Borax",
    "release": "Cognitive Dissonance",
    "albumId": "271325643",
    "checkedAt": "2026-12-29",
    "url": "https://blairborax.bandcamp.com/album/cognitive-dissonance",
    "evidenceUrl": "https://blairborax.bandcamp.com/album/cognitive-dissonance",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=271325643/size=large/tracklist=false/artwork=small/"
  },
  "renee-muzquiz-pdx": {
    "name": "Renée Muzquiz",
    "release": "The Clearing",
    "albumId": "4228868615",
    "checkedAt": "2026-12-29",
    "url": "https://reneemuzquiz.bandcamp.com/album/the-clearing",
    "evidenceUrl": "https://reneemuzquiz.bandcamp.com/album/the-clearing",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=4228868615/size=large/tracklist=false/artwork=small/"
  },
  "joel-astley-seattle": {
    "name": "Joel Astley",
    "release": "Seattle to Greaseland",
    "albumId": "1410881805",
    "checkedAt": "2026-12-29",
    "url": "https://joelastley.bandcamp.com/album/seattle-to-greaseland",
    "evidenceUrl": "https://joelastley.bandcamp.com/album/seattle-to-greaseland",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1410881805/size=large/tracklist=false/artwork=small/"
  },
  "pete-krebs-pdx": {
    "name": "Pete Krebs",
    "release": "All My Friends Are Ghosts",
    "albumId": "775260815",
    "checkedAt": "2026-12-29",
    "url": "https://petekrebs.bandcamp.com/album/all-my-friends-are-ghosts",
    "evidenceUrl": "https://petekrebs.bandcamp.com/album/all-my-friends-are-ghosts",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=775260815/size=large/tracklist=false/artwork=small/"
  },
  "jet-black-pearl-pdx": {
    "name": "Jet Black Pearl",
    "release": "Orphan Dream",
    "albumId": "3653198333",
    "checkedAt": "2026-12-29",
    "url": "https://jetblackpearl.bandcamp.com/album/orphan-dream",
    "evidenceUrl": "https://jetblackpearl.bandcamp.com/album/orphan-dream",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3653198333/size=large/tracklist=false/artwork=small/"
  },
  "brites-pdx": {
    "name": "Brites",
    "release": "Oversaturated",
    "albumId": "1347776206",
    "checkedAt": "2026-12-29",
    "url": "https://brites.bandcamp.com/album/oversaturated",
    "evidenceUrl": "https://brites.bandcamp.com/album/oversaturated",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1347776206/size=large/tracklist=false/artwork=small/"
  },
  "brooklyn-del-revelators-pdx": {
    "name": "Brooklyn Del & The Revelators",
    "release": "Lights and Last Resorts",
    "albumId": "3969028282",
    "checkedAt": "2026-12-29",
    "url": "https://brooklyndelandtherevelators.bandcamp.com/album/lights-and-last-resorts",
    "evidenceUrl": "https://brooklyndelandtherevelators.bandcamp.com/album/lights-and-last-resorts",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3969028282/size=large/tracklist=false/artwork=small/"
  },
  "dirt-twins-pdx": {
    "name": "Dirt Twins",
    "release": "Dirt Twins",
    "albumId": "2783250889",
    "checkedAt": "2026-12-29",
    "url": "https://dirttwins.bandcamp.com/album/dirt-twins",
    "evidenceUrl": "https://dirttwins.bandcamp.com/album/dirt-twins",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2783250889/size=large/tracklist=false/artwork=small/"
  },
  "dj-og-one-pdx": {
    "name": "DJ O.G.ONE",
    "release": "DO YOUR DANCE, BE F.L.U.I.D.",
    "trackId": "2018521751",
    "checkedAt": "2026-12-29",
    "url": "https://djogone.bandcamp.com/track/do-your-dance-be-f-l-u-i-d",
    "evidenceUrl": "https://djogone.bandcamp.com/track/do-your-dance-be-f-l-u-i-d",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/track=2018521751/size=large/tracklist=false/artwork=small/"
  },
  "dry-county-crooks-pdx": {
    "name": "The Dry County Crooks",
    "release": "Life, Love, And Death",
    "albumId": "2892513342",
    "checkedAt": "2026-12-29",
    "url": "https://thedrycountycrooks.bandcamp.com/album/life-love-and-death",
    "evidenceUrl": "https://thedrycountycrooks.bandcamp.com/album/life-love-and-death",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2892513342/size=large/tracklist=false/artwork=small/"
  },
  "girlgoyle-pdx": {
    "name": "girlgoyle",
    "release": "Midwest",
    "albumId": "1434876462",
    "checkedAt": "2026-12-29",
    "url": "https://ktneely.bandcamp.com/album/midwest",
    "evidenceUrl": "https://ktneely.bandcamp.com/album/midwest",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1434876462/size=large/tracklist=false/artwork=small/"
  },
  "greg-goebel-pdx": {
    "name": "Greg Goebel",
    "release": "Rainy City",
    "albumId": "2357578020",
    "checkedAt": "2026-12-29",
    "url": "https://greggoebel.bandcamp.com/album/rainy-city",
    "evidenceUrl": "https://greggoebel.bandcamp.com/album/rainy-city",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2357578020/size=large/tracklist=false/artwork=small/"
  },
  "johnny-franco-brother-dom-pdx": {
    "name": "Johnny Franco and his real Brother Dom",
    "release": "Ben's Garage (Live)",
    "albumId": "3706449654",
    "checkedAt": "2026-12-29",
    "url": "https://johnnyfranco.bandcamp.com/album/bens-garage-live",
    "evidenceUrl": "https://johnnyfranco.bandcamp.com/album/bens-garage-live",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3706449654/size=large/tracklist=false/artwork=small/"
  },
  "kat-edmonson": {
    "name": "Kat Edmonson",
    "release": "DREAMERS DO",
    "albumId": "2951715822",
    "checkedAt": "2026-12-29",
    "url": "https://katedmonson.bandcamp.com/album/dreamers-do",
    "evidenceUrl": "https://katedmonson.bandcamp.com/album/dreamers-do",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2951715822/size=large/tracklist=false/artwork=small/"
  },
  "mat-randol-cheyne-queezy-pdx": {
    "name": "Mat Randol & Cheyne Queezy",
    "release": "Mat Randol & Cheyne Queezy - GENERATIONAL",
    "albumId": "1422574142",
    "checkedAt": "2026-12-29",
    "url": "https://matrandolnbg.bandcamp.com/album/mat-randol-cheyne-queezy-generational",
    "evidenceUrl": "https://matrandolnbg.bandcamp.com/album/mat-randol-cheyne-queezy-generational",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1422574142/size=large/tracklist=false/artwork=small/"
  },
  "my-life-in-black-and-white-pdx": {
    "name": "My Life in Black & White",
    "release": "Built For This",
    "albumId": "1520849492",
    "checkedAt": "2026-12-29",
    "url": "https://mylifeinblackandwhite.bandcamp.com/album/built-for-this",
    "evidenceUrl": "https://mylifeinblackandwhite.bandcamp.com/album/built-for-this",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1520849492/size=large/tracklist=false/artwork=small/"
  },
  "noahtheghost-pdx": {
    "name": "NOAHTHEGHOST",
    "release": "STAY ALIVE",
    "albumId": "3834359657",
    "checkedAt": "2026-12-29",
    "url": "https://vagueplacerecords.bandcamp.com/album/stay-alive",
    "evidenceUrl": "https://vagueplacerecords.bandcamp.com/album/stay-alive",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3834359657/size=large/tracklist=false/artwork=small/"
  },
  "obedient-pdx": {
    "name": "OBEDIENT",
    "release": "LIVE 2026",
    "albumId": "1735954121",
    "checkedAt": "2026-12-29",
    "url": "https://obedient1.bandcamp.com/album/live-2026",
    "evidenceUrl": "https://obedient1.bandcamp.com/album/live-2026",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1735954121/size=large/tracklist=false/artwork=small/"
  },
  "plms-pdx": {
    "name": "PLMS",
    "release": "The Timeless Project (Set From ABH Oct.19)",
    "albumId": "675460208",
    "checkedAt": "2026-12-29",
    "url": "https://plmsbeats.bandcamp.com/album/the-timeless-project-set-from-abh-oct-19",
    "evidenceUrl": "https://plmsbeats.bandcamp.com/album/the-timeless-project-set-from-abh-oct-19",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=675460208/size=large/tracklist=false/artwork=small/"
  },
  "renato-caranto-pdx": {
    "name": "Renato Caranto",
    "release": "The Love Has Only Grown",
    "albumId": "4237033375",
    "checkedAt": "2026-12-29",
    "url": "https://renatocaranto.bandcamp.com/album/the-love-has-only-grown",
    "evidenceUrl": "https://renatocaranto.bandcamp.com/album/the-love-has-only-grown",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=4237033375/size=large/tracklist=false/artwork=small/"
  },
  "resolectrics-pdx": {
    "name": "The Resolectrics",
    "release": "High Water",
    "albumId": "2719390593",
    "checkedAt": "2026-12-29",
    "url": "https://resolectrics.bandcamp.com/album/high-water-2",
    "evidenceUrl": "https://resolectrics.bandcamp.com/album/high-water-2",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2719390593/size=large/tracklist=false/artwork=small/"
  },
  "swiggle-mandela-pdx": {
    "name": "Swiggle Mandela",
    "release": "The Teachings",
    "albumId": "2445226195",
    "checkedAt": "2026-12-29",
    "url": "https://swigglemandela.bandcamp.com/album/the-teachings",
    "evidenceUrl": "https://swigglemandela.bandcamp.com/album/the-teachings",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2445226195/size=large/tracklist=false/artwork=small/"
  },
  "talks-to-plants-pdx": {
    "name": "Talks to Plants",
    "release": "Weird Symmetry",
    "albumId": "1907876617",
    "checkedAt": "2026-12-29",
    "url": "https://talkstoplants.bandcamp.com/album/weird-symmetry",
    "evidenceUrl": "https://talkstoplants.bandcamp.com/album/weird-symmetry",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1907876617/size=large/tracklist=false/artwork=small/"
  },
  "the-eye-see-yous-pdx": {
    "name": "The Eye See You's",
    "release": "Time For Turbulence",
    "albumId": "36586649",
    "checkedAt": "2026-12-29",
    "url": "https://theeyeseeyous.bandcamp.com/album/time-for-turbulence",
    "evidenceUrl": "https://theeyeseeyous.bandcamp.com/album/time-for-turbulence",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=36586649/size=large/tracklist=false/artwork=small/"
  },
  "toody-cole-her-band-pdx": {
    "name": "Toody Cole and Her Band",
    "release": "Dagger Moon / Running Out Of Time",
    "albumId": "794173570",
    "checkedAt": "2026-12-29",
    "url": "https://jennydontandthespurs.bandcamp.com/album/dagger-moon-running-out-of-time",
    "evidenceUrl": "https://jennydontandthespurs.bandcamp.com/album/dagger-moon-running-out-of-time",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=794173570/size=large/tracklist=false/artwork=small/"
  },
  "tradie-pdx": {
    "name": "Tradie",
    "release": "But If I Try",
    "albumId": "172428205",
    "checkedAt": "2026-12-29",
    "url": "https://tradie.bandcamp.com/album/but-if-i-try",
    "evidenceUrl": "https://tradie.bandcamp.com/album/but-if-i-try",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=172428205/size=large/tracklist=false/artwork=small/"
  },
  "under-the-deku-tree-pdx": {
    "name": "Under the Deku Tree",
    "release": "Under The Deku Tree",
    "albumId": "2541232832",
    "checkedAt": "2026-12-29",
    "url": "https://underthedt.bandcamp.com/album/under-the-deku-tree",
    "evidenceUrl": "https://underthedt.bandcamp.com/album/under-the-deku-tree",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2541232832/size=large/tracklist=false/artwork=small/"
  },
  "xbulletnymphx-pdx": {
    "name": "xBulletNymphx",
    "release": "Nympho Sweat EP",
    "albumId": "3677255752",
    "checkedAt": "2026-12-29",
    "url": "https://254scienceandresearch.bandcamp.com/album/nympho-sweat-ep",
    "evidenceUrl": "https://254scienceandresearch.bandcamp.com/album/nympho-sweat-ep",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3677255752/size=large/tracklist=false/artwork=small/"
  },
  "yak-attack-pdx": {
    "name": "Yak Attack",
    "release": "The Radiant Kind",
    "albumId": "2871972800",
    "checkedAt": "2026-12-29",
    "url": "https://yakattackpdx.bandcamp.com/album/the-radiant-kind",
    "evidenceUrl": "https://yakattackpdx.bandcamp.com/album/the-radiant-kind",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2871972800/size=large/tracklist=false/artwork=small/"
  },
  "steve-drizos-pdx": {
    "name": "Steve Drizos",
    "release": "katie",
    "trackId": "1398046188",
    "checkedAt": "2026-12-28",
    "url": "https://stevedrizos.bandcamp.com/track/katie",
    "evidenceUrl": "https://stevedrizos.com/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/track=1398046188/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/transparent=true/"
  },
  "chopping-block-wa": {
    "name": "Chopping Block",
    "release": "Nowhere To Run",
    "albumId": "909762285",
    "checkedAt": "2026-12-28",
    "url": "https://choppingxblock.bandcamp.com/album/nowhere-to-run",
    "evidenceUrl": "https://www.noecho.net/features/chopping-block-nowhere-to-run",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=909762285/size=large/bgcol=ffffff/linkcol=f171a2/tracklist=false/transparent=true/"
  },
  "impermanence-pdx": {
    "name": "Impermanence",
    "release": "8-SONG EULOGY",
    "albumId": "221912921",
    "checkedAt": "2026-12-28",
    "url": "https://impermanencepdx.bandcamp.com/album/8-song-eulogy",
    "evidenceUrl": "https://noecho.net/band-spotlights/impermanence-hardcore-band-interview",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=221912921/size=large/bgcol=ffffff/linkcol=f171a2/tracklist=false/transparent=true/"
  },
  "thief-dark-electronic": {
    "name": "Thief",
    "release": "Sermons from the Pit",
    "albumId": "3233655984",
    "checkedAt": "2026-12-28",
    "url": "https://thief-official.bandcamp.com/album/sermons-from-the-pit",
    "evidenceUrl": "https://www.thiefsounds.com/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=3233655984/size=large/bgcol=333333/linkcol=e32c14/tracklist=false/transparent=true/"
  },
  "giallo-mn": {
    "name": "Giallo",
    "release": "8 Song E.P.",
    "albumId": "1986779723",
    "checkedAt": "2026-12-28",
    "url": "https://damienrecords666.bandcamp.com/album/8-song-e-p",
    "evidenceUrl": "https://www.noecho.net/band-spotlights/giallo-hardcore-band",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=1986779723/size=large/bgcol=ffffff/linkcol=f171a2/tracklist=false/track=1580741545/transparent=true/"
  },
  "dry-socket-pdx": {
    "name": "Dry Socket",
    "release": "Sorry For Your Loss",
    "albumId": "2444329471",
    "checkedAt": "2026-12-28",
    "url": "https://drysocketpdx.bandcamp.com/album/sorry-for-your-loss",
    "evidenceUrl": "https://www.maximumrocknroll.com/band/dry-socket/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2444329471/size=small/bgcol=ffffff/linkcol=0687f5/"
  },
  "world-i-hate-wi": {
    "name": "World I Hate",
    "release": "Years Of Lead",
    "albumId": "1881944461",
    "checkedAt": "2026-12-28",
    "url": "https://worldihate.bandcamp.com/album/years-of-lead",
    "evidenceUrl": "https://www.maximumrocknroll.com/band/world-i-hate/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1881944461/size=small/bgcol=ffffff/linkcol=0687f5/"
  },
  "scontro-pdx": {
    "name": "Scontro",
    "release": "What Else Can I Do?",
    "albumId": "1730941871",
    "checkedAt": "2026-12-28",
    "url": "https://razorrecords.bandcamp.com/album/scontro-what-else-can-i-do",
    "evidenceUrl": "https://www.maximumrocknroll.com/band/scontro/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1730941871/size=small/bgcol=ffffff/linkcol=0687f5/"
  },
  "the-crawlers-pdx": {
    "name": "The Crawlers",
    "release": "Planned Obsolescence E.P.",
    "albumId": "2995865225",
    "checkedAt": "2026-12-28",
    "url": "https://amokrecords1.bandcamp.com/album/the-crawlers-planned-obsolescence-e-p",
    "evidenceUrl": "https://www.maximumrocknroll.com/band/the-crawlers/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2995865225/size=small/bgcol=ffffff/linkcol=0687f5/"
  },
  "cryr-pdx": {
    "name": "CRYR",
    "release": "Empty Spaces",
    "albumId": "4148745551",
    "checkedAt": "2026-12-28",
    "url": "https://cryr.bandcamp.com/album/empty-spaces",
    "evidenceUrl": "https://cvltnation.com/blackened-death-rock-cryr-dead-inside/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=4148745551/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/transparent=true/"
  },
  "nonbinary-girlfriend-pdx": {
    "name": "NONBINARY GIRLFRIEND",
    "release": "BIG AND KIND",
    "albumId": "2479472108",
    "checkedAt": "2026-12-28",
    "url": "https://nonbinarygirlfriend.bandcamp.com/album/big-and-kind",
    "evidenceUrl": "https://fortherabbits.net/2023/10/04/get-to-know-nonbinary-girlfriend/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2479472108/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/"
  },
  "werewolf-diet-pdx": {
    "name": "Werewolf Diet",
    "release": "Landmine Territory",
    "albumId": "1328733735",
    "checkedAt": "2026-12-28",
    "url": "https://werewolfdiet.bandcamp.com/album/landmine-territory-2",
    "evidenceUrl": "https://www.maximumrocknroll.com/band/werewolf-diet/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1328733735/size=small/bgcol=ffffff/linkcol=0687f5/"
  },
  "trans-panic-pdx": {
    "name": "Trans Panic",
    "release": "Songs for Tranarchists",
    "albumId": "766546568",
    "checkedAt": "2026-12-27",
    "url": "https://transpanicpunk.bandcamp.com/album/songs-for-tranarchists",
    "evidenceUrl": "https://www.pdxafterdark.com/bands/trans-panic",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=766546568/size=small/bgcol=000000/linkcol=E8792B/transparent=true/"
  },
  "hands-of-thieves-pdx": {
    "name": "Hands of Thieves",
    "release": "Wrath Weaver",
    "trackId": "415345917",
    "checkedAt": "2026-12-27",
    "url": "https://handsofthieves.bandcamp.com/track/wrath-weaver",
    "evidenceUrl": "https://www.pdxafterdark.com/bands/hands-of-thieves",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/track=415345917/size=small/bgcol=000000/linkcol=E8792B/transparent=true/"
  },
  "clozee-fr": {
    "name": "CloZee",
    "release": "Harmony EP",
    "albumId": "1844798687",
    "checkedAt": "2026-12-27",
    "url": "https://clozee.bandcamp.com/album/harmony-ep",
    "evidenceUrl": "https://bandcampblog.wordpress.com/2018/08/20/bandcamp-glitch-hop-list/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1844798687/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/"
  },
  "scratching-tongues-pdx": {
    "name": "Scratching Tongues",
    "release": "Keep Away From Me / Lost in Ecstasy",
    "albumId": "1267425874",
    "checkedAt": "2026-12-27",
    "url": "https://scratchingtongues.bandcamp.com/album/keep-away-from-me-lost-in-ecstasy",
    "evidenceUrl": "https://scratchingtongues.com/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=1267425874/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/transparent=true/"
  },
  "lewi-longmire-pdx": {
    "name": "Lewi Longmire",
    "release": "Live with Love / Remedy [single]",
    "albumId": "2854059835",
    "checkedAt": "2026-12-27",
    "url": "https://lewilongmire.bandcamp.com/album/live-with-love-remedy-single",
    "evidenceUrl": "https://www.vrtxmag.com/artists/lewi-longmire/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=2854059835/size=large/bgcol=333333/linkcol=ffffff/tracklist=false/artwork=small/track=3539103454/transparent=true/"
  },
  "left-on-read-pdx": {
    "name": "Left On Read",
    "release": "it bleeds from you",
    "albumId": "2505027842",
    "checkedAt": "2026-12-27",
    "url": "https://leftonreadpdx.bandcamp.com/album/it-bleeds-from-you",
    "evidenceUrl": "https://saxophone-chrysalis-wrcx.squarespace.com/blog/post-hardcore-sunday-001",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=2505027842/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/track=2753107027/transparent=true/"
  },
  "the-hugs-pdx": {
    "name": "The Hugs",
    "release": "Waking Up In The Future",
    "albumId": "1606784017",
    "checkedAt": "2026-12-27",
    "url": "https://thehugs.bandcamp.com/album/waking-up-in-the-future",
    "evidenceUrl": "https://thehugsportland.com/new-album",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=1606784017/size=large/bgcol=333333/linkcol=ffffff/package=3875061169/transparent=true/"
  },
  "floral-patterns-pdx": {
    "name": "Floral Patterns",
    "release": "The Time It Takes to Get From Place to Place and How People Change",
    "albumId": "1367994254",
    "checkedAt": "2026-12-27",
    "url": "https://floralpatterns.bandcamp.com/album/the-time-it-takes-to-get-from-place-to-place-and-how-people-change",
    "evidenceUrl": "https://sophiesfloorboard.blogspot.com/2019/05/?m=1",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=1367994254/size=large/bgcol=ffffff/linkcol=0687f5/package=1833432054/transparent=true/"
  },
  "malfet-seattle": {
    "name": "Malfet",
    "release": "The Way to Avalon",
    "albumId": "961670542",
    "checkedAt": "2026-12-27",
    "url": "https://malfet.bandcamp.com/album/the-way-to-avalon",
    "evidenceUrl": "https://thesoundnottheword.wordpress.com/2019/07/04/review-malfet-the-way-to-avalon/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=961670542/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/"
  },
  "dreckig-pdx": {
    "name": "Dreckig",
    "release": "Digital Exposure",
    "albumId": "3212231600",
    "checkedAt": "2026-12-27",
    "url": "https://dreckig.bandcamp.com/album/digital-exposure",
    "evidenceUrl": "https://joyofviolentmovement.com/new-audio-portlands-dreckig-shares-a-slow-burning-and-trippy-bop/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/track=3113918274/album=3212231600/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/"
  },
  "neighborhood-brats-ca": {
    "name": "Neighborhood Brats",
    "release": "Confines of Life",
    "albumId": "3139163203",
    "checkedAt": "2026-12-27",
    "url": "https://neighborhoodbrats.bandcamp.com/album/confines-of-life",
    "evidenceUrl": "https://www.bottomofthehill.com/20241214.html",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=3139163203/size=large/bgcol=333333/linkcol=0f91ff/transparent=true/"
  },
  "sweat-la": {
    "name": "SWEAT",
    "release": "Love Child",
    "albumId": "401041978",
    "checkedAt": "2026-12-27",
    "url": "https://sweatrockers666.bandcamp.com/album/love-child",
    "evidenceUrl": "https://www.thepunksite.com/news/sweat-unleash-sophomore-album-love-child/",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=401041978/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/"
  },
  "unsheathed-glory-boston": {
    "name": "Unsheathed Glory",
    "release": "Featherfey",
    "albumId": "3094163176",
    "checkedAt": "2026-12-27",
    "url": "https://unsheathedglory.bandcamp.com/album/featherfey",
    "evidenceUrl": "https://www.onthefringesofsound.com/2026/10/unsheathed-glory-featherfey.html",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=3094163176/size=small/bgcol=333333/linkcol=2ebd35/transparent=true/"
  },
  "rayon-pdx": {
    "name": "Rayon",
    "release": "Shopping B/W Running",
    "albumId": "2868014876",
    "checkedAt": "2026-12-27",
    "url": "https://missrayon.bandcamp.com/album/shopping-b-w-running",
    "evidenceUrl": "https://littlecloudrecords.com/products/rayon-shopping-b-w-running",
    "publishedEmbedUrl": "https://bandcamp.com/EmbeddedPlayer/album=2868014876/size=small/bgcol=ffffff/linkcol=0687f5/transparent=true/"
  },
"star-eyes-forest-grove": {
  "name": "Star Eyes",
  "release": "You Know That's not an Enterance, Right?",
  "albumId": "1618877938",
  "checkedAt": "2026-12-27",
  "url": "https://stareyestheband.bandcamp.com/album/you-know-thats-not-an-enterance-right",
  "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1618877938/size=large/tracklist=false/artwork=small/"
},
"house-of-warmth-pdx": {
  "name": "House of Warmth",
  "release": "Gabapentin_1",
  "albumId": "1860694944",
  "checkedAt": "2026-12-27",
  "url": "https://houseofwarmth.bandcamp.com/album/gabapentin-1",
  "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1860694944/size=large/tracklist=false/artwork=small/"
},
"solution-honey-eugene": {
  "name": "Solution Honey",
  "release": "Somehow, I Feel Worse.",
  "albumId": "3686229752",
  "checkedAt": "2026-12-27",
  "url": "https://solutionhoney.bandcamp.com/album/somehow-i-feel-worse",
  "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3686229752/size=large/tracklist=false/artwork=small/"
},
"sabunari": {
  "name": "SabuNari",
  "release": "girl",
  "albumId": "619440258",
  "checkedAt": "2026-12-27",
  "url": "https://sabudagoat.bandcamp.com/album/girl",
  "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=619440258/size=large/tracklist=false/artwork=small/"
},
"frums-seattle": {
  "name": "Frums",
  "release": "vignette",
  "albumId": "1503011198",
  "checkedAt": "2026-12-27",
  "url": "https://frums.bandcamp.com/album/vignette",
  "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1503011198/size=large/tracklist=false/artwork=small/"
},
"its-you-its-me-and-theres-dancing-pdx": {
  "name": "It's You! It's Me! And There's Dancing!",
  "release": "If You Love Your Friends, Tell Them",
  "albumId": "145152687",
  "checkedAt": "2026-12-27",
  "url": "https://itsyouitsmeandtheresdancing.bandcamp.com/album/if-you-love-your-friends-tell-them",
  "evidenceUrl": "https://itsyouitsmeandtheresdancing.bandcamp.com/album/if-you-love-your-friends-tell-them"
},
  // December 27: exact, first-party release og:video player metadata; no guessed IDs.
  "chance-hayden-pdx": {
    "name": "Chance Hayden",
    "release": "Solace",
    "trackId": "507261008",
    "checkedAt": "2026-12-27",
    "url": "https://chancehayden.bandcamp.com/track/solace",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/track=507261008/size=large/tracklist=false/artwork=small/"
  },
  "freak-mountain-ramblers-pdx": {
    "name": "Freak Mountain Ramblers",
    "release": "Flxible",
    "albumId": "1995773821",
    "checkedAt": "2026-12-27",
    "url": "https://freakmountainramblers.bandcamp.com/album/flxible",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1995773821/size=large/tracklist=false/artwork=small/"
  },
  "jackie-gage-bay-area": {
    "name": "Jackie Gage",
    "release": "Siren Songs",
    "albumId": "1821103172",
    "checkedAt": "2026-12-27",
    "url": "https://jackiegage.bandcamp.com/album/siren-songs",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1821103172/size=large/tracklist=false/artwork=small/"
  },
  "jeremy-james-meyer": {
    "name": "Jeremy James Meyer",
    "release": "Astoria, Pt. 2",
    "albumId": "1015336058",
    "checkedAt": "2026-12-27",
    "url": "https://jeremyjamesmeyer.bandcamp.com/album/astoria-pt-2",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1015336058/size=large/tracklist=false/artwork=small/"
  },
  "matt-mitchell-music-co": {
    "name": "Matt Mitchell",
    "release": "Captive Of The Mind",
    "albumId": "3563388462",
    "checkedAt": "2026-12-27",
    "url": "https://mattmitchellmusicco.bandcamp.com/album/captive-of-the-mind",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3563388462/size=large/tracklist=false/artwork=small/"
  },
  "ofosho-pdx": {
    "name": "OFOSHO",
    "release": "Won't You Stay",
    "albumId": "365134378",
    "checkedAt": "2026-12-27",
    "url": "https://ofosho.bandcamp.com/album/wont-you-stay",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=365134378/size=large/tracklist=false/artwork=small/"
  },
  "jerry-joseph-jackmormons": {
    "name": "Jerry Joseph & The Jackmormons",
    "release": "Mouthful of Copper",
    "albumId": "3244072105",
    "checkedAt": "2026-12-27",
    "url": "https://jerryjosephthejackmormons.bandcamp.com/album/mouthful-of-copper",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3244072105/size=large/tracklist=false/artwork=small/"
  },
  "lana-shea-pdx": {
    "name": "Lana Shea",
    "release": "Aesthetic",
    "albumId": "3287045560",
    "checkedAt": "2026-12-27",
    "url": "https://lanashea.bandcamp.com/album/aesthetic",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3287045560/size=large/tracklist=false/artwork=small/"
  },
  "luvjonez-pdx": {
    "name": "Luvjonez",
    "release": "SAME WAZE",
    "trackId": "1016607950",
    "checkedAt": "2026-12-27",
    "url": "https://luvjonez.bandcamp.com/track/same-waze",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/track=1016607950/size=large/tracklist=false/artwork=small/"
  },
  "northerndraw-pdx": {
    "name": "NorthernDraw",
    "release": "One For One",
    "albumId": "3714239532",
    "checkedAt": "2026-12-27",
    "url": "https://thirstycityrecords.bandcamp.com/album/one-for-one",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3714239532/size=large/tracklist=false/artwork=small/"
  },
  "skerik-seattle": {
    "name": "Skerik",
    "release": "LEFT FOR DEAD IN SEATTLE",
    "albumId": "1020758618",
    "checkedAt": "2026-12-27",
    "url": "https://skerik.bandcamp.com/album/left-for-dead-in-seattle",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1020758618/size=large/tracklist=false/artwork=small/"
  },
  "the-motet-denver": {
    "name": "The Motet",
    "release": "Totem",
    "albumId": "1439670220",
    "checkedAt": "2026-12-27",
    "url": "https://themotet.bandcamp.com/album/totem",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1439670220/size=large/tracklist=false/artwork=small/"
  },
  "bridge-city-sinners": {
    "name": "Bridge City Sinners",
    "release": "The Bridge City Sinners",
    "albumId": "3689073568",
    "checkedAt": "2026-12-27",
    "url": "https://bridgecitysinners.bandcamp.com/album/the-bridge-city-sinners",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3689073568/size=large/tracklist=false/artwork=small/"
  },
  "glitterfox-pdx": {
    "name": "Glitterfox",
    "release": "decoder",
    "albumId": "2425803778",
    "checkedAt": "2026-12-27",
    "url": "https://glitterfoxband.bandcamp.com/album/decoder",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2425803778/size=large/tracklist=false/artwork=small/"
  },
  "riley-downing": {
    "name": "Riley Downing",
    "release": "Start It Over",
    "albumId": "3028087137",
    "checkedAt": "2026-12-27",
    "url": "https://rileydowning.bandcamp.com/album/start-it-over",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3028087137/size=large/tracklist=false/artwork=small/"
  },
  "rllrbll-pdx": {
    "name": "RLLRBLL",
    "release": "Lanegan 21",
    "trackId": "3430979081",
    "checkedAt": "2026-12-27",
    "url": "https://rllrbll.bandcamp.com/track/lanegan-21",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/track=3430979081/size=large/tracklist=false/artwork=small/"
  },
  "roselit-bone": {
    "name": "Roselit Bone",
    "release": "Ofrenda",
    "albumId": "1374015117",
    "checkedAt": "2026-12-27",
    "url": "https://roselitbone.bandcamp.com/album/ofrenda-2",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1374015117/size=large/tracklist=false/artwork=small/"
  },
  "sad-horse-pdx": {
    "name": "Sad Horse",
    "release": "Greatest Hits",
    "albumId": "1710777064",
    "checkedAt": "2026-12-27",
    "url": "https://sadhorse.bandcamp.com/album/greatest-hits",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1710777064/size=large/tracklist=false/artwork=small/"
  },
  "the-apricots-pdx": {
    "name": "The Apricots",
    "release": "The Apricots EP",
    "albumId": "143693896",
    "checkedAt": "2026-12-27",
    "url": "https://apricotsband.bandcamp.com/album/the-apricots-ep",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=143693896/size=large/tracklist=false/artwork=small/"
  },
  "the-macks-pdx": {
    "name": "The Macks",
    "release": "Check (Please)",
    "trackId": "4037779640",
    "checkedAt": "2026-12-27",
    "url": "https://themacks.bandcamp.com/track/check-please",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/track=4037779640/size=large/tracklist=false/artwork=small/"
  },
  "tezeta-band-pdx": {
    "name": "Tezeta Band",
    "release": "The Origin of Nightlife",
    "albumId": "4211630640",
    "checkedAt": "2026-12-27",
    "url": "https://tezeta-band.bandcamp.com/album/the-origin-of-nightlife",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=4211630640/size=large/tracklist=false/artwork=small/"
  },
  "the-get-tight-pdx": {
    "name": "The Get Tight!",
    "release": "The Get Tight!",
    "albumId": "2048390667",
    "checkedAt": "2026-12-27",
    "url": "https://thegettight.bandcamp.com/album/the-get-tight",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2048390667/size=large/tracklist=false/artwork=small/"
  },
  "first-class-martians": {
    "name": "First-Class Martians",
    "release": "TEAR IT UP(live-ish demo)",
    "trackId": "809911091",
    "checkedAt": "2026-12-27",
    "url": "https://firstclassmartians.bandcamp.com/track/tear-it-up-live-ish-demo",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/track=809911091/size=large/tracklist=false/artwork=small/"
  },
  "object-unto-earth-pdx": {
    "name": "Object Unto Earth",
    "release": "The Grim Village",
    "albumId": "3424092009",
    "checkedAt": "2026-12-27",
    "url": "https://objectuntoearth.bandcamp.com/album/the-grim-village",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3424092009/size=large/tracklist=false/artwork=small/"
  },
  "tito-padrino": {
    "name": "Tito Padrino",
    "release": "December '22 Studio Ventura Sessions",
    "albumId": "3269218648",
    "checkedAt": "2026-12-27",
    "url": "https://titopadrino.bandcamp.com/album/december-22-studio-ventura-sessions",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3269218648/size=large/tracklist=false/artwork=small/"
  },
  "verdant-force": {
    "name": "Verdant Force",
    "release": "Verdant Force - Black Sites",
    "albumId": "1280811469",
    "checkedAt": "2026-12-27",
    "url": "https://blackwaterrecords.bandcamp.com/album/verdant-force-black-sites",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1280811469/size=large/tracklist=false/artwork=small/"
  },
  "when-empires-fall-pdx": {
    "name": "When Empires Fall",
    "release": "Purify",
    "trackId": "3322936566",
    "checkedAt": "2026-12-27",
    "url": "https://whenempiresfall.bandcamp.com/track/purify",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/track=3322936566/size=large/tracklist=false/artwork=small/"
  },
  "zero-sanity-pdx": {
    "name": "Zero Sanity",
    "release": "Demo 2026",
    "albumId": "2661447603",
    "checkedAt": "2026-12-27",
    "url": "https://zerosanitypunk.bandcamp.com/album/demo-2026",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2661447603/size=large/tracklist=false/artwork=small/"
  },
  "not-lenny-pdx": {
    "name": "Not Lenny",
    "release": "Desire",
    "albumId": "3290567323",
    "checkedAt": "2026-12-27",
    "url": "https://not-lenny.bandcamp.com/album/desire",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3290567323/size=large/tracklist=false/artwork=small/"
  },
  "sweet-n-juicy-pdx": {
    "name": "Sweet N' Juicy",
    "release": "Sex Drugs and Fruit",
    "albumId": "890358258",
    "checkedAt": "2026-12-27",
    "url": "https://sweetnjuicy.bandcamp.com/album/sex-drugs-and-fruit",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=890358258/size=large/tracklist=false/artwork=small/"
  },
  "etta-dean-pdx": {
    "name": "Etta Dean",
    "release": "Confessions of a Witch",
    "albumId": "2511894549",
    "checkedAt": "2026-12-27",
    "url": "https://ettadean.bandcamp.com/album/confessions-of-a-witch",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=2511894549/size=large/tracklist=false/artwork=small/"
  },
  "tahirah-memory-pdx": {
    "name": "Tahirah Memory",
    "release": "Asha",
    "albumId": "3162042825",
    "checkedAt": "2026-12-27",
    "url": "https://tahirahmemory.bandcamp.com/album/asha",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=3162042825/size=large/tracklist=false/artwork=small/"
  },
  "carny-cumm-pdx": {
  "name": "Carny Cumm",
  "release": "LIVE on Life During War Time 7/29/2026",
  "albumId": "1005338709",
  "checkedAt": "2026-12-26",
  "url": "https://carnycumm.bandcamp.com/album/live-on-life-during-war-time-7-29-2026",
  "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/v=2/album=1005338709/size=small/bgcol=000000/linkcol=E8792B/transparent=true/"
},
  // Owner-supplied original Share/Embed codes for the Coffin Club NYE bill.
  "altar-de-fey": {
    "name": "Altar De Fey",
    "release": "The Insatiable Desire... For More",
    "albumId": "604433852",
    "checkedAt": "2026-12-22",
    "url": "https://altar-de-fey.bandcamp.com/album/the-insatiable-desire-for-more",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=604433852/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  "deathcharge-pdx": {
    "name": "Deathcharge",
    "release": "MIDNIGHT ROAD",
    "albumId": "4074023026",
    "checkedAt": "2026-12-22",
    "url": "https://deathchargepdx.bandcamp.com/album/midnight-road",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=4074023026/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  // Owner-supplied original Share/Embed codes for the Dec 31 Kenton Club bill.
  "conspire-pdx": {
    "name": "Conspire",
    "release": "Turn A Blind Eye EP",
    "albumId": "908239145",
    "checkedAt": "2026-12-22",
    "url": "https://conspirepdx.bandcamp.com/album/turn-a-blind-eye-ep",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=908239145/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  "lab-rat-pdx": {
    "name": "LAB RAT",
    "release": "LAB RAT",
    "albumId": "2633184677",
    "checkedAt": "2026-12-22",
    "url": "https://labratpdx.bandcamp.com/album/lab-rat",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=2633184677/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  "war-hero-pdx": {
    "name": "WAR HERO",
    "release": "WAR HERO",
    "albumId": "2247715634",
    "checkedAt": "2026-12-22",
    "url": "https://503-war-hero.bandcamp.com/album/war-hero",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=2247715634/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  "tara-clerkin-trio-bristol": {
    "name": "Tara Clerkin Trio",
    "release": "On The Turning Ground",
    "albumId": "2716304609",
    "checkedAt": "2026-12-22",
    "url": "https://taraclerkintrio.bandcamp.com/album/on-the-turning-ground",
    "evidenceUrl": "https://ra.co/news/79500"
  },
  "farnell-newton-pdx": {
    "name": "Farnell Newton",
    "release": "Feel The Love",
    "albumId": "1250316727",
    "checkedAt": "2026-12-21",
    "url": "https://farnellnewton.bandcamp.com/album/feel-the-love",
    "evidenceUrl": "https://www.posi-tone.com/albums/feel-the-love"
  },
  "dan-duval-pdx": {
    "name": "Dan Duval",
    "release": "Dub Orquestra: Jazz Edition",
    "albumId": "2997753334",
    "checkedAt": "2026-12-21",
    "url": "https://dub-orquestra.bandcamp.com/album/dub-orquestra-jazz-edition",
    "evidenceUrl": "https://danduval.substack.com/p/dub-party"
  },
  // December 21: owner-supplied official Share/Embed code on the Dec 23 bill.
  "king-edo-pdx": {
    "name": "King E.D.O",
    "release": "Lucifer In Heaven God In Hell",
    "albumId": "1566294976",
    "checkedAt": "2026-12-21",
    "url": "https://kingedo.bandcamp.com/album/lucifer-in-heaven-god-in-hell",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=1566294976/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  // December 20 P0: five owner-supplied official Share/Embed codes;
  // Kris Deelane's independently verified published album reference.
  "kris-deelane-pdx": {
    "name": "Kris Deelane",
    "release": "Kris Deelane Sampler",
    "albumId": "4238156312",
    "checkedAt": "2026-12-20",
    "url": "https://krisdeelane.bandcamp.com/album/kris-deelane-sampler-2",
    "evidenceUrl": "https://krisdeelane.bandcamp.com/album/kris-deelane-sampler-2"
  },
  "mel-brown-b3-organ-group": {
    "name": "Mel Brown B3 Organ Group",
    "release": "Live at the Britt Festival",
    "albumId": "3909138994",
    "checkedAt": "2026-12-20",
    "url": "https://kinglouiepain.bandcamp.com/album/live-at-the-britt-festival",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=3909138994/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  "eric-stern-pdx": {
    "name": "Eric Stern",
    "release": "Ashes of Rembetiko",
    "albumId": "3826971313",
    "checkedAt": "2026-12-20",
    "url": "https://ericsternmusic.bandcamp.com/album/ashes-of-rembetiko",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=3826971313/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  "domo-branch": {
    "name": "Domo Branch",
    "release": "We Are Made",
    "albumId": "785377462",
    "checkedAt": "2026-12-20",
    "url": "https://domobranch.bandcamp.com/album/we-are-made",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=785377462/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  "tony-glausi": {
    "name": "Tony Glausi",
    "release": "When It All Comes Crashing Down",
    "albumId": "3001841172",
    "checkedAt": "2026-12-20",
    "url": "https://tonyglausi.bandcamp.com/album/when-it-all-comes-crashing-down",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=3001841172/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  "lucas-benoit": {
    "name": "Lucas Benoit",
    "release": "Lucas Benoit",
    "albumId": "3719738612",
    "checkedAt": "2026-12-20",
    "url": "https://lucasbenoit.bandcamp.com/album/lucas-benoit",
    "evidenceUrl": "https://bandcamp.com/EmbeddedPlayer/album=3719738612/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
  },
  "arietta-ward-pdx": {
    "name": "Arietta Ward",
    "release": "Arietta",
    "albumId": "2601081214",
    "checkedAt": "2026-12-20",
    "url": "https://mzettasworld.bandcamp.com/album/arietta",
    "evidenceUrl": "https://www.orartswatch.org/one-space-cannot-foster-this-community-december-jazz-with-mel-brown-christopher-brown-arietta-ward-noah-simpson-domo-branch-and-more/"
  },
  "dan-balmer-pdx": {
    "name": "Dan Balmer",
    "release": "When the Night",
    "albumId": "200829456",
    "checkedAt": "2026-12-20",
    "url": "https://pjce.bandcamp.com/album/when-the-night",
    "evidenceUrl": "https://www.orartswatch.org/one-space-cannot-foster-this-community-december-jazz-with-mel-brown-christopher-brown-arietta-ward-noah-simpson-domo-branch-and-more/"
  },
  "junkface-pdx": {
    "name": "Junkface",
    "release": "Big A lil a",
    "albumId": "2844154991",
    "checkedAt": "2026-12-20",
    "url": "https://junkface.bandcamp.com/album/big-a-lil-a",
    "evidenceUrl": "https://junkface.bandcamp.com/album/big-a-lil-a"
  },
  "happy-sad-face-la": {
    "name": "Happy Sad Face",
    "release": "Put a Shield on Your Heart",
    "albumId": "2227805249",
    "checkedAt": "2026-12-20",
    "url": "https://happysadface.bandcamp.com/album/put-a-shield-on-your-heart",
    "evidenceUrl": "https://happysadface.bandcamp.com/album/put-a-shield-on-your-heart"
  },
  "sweet-treats-pdx": {
    "name": "Sweet Treats",
    "release": "Sweet Treats",
    "albumId": "426568097",
    "checkedAt": "2026-12-20",
    "url": "https://sweettreatsmusic.bandcamp.com/album/sweet-treats",
    "evidenceUrl": "https://sweettreatsmusic.bandcamp.com/album/sweet-treats"
  },
  "bijoux-cone-pdx": {
    "name": "Bijoux Cone",
    "genre": "Pop",
    "release": "Love Is Trash",
    "albumId": "2797700478",
    "checkedAt": "2026-12-20",
    "url": "https://bijouxcone.bandcamp.com/album/love-is-trash",
    "evidenceUrl": "https://wolfsweek.substack.com/p/wolfs-week-11?r=30yf7f&triedRedirect=true"
  },
  "ural-thomas-solo": {
    "name": "Ural Thomas",
    "genre": "R&B & soul",
    "release": "Nat-Ural",
    "albumId": "82699003",
    "checkedAt": "2026-12-20",
    "url": "https://mississippirecords.bandcamp.com/album/nat-ural",
    "evidenceUrl": "https://meditations.jp/en/products/ural-thomas-nat-ural-lp-7"
  },
  "ben-woodman-pdx": {
    "name": "Ben Woodman",
    "genre": "Jazz",
    "release": "Spring",
    "albumId": "2523396920",
    "checkedAt": "2026-12-20",
    "url": "https://benwoodmanmusic.bandcamp.com/album/spring",
    "evidenceUrl": "https://max-tucker.com/"
  },
    "spirit-possession": {
      name: "Spirit Possession", genre: "Metal", release: "Cathedral Speech", albumId: "675822096",
      url: "https://spiritpossession.bandcamp.com/album/cathedral-speech",
      links: [{label: "Label profile", url: "https://profoundlorerecords.com/spirit-possession/"}]
    },
    "nightfell-pdx": {
      name: "Nightfell", genre: "Metal", release: "Never Comes the Storm", albumId: "1011665258",
      url: "https://nightfell.bandcamp.com/album/never-comes-the-storm"
    },
    "puerta-negra": {
      name: "Puerta Negra", genre: "Industrial & EBM", release: "Metafísica", albumId: "3604646518",
      url: "https://puertanegramusica.bandcamp.com/album/metaf-sica"
    },
    "nasalrod": {
      name: "Nasalrod", genre: "Punk", release: "The “Friends” 45", albumId: "1016580102",
      url: "https://nasalrod.bandcamp.com/album/the-friends-45",
      links: [{label: "Artist website", url: "https://nasalrod.com/"}]
    },
    "gaytheist": {
      name: "Gaytheist", genre: "Hardcore", release: "The Mustache Stays", albumId: "352746245",
      url: "https://hexrecords.bandcamp.com/album/gaytheist-the-mustache-stays"
    },
    "wizzerd": {
      name: "Wizzerd", genre: "Metal", release: "Wizzerd", albumId: "11605405",
      url: "https://wizzerd.bandcamp.com/album/wizzerd",
      links: [{label: "Artist links", url: "https://linktr.ee/wizzerdrocks"}]
    },
    "lagoon-pdx": {
      name: "LáGoon", genre: "Metal", release: "Forget What You Heard", albumId: "1559637656",
      url: "https://lagoonpdx.bandcamp.com/album/forget-what-you-heard"
    },
    "mount-saturn-pnw": {
      name: "Mount Saturn", genre: "Metal", release: "O, Great Moon", albumId: "652606480",
      url: "https://mountsaturn.bandcamp.com/album/o-great-moon"
    },
    "larry-yes-pdx": {
      name: "Larry Yes", genre: "Singer-songwriter", release: "Everyone on This Planet Is Family", albumId: "717681830",
      url: "https://larryyes.bandcamp.com/album/everyone-on-this-planet-is-family"
    },
    "cool-nutz-portland": {
      name: "Cool Nutz", genre: "Hip-hop & rap", release: "Harsh Game For The People", albumId: "936904358",
      url: "https://coolnutz.bandcamp.com/album/harsh-game-for-the-people"
    },
    "creature-party": {
      name: "Creature Party", genre: "Post-punk", release: "The Meaning of Being", albumId: "1459806709",
      url: "https://creatureparty.bandcamp.com/album/the-meaning-of-being",
      links: [{label: "Artist links", url: "https://linktr.ee/Creatureparty"}]
    },
    "yob-eugene": {
      name: "YOB", genre: "Metal", release: "Our Raw Heart", albumId: "3416817803", checkedAt: "2026-12-14",
      url: "https://yobislove.bandcamp.com/album/our-raw-heart",
      links: [{label: "Artist website", url: "https://www.yobislove.com/"}]
    },
    "wayfarer-denver": {
      name: "Wayfarer", genre: "Metal", release: "American Gothic", albumId: "4154533619", checkedAt: "2026-12-14",
      url: "https://wayfarercolorado.bandcamp.com/album/american-gothic",
      links: [{label: "Label profile", url: "https://profoundlorerecords.com/wayfarer-complete-work-on-new-album-american-gothic/"}]
    },
    "the-shivas-portland": {
      name: "The Shivas", genre: "Rock", release: "Dark Thoughts", albumId: "1569274477", checkedAt: "2026-12-20",
      url: "https://theshivas.bandcamp.com/album/dark-thoughts",
      evidenceUrl: "https://bandcampblog.wordpress.com/2019/10/29/the-shivas-dark-thoughts-review/"
    },
    "patterson-hood": {
      name: "Patterson Hood", genre: "Singer-songwriter", release: "Exploding Trees & Airplane Screams", albumId: "2020111920", checkedAt: "2026-12-20",
      url: "https://pattersonhood.bandcamp.com/album/exploding-trees-airplane-screams",
      evidenceUrl: "https://addtowantlist.com/index.php/2025/02/25/new-album-patterson-hood-exploding-trees-airplane-screams/"
    },
    "early-moods": {
      name: "Early Moods", genre: "Metal", release: "A Sinners Past", albumId: "1286545075", checkedAt: "2026-12-20",
      url: "https://earlymoods.bandcamp.com/album/a-sinners-past",
      evidenceUrl: "https://metalbite.com/album/58345/early-moods-a-sinners-past"
    },
    "hog-pdx": {
      name: "HÖG", genre: "Metal", release: "BLACKHOLE", albumId: "3478427830", checkedAt: "2026-12-20",
      url: "https://hogpdx.bandcamp.com/album/blackhole",
      evidenceUrl: "https://thesleepingshaman.com/reviews/hog-blackhole/"
    },
    "marcia-bassett": {
      name: "Marcia Bassett", genre: "Noise & experimental", release: "Endless Parabolas (with Bob Bellerue)", albumId: "3885736339", checkedAt: "2026-12-20",
      url: "https://humanhoodrecordings.bandcamp.com/album/endless-parabolas",
      evidenceUrl: "https://bandcampblog.wordpress.com/tag/marcia-bassett/"
    },
    // December 22: owner-supplied official Share/Embed on the Dec 30 Roseland bill.
    "zeke-seattle": {
      name: "ZEKE", genre: "Punk", release: "Hellbender", albumId: "4293275129", checkedAt: "2026-12-22",
      url: "https://zekeband.bandcamp.com/album/hellbender",
      evidenceUrl: "https://bandcamp.com/EmbeddedPlayer/album=4293275129/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
    },
    "high-on-fire": {
      name: "High on Fire", genre: "Metal", release: "Cometh The Storm", albumId: "3862597882", checkedAt: "2026-12-20",
      url: "https://highonfire.bandcamp.com/album/cometh-the-storm",
      evidenceUrl: "https://www.metalbite.com/album/58530/high-on-fire-cometh-the-storm"
    },
    "conjurer-uk": {
      name: "Conjurer", genre: "Metal", release: "Unself", albumId: "3067457262", checkedAt: "2026-12-20",
      url: "https://conjureruk.bandcamp.com/album/unself",
      evidenceUrl: "https://www.angrymetalguy.com/conjurer-unself-review/"
    },
    "armed-for-apocalypse": {
      name: "Armed for Apocalypse", genre: "Metal", release: "The Earth Is Breathing Beneath Me", albumId: "4155173602", checkedAt: "2026-12-20",
      url: "https://armedforapocalypse.bandcamp.com/album/the-earth-is-breathing-beneath-me",
      evidenceUrl: "https://www.angrymetalguy.com/armed-for-apocalypse-the-earth-is-breathing-beneath-me-review/"
    },
    "trha": {
      name: "Trhä", genre: "Metal", release: "lhum jolhduc", albumId: "2526480653", checkedAt: "2026-12-20",
      url: "https://trha.bandcamp.com/album/lhum-jolhduc",
      evidenceUrl: "https://stereogum.com/2145932/the-month-in-metal-april-2021/columns/the-black-market"
    },
    "saidan": {
      name: "Saidan", genre: "Metal", release: "Onryō II: Her Spirit Eternal", albumId: "721637722", checkedAt: "2026-12-20",
      url: "https://saidan.bandcamp.com/album/onry-ii-her-spirit-eternal",
      evidenceUrl: "https://metalbite.com/album/49232/saidan-onry%C5%8D-ii-her-spirit-eternal"
    },
    "barbelith-baltimore": {
      name: "Barbelith", genre: "Metal", release: "BARBELITH / TRHÄ (split)", albumId: "1780428625", checkedAt: "2026-12-20",
      url: "https://barbelith.bandcamp.com/album/barbelith-trh",
      evidenceUrl: "https://www.nocleansinging.com/2026/03/01/shades-of-black-pure-wrath-barbelith-trha-haiduk-aedel-fetich/"
    },
    "sonnam-pdx": {
      name: "Sonnam", genre: "Metal", release: "The Chains Will Break And I Will Overcome All Sorrows EP", albumId: "1003445088", checkedAt: "2026-12-20",
      url: "https://sonnam.bandcamp.com/album/the-chains-will-break-and-i-will-overcome-all-sorrows-ep",
      evidenceUrl: "https://www.maximumrocknroll.com/band/sonnam/"
    },
    "wolves-in-the-throne-room": {
      name: "Wolves in the Throne Room", genre: "Metal", release: "Primordial Arcana (North America Edition)", albumId: "1297040587", checkedAt: "2026-12-20",
      url: "https://wolvesinthethroneroom.bandcamp.com/album/primordial-arcana-north-america-edition",
      evidenceUrl: "https://metalbite.com/album/42687/wolves-in-the-throne-room-primordial-arcana"
    },
    "beyond-creation": {
      name: "Beyond Creation", genre: "Metal", release: "The Aura", albumId: "647770877", checkedAt: "2026-12-20",
      url: "https://beyondcreation.bandcamp.com/album/the-aura",
      evidenceUrl: "https://bandcamp.com/EmbeddedPlayer/album=647770877/size=large/bgcol=ffffff/linkcol=0687f5/tracklist=false/artwork=small/transparent=true/"
    },
    "deerhoof": {
      name: "Deerhoof", genre: "Noise & experimental", release: "Noble and Godlike in Ruin", albumId: "344420549", checkedAt: "2026-12-20",
      url: "https://deerhoof.bandcamp.com/album/noble-and-godlike-in-ruin",
      evidenceUrl: "https://www.joyfulnoiserecordings.com/products/noble-and-godlike-in-ruin"
    },
    "cloud-nothings": {
      name: "Cloud Nothings", genre: "Indie & alternative", release: "Life Without Sound", albumId: "980228688", checkedAt: "2026-12-20",
      url: "https://cloudnothings.bandcamp.com/album/life-without-sound",
      evidenceUrl: "https://bandcampblog.wordpress.com/2017/01/17/cloud-nothings-life-without-sound-review/"
    },
    "acephalix": {
      name: "Acephalix", genre: "Metal", release: "Theothanatology", albumId: "3564066665", checkedAt: "2026-12-20",
      url: "https://20buckspin.bandcamp.com/album/theothanatology",
      evidenceUrl: "https://www.nocleansinging.com/2022/09/15/acephalix-theothanatology/"
    },
    "castrator": {
      name: "Castrator", genre: "Metal", release: "Defiled In Oblivion", albumId: "2532437218", checkedAt: "2026-12-20",
      url: "https://castrator.bandcamp.com/album/defiled-in-oblivion",
      evidenceUrl: "https://metalbite.com/album/47922/castrator-defiled-in-oblivion"
    },
    "blitzen-trapper": {
      name: "Blitzen Trapper", genre: "Indie & alternative", release: "American Goldwing", albumId: "1258203395", checkedAt: "2026-12-20",
      url: "https://blitzentrapper.bandcamp.com/album/american-goldwing",
      evidenceUrl: "https://bandcampblog.wordpress.com/2019/05/15/big-ups-shovels-and-rope/"
    },
    "stainless-pdx": {
      name: "Stainless", genre: "Metal", release: "Lady Of Lust & Steel", albumId: "1976320243", checkedAt: "2026-12-20",
      url: "https://stainlesspdx.bandcamp.com/album/lady-of-lust-steel",
      evidenceUrl: "https://doomcharts.com/2026/04/17/doom-charts-peroration-march-2026/"
    },
    "kumo-99": {
      name: "KUMO 99", genre: "Electronic & dance", release: "PULL!", albumId: "4265290945", checkedAt: "2026-12-20",
      url: "https://kumo99.bandcamp.com/album/pull",
      evidenceUrl: "https://www.gatekeepmusic.com/p/review-kumo-99-pull"
    },
    "earth-tongue": {
      name: "Earth Tongue", genre: "Rock", release: "Great Haunting", albumId: "657407619", checkedAt: "2026-12-20",
      url: "https://earthtongue.bandcamp.com/album/great-haunting",
      evidenceUrl: "https://theobelisk.net/obelisk/2025/09/05/earth-tongue-us-tour/"
    },
    "mae-sun": {
      name: "MAE.SUN", genre: "Jazz", release: "Vol. 3: Reverence", albumId: "3604634150", checkedAt: "2026-12-20",
      url: "https://mae-sun.bandcamp.com/album/vol-3-reverence",
      evidenceUrl: "https://www.maesunmusic.com/"
    },
    "camp-crush-pdx": {
      name: "Camp Crush", genre: "Pop", release: "Up at Night", albumId: "1365526493", checkedAt: "2026-12-20",
      url: "https://campcrush.bandcamp.com/album/up-at-night",
      evidenceUrl: "https://pdxpopnow.com/camp-crush/"
    },
    "jenny-dont-spurs": {
      name: "Jenny Don't and the Spurs", genre: "Country", release: "Live at the Jenny", albumId: "2601963914", checkedAt: "2026-12-20",
      url: "https://jennydontandthespurs.bandcamp.com/album/live-at-the-jenny",
      evidenceUrl: "https://store.greennoiserecords.com/collections/hillbilly/products/preorder-jenny-dont-and-the-spurs-live-at-the-jenny-new-cd"
    },
    "tesseract": {
      name: "TesseracT", genre: "Metal", release: "PORTALS", albumId: "2171574409", checkedAt: "2026-12-20",
      url: "https://kscopemusic.bandcamp.com/album/portals",
      evidenceUrl: "https://wickedmike.substack.com/p/listen-to-the-best-bandcamp-rock"
    },
    "decrepit-birth": {
      name: "Decrepit Birth", genre: "Metal", release: "Axis Mundi", albumId: "1739335610", checkedAt: "2026-12-20",
      url: "https://agoniarecords.bandcamp.com/album/axis-mundi",
      evidenceUrl: "https://centennialconflict.com/products/decrepit-birth-axis-mundi-cd-digipak"
    },
    "nile": {
      name: "Nile", genre: "Metal", release: "In Their Darkened Shrines", albumId: "3707946041", checkedAt: "2026-12-20",
      url: "https://nile.bandcamp.com/album/in-their-darkened-shrines",
      evidenceUrl: "https://bandcampblog.wordpress.com/2015/02/17/25-years-of-relapse-records/"
    },
    "brant-bjork": {
      name: "Brant Bjork", genre: "Rock", release: "Brant Bjork", albumId: "3812639540", checkedAt: "2026-12-20",
      url: "https://heavypsychsoundsrecords.bandcamp.com/album/brant-bjork-brant-bjork",
      evidenceUrl: "https://doomcharts.com/2020/06/02/doom-charts-may-2020/"
    },
    "flooding-kc": {
      name: "Flooding", genre: "Noise & experimental", release: "This Will All Burn", trackId: "902912297", checkedAt: "2026-12-20",
      url: "https://floodingks.bandcamp.com/track/this-will-all-burn",
      evidenceUrl: "https://wolfsweek.substack.com/p/wolfs-week-8"
    },
    "her-new-knife": {
      name: "Her New Knife", genre: "Indie & alternative", release: "chrome is lullaby", albumId: "1403817884", checkedAt: "2026-12-20",
      url: "https://hernewknife.bandcamp.com/album/chrome-is-lullaby",
      evidenceUrl: "https://tobirarecords.com/products/her-new-knife-chrome-is-lullaby-deluxe-lp-color"
    },
    "fake-dust-pdx": {
      name: "Fake Dust", genre: "Hardcore", release: "Decrepitizing Din Of The Cerebral Psyopticon (LUNGS-320)", albumId: "3501101779", checkedAt: "2026-12-20",
      url: "https://ironlungrecords.bandcamp.com/album/decrepitizing-din-of-the-cerebral-psyopticon-lungs-320",
      evidenceUrl: "https://ironlungrecords.bigcartel.com/product/fake-dust-decrepitizing-din-of-the-cerebral-psyopticon-lp"
    },
    "the-fur-coats-pdx": {
      name: "The Fur Coats", genre: "Pop", release: "Mirror Gazing", albumId: "153740783", checkedAt: "2026-12-20",
      url: "https://furcoats.bandcamp.com/album/mirror-gazing",
      evidenceUrl: "https://thefurcoats.com/"
    },
    "nowhere-flower-pdx": {
      name: "Nowhere Flower", genre: "Noise & experimental", release: "Ruts the Place", albumId: "2158710678", checkedAt: "2026-12-20",
      url: "https://nowhereflower.bandcamp.com/album/ruts-the-place",
      evidenceUrl: "https://tobirarecords.com/en/products/nowhere-flower-ruts-the-place-tape"
    }
  };
  function musicLineup(...artistIds) {
    return artistIds.filter(id => Object.hasOwn(bandcampRecordings, id)).map(artistId => ({
      artistId, provider: "bandcamp", checkedAt: recordingCheckedAt, ...bandcampRecordings[artistId]
    }));
  }
  // Accept only artist/label Bandcamp links which are already bound to the
  // named performer by reviewed artist identity or an original source card.
  // A profile/release URL is not an embed ID and cannot manufacture a player.
  function bandcampUrl(value) {
    try {
      const u = new URL(value);
      if (u.protocol !== "https:" || u.username || u.password || u.port ||
          !/^[a-z0-9-]+\.bandcamp\.com$/.test(u.hostname) ||
          !/^\/(?:music\/?|album\/[a-z0-9-]+\/?|track\/[a-z0-9-]+\/?)?$/.test(u.pathname)) return null;
      return u.origin + u.pathname.replace(/\/$/, "");
    } catch (_) { return null; }
  }
  const artistName = value => String(value || "").normalize("NFC").toLowerCase().trim().replace(/\s+/g," ");
  function playerType(act) {
    if (act.provider !== "bandcamp" || !bandcampUrl(act.url)) return null;
    const album = typeof act.albumId === "string" && /^\d+$/.test(act.albumId);
    const track = typeof act.trackId === "string" && /^\d+$/.test(act.trackId);
    if (album === track) return null;
    const type = album ? "album" : "track";
    if (!new URL(act.url).pathname.startsWith("/"+type+"/")) return null;
    return [type,album ? act.albumId : act.trackId];
  }
  function isMusicEvent(e) {
    return listingTags.reviewedListeningBill(e)?.scope === "music" || e.category === "Music" || !!e.performerLinks?.length || ["live","dj"].includes(e.eventFormat) ||
      (e.eventTypes || []).some(t => ["Live music","DJ sets","Music"].includes(t));
  }
  const sourceKey = (name,url) => artistName(name)+"|"+bandcampUrl(url);
  function originalRecording(e,act) {
    if (act.sourceUrl && act.sourceUrl !== e.url) return null;
    const recording = act.recording, url = bandcampUrl(act.url);
    return url && recording && /^\d{4}-\d{2}-\d{2}$/.test(recording.checkedAt || "") &&
      typeof recording.release === "string" && recording.release.trim() && bandcampUrl(recording.url) &&
      new URL(recording.url).origin === new URL(url).origin && recording.evidenceUrl === e.url &&
      (e.sources || []).some(s => s.kind === "organizer" && s.url === e.url) &&
      playerType({...recording,provider:"bandcamp"}) ? recording : null;
  }
  function recordingIndex(records) {
    const index = new Map();
    for (const e of records) for (const a of (e.performerLinks || [])) {
      const recording = originalRecording(e,a);
      if (!recording) continue;
      const key = sourceKey(a.name,a.url), existing = index.get(key);
      // A later original checked reference wins; stable order for equal dates.
      if (!existing || (recording.checkedAt+"|"+recording.url) > (existing.checkedAt+"|"+existing.url)) index.set(key,recording);
    }
    return index;
  }
  function listeningEvidence(e, index = new Map()) {
    if (!isMusicEvent(e)) return {lineup:[], identities:[], unresolved:[]};
    const identities = listingTags.reviewedArtistIdentities(e);
    const lineup = [...(e.musicLineup || [])];
    const add = act => {
      if (!act.name || !bandcampUrl(act.url)) return;
      if (!lineup.some(a => a.artistId === act.artistId ||
          (artistName(a.name) === artistName(act.name) && bandcampUrl(a.url) === bandcampUrl(act.url)))) {
        // Where two supplied URLs disagree about a same-name artist, retain
        // the reviewed recording, not an unconfirmed alternative identity.
        if (!lineup.some(a => artistName(a.name) === artistName(act.name))) lineup.push(act);
      }
    };
    for (const artist of identities) {
      const recordings = musicLineup(artist.artistId);
      if (recordings.length) { recordings.forEach(add); continue; }
      const urls = [artist.url, ...(artist.identityUrls || [])].map(bandcampUrl).filter(Boolean);
      const url = urls[0];
      const recording = urls.map(u => index.get(sourceKey(artist.name,u))).find(Boolean);
      if (url) add({artistId:artist.artistId, name:artist.name, genre:artist.styles?.[0],
        provider:"bandcamp",url,checkedAt:artist.checkedAt, evidence:"reviewed-artist-identity",
        ...(recording ? {...recording,evidence:"reused-original-performer-embed"} : {})});
    }
    // Original, event-specific performer link evidence is already retained by
    // the supported importers. No Bandcamp fetch, name-only search or site-wide
    // extraction takes place during refresh or on a calendar visit.
    if ((e.sources || []).some(s => s.kind === "organizer" && s.url === e.url)) {
      const candidates = [...(e.performerLinks || []).filter(a => !a.sourceUrl || a.sourceUrl === e.url).map(a => ({name:a.name,urls:[a.url],recording:originalRecording(e,a)})),
        ...(e.performerTags || []).map(a => ({name:a.name,urls:[a.url],genre:a.styles?.[0]})), ...(e.sourcePerformers || [])];
      for (const act of candidates) {
        if (!act.name || !Array.isArray(act.urls)) continue;
        const urls = [...new Set(act.urls.map(bandcampUrl).filter(Boolean))];
        // More than one distinct profile/release may be different identities.
        // A reviewed identity above takes precedence; otherwise hold ambiguity.
        if (urls.length !== 1) continue;
        const url = urls[0];
        const linked = Object.entries(bandcampRecordings).filter(([,r]) => bandcampUrl(r.url) === url);
        const found = linked.filter(([,r]) => artistName(r.name) === artistName(act.name));
        if (found.length === 1) { musicLineup(found[0][0]).forEach(add); continue; }
        const identity = listingTags.diagnoseListeningArtist({name:act.name,urls:[url]});
        if (linked.length || ["ambiguous-identity","link-known-name-mismatch","name-known-link-mismatch"].includes(identity.reason)) continue;
        const recording = act.recording || index.get(sourceKey(act.name,url));
        const reference = recording && bandcampUrl(recording.url);
        const playable = reference && new URL(reference).origin === new URL(url).origin &&
          playerType({...recording,provider:"bandcamp"});
        const stableIdentity = identities.find(a => artistName(a.name) === artistName(act.name) && [a.url,...(a.identityUrls||[])].map(bandcampUrl).includes(url));
        const linkedAct = {artistId:stableIdentity?.artistId || "bandcamp-link-"+hash(artistName(act.name)+"|"+url), name:act.name,
          genre:act.genre, provider:"bandcamp",url,checkedAt:e.sourceCheckedAt,
          evidence:"original-performer-link"};
        if (playable) {
          const previous = lineup.find(a => a.artistId === linkedAct.artistId && !playerType(a));
          const enriched = {...linkedAct,...recording,url:reference,evidence:"original-performer-embed"};
          if (previous) lineup[lineup.indexOf(previous)] = enriched;
          else add(enriched);
        } else add(linkedAct);
      }
    }
    const unresolved = listingTags.reviewedArtistBill(e)?.remaining || e.unreviewedArtists || [];
    return {lineup, identities, unresolved};
  }
  // Owner-requested Dec 18 feature. Original flyer resolves the UTC calendar ambiguity.
  // Remote reference only; no image is copied or mirrored. Rights remain unknown.
  function reviewedBlackWater(e) {
    if(e.id!=="auto-black-water-2026-12-18-b020152f227a"||
      e.venue!=="Black Water"||e.startsAt.slice(0,10)!=="2026-12-18")return e;
    const source="https://subvert.blackwaterpdx.com/";
    const image="https://res.cloudinary.com/gksbz5nt/image/upload/v1795236334/subvert/fg9vm5yq9yrm3ywau4lj.jpg";
    return {...e,title:"Spirit Possession (record release) / Nightfell / Puerta Negra",
      musicLineup:musicLineup("spirit-possession", "nightfell-pdx", "puerta-negra"),
      subtitle:"Spirit Possession record release",startsAt:"2026-12-18T19:00:00-08:00",startTimeKind:"listed",
      category:"Music",eventFormat:"live",age:"All ages",price:"$15",free:false,url:source,
      description:"Spirit Possession celebrates its Cathedral Speech release with Portland death/doom metal band Nightfell and industrial/EBM duo Puerta Negra. The original flyer lists 7 PM without distinguishing doors from showtime.",
      musicStyles:[...new Set([...(e.musicStyles||[]),"Metal","Industrial","Electronic & dance"])],
      sourceCheckedAt:"2026-12-09",verificationMethod:"Black Water-linked PDX Subvert lineup and original event flyer; artist/label genre evidence",
      sources:[...(e.sources||[]),{name:"PDX Subvert — Black Water event and original flyer",url:source,kind:"organizer",checkedAt:"2026-12-09"},
        {name:"Original December 18 flyer",url:image,kind:"organizer",checkedAt:"2026-12-09"},
        {name:"Spirit Possession / Profound Lore — black metal",url:"https://spiritpossession.bandcamp.com/album/cathedral-speech",kind:"artist",checkedAt:"2026-12-09"},
        {name:"Nightfell — death/doom metal",url:"https://nightfell.bandcamp.com/album/never-comes-the-storm",kind:"artist",checkedAt:"2026-12-09"},
        {name:"Puerta Negra — industrial / EBM",url:"https://puertanegramusica.bandcamp.com/album/metaf-sica",kind:"artist",checkedAt:"2026-12-09"}],
      artwork:{url:image,sourceUrl:source,origin:"official-venue-calendar",credit:"Original event flyer via PDX Subvert / Black Water; artist credit not published",usageApproved:null}
    };
  }
  function reviewedNasalrod(e) {
    if(e.id!=="auto-mississippi-polaris-2026-12-18-2e5d18953a3c"||e.venue!=="Mississippi Studios"||e.startsAt.slice(0,10)!=="2026-12-18")return e;
    return {...e,title:"Nasalrod (7-Inch Release) / Gaytheist / Creature Party",
      musicLineup:musicLineup("nasalrod", "gaytheist", "creature-party"),
      subtitle:"Alternative Tentacles 7-inch release celebration",
      eventFormat:"live",startTimeKind:"show",age:"21+",sourceCheckedAt:"2026-12-09",
      description:"Portland art-punk band Nasalrod celebrates its 7-inch release with Gaytheist and Creature Party. Doors 7 PM; show 8 PM.",
      musicStyles:[...new Set([...(e.musicStyles||[]),"Punk","Metal","Hardcore"])],
      verificationMethod:"Original Mississippi Studios calendar and Nasalrod's artist calendar; artist and label genre evidence",
      sources:[...(e.sources||[]),
        {name:"Mississippi Studios — original calendar",url:"https://mississippistudios.com/calendar",kind:"organizer",checkedAt:"2026-12-09"},
        {name:"Nasalrod — artist calendar",url:"https://nasalrod.com/calendar",kind:"artist",checkedAt:"2026-12-09"},
        {name:"Nasalrod — art-punk",url:"https://nasalrod.bandcamp.com/album/the-friends-45",kind:"artist",checkedAt:"2026-12-09"},
        {name:"Gaytheist / Hex Records — metallic hardcore, punk and noise rock",url:"https://hexrecords.bandcamp.com/album/gaytheist-the-mustache-stays",kind:"artist",checkedAt:"2026-12-09"}]};
  }
  function reviewedYob(e) {
    const checkedAt = "2026-12-14";
    if (e.id !== yob || e.title !== "YOB" || e.venue !== "Revolution Hall" ||
        e.startsAt.slice(0,10) !== "2026-12-17" || e.sourceCheckedAt > checkedAt ||
        e.url !== "https://www.etix.com/ticket/p/50454498/yob-portland-revolution-hall") return e;
    return {...e, category:"Music", eventFormat:"live", subtitle:"With Wayfarer",
      tags:(e.tags || []).filter(tag=>!["Category needs review","Time needs confirmation","Format needs confirmation"].includes(tag)),
      startTimeKind:"show", startsAt:"2026-12-17T20:00:00-08:00", doorsAt:"2026-12-17T19:00:00-08:00", age:"All ages",
      description:"Oregon doom metal band YOB plays Revolution Hall with Wayfarer. Doors at 7 PM, show at 8 PM.",
      classificationEvidence:"Original venue bill and artist/label genre evidence",
      sourceCheckedAt:checkedAt, verificationMethod:"Original Revolution Hall calendar with its event-specific ticket link",
      sources:[...(e.sources || []),{name:"Revolution Hall — original calendar",url:"https://www.revolutionhall.com/",kind:"organizer",checkedAt}]};
  }
  function statusNote(e) {
    // The venue displays both a December reschedule notice and a separate April
    // listing whose ticket ID matches the approved December occurrence.
    if(sagalOriginal(e) && (e.sourceCheckedAt||"") <= "2026-12-18") {
      return {...e,startsAt:"2027-04-11T20:00:00-07:00",doorsAt:"2027-04-11T19:00:00-07:00",endsAt:null,startTimeKind:"show",
        statusReview:"Rescheduled from December 21 — Revolution Hall confirms April 11, 2027. Doors 7 PM; show 8 PM.",
        sourceCheckedAt:"2026-12-18",verificationMethod:"Original Revolution Hall calendar announces the reschedule and matches the original ticket ID to the April show.",
        sources:[...(e.sources||[]),{kind:"organizer",name:"Revolution Hall — dated reschedule notice and April listing",url:"https://www.revolutionhall.com/",checkedAt:"2026-12-18"}]};
    }
    if(e.id==="auto-holocene-2026-12-10-fe011809e484" && e.title==="daine – w/ Eilish Constance – All Ages" && e.venue==="Holocene" && e.startsAt.slice(0,10)==="2026-12-10" && e.url==="https://www.holocene.org/event/daine-w-eilish-constance-all-ages/holocene/portland/") {
      const source="https://www.holocene.org/events/2026-12-10-postponed-daine-w-eilish-constance";
      return {...e,eventStatus:"postponed",statusReview:"Postponed — Holocene confirms illness; new date not announced. Original tickets will be honored.",sources:[...(e.sources||[]),{kind:"organizer",url:source,title:"Official postponement notice",checkedAt:"2026-12-10"}]};
    }
    // The original listing is inaccessible; absence from other calendars is not cancellation evidence.
    // Match the dated occurrence so an organizer correction or reschedule cannot inherit this warning.
    if(e.id!=="auto-the-off-beat-2026-12-12-ccaeaa88a3da" || e.title!=="12/12 Bleakfest" || e.venue!=="The Off Beat" || String(e.startsAt||"").slice(0,10)!=="2026-12-12" || e.url!=="https://calendar.friendsofnoise.org/shows/12-12-bleakfest-december-12-2026-756862")return e;
    if(e.sourceCheckedAt>="2026-12-10" || /(?:cancel|postpon|reschedul|withdrawn)/i.test(String(e.eventStatus||e.status||"")))return e;
    return {...e,statusReview:"Status unconfirmed — original listing could not be reverified December 10. Check with The Off Beat before making plans."};
  }
  const venues = {
    "jack-london-revue": {
      story: "Beneath downtown’s Alder Building, this jazz club pairs weekly nights for Northwest players with touring artists.",
      source: "https://www.jacklondonrevue.com/about/"
    },
    "alberta-street-pub": {
      story: "Once called the Love Train, this Northeast neighborhood pub has hosted local music for decades.",
      source: "https://www.albertastreetpub.com/"
    },
    "wonder-ballroom": {
      access: "Wonder Ballroom reports steps at the front entrance. Ask staff at security for the alternate entrance and lift to the main floor.",
      accessUrl: "https://wonderballroom.com/ada-accessibility/"
    }
  };
  // Source-confirmed lineup correction on the same provider occurrence. Keep
  // the raw snapshot and stable ID unchanged until canonical data refresh.
  // Apply after tag review so the original exact occurrence binding still works.
  function currentLineup(e) {
    if (e.id==="indie-no-softgaze-greyhound-go-support-tba-2026-12-12" && e.title==="Softgaze • Greyhound Go • support TBA" &&
        e.venue==="No Fun" && e.startsAt.slice(0,10)==="2026-12-12" &&
        e.url==="https://www.nofunportland.com/events/softgaze-tba-tba" && (e.sourceCheckedAt||"")<="2026-12-10") {
      const url="https://www.nofunportland.com/events/softgaze-greyhound-go";
      return {...e,title:"Softgaze • Greyhound Go",description:"Live music with Softgaze and Greyhound Go. $10 cash at the door, 21+; doors 7 PM, music 8 PM.",url,
        startsAt:"2026-12-12T20:00:00-08:00",startTimeKind:"show",doorsAt:"2026-12-12T19:00:00-08:00",endsAt:"2026-12-12T23:00:00-08:00",age:"21+",price:"$10 at door (cash only)",
        sourceCheckedAt:"2026-12-10",sources:[...(e.sources||[]),{name:"No Fun official updated lineup",url,kind:"organizer",checkedAt:"2026-12-10"}]};
    }
    if (e.id==="auto-turn-turn-turn-2026-12-15-4d1cdfcd848e" && e.title==="Tracey Nelson + friends" &&
        e.venue==="Turn! Turn! Turn!" && e.startsAt.slice(0,10)==="2026-12-15" &&
        e.url==="https://app.opendate.io/e/tracey-nelson-friends-december-15-2026-779468" && (e.sourceCheckedAt||"")<="2026-12-10") {
      const url="https://app.opendate.io/e/tracey-nelson-joe-glass-december-15-2026-779468";
      return {...e,title:"Tracey Nelson + Joe Glass",description:"Tracey Nelson and Joe Glass; doors 7:30 PM, show 8 PM, 21+.",url,
        startsAt:"2026-12-15T20:00:00-08:00",startTimeKind:"show",doorsAt:"2026-12-15T19:30:00-08:00",age:"21+",
        sourceCheckedAt:"2026-12-10",sources:[...(e.sources||[]),{name:"Turn! Turn! Turn! official updated OpenDate listing",url,kind:"organizer",checkedAt:"2026-12-10"}]};
    }
    if (e.id==="auto-no-fun-2026-12-19-3b12f0ac9099" && e.title==="You, The Audience • TBA • TBA" &&
        e.venue==="No Fun" && e.startsAt.slice(0,10)==="2026-12-19" &&
        e.url==="https://www.nofunportland.com/events/you-the-audience-tba-tba" && (e.sourceCheckedAt||"")<="2026-12-10") {
      const url="https://www.nofunportland.com/events/baseball-methodist-you-the-audience-speckle";
      return {...e,title:"Baseball Methodist • You, The Audience • Speckle",description:"Live music with Baseball Methodist, You, The Audience and Speckle. $10 cash at door, 21+; doors 7 PM, music 8 PM.",url,
        startsAt:"2026-12-19T20:00:00-08:00",startTimeKind:"show",doorsAt:"2026-12-19T19:00:00-08:00",endsAt:"2026-12-19T23:00:00-08:00",age:"21+",price:"$10 at door (cash only)",
        sourceCheckedAt:"2026-12-10",sources:[...(e.sources||[]),{name:"No Fun official updated lineup",url,kind:"organizer",checkedAt:"2026-12-10"}]};
    }
    if (e.id !== "twilight-cafe-and-bar-ignite-with-year-of-the-cobra-and-guest-2026-12-10" ||
        e.title !== "Ignite with Year of the Cobra and guest" ||
        e.venue !== "Twilight Cafe and Bar" ||
        e.startsAt.slice(0,10) !== "2026-12-10" ||
        e.url !== "https://twilightcafeandbar.com/event/467469/Ignite-w-Year-of-the-Cobra-Guest") return e;
    const url = "https://www.twilightcafeandbar.com/event/467469/ignite-w-year-of-the-cobra-berzerk-witness-the-end";
    return {...e,title:"Ignite w/ Year of the Cobra, Berzerk, Witness The End",
      description:"West Coast tour opening night with Year of the Cobra, Berzerk and Witness The End. Doors 7:30 PM.",
      url,sourceCheckedAt:"2026-12-08",
      sources:[...(e.sources || []),{name:"Twilight Cafe and Bar — updated lineup",url,kind:"organizer",checkedAt:"2026-12-08"}]};
  }
  // Use the original venue website rather than sending the official-listing
  // control to an installed calendar app. Keep provider URLs intact in data.
  function listingDestination(e, url = e.url) {
    if (e.venue === "Starday Tavern" && e.discovery?.sourceId === "starday-tavern") {
      try {
        const u = new URL(url);
        if (u.origin === "https://www.google.com" && !u.username && !u.password &&
            u.pathname === "/calendar/event" && u.searchParams.has("eid") &&
            [...u.searchParams.keys()].length === 1 && !u.hash)
          return {url:"https://stardaytavern.com/",label:"Venue calendar"};
      } catch (_) {}
    }
    return {url,label:"Official listing"};
  }
  // Owner flagged this exact flyer; the original provider feed captured the
  // occurrence-specific image URL. Reference the source, never mirror it,
  // and do not overwrite subsequently reviewed artwork or refresh the clock.
  function reviewedHighWaterArtwork(e) {
    const source = "https://www.treetix.com/event/204966/highwatermark";
    const image = "https://www.treetix.com/templates/highwatermark/images/events/2026-12-26-204966-1000019487.png";
    if (e.id !== "auto-high-water-2026-12-26-5a7a8812c07a" ||
        e.title !== "DJ Autism Kitty" || e.venue !== "High Water Mark Lounge" ||
        e.startsAt.slice(0,10) !== "2026-12-26" || e.url !== source ||
        e.sourceEventId !== 204966 || e.sourceCalendar !== "highwatermark" ||
        e.sourceArtworkUrl !== image || e.artwork) return e;
    return {...e,artwork:{url:image,sourceUrl:source,origin:"official-event-page",
      credit:"High Water Mark Lounge via TreeTix",usageApproved:null}};
  }
  // Exact organizer corroboration: preserve original TreeTix identity and use the
  // inspected remote organizer flyer (no copy or rights assumption).
  function reviewedPaintFight(e) {
    const source = "https://www.eventbrite.com/e/paint-fight-pdx-wrasle-in-the-castle-championship-tickets-1995331512266";
    const image = "https://www.eventbrite.com/_next/image?q=75&url=https%3A%2F%2Fimg.evbuc.com%2Fhttps%253A%252F%252Fcdn.evbuc.com%252Fimages%252F1197227203%252F1210577153133%252F1%252Foriginal.20261104-020116%3Fcrop%3Dfocalpoint%26fit%3Dcrop%26w%3D1880%26auto%3Dformat%252Ccompress%26q%3D75%26sharp%3D10%26fp-x%3D0.49%26fp-y%3D0.191%26s%3Dd48c3b3e5ca81b2a063dc373b13ccdad&w=1880";
    if (e.id !== "auto-high-water-2026-12-27-d706d74caf6a" || e.title !== "Paint Fight! - Wrastle in the Castle" ||
        e.venue !== "High Water Mark Lounge" || e.url !== "https://www.treetix.com/event/204956/highwatermark" ||
        e.startsAt !== "2026-12-27T19:00:00-08:00" || e.sourceEventId !== 204956 ||
        e.sourceCalendar !== "highwatermark" || e.sourceCheckedAt > "2026-12-25" ||
        e.statusReview || /cancel|postpon|reschedul|withdrawn|unconfirmed/i.test([e.status,e.eventStatus].join(" "))) return e;
    return {...e,category:"Arts & DIY",subtitle:"Live painting competition · Battle of Champions",
      tags:[...new Set([...(e.tags||[]).filter(t=>!["Category needs review","Time needs confirmation","Format needs confirmation"].includes(t)),"Live painting","Art competition"])],
      startTimeKind:"show",doorsAt:"2026-12-27T18:30:00-08:00",endsAt:"2026-12-27T21:30:00-08:00",
      free:true,price:"Free",age:"21+",description:"Six previous champions compete in three rounds of live painting. Audience members vote for the winner; paintings are auctioned with all proceeds going to the artists.",
      classificationEvidence:"Organizer's dated Eventbrite listing and matching original flyer confirm an in-person visual art competition.",
      classificationSourceUrl:source,sourceCheckedAt:"2026-12-25",
      verificationMethod:"Original organizer ticket listing and inspected event-specific flyer confirm date, room, doors, showtime, end time, free admission and age.",
      sources:[...(e.sources||[]),{name:"Paint Fight PDX organizer listing",url:source,kind:"organizer",checkedAt:"2026-12-25"}],
      ...(!e.artwork?{artwork:{url:image,sourceUrl:source,origin:"official-event-page",credit:"Paint Fight PDX via Eventbrite",usageApproved:null}}:{})};
  }
  // Exact dated organizer rechecks for the weeks of Dec 21 and Dec 28. Do not reset
  // dates on a title match, reuse evidence across performances, or overwrite
  // a newer source observation. Keep original links and identity bindings.
  const featuredRechecks = {
    "auto-the-off-beat-2026-12-21-064fe0f81f04":{
      title:"12/21 Rotting Carcass, Miss March, Crazy Ben",venue:"The Off Beat",
      startsAt:"2026-12-21T19:00:00-08:00",
      url:"https://calendar.friendsofnoise.org/shows/12-21-rotting-carcass-miss-march-crazy-ben-december-21-2026-750233",
      evidenceUrl:"https://app.opendate.io/e/12-21-rotting-carcass-miss-march-crazy-ben-december-21-2026-750233",
      doorsAt:"2026-12-21T18:30:00-08:00",price:"$15 advance / $18 at door",age:"All ages",eventFormat:"live"
    },
    "auto-mississippi-polaris-2026-12-21-fbf9abe66d9d":{
      title:"MAE.SUN 6th Annual Winter Solstice Party",venue:"Mississippi Studios",
      startsAt:"2026-12-21T20:00:00-08:00",
      url:"https://www.etix.com/ticket/p/78436853/maesun-6th-annual-winter-solstice-party-portland-mississippi-studios",
      evidenceUrl:"https://mississippistudios.com/calendar",doorsAt:"2026-12-21T19:00:00-08:00",
      age:"21+",subtitle:"With Elly",eventFormat:"live"
    },
    "auto-the-off-beat-2026-12-23-60192b76e1b8":{
      title:"12/23 Ant Kash, King E.D.O, Drew Dru, BBN Bosko, Burbya, Tai$hoku, Cask3tt Ashden Rain, Bxbymarr",venue:"The Off Beat",
      startsAt:"2026-12-23T19:00:00-08:00",
      url:"https://calendar.friendsofnoise.org/shows/12-23-ant-kash-king-e-d-o-drew-dru-bbn-bosko-burbya-tai-hoku-cask3tt-ashden-rain-bxbymarr-december-23-2026-798630",
      evidenceUrl:"https://app.opendate.io/e/12-23-ant-kash-king-e-d-o-drew-dru-bbn-bosko-burbya-tai-hoku-cask3tt-ashden-rain-bxbymarr-december-23-2026-798630",
      doorsAt:"2026-12-23T18:30:00-08:00",price:"$5 advance / $10 at door",age:"All ages",eventFormat:"live"
    },
    "auto-jack-london-revue-2026-12-23-68fcf95c01d1":{
      title:"THE THREE DS",venue:"Jack London Revue",startsAt:"2026-12-23T20:00:00-08:00",
      url:"https://www.jacklondonrevue.com/tm-event/the-three-ds/",
      evidenceUrl:"https://www.jacklondonrevue.com/tm-event/the-three-ds/",doorsAt:"2026-12-23T19:00:00-08:00",
      price:"$26.24–$206.49",age:"21+",subtitle:"Nog Harder",eventFormat:"live"
    },
    "auto-alberta-rose-theatre-2026-12-23-7e71027fff48":{
      title:"Ben Rice’s Christmas Guitar Summit",venue:"Alberta Rose Theatre",startsAt:"2026-12-23T19:30:00-08:00",
      url:"https://albertarosetheatre.com/event/ben-rices-christmas-guitar-summit/alberta-rose-theatre/portland-oregon/",
      evidenceUrl:"https://albertarosetheatre.com/event/ben-rices-christmas-guitar-summit/alberta-rose-theatre/portland-oregon/",
      doorsAt:"2026-12-23T18:30:00-08:00",age:"Minors with parent/guardian",eventFormat:"live",
      artwork:{url:"https://albertarosetheatre.com/wp-content/uploads/2026/11/ben-rices-christmas-guitar-summit.jfif",
        sourceUrl:"https://albertarosetheatre.com/event/ben-rices-christmas-guitar-summit/alberta-rose-theatre/portland-oregon/",
        origin:"official-event-page",credit:"Alberta Rose Theatre original event image",usageApproved:null}
    },
    "auto-turn-turn-turn-2026-12-26-f567046b4579":{
      title:"Marcia Bassett & St Celfer + Nowhere Flower + The Tenses",venue:"Turn! Turn! Turn!",
      startsAt:"2026-12-26T20:00:00-08:00",
      url:"https://app.opendate.io/e/marcia-bassett-st-celfer-nowhere-flower-the-tenses-december-26-2026-806257",
      evidenceUrl:"https://www.lonelygodpdx.com/events/marcia-bassett-st-celfer-nowhere-flower-the-tenses/",
      doorsAt:"2026-12-26T19:30:00-08:00",age:"21+",eventFormat:"live"
    },
    "auto-showdown-2026-12-27-39440a0612a6":{
      title:"Casual Eddie",venue:"The Showdown",startsAt:"2026-12-27T20:00:00-08:00",
      url:"https://www.showdownpdx.com/tm-event/casual-eddie-10/",
      evidenceUrl:"https://www.showdownpdx.com/tm-event/casual-eddie-10/",doorsAt:"2026-12-27T19:00:00-08:00",
      price:"$15.92",age:"21+",eventFormat:"live"
    },
    "auto-roseland-2026-12-30-e9b883896dc5":{
      title:"High On Fire",venue:"Roseland Theater",startsAt:"2026-12-30T19:50:00-08:00",
      url:"https://roselandpdx.com/event/high-on-fire/roseland-theater/portland-oregon/",
      evidenceUrl:"https://roselandpdx.com/event/high-on-fire/roseland-theater/portland-oregon/",
      doorsAt:"2026-12-30T19:00:00-08:00",age:"All ages floor · 21+ reserved balcony",subtitle:"With ZEKE",eventFormat:"live"
    },
    "auto-roseland-2026-12-31-935c7a7a8b0f":{
      title:"The Bridge City Sinners",venue:"Roseland Theater",startsAt:"2026-12-31T21:00:00-08:00",
      url:"https://roselandpdx.com/event/the-bridge-city-sinners/roseland-theater/portland-oregon/",
      evidenceUrl:"https://roselandpdx.com/event/the-bridge-city-sinners/roseland-theater/portland-oregon/",
      doorsAt:"2026-12-31T20:00:00-08:00",age:"All ages floor · 21+ reserved balcony",subtitle:"With Riley Downing and Roselit Bone",eventFormat:"live"
    },
    "auto-twilight-2027-01-03-fb229dc23d12":{
      title:"Conjurer w/ Armed for Apocalypse & Guest",venue:"Twilight Cafe and Bar",startsAt:"2027-01-03T19:30:00-08:00",
      url:"https://www.twilightcafeandbar.com/event/468546/conjurer-w-armed-for-apocalypse-guest",
      evidenceUrl:"https://www.twilightcafeandbar.com/event/468546/conjurer-w-armed-for-apocalypse-guest",
      doorsAt:"2027-01-03T19:00:00-08:00",endsAt:"2027-01-03T23:45:00-08:00",age:"All ages",eventFormat:"live"
    },
    "auto-jack-london-revue-2026-12-29-d3a54ad007e5":{
      title:"The Sean Holmes Band",venue:"Jack London Revue",startsAt:"2026-12-29T20:00:00-08:00",
      url:"https://www.jacklondonrevue.com/tm-event/the-sean-holmes-band/",
      evidenceUrl:"https://www.jacklondonrevue.com/tm-event/the-sean-holmes-band/",
      doorsAt:"2026-12-29T19:00:00-08:00",age:"21+",price:"$26.24–$206.49",eventFormat:"live"
    },
    "auto-alberta-rose-theatre-2026-12-31-30b300d0acc3":{
      title:"Glitterfox with special guests Camp Crush – New Year’s Eve",venue:"Alberta Rose Theatre",startsAt:"2026-12-31T21:00:00-08:00",
      url:"https://albertarosetheatre.com/event/glitterfox-with-special-guests-camp-crush-new-years-eve/alberta-rose-theatre/portland-oregon/",
      evidenceUrl:"https://albertarosetheatre.com/event/glitterfox-with-special-guests-camp-crush-new-years-eve/alberta-rose-theatre/portland-oregon/",
      doorsAt:"2026-12-31T20:00:00-08:00",age:"Minors with parent/guardian",eventFormat:"live"
    },
    "auto-turn-turn-turn-2026-12-31-bd7f5be03643":{
      title:"Dirt Twins + The Fur Coats + Sad Horse + RLLRBLL",venue:"Turn! Turn! Turn!",startsAt:"2026-12-31T20:00:00-08:00",
      url:"https://app.opendate.io/e/dirt-twins-the-fur-coats-sad-horse-rllrbll-december-31-2026-817030",
      evidenceUrl:"https://www.lonelygodpdx.com/events/dirt-twins-the-fur-coats-sad-horse-rllrbll/",
      doorsAt:"2026-12-31T19:30:00-08:00",age:"21+",subtitle:"Best Friends NYE Party",eventFormat:"live"
    },
    "auto-the-1905-2026-12-21-3b6a9219980a":{
      title:"Tony Glausi Quartet — 6:30 PM show",venue:"The 1905",startsAt:"2026-12-21T18:30:00-08:00",
      url:"https://the1905.turntabletickets.com/shows/13936/2026-12-21",
      evidenceUrl:"https://the1905.turntabletickets.com/shows/13936/2026-12-21",
      age:"All ages",price:"$40 · Sold out",subtitle:"Sold out"
    },
    "auto-the-1905-2026-12-21-0d582f536500":{
      title:"Tony Glausi Quartet — 8:30 PM show",venue:"The 1905",startsAt:"2026-12-21T20:30:00-08:00",
      url:"https://the1905.turntabletickets.com/shows/13936/2026-12-21",
      evidenceUrl:"https://the1905.turntabletickets.com/shows/13936/2026-12-21",
      age:"All ages",price:"$40 · Sold out",subtitle:"Sold out"
    }
  };
  function reviewedFeaturedOccurrence(e) {
    const entry=featuredRechecks[e.id],checkedAt="2026-12-21";
    if(!entry||e.sourceCheckedAt>checkedAt||e.title!==entry.title||e.venue!==entry.venue||
       e.url!==entry.url||e.startsAt!==entry.startsAt||
       e.statusReview||/cancel|postpon|reschedul|withdrawn|unconfirmed/i.test(String(e.status||e.eventStatus||"")))return e;
    const {evidenceUrl,artwork,...fields}=entry;
    const sources=(e.sources||[]).map(s=>s.url===evidenceUrl?{...s,checkedAt}:s);
    if(!sources.some(s=>s.url===evidenceUrl&&s.kind==="organizer"))
      sources.push({name:entry.venue+" — original organizer recheck",kind:"organizer",url:evidenceUrl,checkedAt});
    return {...e,...fields,startTimeKind:"show",sourceCheckedAt:checkedAt,sources,
      verificationMethod:"Reviewed original event-specific organizer listing, matching venue, date, bill and show clock",
      ...(artwork&&!e.artwork?{artwork}:{})};
  }
  // Same exact Alberta Street Pub occurrence, newly corrected original title;
  // a missing event is a separate uncertainty, never an inferred cancellation.
  function reviewedAlbertaStreet(e) {
    const checkedAt="2026-12-21",calendar="https://www.albertastreetpub.com/music";
    if(e.venue!=="Alberta Street Pub"||e.sourceCheckedAt>=checkedAt||e.statusReview||
       /cancel|postpon|reschedul|withdrawn/i.test(String(e.status||e.eventStatus||"")))return e;
    if(e.id==="auto-alberta-street-pub-2026-12-22-f6cb9aae5a00"&&e.title==="FWIW"&&
       e.startsAt==="2026-12-22T19:00:00-08:00"&&e.url==="https://www.albertastreetpub.com/music/2026/12/22/fwiw")
      return {...e,title:"Cully Crossroads",endsAt:"2026-12-22T21:00:00-08:00",sourceCheckedAt:checkedAt,
        // Previous generic artwork was attached to the prior bill; don't reuse it without evidence.
        artwork:undefined,verificationMethod:"Original current venue calendar and unchanged event permalink confirm the revised title and listed time; genre and format still unconfirmed.",
        sources:[...(e.sources||[]).map(s=>s.url===e.url?{...s,checkedAt}:s),
          {name:"Alberta Street Pub current calendar",url:calendar,kind:"organizer",checkedAt}]};
    if(e.id==="auto-alberta-street-pub-2026-12-21-e62c07123865"&&e.title==="GOOD IN THE HOOD"&&
       e.startsAt==="2026-12-21T19:00:00-08:00"&&e.url==="https://www.albertastreetpub.com/music/2026/12/21/good-in-the-hood")
      return {...e,statusReview:"Status unconfirmed — this listing is absent from the venue’s current calendar and the earlier event page could not be reopened. Check with the venue before making plans.",
        sources:[...(e.sources||[]),{name:"Alberta Street Pub current calendar",url:calendar,kind:"organizer",checkedAt}]};
    return e;
  }
  // The current promoter ticket explicitly confirms the event and 8 PM doors.
  // The earlier flyer and ticket disagree on showtime, so display only the
  // agreed doors clock. Do not clear unrelated status holds or newer evidence.
  function reviewedCoffinNYE(e) {
    const checkedAt="2026-12-22";
    const priorClockHold="Showtime discrepancy: original flyer says 8:30 PM; ticket page says 9 PM. Confirm with venue.";
    if(!coffinNYEIdentity(e)||e.sourceCheckedAt>checkedAt||
       e.startsAt!=="2026-12-31T21:00:00-08:00"||e.doorsAt!=="2026-12-31T20:00:00-08:00"||
       e.statusReview!==priorClockHold||
       /cancel|postpon|reschedul|withdrawn|unconfirmed/i.test(String(e.status||e.eventStatus||"")))return e;
    return {...e,startsAt:e.doorsAt,startTimeKind:"doors",statusReview:undefined,
      sourceCheckedAt:checkedAt,subtitle:"Advance tickets sold out · confirm door availability",
      price:"Advance sold out · check with venue for door availability",
      description:"Altar De Fey and Deathcharge, plus DJ Crankenstein in the crypt and DJs Tobias and Queen Amygdala on the main level. Doors 8 PM. The current original ticket page lists a 9 PM show; the earlier flyer lists 8:30 PM. Confirm performance time and door admission with the venue; advance tickets are sold out.",
      verificationMethod:"Rechecked the venue's official, event-specific VenuePilot ticket listing; date, venue and roster match, doors agree with prior flyer. Show clock remains disputed, so only doors are displayed. Advance ticket inventory explicitly sold out.",
      sources:[...(e.sources||[]),{name:"The Coffin Club — current official event ticket listing",url:coffinNYEUrl,kind:"organizer",checkedAt}]};
  }
  // Exact reviewed holiday holds: older recurring entries are absent from the
  // current official calendar (rechecked Dec 25). Preserve original evidence
  // and the confirmed replacement; never infer cancellation or hold new dates.
  function stardayChristmasHold(e) {
    const held = {
      "auto-starday-tavern-2026-12-24-b6b74622aeef": {title:"Deer Lodge",startsAt:"2026-12-24T17:30:00-08:00",url:"https://www.google.com/calendar/event?eid=NG8wMG9vODU5ZTdyZzg2YWJyamZkZHFtbWJfMjAyNjEyMjVUMDEzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn"},
      "auto-starday-tavern-2026-12-27-0268457e9af4": {title:"El Sobrente & The Remainders",startsAt:"2026-12-27T17:30:00-08:00",url:"https://www.google.com/calendar/event?eid=NWsybnNzaTQya2gzcDEzcjF2MXZzNjIzMWVfMjAyNjEyMjhUMDEzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn"},
      "auto-starday-tavern-2026-12-27-7be0fb74805a": {title:"Stankaroke",startsAt:"2026-12-27T21:00:00-08:00",url:"https://www.google.com/calendar/event?eid=N2ZvN2kxZWloN3ZtaW5tZjdkMm80YTF0dWhfMjAyNjEyMjhUMDUwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn"}
    }[e.id];
    return !!held && e.title===held.title && e.venue==="Starday Tavern" &&
      e.startsAt===held.startsAt && e.url===held.url &&
      e.sourceCheckedAt==="2026-10-24" &&
      e.statusReview==="Status unconfirmed — this earlier listing is absent from Starday’s current published calendar checked December 21. Check with the venue before making plans.";
  }
  // Recheck only the exact stale, dated Showdown ticket occurrence; never override newer or held source evidence.
  function reviewedShowdownSquareDance(e) {
    const checkedAt="2026-12-27";
    const url="https://www.showdownpdx.com/tm-event/square-dancing-with-caller-jane-palmieri-and-alexander-munoz-with-forty-drop-few-karaoke-930/";
    if(e.id!=="auto-showdown-2026-12-28-49fc93edf7ad"||
       e.title!=="Square Dancing with Caller Jane Palmieri and Alexander Muñoz with Forty Drop Few/Karaoke @ 9:30"||
       e.venue!=="The Showdown"||e.url!==url||e.startsAt!=="2026-12-28T19:00:00-08:00"||
       e.sourceCheckedAt>checkedAt||e.statusReview||
       /cancel|postpon|reschedul|withdrawn|unconfirmed/i.test([e.status,e.eventStatus].join(" ")))return e;
    return {...e,title:"Square Dancing with Caller Jane Palmieri and the Multnomah Log Rollers",category:"Music",
      subtitle:"Live band and square dancing",tags:["Live music","Square dancing"],eventFormat:"live",
      startTimeKind:"show",doorsAt:"2026-12-28T18:00:00-08:00",age:"21+",price:"$15.92",free:false,
      description:"Pickathon presents live square dancing with caller Jane Palmieri and the Multnomah Log Rollers. Lessons are taught; all skill levels welcome. Doors 6 PM, show 7 PM.",
      classificationEvidence:"The dated original venue ticket page lists a live band, caller and updated lineup.",
      classificationSourceUrl:url,sourceCheckedAt:checkedAt,
      verificationMethod:"Original Showdown listing and authorized ticket-event reference confirm revised title, same date, room, show clock, doors, age and displayed ticket price.",
      sources:(e.sources||[]).map(s=>s.url===url?{...s,checkedAt}:s)};
  }
  // The organizer-submitted event page now publishes the exact original
  // New Years Brawl flyer. Reference its published responsive image only;
  // preserve unknown usage rights and do not replace or revive held art.
  function reviewedKentonNYE(e) {
    if(!kentonNYEIdentity(e)||e.artwork||e.sourceCheckedAt>"2026-12-28"||e.statusReview||
       /cancel|postpon|reschedul|withdrawn|unconfirmed/i.test([e.status,e.eventStatus].join(" "))||
       !(e.sources||[]).some(s=>s.kind==="organizer"&&s.url===kentonNYEUrl))return e;
    return {...e,artwork:{
      url:"https://res.cloudinary.com/dragonspell/w_680,h_680,c_fill,g_auto,dpr_auto,fl_progressive:steep/event-images/s3.cruncho.co/eventmanager-assets/public/eu-west-1:ced5e211-a7fb-c86e-1409-a7242c830868/w-1170h-1170-73f134-img2441.jpeg",
      sourceUrl:kentonNYEUrl,origin:"official-event-page",
      credit:"New Years Brawl organizer flyer via Travel Portland",usageApproved:null
    }};
  }
  // Dated source rechecks: exact occurrence and original organizer only.
  // Never replace newer source data, re-time a changed event, or clear a hold.
  const reviewedPriorityDetails = {
  "auto-the-1905-2027-01-02-31c74a49ead7": {
    "title": "Greg Goebel Trio — 8:30 PM show",
    "venue": "The 1905",
    "url": "https://the1905.turntabletickets.com/shows/13895/2027-01-02",
    "startsAt": "2027-01-02T20:30:00-08:00",
    "evidenceUrl": "https://the1905.turntabletickets.com/",
    "fields": {
      "category": "Music",
      "eventFormat": "live",
      "startTimeKind": "show",
      "tags": [
        "Source-listed Music",
        "Source-mentioned Jazz",
        "Source-confirmed show time",
        "Live music"
      ],
      "price": "$25 · listed sold out as of Dec 28",
      "free": false,
      "age": "All ages",
      "sourcePerformers": [
        {
          "name": "Greg Goebel",
          "urls": []
        },
        {
          "name": "Garrett Baxter",
          "urls": []
        },
        {
          "name": "Michael Raynor",
          "urls": []
        }
      ],
      "description": "Live jazz trio with Greg Goebel (piano), Garrett Baxter (bass), and Michael Raynor (drums).",
      "classificationEvidence": "Original venue calendar confirms exact live jazz roster and show clock."
    },
    "note": "Official dated venue calendar confirms two distinct show times, $25 all ages, and sold-out listing as of Dec 28."
  },
  "auto-the-1905-2027-01-02-97b10779c88c": {
    "title": "Greg Goebel Trio — 6:30 PM show",
    "venue": "The 1905",
    "url": "https://the1905.turntabletickets.com/shows/13895/2027-01-02",
    "startsAt": "2027-01-02T18:30:00-08:00",
    "evidenceUrl": "https://the1905.turntabletickets.com/",
    "fields": {
      "category": "Music",
      "eventFormat": "live",
      "startTimeKind": "show",
      "tags": [
        "Source-listed Music",
        "Source-mentioned Jazz",
        "Source-confirmed show time",
        "Live music"
      ],
      "price": "$25 · listed sold out as of Dec 28",
      "free": false,
      "age": "All ages",
      "sourcePerformers": [
        {
          "name": "Greg Goebel",
          "urls": []
        },
        {
          "name": "Garrett Baxter",
          "urls": []
        },
        {
          "name": "Michael Raynor",
          "urls": []
        }
      ],
      "description": "Live jazz trio with Greg Goebel (piano), Garrett Baxter (bass), and Michael Raynor (drums).",
      "classificationEvidence": "Original venue calendar confirms exact live jazz roster and show clock."
    },
    "note": "Official dated venue calendar confirms two distinct show times, $25 all ages, and sold-out listing as of Dec 28."
  },
    "auto-alberta-street-pub-2026-12-28-554f35eaa422": {
      "title": "OLD FRIENDS TOUR - JUNKYARD AMY LEE // MARAY FUEGO // DANTÉ MANALO",
      "venue": "Alberta Street Pub",
      "url": "https://www.albertastreetpub.com/music/2026/12/28/old-friends-tour-junkyard-amy-lee-maray-fuego-dant-manalo",
      "startsAt": "2026-12-28T19:00:00-08:00",
      "evidenceUrl": "https://www.albertastreetpub.com/music/2026/12/28/old-friends-tour-junkyard-amy-lee-maray-fuego-dant-manalo",
      "fields": {
        "category": "Music",
        "eventFormat": "live",
        "tags": ["Live music", "Time needs confirmation"],
        "price": "$10 at the door",
        "free": false,
        "endsAt": "2026-12-28T22:00:00-08:00",
        "description": "Old Friends Tour with Junkyard Amy Lee, Maray Fuego and Danté Manalo. The original venue lists 7–10 PM and a $10 cover at the door; performance start not separately confirmed."
      },
      "note": "Original dated venue lists admission and listed time."
    },
    "laurelthirst-public-house-the-walkaways-2026-12-29": {
      "title": "The Walkaways",
      "venue": "Laurelthirst Public House",
      "url": "https://laurelthirst.com/events/the-walkaways-extended/",
      "startsAt": "2026-12-29T18:00:00-08:00",
      "evidenceUrl": "https://laurelthirst.com/events/the-walkaways-extended/",
      "fields": {
        "description": "Portland Phish covers group The Walkaways plays an extended free set from 6–9 PM.",
        "endsAt": "2026-12-29T21:00:00-08:00"
      },
      "note": "Original dated venue event describes the cover group, free admission and listed time."
    },
    "auto-the-off-beat-2026-12-28-31b67e5831df": {
      "title": "The Saratoga St. Band, Dovetail, Ona",
      "venue": "The Off Beat",
      "url": "https://calendar.friendsofnoise.org/shows/the-saratoga-st-band-dovetail-ona-december-28-2026-805751",
      "startsAt": "2026-12-28T19:00:00-08:00",
      "evidenceUrl": "https://app.opendate.io/e/the-saratoga-st-band-dovetail-ona-december-28-2026-805751",
      "fields": {
        "eventFormat": "live",
        "tags": ["Source-listed Music", "Source-listed live music", "Source-confirmed show time"],
        "price": "$8 advance / $12 door",
        "free": false,
        "description": "The Saratoga St. Band, Dovetail and Ona at The Off Beat. Doors 6:30 PM, show 7 PM; all ages. Advertised admission $8 advance / $12 door, additional fees may apply."
      },
      "note": "Original matching dated public ticket confirms performers, advertised cover, age and separate show/doors times."
    },
    "auto-turn-turn-turn-2026-12-29-ff81229b5917": {
      "title": "Xmas Recital Featuring Jerry Xmas + Black Santa + Holly Jolly + The Little Drummer Boy + Sibster Winter",
      "venue": "Turn! Turn! Turn!",
      "url": "https://app.opendate.io/e/xmas-recital-featuring-jerry-xmas-black-santa-holly-jolly-the-little-drummer-boy-sibster-winter-december-29-2026-820190",
      "startsAt": "2026-12-29T20:00:00-08:00",
      "evidenceUrl": "https://www.lonelygodpdx.com/events/xmas-recital-featuring-jerry-xmas-black-santa-holly-jolly-the-little-drummer-boy-sibster-winter/",
      "fields": {
        "startTimeKind": "show",
        "tags": ["Source-listed Music", "Format needs confirmation", "Source-confirmed show time"],
        "doorsAt": "2026-12-29T19:30:00-08:00",
        "age": "21+",
        "sourcePerformers": [
          {
            "name": "Jerry Xmas",
            "urls": []
          },
          {
            "name": "Black Santa",
            "urls": []
          },
          {
            "name": "Holly Jolly",
            "urls": []
          },
          {
            "name": "The Little Drummer Boy",
            "urls": []
          },
          {
            "name": "Sibster Winter",
            "urls": []
          }
        ],
        "description": "Lonely God presents Xmas Recital, featuring Jerry Xmas, Black Santa, Holly Jolly, The Little Drummer Boy and Sibster Winter. Doors 7:30 PM, show 8 PM; 21+."
      },
      "note": "Original promoter event detail links the exact ticket and explicitly lists doors, show, age and billing."
    },
    "review-goodfoot-2026-12-31-57f583d34a1b": {
      "title": "New Year’s Eve with the Soul Stew DJs (upstairs)",
      "venue": "The Goodfoot",
      "url": "https://thegoodfoot.com/events/new-yaers-eve-with-the-soul-stew-djs-upstairs-pub-9pm-doors/",
      "startsAt": "2026-12-31T21:00:00-08:00",
      "evidenceUrl": "https://thegoodfoot.com/events/",
      "fields": {
        "price": "Advance sold out · tickets available at the door per venue",
        "free": false,
        "description": "Separate upstairs NYE DJ party: Aquaman, Brad Vachal and guest Soul Mechanic; funk, soul, disco and breakbeats. Doors 9 PM. The venue reports advance tickets sold out; tickets will be available at the door."
      },
      "note": "Original venue calendar marks advance inventory sold out with door admission available; do not mark the event sold out."
    },
    "review-goodfoot-2026-12-31-773ccbf27291": {
      "title": "New Year’s Eve with Yak Attack (downstairs)",
      "venue": "The Goodfoot",
      "url": "https://thegoodfoot.com/events/new-years-eve-with-yak-attack-downstairs-9pm-doors/",
      "startsAt": "2026-12-31T21:00:00-08:00",
      "evidenceUrl": "https://thegoodfoot.com/events/",
      "fields": {
        "price": "$30 · check advance availability; door tickets per venue",
        "free": false,
        "description": "Separate downstairs NYE live electronic bill: Yak Attack blends jungle, house, drum and bass and funk. Doors 9 PM. The venue calendar says advance tickets are sold out, while the event detail says limited advance tickets remain. Both say tickets are available at the downstairs door starting at 9 PM."
      },
      "note": "Original calendar and exact event detail disagree on advance availability; both explicitly confirm downstairs door admission. Preserve the advertised $30 and avoid asserting a sellout."
    }
  };
  function reviewPriorityDetails(e) {
    const r=reviewedPriorityDetails[e.id], checkedAt="2026-12-28";
    if(!r||r.title!==e.title||r.venue!==e.venue||r.url!==e.url||r.startsAt!==e.startsAt||
       !e.sourceCheckedAt||e.sourceCheckedAt>=checkedAt||e.statusReview||
       /cancel|postpon|reschedul|withdrawn|unconfirmed/i.test([e.status,e.eventStatus].join(" "))||
       !(e.sources||[]).some(s=>s.kind==="organizer"&&s.url===e.url)||
       (e.sources||[]).some(s=>s.kind==="organizer"&&s.checkedAt>=checkedAt)||
       (r.fields.doorsAt&&e.doorsAt&&r.fields.doorsAt!==e.doorsAt)||
       (r.fields.endsAt&&e.endsAt&&r.fields.endsAt!==e.endsAt)||
       (r.fields.sourcePerformers&&e.sourcePerformers?.length&&
        JSON.stringify(r.fields.sourcePerformers)!==JSON.stringify(e.sourcePerformers)))return e;
    const sources=(e.sources||[]).map(s=>s.kind==="organizer"&&s.url===r.evidenceUrl?{...s,checkedAt}:s);
    if(!sources.some(s=>s.kind==="organizer"&&s.url===r.evidenceUrl))
      sources.push({name:e.venue+" — original event recheck",kind:"organizer",url:r.evidenceUrl,checkedAt});
    return {...e,...r.fields,sourceCheckedAt:checkedAt,verificationMethod:r.note,sources};
  }
  function prepare(records) {
    const hasDestination = records.some(e => e.id === frost);
    const sagalNew = sagalDestination(records);
    const prepared = records.filter(e => !stardayChristmasHold(e) && (e.id !== formerFrost || !hasDestination) && (!sagalOriginal(e) || !sagalNew)).map(e => {
      if (!notes[e.id]) return e;
      const sources = (e.sources || []).map(s => s.url === e.url ? {...s, checkedAt: notes[e.id].sourceCheckedAt} : s);
      if (e.id === frost) sources.push({name: "Wonder Ballroom move notice", url: wonderNotice, kind: "organizer", checkedAt: "2026-12-06"});
      return {...e, ...notes[e.id], sources};
    }).map(reviewedBlackWater).map(reviewedNasalrod).map(reviewedYob).map(reviewedHighWaterArtwork).map(reviewedPaintFight).map(reviewedFeaturedOccurrence).map(reviewedCoffinNYE).map(reviewedAlbertaStreet).map(reviewedShowdownSquareDance).map(reviewedKentonNYE).map(reviewPriorityDetails).map(listingTags.apply).map(currentLineup).map(statusNote);
    const index = recordingIndex(prepared);
    return prepared.map(e => {
      const {lineup} = listeningEvidence(e,index);
      return lineup.length ? {...e, musicLineup: lineup} : e;
    });
  }
  function resolveId(id, records) {
    if (id === sagal && sagalDestination(records)) return sagalDestination(records).id;
    return id === formerFrost && records.some(e => e.id === frost) ? frost : id;
  }
  const program = {prepare, resolveId, selectFeatured, featuredFailures, featureTier:tier, featureVenue, featureOverride, priorityArtists, weekBounds, venues, listeningEvidence, playerType, isMusicEvent, listingDestination};
  if (typeof module !== "undefined" && module.exports) module.exports = program;
  else window.SHOWS_PROGRAM = program;
})();

