(() => {
  "use strict";
  const zone = "America/Los_Angeles";
  const program = window.SHOWS_PROGRAM;
  const records = window.SHOWS_EVENTS || [];
  const events = (program ? program.prepare(records) : records).slice().sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const $ = (id) => document.getElementById(id);
  // Keep focused controls and venue jumps below the header as its rows wrap.
  if (window.ResizeObserver) {
    const masthead = document.querySelector(".handbill-masthead");
    new ResizeObserver(() => {
      document.documentElement.style.setProperty("--masthead-height", masthead.offsetHeight + "px");
    }).observe(masthead);
  }
  const dateLong = new Intl.DateTimeFormat("en-US", {timeZone: zone, weekday: "long", month: "long", day: "numeric"});
  const dateShort = new Intl.DateTimeFormat("en-US", {timeZone: zone, month: "short", day: "numeric"});
  const dateDisplayFormat = new Intl.DateTimeFormat("en-US", {timeZone: "UTC", month: "short", day: "numeric", year: "numeric"});
  const weekdayFormat = new Intl.DateTimeFormat("en-US", {timeZone: zone, weekday: "long"});
  const timeFormat = new Intl.DateTimeFormat("en-US", {timeZone: zone, hour: "numeric", minute: "2-digit"});
  const dayFormat = new Intl.DateTimeFormat("en-US", {timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit"});
  const state = {view: "dates", start: ymdDate(new Date()), month: ymdDate(new Date()).slice(0,7), search: "", neighborhood: "", eventType: "", styles: new Set(), onlyFree: false, onlySaved: false, limit: 60};
  const today = state.start;
  const params = new URL(location.href).searchParams;
  const initialDate = params.get("date");
  if (/^\d{4}-\d{2}-\d{2}$/.test(initialDate) && Number.isFinite(Date.parse(initialDate)) &&
      new Date(initialDate).toISOString().slice(0,10) === initialDate) {
    state.start = initialDate;
    state.month = initialDate.slice(0,7);
  }
  if (params.get("view") === "places") state.view = "places";
  let venueKey = state.view === "places" ? params.get("venue") : null;
  let searchOpen = false;
  let filterPanelOpen = false;
  const savedKey = "shows-saved-v1";
  const track = (name, params = {}) => (window.showsAnalytics ?? window.portfolioAnalytics)?.track?.(name, {project:"shows", ...params});
  let saved = new Set();
  try { saved = new Set(JSON.parse(localStorage.getItem(savedKey) || "[]").map(id => program ? program.resolveId(id, events) : id)); } catch (_) {}
  // All source-listed events are discoverable regardless of category or genre.
  // Routine farmers markets are an explicit editorial exclusion, not a classification
  // uncertainty. Venue-closure notices are not events, even if mistagged as Music.
  const eligible = events.filter(window.SHOWS_TAGS.eligible);
  const eventDays = new Map(events.map(e => [e, ymdDate(new Date(e.startsAt))]));
  const neighborhoods = [...new Set(eligible.map(e => e.neighborhood).filter(Boolean))].sort();
  // Match the canonical SHOWS taxonomy, including genres that have no listings yet.
  const supportedStyles = ["Jazz","Blues","Hip-hop & rap","R&B & soul","Funk & disco",
    "Folk & bluegrass","Country","Americana","Electronic & dance","Reggae & ska",
    "Global & traditional","Classical & chamber","Indie & alternative","Pop"];
  const styles = [...new Set([...supportedStyles,...eligible.flatMap(e => e.musicStyles || [])])].sort();
  // Keep common choices visible while leaving the complete taxonomy available.
  // Unclassified music is still visible whenever no style filters are active.
  function countStyles(items) {
    const counts = new Map();
    for (const event of items) {
      for (const style of event.musicStyles || []) counts.set(style, (counts.get(style) || 0) + 1);
    }
    return counts;
  }
  const styleCounts = countStyles(eligible.filter(e => ymd(e) >= state.start));
  styles.sort((a,b) => (styleCounts.get(b) || 0)-(styleCounts.get(a) || 0) || a.localeCompare(b));
  const styleButtons = [];
  let stylesExpanded = false;
  function updateStyleChips(counts) {
    for (let i=0;i<styleButtons.length;i++) {
      const {name,chip,glyph,label} = styleButtons[i];
      if (counts) label.textContent = name + " (" + (counts.get(name) || 0) + ")";
      const chosen = state.styles.has(name);
      chip.hidden = !stylesExpanded && i>=12 && !chosen;
      chip.setAttribute("aria-pressed",String(chosen));
      glyph.textContent = chosen ? "✓" : "+";
    }
    $("styleCount").textContent = state.styles.size ? state.styles.size+" selected" : "All styles";
    $("showStyles").hidden = styles.length<=12;
    $("showStyles").setAttribute("aria-expanded",String(stylesExpanded));
    $("showStyles").textContent = stylesExpanded ? "Show fewer styles ↑" : "Browse all "+styles.length+" styles ↓";
  }
  function ymdDate(date) {
    const parts = dayFormat.formatToParts(date);
    const part = t => parts.find(p => p.type === t).value;
    return part("year") + "-" + part("month") + "-" + part("day");
  }
  function ymd(e) { return eventDays.get(e); }
  function esc(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
  function inSearch(e) {
    if (!state.search) return true;
    return [e.title, e.subtitle, e.category, e.venue, e.movedFrom, e.neighborhood, e.description, ...(e.tags || []), ...(e.eventTypes || []), e.tagReview?.basis, ...(e.musicStyles || [])].join(" ").toLowerCase().includes(state.search);
  }
  function matchingContext() {
    return eligible.filter(e =>
      (state.view === "month" ? ymd(e).slice(0,7) === state.month : ymd(e) >= state.start) &&
      inSearch(e) &&
      (state.view !== "places" || !venueKey || placeInfo(e.venue).key === venueKey) &&
      (!state.eventType || (e.eventTypes || []).includes(state.eventType)) &&
      (!state.neighborhood || state.neighborhood === e.neighborhood) &&
      (!state.onlyFree || e.free === true) &&
      (!state.onlySaved || saved.has(e.id)));
  }
  function filtered(items = matchingContext()) {
    return state.styles.size ? items.filter(e => (e.musicStyles || []).some(name => state.styles.has(name))) : items;
  }
  function changeMonth(delta) {
    const [year,month] = state.month.split("-").map(Number);
    state.month = new Date(Date.UTC(year,month-1+delta,1)).toISOString().slice(0,7);
    render();
  }
  function renderMonth(items) {
    const [year,month] = state.month.split("-").map(Number);
    const first = new Date(Date.UTC(year,month-1,1));
    const offset = first.getUTCDay();
    const days = new Date(Date.UTC(year,month,0)).getUTCDate();
    const grouped = new Map();
    for (const e of items) {
      const day = ymd(e);
      if (!grouped.has(day)) grouped.set(day, []);
      grouped.get(day).push(e);
    }
    // Calendar shows a few actual event names on roomy desktops; smaller
    // screens retain the existing compact dates/counts without horizontal scroll.
    // Each preview is a separate button (no nested interactive controls).
    let html = '<p class="shows-month-help">Select a date for its full list, or choose an event preview to see details.</p><div class="shows-month-grid">';
    for (const name of ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]) html += '<span class="shows-weekday">'+name+'</span>';
    for (let i=0;i<offset;i++) html += '<span class="shows-month-blank" aria-hidden="true"></span>';
    for (let n=1;n<=days;n++) {
      const day = state.month+'-'+String(n).padStart(2,"0");
      const list = grouped.get(day)||[];
      const label = dateLong.format(new Date(day+'T12:00:00Z'));
      const count = list.length;
      html += '<div class="shows-month-date'+(day===today?' shows-month-today':'')+'">'+
        '<button type="button" class="shows-month-day" data-day="'+day+'">'+
        '<span class="shows-date-number">'+n+'</span>'+
        (count?'<span class="shows-date-count">'+count+' <span class="sr-only">events</span></span>':'')+
        '<span class="sr-only"> · '+esc(label)+'. Open full day.</span></button>';
      if (count) {
        html += '<div class="shows-month-previews">';
        for (const e of list.slice(0,3)) {
          const time = e.startTimeKind==="date-only"?"Time TBA":
            (e.startTimeKind==="doors"?"Doors ":"")+timeFormat.format(new Date(e.startsAt));
          html += '<button type="button" class="shows-month-event" data-event="'+esc(e.id)+
            '">'+
            '<span class="shows-month-event-time">'+esc(time)+'</span>'+
            '<span class="shows-month-event-title">'+esc(e.title)+'</span>'+
            '<span class="shows-month-event-venue">'+esc(e.venue)+'</span>'+
            '<span class="sr-only">. Open event details.</span></button>';
        }
        html += '</div>';
        if(count>3) html += '<span class="shows-month-more">+'+(count-3)+' more · open day</span>';
      }
      html += '</div>';
    }
    return html+'</div>';
  }
  function clock(e) {
    if (e.startTimeKind === "date-only") return "Time TBA";
    const kind = timeLabel(e);
    return kind + " " + timeFormat.format(new Date(e.startsAt));
  }
  function timeLabel(e) {
    return e.startTimeKind === "doors" ? "Doors" : e.startTimeKind === "show" ? "Show" : "Listed time";
  }
  function art(e, detail) {
    if (!approvedPlaceArt(e)) return "";
    return '<span aria-hidden="true" class="' + (detail ? "preview-detail-art" : "preview-art") + '">' +
      '<img alt="" loading="' + (detail ? "eager" : "lazy") + '" decoding="async" referrerpolicy="strict-origin-when-cross-origin" src="' +
      esc(e.artwork.url) + '"></span>';
  }
  function card(e, frequency) {
    const price = /\$|^free\b|^donation/i.test(e.price || "") ? e.price : "";
    const age = /\d+\+|all ages/i.test(e.age || "") ? e.age : "";
    const detail = e.accessibility || [price,age].filter(Boolean).join(" · ") || (e.musicStyles || []).slice(0,2).join(" / ");
    const time = e.startTimeKind === "date-only" ? "Time TBA" : timeFormat.format(new Date(e.startsAt));
    return '<button type="button" class="preview-event" data-event="' + esc(e.id) + '">' +
      '<span class="bill-clock">' + esc(time) + '</span>' +
      '<span class="preview-event-text"><span class="preview-event-title">' + esc(e.title) + '</span>' +
      (e.movedFrom ? '<strong class="bill-notice">Moved to '+esc(e.venue)+'</strong>' : "") +
      (e.statusReview ? '<strong class="bill-notice">'+esc(e.statusReview)+'</strong>' : "") +
      '<span class="preview-meta">'+esc(e.movedFrom ? "Formerly "+e.movedFrom : e.venue)+(e.startTimeKind === "date-only" ? "" : " · "+timeLabel(e))+(frequency ? ' · <span class="bill-frequency">'+esc(frequency)+'</span>' : "")+'</span>' +
      (detail ? '<span class="bill-note">'+esc(detail)+'</span>' : "") + '</span>' + art(e, false) +
      '<span class="bill-arrow"><span class="sr-only">View details</span><span aria-hidden="true">→</span></span></button>';
  }
  let featuredOffset=0,featuredCurrent="",featuredVisit=0;
  try {
    const key="shows-feature-visit-v1";
    featuredVisit=Number(localStorage.getItem(key)||0)%100000;
    localStorage.setItem(key,String(featuredVisit+1));
  }catch(_){}
  function weeklyFeature(items) {
    const allowed=new Set(items.map(e=>e.id));
    const shortlist=(program?.selectFeatured?.(eligible,new Date())||[]).filter(e=>allowed.has(e.id));
    if(!shortlist.length)return "";
    const existing=shortlist.findIndex(e=>e.id===featuredCurrent);
    featuredOffset=existing>=0?existing:featuredVisit%shortlist.length;
    featuredCurrent=shortlist[featuredOffset].id;
    return '<section class="weekly-bill" aria-label="On the bill this week">'+
      '<div class="feature-top"><h2>On the bill this week</h2><span class="feature-counter" aria-live="polite">'+(featuredOffset+1)+' / '+shortlist.length+'</span></div>'+
      '<div class="feature-deck" role="group" aria-label="Featured shows">'+
      shortlist.map((e,i)=>'<button type="button" class="feature-slide" data-feature-index="'+i+'" data-event="'+esc(e.id)+'">'+
      '<span class="feature-art-wrap"><img class="feature-art" src="'+esc(e.artwork.url)+'" alt="" loading="lazy" decoding="async" referrerpolicy="strict-origin-when-cross-origin"></span>'+
      '<span class="feature-copy"><span class="feature-genre">'+esc((e.musicStyles||[]).join(" / "))+'</span><strong>'+esc(e.title).replaceAll(' / ', '&nbsp;/ ')+'</strong>'+
      '<span class="feature-facts">'+esc(dateShort.format(new Date(e.startsAt)))+' · '+esc(e.venue)+' · '+esc(clock(e))+(e.age?' · '+esc(e.age):'')+'</span>'+
      '<span class="feature-link">Event details →</span></span></button>').join("")+'</div>'+
      (shortlist.length>1?'<div class="feature-controls"><button type="button" data-feature-step="-1" aria-label="Previous featured show">←</button>'+
      '<span>Browse featured shows</span><button type="button" data-feature-step="1" aria-label="Next featured show">→</button></div>':'')+'</section>';
  }
  function syncFeaturedDeck() {
    const deck=$("results").querySelector?.(".feature-deck");
    if(!deck?.querySelectorAll)return;
    const slides=[...deck.querySelectorAll(".feature-slide")];
    if(!slides.length)return;
    function update(index){
      featuredOffset=Math.max(0,Math.min(slides.length-1,index));
      featuredCurrent=slides[featuredOffset].dataset.event;
      slides.forEach((slide,i)=>{slide.tabIndex=i===featuredOffset?0:-1;});
      deck.closest(".weekly-bill").querySelector(".feature-counter").textContent=(featuredOffset+1)+" / "+slides.length;
    }
    function go(index){update((index+slides.length)%slides.length);deck.scrollLeft=slides[featuredOffset].offsetLeft;}
    go(featuredOffset);
    deck.addEventListener("scroll",()=>{
      let i=0,best=Infinity;
      slides.forEach((s,n)=>{const d=Math.abs(s.offsetLeft-deck.scrollLeft);if(d<best){i=n;best=d;}});
      if(i!==featuredOffset)update(i);
    },{passive:true});
    deck.addEventListener("keydown",event=>{
      if(event.key!=="ArrowLeft"&&event.key!=="ArrowRight")return;
      event.preventDefault();
      go(featuredOffset+(event.key==="ArrowRight"?1:-1));
      slides[featuredOffset].focus({preventScroll:true});
    });
    deck.closest(".weekly-bill").querySelectorAll("[data-feature-step]").forEach(b=>b.addEventListener("click",()=>go(featuredOffset+Number(b.dataset.featureStep))));
    deck.querySelectorAll("img").forEach(img=>img.addEventListener("error",()=>{img.closest(".feature-art-wrap").hidden=true;}));
  }
  function emptyListings(title) {
    if (state.onlySaved) {
      return '<div class="preview-empty"><h3>'+(saved.size ? "No saved events in this view." : "No saved events yet.")+'</h3><p>'+
        (saved.size ? "Try another date or change your filters." : "Open a listing and choose Save to keep it on this device.")+
        '</p><button type="button" data-leave-saved>Browse listings</button></div>';
    }
    return '<div class="preview-empty"><h3>'+title+'</h3><p>Try another date or change your search and filters.</p></div>';
  }
  function renderDates(items) {
    const visible = items.slice(0, state.limit);
    const groups = new Map();
    for (const e of visible) {
      const day = ymd(e);
      if (!groups.has(day)) groups.set(day, []);
      groups.get(day).push(e);
    }
    let html = "";
    if (state.start === today && !groups.has(today) && groups.size > 0) {
      if (activeFilterLabels().length) html += '<div class="preview-empty"><h3>No matches today.</h3><p>Upcoming matches are listed below.</p></div>';
      else html += '<div class="preview-empty"><h3>Nothing listed today yet.</h3><p>Keep scrolling for upcoming events. Coverage is still growing at several venues.</p></div>';
    }
    let feature = weeklyFeature(items);
    const totals = new Map();
    for (const e of items) { const day = ymd(e); totals.set(day,(totals.get(day) || 0)+1); }
    for (const [day, list] of groups) {
      const date = new Date(list[0].startsAt);
      const weekday = weekdayFormat.format(date);
      const count = totals.get(day);
      const rows = list.map(event=>card(event, timelineRecurrence.get(event.id)));
      if (feature) rows.splice(Math.min(2, rows.length),0,feature);
      html += '<section class="preview-day'+(feature ? ' with-feature' : '')+'"><div class="handbill-list" style="--listing-rows:'+ (list.length+1) +'">'+
        '<header class="preview-day-heading"><h2>'+esc(weekday)+'<small>'+esc(dateDisplayFormat.format(new Date(day+"T12:00:00Z")))+'</small></h2>'+
        '<span>'+(day === today ? 'Today · ' : '')+count+' listing'+(count===1?'':'s')+'</span></header>'+
        rows.join("")+'</div></section>';
      feature = "";
    }
    return html || emptyListings("No listings found.");
  }
  function mapLink(address) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address); }

// Places use the canonical venue identities from the public registry snapshot.
// Unknown event locations remain discoverable by their source-listed name.
  const placeDirectory = Array.isArray(window.SHOWS_PLACES) ? window.SHOWS_PLACES : [];
  function normalizePlace(value) {
    return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
  }
  const placeIndex = new Map();
  for (const venue of placeDirectory) {
    for (const name of [venue.name, ...(venue.aliases || [])]) {
      const key = normalizePlace(name);
      if (key && !placeIndex.has(key)) placeIndex.set(key,venue);
    }
  }
  const expandedPlaces = new Set();
  function placeInfo(venue) {
    const match = placeIndex.get(normalizePlace(venue));
    return {key: match ? "venue-"+match.id : "unlisted-"+normalizePlace(venue),
      name:match ? match.name : venue, calendarUrl:match?.calendarUrl || "", profile:program?.venues[match?.id]};
  }
  function placeGroups(items) {
    const groups = new Map();
    for (const event of items) {
      const info = placeInfo(event.venue);
      if (!groups.has(info.key)) groups.set(info.key,{...info,events:[]});
      groups.get(info.key).events.push(event);
    }
    return [...groups.values()].sort((a,b)=>a.name.localeCompare(b.name));
  }
  // Build once from the complete canonical calendar, not the current date,
  // filtered results or the first page. No new occurrences are synthesized.
  const timelineRecurrence = new Map();
  for (const place of placeGroups(eligible)) {
    const {programs} = recurringPrograms(place.events, true);
    for (const program of programs) {
      for (const event of program.events) timelineRecurrence.set(event.id, program.frequency);
    }
  }
  // The venue has independently published this recurring Sunday program:
  // /tm-event/church-of-hive/ (Dec 27), -2/ (Jan 3), -3/ (Jan 10), -4/ (Jan 17).
  // A guest DJ suffix or different source category does not change this
  // reviewed series identity. Do not synthesize dates or relax other series' rules.
  function reviewedRecurringProgram(event) {
    if (event.venue !== "Star Theater" || event.movedFrom || event.statusReview ||
        /cancel|postpon|reschedul|unconfirmed|withdrawn/i.test(String(event.status||event.eventStatus||"")) ||
        !/^church of hive(?:\s*:\s*\S.*)?$/i.test(String(event.title||"").trim()) ||
        !/^https:\/\/www\.startheaterportland\.com\/tm-event\/church-of-hive(?:-\d+)?\/$/i.test(event.url||"") ||
        !event.sources?.some(s=>s.kind==="organizer" && s.url===event.url &&
          /^\d{4}-\d{2}-\d{2}$/.test(s.checkedAt||"")) ||
        new Date(ymd(event)+"T12:00:00Z").getUTCDay()!==0) return null;
    return {id:"star-theater-church-of-hive",title:"Church of Hive",frequency:"Weekly"};
  }
  function recurringPrograms(items, forTimeline=false) {
    // Do not call a series weekly/monthly based on a title or a single listing.
    // Require at least three verified occurrences at a consistent cadence.
    const possible = new Map(), reviewed = new Map();
    for (const event of items) {
      const series = reviewedRecurringProgram(event);
      if (series) {
        if (!reviewed.has(series.id)) reviewed.set(series.id,{...series,events:[]});
        reviewed.get(series.id).events.push(event);
        continue;
      }
      // Only independently source-backed dates count as recurrence evidence for
      // the timeline indicator. Never label changed/uncertain occurrences.
      if (forTimeline && (event.movedFrom || event.statusReview ||
          /cancel|postpon|reschedul|unconfirmed|withdrawn/i.test(String(event.status||event.eventStatus||"")) ||
          !event.sources?.some(source=>source.kind==="organizer" && /^https:\/\//i.test(source.url||"") &&
            /^\d{4}-\d{2}-\d{2}$/.test(source.checkedAt||"")))) continue;
      const title = String(event.title || "").trim().toLowerCase().replace(/\s+/g," ");
      const key = title + "|" + event.category;
      if (!possible.has(key)) possible.set(key,[]);
      possible.get(key).push(event);
    }
    const programs = [...reviewed.values()], repeating = new Set(programs.flatMap(series=>series.events.map(event=>event.id)));
    for (const list of possible.values()) {
      if (list.length < 3) continue;
      // Use Portland calendar dates for the timeline so DST or different
      // start clocks cannot manufacture or break a weekly cadence.
      const dateMs = event=>forTimeline ? Date.parse(ymd(event)) : Date.parse(event.startsAt);
      const gaps = list.slice(1).map((event,i)=>
        Math.round((dateMs(event)-dateMs(list[i]))/86400000));
      const weekly = gaps.every(n=>forTimeline ? n===7 : n>=6&&n<=8);
      const monthly = gaps.every(n=>n>=27&&n<=35) && (!forTimeline || list.slice(1).every((event,i)=>{
        const month = day=>Number(day.slice(0,4))*12+Number(day.slice(5,7));
        return month(ymd(event))-month(ymd(list[i]))===1;
      }));
      // Differing explicit lineups under an otherwise shared title can be
      // special editions; do not label them as recurring on cadence alone.
      if (forTimeline && new Set(list.map(event=>JSON.stringify(event.sourceBilling || event.sourcePerformers || null)).filter(value=>value!=="null")).size>1) continue;
      if (!weekly && !monthly) continue;
      list.forEach(event=>repeating.add(event.id));
      programs.push({title:list[0].title,events:list,frequency:weekly?"Weekly":"Monthly"});
    }
    programs.sort((a,b)=>Date.parse(a.events[0].startsAt)-Date.parse(b.events[0].startsAt));
    return {programs,repeating};
  }
  function approvedPlaceArt(event) {
    const a = event.artwork;
    if (!a) return false;
    const localFlyer = a.usageApproved === true && /^\.\/flyers\/[a-z0-9-]+\.png$/.test(a.url);
    return !!((localFlyer || /^https:\/\/[^<>"'\s]+$/i.test(a.url || "")) &&
      /^https:\/\//i.test(a.sourceUrl || "") &&
      (a.origin==="official-event-page" || a.origin==="official-venue-calendar" || a.usageApproved === true) &&
      a.usageApproved!==false);
  }
  function placeEvent(event, featured=false) {
    const date = dateShort.format(new Date(event.startsAt))+" · "+clock(event);
    if (!featured) return '<button class="place-compact" type="button" data-event="'+esc(event.id)+'">'+
      '<span class="place-compact-date">'+esc(date)+'</span>'+
      '<span class="place-compact-title">'+esc(event.title)+'</span></button>';
    return '<button class="place-feature" type="button" data-event="'+esc(event.id)+'">'+
      (approvedPlaceArt(event)?'<span class="place-feature-art">'+art(event,false)+'</span>':'')+
      '<span class="place-feature-body"><span class="place-feature-date">'+esc(date)+'</span>'+
      '<span class="place-feature-title">'+esc(event.title)+'</span>'+
      '<span class="place-feature-type">'+esc((event.musicStyles||[]).slice(0,2).join(" / ") || (event.category === "Unclassified" ? "" : event.category))+
      '</span></span></button>';
  }
  function renderPlaces(items) {
    const all = placeGroups(items);
    const places = venueKey ? all.filter(place => place.key === venueKey) : all;
    const back = '<a class="all-places" href="?view=places'+(state.start===today ? '' : '&amp;date='+esc(state.start))+'">← All places</a>';
    if (!places.length) return (venueKey ? back : '')+emptyListings("No places found.");
    const index = venueKey ? back : '<div class="venue-index"><h2>Places</h2><label>Jump to a venue <select id="venueJump"><option value="">Choose a venue</option>'+
      places.map(place => '<option value="place-heading-'+esc(place.key)+'">'+esc(place.name)+'</option>').join("")+
      '</select></label></div>';
    return index+'<div class="preview-place-list">'+places.map(place=>{
      const list = place.events, first = list[0];
      const address = list.find(event=>event.address)?.address;
      const {programs,repeating} = recurringPrograms(list);
      const specials = list.filter(event=>!repeating.has(event.id));
      const expanded = expandedPlaces.has(place.key) && (specials.length>6 || programs.length>0);
      const contentId="place-events-"+place.key;
      const meta = esc(first.neighborhood && first.neighborhood !== "Not confirmed" ? first.neighborhood : "Portland")+' · '+list.length+
        ' listed event'+(list.length===1?"":"s");
      const profile = place.profile || {};
      let contents = "";
      if (expanded) {
        contents = '<div class="place-full-list" id="'+esc(contentId)+'"><h4>All upcoming listings</h4>'+
          list.map(event=>placeEvent(event)).join("")+'</div>';
      } else {
        const highlights = specials.slice(0,2), more = specials.slice(2,6);
        contents = '<div id="'+esc(contentId)+'">'+
          (highlights.length?'<section class="place-highlights"><h4>Upcoming highlights</h4>'+
            highlights.map(event=>placeEvent(event,true)).join("")+'</section>':"")+
          (more.length?'<section class="place-additional"><h4>More coming up</h4>'+
            more.map(event=>placeEvent(event)).join("")+'</section>':"")+
          (programs.length?'<section class="place-regular"><h4>Regular programming</h4>'+
            programs.map(program=>'<button type="button" class="place-series" data-event="'+esc(program.events[0].id)+'">'+
              '<span class="place-series-title">'+esc(program.title)+'</span>'+
              '<span class="place-series-meta">'+esc(program.frequency)+' in listed dates · '+
              program.events.length+' upcoming · Next '+esc(dateShort.format(new Date(program.events[0].startsAt)))+
              '</span></button>').join("")+'</section>':"")+
          '</div>';
      }
      const hasMore = specials.length>6 || programs.length>0;
      return '<article class="preview-place" aria-labelledby="place-heading-'+esc(place.key)+'">'+
        '<header class="place-heading"><h3 tabindex="-1" id="place-heading-'+esc(place.key)+'">'+esc(place.name)+'</h3>'+
        '<p class="venue-meta">'+meta+'</p>'+
        (profile.story ? '<p class="venue-story">'+esc(profile.story)+' <a href="'+esc(profile.source)+'" target="_blank" rel="noopener noreferrer">About the venue ↗</a></p>' : "")+
        (address ? '<p class="venue-address">'+esc(address)+'</p>' : "")+
        (profile.access ? '<p class="venue-access">'+esc(profile.access)+' <a href="'+esc(profile.accessUrl)+'" target="_blank" rel="noopener noreferrer">Venue access guide ↗</a></p>' : "")+
        '<div class="place-links">'+
        (!venueKey ? '<a href="?view=places&amp;venue='+esc(encodeURIComponent(place.key))+(state.start===today ? '' : '&amp;date='+esc(state.start))+'">Venue profile →</a>' : "")+
        (address?'<a target="_blank" rel="noopener noreferrer" href="'+esc(mapLink(address))+'">Directions</a>':"")+
        (place.calendarUrl?'<a target="_blank" rel="noopener noreferrer" href="'+esc(place.calendarUrl)+'">Venue calendar</a>':"")+
        '</div></header>'+contents+
        (hasMore?'<button type="button" class="place-toggle" data-place-toggle="'+esc(place.key)+
          '" aria-expanded="'+String(expanded)+'" aria-controls="'+esc(contentId)+'">'+
          (expanded?'Back to highlights':'Show all '+list.length+' listings')+'</button>':"")+
        '</article>';
      }).join("")+'</div>';
  }
  function activeFilters() {
    const filters=[];
    const add=(key,label,value="")=>filters.push({key,label,value});
    if(state.view !== "month" && state.start!==today) add("date","From "+dateDisplayFormat.format(new Date(state.start+"T12:00:00Z")));
    if(state.search) add("search","Search “"+$("search").value.trim()+"”");
    if(state.eventType) add("eventType",state.eventType);
    if(state.neighborhood) add("neighborhood",state.neighborhood);
    for(const style of state.styles) add("style",style,style);
    if(state.onlyFree) add("free","Free");
    if(state.onlySaved) add("saved","Saved");
    return filters;
  }
  function activeFilterLabels() { return activeFilters().map(filter=>filter.label); }
  function clearFilter(key,value) {
    switch(key) {
      case "date": state.start=today;state.month=today.slice(0,7);break;
      case "search": state.search="";$("search").value="";break;
      case "eventType": state.eventType="";$("eventType").value="";break;
      case "neighborhood": state.neighborhood="";$("neighborhood").value="";break;
      case "style": state.styles.delete(value);break;
      case "free": state.onlyFree=false;break;
      case "saved": state.onlySaved=false;break;
    }
    state.limit=60;
  }
  function renderFilterDisclosure() {
    const filters=activeFilters();
    $("searchToggle").setAttribute("aria-label",state.search ? "Search, query active" : "Search");
    $("filterToggleCount").textContent=filters.length ? " ("+filters.length+")" : "";
    $("filterPanel").hidden=!filterPanelOpen;
    $("filterToggle").setAttribute("aria-expanded",String(filterPanelOpen));
    const bar=$("activeFilters");
    const offset=bar.querySelector?.(".active-filter-chips")?.scrollLeft || 0;
    bar.hidden=!filters.length;
    bar.innerHTML=filters.length ? '<div class="active-filter-chips">'+filters.map(({key,label,value})=>
      '<button type="button" class="preview-active-filter" data-remove-filter="'+esc(key)+'" data-filter-value="'+esc(value)+'" aria-label="Remove '+esc(label)+' filter">'+
      '<span class="active-filter-label">'+esc(label)+'</span><span aria-hidden="true">×</span></button>').join("")+
      '</div><button type="button" class="active-filter-clear" data-clear-active>Clear all</button>' : "";
    const chips=bar.querySelector?.(".active-filter-chips");
    if(chips) chips.scrollLeft=offset;
  }
  function render() {
    const candidates = matchingContext();
    updateStyleChips(countStyles(candidates));
    renderFilterDisclosure();
    // Synchronize the visible date with the native picker every time the view changes.
    $("fromDate").value = state.start;
    $("fromDateDisplay").textContent = dateDisplayFormat.format(new Date(state.start + "T12:00:00Z"));
    const items = filtered(candidates);
    $("summary").className = state.view === "dates" && !state.search && !state.neighborhood && !state.eventType && !state.styles.size && !state.onlyFree && !state.onlySaved ? "sr-only" : "preview-summary";
    const monthLabel = new Intl.DateTimeFormat("en-US",{timeZone:"UTC",month:"long",year:"numeric"}).format(new Date(state.month+"-01T12:00:00Z"));
    const placeCount = state.view === "places" && !venueKey ? placeGroups(items).length : 0;
    const startLabel = $("fromDateDisplay").textContent;
    $("summary").textContent = state.view === "places" ?
      (venueKey ? "Venue profile" : placeCount + (placeCount === 1 ? " place" : " places")) + " · " + items.length + " matching listing" + (items.length === 1 ? "" : "s") + " from " + state.start + " onward" :
      items.length + " matching event listing" + (items.length === 1 ? "" : "s") +
      (state.view === "month" ? " in "+monthLabel : " from "+startLabel);
    $("results").innerHTML = state.view === "dates" ? renderDates(items) :
      state.view === "places" ? renderPlaces(items) : (state.onlySaved && !items.length ? emptyListings("") : "") + renderMonth(items);
    syncFeaturedDeck();
    $("showMore").hidden = state.view !== "dates" || items.length <= state.limit;
    const nextCount = Math.max(0, Math.min(60, items.length - state.limit));
    $("showMore").textContent = "Show " + nextCount + " more event" + (nextCount === 1 ? "" : "s") + " ↓";
    $("exportVisible").disabled = !items.length;
    $("monthControls").hidden = state.view !== "month";
    $("fromDateLabel").hidden = state.view === "month";
    $("monthPeriod").textContent = monthLabel;
    $("freeOnly").setAttribute("aria-pressed", String(state.onlyFree));
    $("savedOnly").setAttribute("aria-pressed", String(state.onlySaved));
    document.querySelectorAll("[data-view]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === state.view)));

  }
  function icsEscape(s) { return String(s || "").replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;"); }
  function icsDate(date) { return date.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,""); }
  function makeIcs(items) {
    const out = ["BEGIN:VCALENDAR","VERSION:2.0","CALSCALE:GREGORIAN","PRODID:-//SHOWS//Portland Music and Art//EN"];
    const dayAfter = day => {const d = new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10).replace(/-/g,"");};
    for (const e of items) {
      const allDay = e.startTimeKind === "date-only";
      const start = ymd(e).replace(/-/g,"");
      const end = e.endsAt ? new Date(e.endsAt) : new Date(Date.parse(e.startsAt) + 3600000);
      out.push("BEGIN:VEVENT","UID:"+icsEscape(e.id)+"@shows-portland","DTSTAMP:"+icsDate(new Date()),
        allDay ? "DTSTART;VALUE=DATE:"+start : "DTSTART:"+icsDate(new Date(e.startsAt)),
        allDay ? "DTEND;VALUE=DATE:"+dayAfter(ymd(e)) : "DTEND:"+icsDate(end),
        "SUMMARY:"+icsEscape(e.title + (e.startTimeKind === "doors" ? " (doors)" : "")),
        "LOCATION:"+icsEscape([e.venue,e.address].filter(Boolean).join(", ")),
        "DESCRIPTION:"+icsEscape((e.description || "") + "\nSource: " + e.url +
          (allDay ? "\nTime unconfirmed; this is an editable all-day placeholder." : !e.endsAt ? "\nEnd time unconfirmed; edit the one-hour placeholder." : "")),
        "URL:"+e.url,"END:VEVENT");
    }
    out.push("END:VCALENDAR");
    return out.join("\r\n")+"\r\n";
  }
  function download(items, filename, scope) {
    if (!items.length) return;
    const blob = new Blob([makeIcs(items)], {type:"text/calendar;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename + ".ics";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    track("shows_calendar_export",{interaction:"calendar_export",component:"ics_"+scope});
  }
  function googleLink(e) {
    const u = new URL("https://calendar.google.com/calendar/render");
    const allDay = e.startTimeKind === "date-only";
    const after = new Date(ymd(e)+"T12:00:00Z");
    after.setUTCDate(after.getUTCDate()+1);
    const day = d => ymdDate(d).replace(/-/g, "");
    u.searchParams.set("action","TEMPLATE");
    u.searchParams.set("text",e.title+(e.startTimeKind==="doors"?" (doors)":""));
    u.searchParams.set("dates", allDay ? day(new Date(e.startsAt))+"/"+day(after) :
      icsDate(new Date(e.startsAt))+"/"+icsDate(e.endsAt?new Date(e.endsAt):new Date(Date.parse(e.startsAt)+3600000)));
    u.searchParams.set("details",(e.description||"")+"\nSource: "+e.url+
      (allDay?"\nStart time not published; editable all-day placeholder.":!e.endsAt?"\nEnd time unconfirmed; adjust the one-hour placeholder.":""));
    if (e.address) u.searchParams.set("location",e.venue+", "+e.address);
    return u.toString();
  }
  // Query URLs are visible to social preview bots; legacy #event URLs still open.
  function eventUrl(e) {
    const u = new URL(location.origin + location.pathname);
    u.searchParams.set("event", e.id);
    return u.toString();
  }
  function clearEventLocation() {
    const u = new URL(location.href);
    if (!u.searchParams.has("event") && !u.hash.startsWith("#event=")) return;
    u.searchParams.delete("event");
    if (u.hash.startsWith("#event=")) u.hash = "";
    history.replaceState(null, "", u.pathname + u.search + u.hash);
  }
  // Keep the event sheet as the only scroll surface while it is open.
  // Freezing the underlying document prevents touch scroll from escaping to
  // the list and preserves the reader's original position on close.
  let eventPageScrollY = null;
  let eventOpener = null;
  function lockEventPage() {
    if (eventPageScrollY !== null) return;
    eventPageScrollY = window.scrollY || 0;
    document.body.style.setProperty("--shows-event-page-top", -eventPageScrollY + "px");
    document.documentElement.classList.add("shows-event-modal-open");
    document.body.classList.add("shows-event-modal-open");
  }
  function unlockEventPage() {
    if (eventPageScrollY === null) return;
    const scrollY = eventPageScrollY;
    eventPageScrollY = null;
    document.body.classList.remove("shows-event-modal-open");
    document.body.style.removeProperty("--shows-event-page-top");
    // Keep scroll-behavior:auto until the original position is restored.
    window.scrollTo(0, scrollY);
    document.documentElement.classList.remove("shows-event-modal-open");
  }
  const externalArrow = '<svg aria-hidden="true" focusable="false" width="12" height="12" viewBox="0 0 12 12"><path d="M2 10L10 2M3 2h7v7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
  function externalLink(url, label) {
    return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+" "+externalArrow+"</a>";
  }
  let activePlayer = null;
  // Bandcamp's full horizontal embed hides the cover below 400px internally.
  // Keep that viewport intact and fit the whole iframe, not its contents.
  function fitBandcampPlayer(mount) {
    const fit = () => {
      const width = mount.getBoundingClientRect().width;
      if (width > 0) mount.style.setProperty("--bandcamp-player-scale", Math.min(1, width / 400));
    };
    fit();
    if (window.ResizeObserver) {
      const observer = new ResizeObserver(fit);
      observer.observe(mount);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }
  function unloadPlayer() {
    if (!activePlayer) return;
    const {button, player, mount, stopFitting} = activePlayer;
    activePlayer = null;
    stopFitting();
    player.remove();
    mount.hidden = true;
    mount.style.removeProperty("--bandcamp-player-scale");
    button.setAttribute("aria-expanded", "false");
    button.textContent = "Load player";
    button.setAttribute("aria-label", "Load player for " + button.dataset.artistName);
  }
  function renderMusicLineup(dlg, e) {
    const slot = dlg.querySelector("[data-music-lineup]");
    if (!e.musicLineup?.length) return;
    const featured = program.selectFeatured(eligible).some(show => show.id === e.id);
    const hasPlayer = e.musicLineup.some(act => program.playerType(act));
    const trackArtist = (name, act, extra = {}) => track(name, {
      component: featured ? "featured_lineup" : "artist_lineup", item_id: e.id, artist_id: act.artistId,
      item_type: act.genre, provider: act.provider, featured, ...extra
    });
    slot.hidden = false;
    slot.innerHTML = `
      <h3 id="musicLineupHeading">Listen to the lineup</h3>
      ${hasPlayer ? '<p id="bandcampNotice">Loading a player connects to Bandcamp.</p>' : ""}
      <ul>${e.musicLineup.map((act, index) => {
        const canPlay = !!program.playerType(act);
        const mountId = "bandcampPlayer-" + index;
        const artistLinks = [{label: "Open on Bandcamp", url: act.url, destination: "bandcamp"},
          ...(act.links || []).map(link => ({...link, destination: "artist_site"}))];
        return `<li><div class="sheet-artist-name"><strong id="musicArtist-${index}">${esc(act.name)}</strong>
          ${act.release ? '<span>'+esc(act.release)+'</span>' : ""}</div>
          <div class="sheet-artist-actions" role="group" aria-labelledby="musicArtist-${index}">
            ${canPlay ? `<button type="button" data-music-load="${index}" data-artist-name="${esc(act.name)}" aria-label="Load player for ${esc(act.name)}" aria-expanded="false"
              aria-controls="${mountId}" aria-describedby="bandcampNotice">Load player</button>` : ""}
            ${artistLinks.filter(link => /^https:\/\//.test(link.url)).map(link =>
              `<a href="${esc(link.url)}" data-music-artist="${index}" data-destination="${link.destination}"
                target="_blank" rel="noopener noreferrer">${esc(link.label)} ${externalArrow}</a>`).join("")}
          </div>
          ${canPlay ? `<div class="sheet-player" id="${mountId}" hidden></div>` : ""}</li>`;
      }).join("")}</ul>
      <p class="sr-only" role="status" data-music-status></p>`;
    const status = slot.querySelector("[data-music-status]");
    // A rendered listening offer in an opened sheet. This does not imply playback.
    slot.querySelectorAll("[data-music-load]").forEach(button => {
      const act = e.musicLineup[Number(button.dataset.musicLoad)];
      const impression = () => {
        if (dlg.open && button.isConnected) trackArtist("shows_music_impression", act);
      };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", impression, {once: true});
      else impression();
      button.addEventListener("click", () => {
        const wasOpen = activePlayer?.button === button;
        unloadPlayer();
        status.textContent = "";
        if (wasOpen) return;
        const mount = $(button.getAttribute("aria-controls"));
        const player = document.createElement("iframe");
        player.title = "Bandcamp player for " + act.name + " — " + act.release;
        player.referrerPolicy = "no-referrer";
        const [recordingType, recordingId] = program.playerType(act);
        player.src = "https://bandcamp.com/EmbeddedPlayer/v=2/" + recordingType + "=" + recordingId +
          "/size=large/tracklist=false/artwork=small/";
        player.addEventListener("error", () => {
          if (activePlayer?.player !== player) return;
          unloadPlayer();
          status.textContent = "Player unavailable. Use the Bandcamp link.";
          trackArtist("shows_music_error", act);
        });
        mount.hidden = false;
        activePlayer = {button, player, mount, stopFitting: fitBandcampPlayer(mount)};
        mount.append(player);
        button.setAttribute("aria-expanded", "true");
        button.textContent = "Close player";
        button.setAttribute("aria-label", "Close player for " + act.name);
        status.textContent = "Bandcamp player opened for " + act.name + ".";
        trackArtist("shows_music_request", act);
      });
    });
    const trackLink = event => {
      const link = event.target.closest("[data-music-artist]");
      if (!link) return;
      trackArtist("shows_artist_outbound", e.musicLineup[Number(link.dataset.musicArtist)], {
        destination_type: link.dataset.destination
      });
    };
    slot.addEventListener("click", trackLink);
    slot.addEventListener("auxclick", event => { if (event.button === 1) trackLink(event); });
  }
  function detail(e, opener = null) {
    unloadPlayer();
    eventOpener = opener;
    const dlg = $("eventDialog");
    const destinationFor = url => program?.listingDestination?.(e, url) || {url,label:"Official listing"};
    const official = destinationFor(e.url);
    const sources = e.sources?.length ? e.sources : [{name:e.source || "Event source", url:e.url}];
    const links = sources.filter(source => /^https:\/\//.test(source.url || "")).map(source => {
      const destination = destinationFor(source.url);
      return externalLink(destination.url, destination.url === source.url ? (source.name || "Source") :
        (source.name || e.venue) + " — venue calendar");
    }).join(" · ");
    const flyer = art(e,true);
    const credit = /^https:\/\//.test(e.artwork?.sourceUrl || "") ?
      '<p>Artwork attribution · ' + externalLink(e.artwork.sourceUrl, e.artwork.credit || "Original event source") +
      (flyer ? " · " + externalLink(e.artwork.url, "Original image") : "") + '</p>' : "";
    const date = dateLong.format(new Date(e.startsAt)) + ", " + ymd(e).slice(0,4);
    const timing = [];
    if (e.doorsAt && e.startTimeKind === "show") timing.push("Doors " + timeFormat.format(new Date(e.doorsAt)));
    timing.push(clock(e));
    if (e.endsAt) timing.push("Ends " + timeFormat.format(new Date(e.endsAt)));
    const importedSubtitle = /^Source-discovered/i.test(e.subtitle || "");
    const movedSubtitle = e.movedFrom && e.subtitle === "Moved to " + e.venue;
    const importedDescription = /^Automatically discovered/i.test(e.description || "");
    const known = value => value && !/^(?:not published|unconfirmed|see organizer for current admission)$/i.test(value);
    const price = known(e.price) ? e.price : "", age = known(e.age) ? e.age : "";
    const admission = [price, age].filter(Boolean).join(" · ");
    const missingAdmission = [price ? "" : "admission", age ? "" : "age policy"].filter(Boolean).join(" and ");
    const facts = [
      ["Admission", esc(admission)],
      ["Address", e.address ? esc(e.address) + " · " + externalLink(mapLink(e.address), "Directions") : ""],
      ["Access", esc(e.accessibility)]
    ].filter(([,value]) => value).map(([label,value]) => '<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join("");
    const locationDetail = e.neighborhood && !/^(not confirmed|unconfirmed|unknown)$/i.test(e.neighborhood) ? e.neighborhood : "";
    const classified = [...(e.musicStyles || []), ...(e.eventTypes || []).filter(type => type !== "Music")].join(" / ") ||
      (e.eventTypes?.includes("Music") ? "Music" : "");
    const kicker = [locationDetail, classified].filter(Boolean).join(" · ");
    const note = e.startTimeKind === "date-only" ? "The organizer has published the date only. Calendar exports use an editable all-day entry." :
      !e.endsAt ? "The end time is unconfirmed. Calendar exports use an editable one-hour placeholder." : "";
    const id = esc(e.id);
    $("dialogContent").innerHTML = `
      <div class="sheet-bar"><img src="./shows-wordmark.svg" width="403" height="80" alt="SHOWS."><button type="button" data-close aria-label="Close event">Close <b aria-hidden="true">×</b></button></div>
      <div class="sheet-page">
        <div class="sheet-dateline"><time datetime="${esc(ymd(e))}">${esc(date)}</time>${kicker ? '<span>'+esc(kicker)+'</span>' : ""}</div>
        <div class="sheet-bill">
          <div class="sheet-lead">
            <h2 id="dialogTitle">${esc(e.title)}</h2>
            ${e.subtitle && !importedSubtitle && !movedSubtitle ? '<p class="sheet-subtitle">'+esc(e.subtitle)+'</p>' : ""}
            <p class="sheet-venue">${esc(e.venue)}</p>
            ${e.movedFrom ? '<p class="sheet-move">Moved to '+esc(e.venue)+' from '+esc(e.movedFrom)+'</p>' : ""}
            ${e.statusReview ? '<p class="sheet-move">'+esc(e.statusReview)+'</p>' : ""}
            <p class="sheet-time">${timing.map(t => "<span>"+esc(t)+"</span>").join("")}</p>
            <div class="sheet-actions">
              <a class="sheet-primary" data-outbound="official_listing" data-event-id="${id}" href="${esc(official.url)}" target="_blank" rel="noopener noreferrer">${esc(official.label)} ${externalArrow}</a>
              <button type="button" data-save="${id}" aria-pressed="${saved.has(e.id)}">${saved.has(e.id) ? "Saved" : "Save"}</button>
              <button type="button" data-share="${id}">Share event</button>
            </div>
            <p class="sheet-status" id="sheetStatus" role="status"></p>
            <label id="sheetShareLink" class="sheet-share-link" hidden>Copy event link<input type="url" readonly value="${esc(eventUrl(e))}"></label>
          </div>
          ${flyer ? '<figure class="sheet-poster"><a href="'+esc(e.artwork.url)+'" target="_blank" rel="noopener noreferrer">'+flyer+'<span class="sheet-caption">Open full artwork '+externalArrow+'</span></a></figure>' : ""}
          <div class="sheet-notes">
            ${e.description && !importedDescription ? '<p class="sheet-story">'+esc(e.description)+'</p>' : ""}
            ${facts ? '<dl class="sheet-facts">'+facts+'</dl>' : ""}
            ${missingAdmission ? '<p class="sheet-unknown">Check the '+official.label.toLowerCase()+' for '+missingAdmission+'.</p>' : ""}
          </div>
        </div>
        <section class="sheet-music" data-music-lineup aria-labelledby="musicLineupHeading" hidden></section>
        <details class="sheet-fold"><summary>Add to calendar</summary><div class="sheet-fold-body">
          <div class="sheet-tools">${externalLink(googleLink(e), "Google Calendar")}
            <button type="button" data-ics="${id}">Apple / Outlook (.ics)</button>
            ${e.seriesId ? '<button type="button" data-series="'+esc(e.seriesId)+'">Add series dates (.ics)</button>' : ""}
          </div>${note ? '<p>'+note+'</p>' : ""}
        </div></details>
        <details class="sheet-fold"><summary>Sources &amp; listing notes</summary><div class="sheet-fold-body">
          ${e.tagReview ? '<p>'+esc(e.tagReview.basis)+' '+externalLink(e.tagReview.url,"Tag source")+'</p>' : ""}
          ${(e.performerTags || []).map(act => '<p>'+esc(act.name)+' · '+esc(act.styles.join(" / "))+' · '+externalLink(act.url,"Artist profile")+'</p>').join("")}
          ${links ? '<p>'+links+'</p>' : ""}
          ${e.sourceCheckedAt ? '<p>Source checked '+esc(e.sourceCheckedAt)+'.</p>' : ""}
          ${importedSubtitle ? '<p>'+esc(e.subtitle)+'</p>' : ""}
          ${importedDescription ? '<p>'+esc(e.description)+'</p>' : ""}
          ${credit}
          <button class="sheet-report" type="button" data-report="${id}" ${window.SHOWS_FEEDBACK_READY ? "" : "hidden"}>Report a correction</button>
        </div></details>
      </div>`;
    if (!dlg.open) dlg.showModal();
    renderMusicLineup(dlg, e);
    lockEventPage();
    dlg.scrollTop = 0;
    const eventLocation = new URL(location.href);
    eventLocation.searchParams.set("event", e.id);
    eventLocation.hash = "";
    history.replaceState(null, "", eventLocation.pathname + eventLocation.search);
    dlg.querySelector("[data-close]").focus();
  }
  function closeDialog() {
    unloadPlayer();
    if ($("eventDialog").open) $("eventDialog").close();
    unlockEventPage();
    clearEventLocation();
  }
  const eventTypes = [...new Set(eligible.flatMap(e => e.eventTypes || []))].sort();
  for (const type of eventTypes) {
    const option = document.createElement("option");
    option.value = option.textContent = type;
    $("eventType").appendChild(option);
  }
  $("eventType").addEventListener("change", e => {
    state.eventType = e.target.value;
    state.limit = 60;
    render();
  });
  for (const name of neighborhoods) {
    const o = document.createElement("option");o.value=name;o.textContent=name;$("neighborhood").appendChild(o);
  }
  for (const name of styles) {
    const chip = document.createElement("button");
    chip.type="button";
    chip.className="preview-style-chip";
    chip.dataset.style=name;
    const glyph=document.createElement("span");
    glyph.className="preview-style-symbol";
    glyph.setAttribute("aria-hidden","true");
    const label=document.createElement("span");
    label.textContent=name;
    chip.append(glyph,label);
    chip.addEventListener("click",()=>{
      if(state.styles.has(name))state.styles.delete(name);else state.styles.add(name);
      state.limit=60;render();
      track("shows_filter_apply",{interaction:"filter_apply",component:"music_styles",filter_type:"music_style",filter_value:name,active_filter_count:state.styles.size,results_count:filtered().length});
    });
    $("styleChips").appendChild(chip);
    styleButtons.push({name,chip,glyph,label});
  }
  $("showStyles").addEventListener("click",()=>{
    stylesExpanded=!stylesExpanded;
    updateStyleChips();
  });
  $("filterToggle").addEventListener("click",()=>{
    filterPanelOpen=!filterPanelOpen;
    renderFilterDisclosure();
    track("shows_filter_open",{interaction:"filter_open",component:"filter_panel",value:filterPanelOpen?"open":"closed",active_filter_count:activeFilterLabels().length});
    if (filterPanelOpen) {
      $("filterToggle").focus({preventScroll:true});
      $("filterPanel").scrollIntoView({block:"start"});
    }
  });
  $("filterPanel").addEventListener("keydown",event=>{
    if(event.key!=="Escape" || event.isComposing || event.defaultPrevented)return;
    event.preventDefault();
    $("filterToggle").click();
    $("filterToggle").focus();
  });
  $("searchToggle").addEventListener("click",()=>{
    searchOpen = !searchOpen;
    $("searchPanel").hidden = !searchOpen;
    $("searchToggle").setAttribute("aria-expanded",String(searchOpen));
    if (searchOpen) {
      $("searchPanel").scrollIntoView({block:"nearest"});
      $("search").focus({preventScroll:true});
    }
  });
  $("search").addEventListener("keydown",event=>{
    if(event.key!=="Escape" || event.isComposing)return;
    event.preventDefault();
    $("searchToggle").click();
    $("searchToggle").focus();
  });
  $("results").addEventListener("change", event => {
    if (event.target.id !== "venueJump" || !event.target.value) return;
    const heading = $(event.target.value);
    if (heading) {
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block:"start"});
    }
  });
  $("fromDate").value = state.start;
  // The styled date hides the browser's small calendar icon. Make the whole
  // field open the picker, but never trigger it just by focusing the input.
  $("fromDate").addEventListener("click", event => {
    try {
      event.currentTarget.showPicker?.();
    } catch {
      // Keep the native click behavior if the browser blocks showPicker.
    }
  });
  for (const el of document.querySelectorAll("[data-view]")) el.addEventListener("click", () => {
    if (venueKey) {
      venueKey=null;
      const url=new URL(location.href);
      url.searchParams.delete("venue");
      url.searchParams.delete("view");
      history.replaceState(null,"",url.pathname+url.search);
    }
    state.view=el.dataset.view;state.limit=60;render();
    if (window.scrollY > 0) window.scrollTo(0, 0);
    track("shows_view_change",{interaction:"view_change",component:"browse_tabs",view:state.view,results_count:filtered().length});
  });
  let searchTimer;
  $("search").addEventListener("input",e => {
    state.search=e.target.value.trim().toLowerCase();state.limit=60;render();
    clearTimeout(searchTimer);
    searchTimer=setTimeout(()=>{
      if(!state.search)return;
      track("shows_search_use",{interaction:"search",component:"event_search",value:Math.min(state.search.length,80),results_count:filtered().length});
    },800);
  });
  $("fromDate").addEventListener("change",e => {if(/^\d{4}-\d\d-\d\d$/.test(e.target.value)){state.start=e.target.value;state.month=state.start.slice(0,7);state.limit=60;render();track("shows_filter_apply",{interaction:"filter_apply",component:"from_date",filter_type:"date",active_filter_count:1,results_count:filtered().length});}});
  $("neighborhood").addEventListener("change",e => {state.neighborhood=e.target.value;state.limit=60;render();track("shows_filter_apply",{interaction:"filter_apply",component:"neighborhood",filter_type:"neighborhood",filter_value:state.neighborhood||"all",active_filter_count:state.neighborhood?1:0,results_count:filtered().length});});
  $("jumpToday").addEventListener("click",() => {
    state.start=today;state.month=today.slice(0,7);state.view="dates";$("fromDate").value=today;state.limit=60;render();
    track("shows_today_view",{interaction:"today_view",component:"jump_today",view:"dates"});
  });
  $("previousMonth").addEventListener("click",() => changeMonth(-1));
  $("nextMonth").addEventListener("click",() => changeMonth(1));
  $("freeOnly").addEventListener("click",() => {state.onlyFree=!state.onlyFree;state.limit=60;render();track("shows_filter_apply",{interaction:"filter_apply",component:"free_only",filter_type:"free",filter_value:state.onlyFree,active_filter_count:state.onlyFree?1:0,results_count:filtered().length});});
  $("savedOnly").addEventListener("click",() => {state.onlySaved=!state.onlySaved;state.limit=60;render();});
  function clearAllFilters() {
    state.start=today;
    if (state.view !== "month") state.month=today.slice(0,7);
    state.search="";state.neighborhood="";state.eventType="";$("eventType").value="";state.styles.clear();state.onlyFree=false;state.onlySaved=false;state.limit=60;
    stylesExpanded=false;
    $("search").value="";$("neighborhood").value="";render();
  }
  $("clearFilters").addEventListener("click",clearAllFilters);
  $("activeFilters").addEventListener("click",event=>{
    const button=event.target.closest("[data-remove-filter],[data-clear-active]");
    if(!button)return;
    if(button.hasAttribute("data-clear-active")){
      clearAllFilters();
      $("filterToggle").focus({preventScroll:true});
      return;
    }
    const previous=[...$("activeFilters").querySelectorAll("[data-remove-filter]")];
    const index=previous.indexOf(button);
    clearFilter(button.dataset.removeFilter,button.dataset.filterValue);
    render();
    const remaining=[...$("activeFilters").querySelectorAll("[data-remove-filter]")];
    const next=remaining[Math.min(index,remaining.length-1)] || $("filterToggle");
    next.focus({preventScroll:true});
    // Reveal the replacement focus target within the horizontal chip strip.
    if(remaining.length){
      const strip=$("activeFilters").querySelector(".active-filter-chips");
      const a=next.getBoundingClientRect(),b=strip.getBoundingClientRect();
      if(a.left<b.left)strip.scrollLeft-=b.left-a.left+4;
      else if(a.right>b.right)strip.scrollLeft+=a.right-b.right+4;
    }
  });
  $("showMore").addEventListener("click",() => {
    const firstNew = state.limit;
    state.limit += 60;
    render();
    // Featured bills repeat listings, so count only chronological rows.
    const row = $("results").querySelectorAll?.(".preview-event")[firstNew];
    if (row) {
      row.focus({preventScroll:true});
      row.scrollIntoView({block:"center"});
    }
  });
  $("exportVisible").addEventListener("click",() => download(filtered(),"shows-"+(state.view==="month"?state.month:state.start)+"-events","visible"));
  $("results").addEventListener("click",event => {
    if (event.target.closest("[data-leave-saved]")) {
      state.onlySaved = false;
      render();
      const target = $("results").querySelector("[data-event],[data-day]") || $("filterToggle");
      target.focus();
      return;
    }
    const toggle=event.target.closest("[data-place-toggle]");
    if(toggle){const key=toggle.dataset.placeToggle;
      if(expandedPlaces.has(key))expandedPlaces.delete(key);else expandedPlaces.add(key);
      render();
      $("results").querySelector?.('[data-place-toggle="'+key+'"]')?.focus?.();
      return;
    }
    const hit=event.target.closest("[data-event]");
    if(hit){const e=events.find(item=>item.id===hit.dataset.event);if(e){const visible=filtered();track("shows_event_open",{interaction:"event_open",component:"event_card",item_id:e.id,item_type:e.category,position:Math.max(1,visible.findIndex(item=>item.id===e.id)+1),view:state.view});detail(e,hit);}return;}
    const day=event.target.closest("[data-day]");
    if(day){state.start=day.dataset.day;state.view="dates";state.limit=60;$("fromDate").value=state.start;render();}
  });
  $("eventDialog").addEventListener("click",async event => {
    if(event.target===$("eventDialog")||event.target.closest("[data-close]")){closeDialog();return;}
    const outbound=event.target.closest("[data-outbound]");
    if(outbound){
      track("shows_outbound_click",{interaction:"outbound_click",component:"event_detail",item_id:outbound.dataset.eventId||"",destination_type:outbound.dataset.outbound});
      return;
    }
    const hit=event.target.closest("button");if(!hit)return;
    if(hit.dataset.ics){const e=events.find(x=>x.id===hit.dataset.ics);if(e)download([e],"shows-"+e.id,"single");}
    if(hit.dataset.series){const list=events.filter(x=>x.seriesId===hit.dataset.series);download(list,"shows-series-"+hit.dataset.series,"series");}
    if (hit.dataset.save) {
      const id = hit.dataset.save;
      if (saved.has(id)) saved.delete(id); else saved.add(id);
      let persisted = true;
      try { localStorage.setItem(savedKey, JSON.stringify([...saved])); } catch (_) { persisted = false; }
      hit.setAttribute("aria-pressed", String(saved.has(id)));
      hit.textContent = saved.has(id) ? "Saved" : "Save";
      $("sheetStatus").textContent = saved.has(id) ? (persisted ? "Saved on this device." : "Saved for this visit.") : "Removed from saved events.";
      if (state.onlySaved) render();
    }
    if(hit.dataset.report && window.SHOWS_OPEN_FEEDBACK){const e=events.find(x=>x.id===hit.dataset.report);if(!e)return;
      window.SHOWS_OPEN_FEEDBACK({category:"correction",eventId:e.id,eventTitle:e.title});return;
    }
    if(hit.dataset.share){const e=events.find(x=>x.id===hit.dataset.share);if(!e)return;
      const url = eventUrl(e);
      const status = $("sheetStatus"), manual = $("sheetShareLink");
      manual.hidden = true;
      status.textContent = "";
      const summary = [dateShort.format(new Date(e.startsAt)), clock(e), e.venue].filter(Boolean).join(" · ");
      try {
        if (navigator.share) { await navigator.share({title: e.title, text: summary, url}); track("share",{interaction:"share",component:"event_detail",item_id:e.id,share_method:"native"}); }
        else { await navigator.clipboard.writeText([e.title, summary, url].join("\n")); status.textContent = "Event details and link copied."; track("share",{interaction:"share",component:"event_detail",item_id:e.id,share_method:"clipboard"}); }
      } catch (error) {
        if (error && error.name === "AbortError") return;
        manual.hidden = false;
        const input = manual.querySelector("input");
        input.focus();
        input.select();
      }
    }
  });
  $("eventDialog").addEventListener("cancel", unloadPlayer);
  $("eventDialog").addEventListener("close",() => {
    unloadPlayer();
    unlockEventPage(); // Also handles native Escape and platform close gestures.
    clearEventLocation();
    if (!document.querySelector?.("dialog[open]")) {
      const target = eventOpener?.isConnected ? eventOpener : $("filterToggle");
      target.focus({preventScroll:true});
    }
    eventOpener = null;
  });
  document.addEventListener("error",event => {
    const img=event.target;
    if(!(img instanceof HTMLImageElement) || !img.closest(".preview-art,.preview-detail-art"))return;
    const wrap=img.parentElement;
    if (wrap.closest(".place-feature-art")) { wrap.closest(".place-feature-art").remove(); return; }
    const poster = wrap.closest(".sheet-poster");
    (poster || wrap).remove();
  },true);
  render();
  // A rendered visit is not a session: GA4 supplies session identity and timing.
  // Wait for the deferred analytics loader before reporting the rendered view.
  function reportVisit() {
    track("shows_visit",{interaction:"visit",component:"calendar_entry",
      view:$("eventDialog").open?"event_detail":state.view==="dates"&&state.start===today?"today":state.view});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",reportVisit,{once:true});
  else reportVisit();
  // New share links use ?event=; keep existing bookmarked #event= links working.
  const queryEvent = new URL(location.href).searchParams.get("event");
  let hashEvent = null;
  if (location.hash.startsWith("#event=")) {
    try { hashEvent = decodeURIComponent(location.hash.slice(7)); } catch (_) {}
  }
  const sharedId = queryEvent || hashEvent;
  if (sharedId) {
    const id = program ? program.resolveId(sharedId, events) : sharedId;
    const e = events.find(x => x.id === id);
    if (e) detail(e);
  }
})();

// Midnight is a one-off edition of the calendar masthead. Leave the home link
// and original wordmark in place for other dates and if the artwork fails.
(() => {
  "use strict";
  const template = document.getElementById("midnight-template");
  if (!template?.content || !window.ResizeObserver) return;
  const header = document.querySelector(".handbill-masthead");
  const home = header.querySelector("h1 .shows-lockup");
  const mark = home.querySelector("img");
  // Both boundaries are midnight in Portland (PST), regardless of the visitor's zone.
  const start = Date.parse("2026-12-23T00:00:00-08:00");
  const end = Date.parse("2027-01-02T00:00:00-08:00");
  let remove, timer;
  function sync() {
    clearTimeout(timer);
    const now = Date.now();
    if (now >= start && now < end) {
      if (!remove) remove = mount();
    } else if (remove) {
      remove();
      remove = null;
    }
    if (now < end) timer = setTimeout(sync, Math.min(86400000, (now < start ? start : end) - now));
  }
  if (Date.now() >= end) return;
  window.addEventListener("pageshow", sync);
  document.addEventListener("visibilitychange", sync);
  sync();

  function mount() {
    const layer = document.importNode(template.content.firstElementChild, true);
    const art = layer.querySelector("img");
    const btn = layer.querySelector("button");
    const canvas = layer.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let scale = 1;
    function align() {
      const box = mark.getBoundingClientRect(),
        parent = header.getBoundingClientRect();
      layer.style.left = box.left - parent.left + "px";
      layer.style.top = box.top - parent.top + box.height / 2 + "px";
      layer.style.width = box.width + "px";
      // Render only at display resolution, capped at the source coordinate space.
      const resolution = Math.min(640, Math.ceil(((box.width * 640) / 1848) * window.devicePixelRatio));
      if (resolution !== canvas.width && resolution > 0) {
        canvas.width = canvas.height = resolution;
        scale = resolution / 640;
      }
    }
    const observer = new ResizeObserver(align);
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let cueTimer, hideTimer, stillTimer;
    function reveal() {
      if (controller.signal.aborted || !art.naturalWidth || !ctx) return;
      header.querySelector("h1").after(layer);
      align();
      observer.observe(header);
      observer.observe(mark);
      cueTimer = setTimeout(
        () => {
          btn.classList.add("hint");
          hideTimer = setTimeout(() => btn.classList.remove("hint"), 1800);
        },
        reduced.matches ? 450 : 3500,
      );
    }
    const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
    const R = 192,
      side = 640;
    function bloom(x, y, r, red, intensity) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r),
        color = red ? "255,12,25" : "255,239,217";
      g.addColorStop(0, "rgba(" + color + "," + intensity + ")");
      g.addColorStop(0.28, "rgba(" + color + "," + intensity * 0.48 + ")");
      g.addColorStop(1, "rgba(" + color + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    function star(x, y, s, a) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(s, s);
      bloom(0, 0, 58, false, 0.84);
      ctx.fillStyle = "#fffdf3";
      for (let i = 0; i < 4; i++) {
        ctx.rotate(Math.PI / 4);
        let l = i % 2 ? 66 : 32;
        ctx.beginPath();
        ctx.moveTo(-l, 0);
        ctx.lineTo(0, -3);
        ctx.lineTo(l, 0);
        ctx.lineTo(0, 3);
        ctx.fill();
      }
      ctx.restore();
    }
    const PI = Math.PI,
      sin = Math.sin,
      cos = Math.cos;
    const rows = 16,
      columns = 32,
      step = (2 * PI) / columns;
    // Project a fixed grid of mirror tiles onto the visible hemisphere. Each tile
    // keeps the same reflectivity as it passes the white and red stage lights.
    const tiles = [];
    for (let row = 0; row < rows; row++) {
      let p = ((row - 8) * PI) / rows,
        q = p + PI / rows;
      for (let col = 0; col < columns; col++) {
        let z = sin((row + 1) * 9.35 + col * 78.23) * 925.715;
        tiles.push({
          col,
          variation: z - Math.floor(z),
          y1: sin(p) * R,
          y2: sin(q) * R,
          r1: cos(p) * R,
          r2: cos(q) * R,
          y: sin((p + q) / 2),
          r: cos((p + q) / 2),
        });
      }
    }
    function render(angle, litOnly = false) {
      ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
      ctx.clearRect(-320, -320, 640, 640);
      ctx.save();
      ctx.globalAlpha = 1;
      let lx = -0.46 + 0.24 * sin(angle * 1.72),
        ly = -0.49 + 0.19 * sin(angle * 0.88),
        rx = 0.68 + 0.19 * cos(angle * 1.35),
        ry = 0.08 + 0.28 * sin(angle * 1.7);
      if (!litOnly) {
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, 2 * PI);
        ctx.clip();
        ctx.fillStyle = "#110a0b";
        ctx.fillRect(-R, -R, R * 2, R * 2);
        for (const f of tiles) {
          let a = f.col * step + angle,
            b = a + step,
            mid = a + step / 2;
          if (cos(mid) < -0.08) continue;
          const x = sin(mid) * f.r,
            y = f.y,
            z = cos(mid) * f.r,
            v = f.variation;
          const sx = sin(a),
            ex = sin(b);
          const x1 = sx * f.r1,
            x2 = ex * f.r1,
            x3 = ex * f.r2,
            x4 = sx * f.r2;
          const y1 = f.y1 + 5 * (1 - cos(a)),
            y2 = f.y2 + 5 * (1 - cos(a));
          const ice = Math.exp(-((x - lx) ** 2 / 0.154 + (y - ly) ** 2 / 0.082));
          const red = Math.exp(-((x - rx) ** 2 / 0.076 + (y - ry) ** 2 / 0.375));
          const lower = Math.exp(-((x + 0.45) ** 2 / 0.09 + (y - 0.57) ** 2 / 0.032));
          const rim = (1 - z) ** 3;
          const stripes = (0.5 + 0.5 * sin(11 * x - 2 * y + f.variation * 3 + angle * 0.5)) ** 4;
          let silver =
            (10 + 30 * v * v + 48 * stripes + 140 * rim + 314 * ice + 142 * lower) * (0.48 + 0.76 * v);
          let blood = (286 * red + rim * 140 + 45 * stripes) * (0.18 + v * 0.93);
          if (x > 0.1) silver *= 0.22 + 0.25 * v;
          if (x < -0.06) blood *= 0.1;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y1);
          ctx.lineTo(x3, y2);
          ctx.lineTo(x4, y2);
          ctx.closePath();
          ctx.fillStyle =
            "rgb(" +
            Math.round(silver + blood + 4) +
            "," +
            Math.round(silver * 0.97 + blood * 0.055) +
            "," +
            Math.round(silver * 0.91 + blood * 0.083) +
            ")";
          ctx.fill();
          ctx.strokeStyle = "#0c0809";
          ctx.lineWidth = 2.3;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x4 + 1, y2 - 2);
          ctx.lineTo(x1 + 1, y1 + 1);
          ctx.lineTo(x2 - 1, y1 + 1);
          ctx.lineWidth = 1.18;
          ctx.strokeStyle = x > 0 ? "rgba(255,156,147,.42)" : "rgba(255,248,233,.63)";
          ctx.stroke();
        }
      }
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      bloom(rx * R, ry * R, 141, true, 0.62);
      bloom(lx * R, ly * R, 90, false, 0.53);
      bloom(205, 34 + 45 * sin(angle), 106, true, 0.33);
      bloom(-205, -25 + 34 * cos(angle), 99, true, 0.24);
      star(lx * R, ly * R, 1 + 0.29 * cos(angle * 1.7), angle * 0.31);
      star(rx * R, ry * R, 0.85 + 0.28 * sin(angle * 2), -angle * 0.4);
      star(-106 + 29 * sin(angle), 108, 0.52 + 0.26 * cos(angle * 1.2), angle * 0.47);
      ctx.restore();
    }

    let angle = 0,
      velocity = 0,
      frame = 0,
      last = 0,
      blend = 0,
      hold = null,
      suppress = false;
    function stop() {
      cancelAnimationFrame(frame);
      clearTimeout(stillTimer);
      frame = velocity = blend = 0;
      hold = null;
      canvas.style.opacity = "0";
    }
    function advance(now) {
      frame = 0;
      const dt = clamp((now - last) / 1000, 0, 0.055);
      last = now;
      if (!hold) {
        angle += velocity * dt;
        velocity *= Math.exp(-1.42 * dt);
      }
      const moving = hold || Math.abs(velocity) > 0.23;
      blend = clamp(blend + (moving ? dt * 8 : -dt * 3.7), 0, 1);
      if (!moving && !blend) {
        stop();
        return;
      }
      render(angle);
      canvas.style.opacity = String(blend);
      if (!hold || blend < 1) frame = requestAnimationFrame(advance);
    }
    function animate() {
      btn.classList.add("played");
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(advance);
      }
    }
    btn.addEventListener("click", (e) => {
      // A completed drag also generates a click. Keyboard activation has no click count.
      if (suppress && e.detail) {
        suppress = false;
        return;
      }
      if (reduced.matches) {
        btn.classList.add("played");
        stop();
        angle += 1.9;
        render(angle, true);
        canvas.style.opacity = "1";
        stillTimer = setTimeout(stop, 950);
        return;
      }
      velocity = clamp(Math.abs(velocity) + 4.7, 4.7, 7.4) * (velocity < 0 ? -1 : 1);
      animate();
    });
    btn.addEventListener("pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0 || hold) return;
      suppress = false;
      if (reduced.matches) return;
      hold = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        t: e.timeStamp,
        drag: false,
        width: btn.getBoundingClientRect().width,
      };
      btn.setPointerCapture(e.pointerId);
    });
    btn.addEventListener("pointermove", (e) => {
      if (hold?.id !== e.pointerId) return;
      const dx = e.clientX - hold.x,
        dy = e.clientY - hold.y;
      if (!hold.drag) {
        if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(dy)) return;
        hold.drag = true;
        velocity = 0;
      }
      const da = (dx / hold.width) * 2.65;
      angle += da;
      velocity = clamp(0.4 * velocity + (0.6 * da * 1000) / Math.max(12, e.timeStamp - hold.t), -7.4, 7.4);
      hold.x = e.clientX;
      hold.y = e.clientY;
      hold.t = e.timeStamp;
      animate();
    });
    function release(e) {
      if (hold?.id !== e.pointerId) return;
      const cancelled = e.type !== "pointerup";
      suppress = hold.drag || cancelled;
      if (hold.drag && (cancelled || e.timeStamp - hold.t > 120)) velocity = 0;
      hold = null;
      if (blend) animate();
    }
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
      btn.addEventListener(event, release);
    document.addEventListener(
      "visibilitychange",
      () => {
        if (document.hidden) stop();
      },
      options,
    );
    reduced.addEventListener("change", stop, options);
    if (art.complete && art.naturalWidth) reveal();
    else art.addEventListener("load", reveal, { once: true });
    return () => {
      controller.abort();
      clearTimeout(cueTimer);
      clearTimeout(hideTimer);
      stop();
      observer.disconnect();
      if (document.activeElement === btn) home.focus({ preventScroll: true });
      layer.remove();
    };
  }
})();
