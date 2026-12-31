# SHOWS automated discovery review — 2026-12-30

Proposed entries **must be approved before publishing**. Source-listed times are NOT verified as show times.

## Calendar trust: review priorities

Counts describe the approved dataset at the start of collection and the current source observations—not the deployed calendar or every booking. New candidates are not published yet.
A hold connected to an approved listing needs detail/status review; a possible component needs confirmation that it is part of an existing bill rather than a separately attendable event. An unmatched hold may be a missing event, a duplicate, or a non-event. Neither is proof of a missing show. All holds remain visible; the approved-source recheck and hold columns can overlap.

| Window | Approved events | New candidates | Holds tied to approved events | Possible components of existing bills | Holds needing identity/date review | Approved source rechecks unresolved |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| P0 (2026-12-30 – 2026-12-31) | 71 | 0 | 5 | 0 | 1 | 28 |
| P1 (2027-01-01 – 2027-01-05) | 97 | 1 | 0 | 0 | 5 | 32 |
| P2 (2027-01-06 – 2027-01-17) | 237 | 10 | 7 | 0 | 20 | 71 |
| remaining (2027-01-18 – horizon) | 1052 | 35 | 45 | 0 | 52 | 183 |

**25 holds lack a usable review date** (inspect separately; don't assume they are far away). 0 holds relate to an earlier date. 3 enabled sources returned empty, failed, or were not checked; their inventory is unknown.

### Known listing details (not missing events)

| Window | Date only / time TBA | Doors or listed time, not confirmed showtime | Type unclassified | Music with no style evidence |
| --- | ---: | ---: | ---: | ---: |
| P0 | 2 | 38 | 10 | 14 |
| P1 | 3 | 69 | 15 | 18 |
| P2 | 17 | 153 | 78 | 56 |
| remaining | 51 | 775 | 617 | 199 |

These detail categories can overlap. Unknown optional fields such as price, end time or artwork do not themselves indicate a missing event. No coverage percentage is inferred from this run.

### Today and tomorrow — review first

Review original links and resolve urgent records first. These examples are capped; see the full candidate, hold, and published-validation reports for all records.

**New candidates awaiting approval (0)**

**Source holds to investigate (6)**
- source date unknown; approved 2026-12-30 · Hear You Loud & Queer Holiday Comedy Show — Review existing listing; Missing full weekday/year or source-provided UTC date on official show card https://www.etix.com/ticket/p/54491098/hear-you-loud-queer-holiday-comedy-show-portland-show-bar-at-revolution-hall
- 2026-12-31 · New Year's Eve Ball — Review existing listing; Coffin Club provider ID or ticket link matches an existing event; review the billing, link and time before changing that listing https://tickets.venuepilot.com/e/new-year-s-eve-ball-2026-12-31-the-coffin-portland-24ef1a
- 2026-12-31 · JERRY JOSEPH & THE JACKMORMONS with Brooklyn Dell & The Revelators — Review existing listing; Original Dante's permalink matches an existing occurrence; review changed billing or showtime https://www.danteslive.com/tm-event/jerry-joseph/
- 2026-12-31 · Dirt Twins + Sad Horse + The Fur Coats + RLLRBLL — Check identity / possible gap; Same venue/date; different existing bill; manual comparison https://app.opendate.io/e/dirt-twins-sad-horse-the-fur-coats-rllrbll-december-31-2026-817030
- 2026-12-31 · The Disco Biscuits NYE — Review existing listing; Original Revolution Hall Etix ID, date and room match an existing listing; review title, link, time and availability https://www.etix.com/ticket/p/95972752/the-disco-biscuits-nye-portland-revolution-hall
- 1 more in the full report.

**Previously approved listings needing source recheck (28)**
- 2026-12-30 · Arlene Schnitzer Concert Hall · Oregon Symphony: New Year’s Eve with Beethoven’s Ninth — No active source observation for this occurrence https://orsymphony.org/productions/2627/new-years-eve-with-beethovens-ninth
- 2026-12-30 · Show Bar at Revolution Hall · Hear You Loud & Queer Holiday Comedy Show — Missing full weekday/year or source-provided UTC date on official show card https://www.etix.com/ticket/p/54491098/hear-you-loud-queer-holiday-comedy-show-portland-show-bar-at-revolution-hall
- 2026-12-30 · Laurelthirst Public House · Rhapsody in Red — No active source observation for this occurrence https://laurelthirst.com/events/rhapsody-in-red-26/var/ri-2.l-L1/
- 2026-12-30 · The Blue Diamond · Vintage Soul — No active source observation for this occurrence https://bluediamondpdx.net/event/soul-cookin-2/2026-12-30/
- 2026-12-30 · The Goodfoot · Thirsty City — No active source observation for this occurrence https://thegoodfoot.com/events/thirsty-city-8pm-doors/
- 23 more in the full report.

## Source health (this run)

A successful fetch only confirms the configured endpoint responded; it does **not** establish complete venue coverage. Empty sources and failures require investigation. Held records include missing/ambiguous data, not just new-event conflicts.

| Source | Result | Items checked | New | Music | Unclassified | With art | Held | Skipped |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Black Water | Checked | 12 | 0 | 0 | 0 | 0 | 1 | 11 |
| High Water Mark | Checked | 60 | 0 | 0 | 0 | 0 | 0 | 60 |
| Soundcontrol PDX | Checked | 7 | 0 | 0 | 0 | 0 | 3 | 4 |
| Twilight Cafe and Bar | Checked | 39 | 7 | 7 | 0 | 7 | 0 | 32 |
| The Coffin Club | Checked | 25 | 0 | 0 | 0 | 0 | 10 | 15 |
| Star Theater | Checked | 48 | 0 | 0 | 0 | 0 | 1 | 47 |
| Dante's | Checked | 50 | 13 | 13 | 0 | 13 | 15 | 22 |
| Roseland Theater | Checked | 37 | 0 | 0 | 0 | 0 | 2 | 35 |
| Wonder Ballroom | Checked | 28 | 0 | 0 | 0 | 0 | 1 | 27 |
| Hawthorne Theatre | Checked | 39 | 0 | 0 | 0 | 0 | 1 | 38 |
| Crystal Ballroom | FAILED | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Revolution Hall | Checked | 30 | 0 | 0 | 0 | 0 | 4 | 26 |
| Mississippi Studios / Polaris Hall | Checked | 125 | 2 | 0 | 2 | 2 | 6 | 117 |
| Doug Fir Lounge | Checked | 38 | 0 | 0 | 0 | 0 | 2 | 36 |
| Stumptown Music Hall (official AXS) | FAILED | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Monqui Presents | Checked | 112 | 0 | 0 | 0 | 0 | 45 | 67 |
| Lonely God | Checked | 28 | 1 | 0 | 0 | 1 | 1 | 26 |
| Extradition | Checked | 5 | 0 | 0 | 0 | 0 | 0 | 5 |
| Turn! Turn! Turn! | Checked | 14 | 0 | 0 | 0 | 0 | 1 | 13 |
| Kenton Club | Checked | 10 | 0 | 0 | 0 | 0 | 0 | 10 |
| Holocene | Checked | 58 | 0 | 0 | 0 | 0 | 9 | 49 |
| The Off Beat / Friends of Noise | Checked | 12 | 0 | 0 | 0 | 0 | 0 | 12 |
| Aladdin Theater | Checked | 79 | 0 | 0 | 0 | 0 | 5 | 74 |
| Mission Theater | Checked | 55 | 0 | 0 | 0 | 0 | 3 | 52 |
| Nova PDX | Checked | 11 | 0 | 0 | 0 | 0 | 0 | 11 |
| Lola's Room | Checked | 14 | 0 | 0 | 0 | 0 | 1 | 13 |
| The Showdown | Checked | 45 | 0 | 0 | 0 | 0 | 1 | 44 |
| 45 East | Checked | 22 | 1 | 1 | 0 | 1 | 0 | 21 |
| The Six (Midnight PDX Bar) | Checked | 5 | 0 | 0 | 0 | 0 | 0 | 5 |
| Mammoth Northwest | Checked | 70 | 0 | 0 | 0 | 0 | 6 | 64 |
| The 1905 | Checked | 8 | 1 | 1 | 0 | 1 | 1 | 6 |
| Jack London Revue | Checked | 50 | 0 | 0 | 0 | 0 | 6 | 44 |
| Alberta Street Pub | Checked | 54 | 0 | 0 | 0 | 0 | 0 | 54 |
| Alberta Rose Theatre | Checked | 58 | 0 | 0 | 0 | 0 | 10 | 48 |
| A Beat Happening | EMPTY | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Mississippi Pizza / Atlantis Lounge | Checked | 55 | 21 | 15 | 4 | 0 | 8 | 26 |
| REALM PDX | Checked | 30 | 0 | 0 | 0 | 0 | 0 | 30 |
| Oregon Convention Center | Checked | 2 | 0 | 0 | 0 | 0 | 0 | 2 |
| SOS Booking & Production | Checked | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| White Eagle Saloon | Checked | 46 | 0 | 0 | 0 | 0 | 3 | 43 |
| Al’s Den | Checked | 99 | 0 | 0 | 0 | 0 | 14 | 85 |
| Starday Tavern | Checked | 3 | 0 | 0 | 0 | 0 | 0 | 3 |
| No Fun | Checked | 31 | 0 | 0 | 0 | 0 | 0 | 31 |

Historical/outside-window rows separated from actionable review counts: starday-tavern 1593.

### Classification review

New candidate categories: **Music** 37 · **Performance** 3 · **Unclassified** 6.
**6 unclassified** candidates need evidence-based review; artist names and venue reputation alone are not genre evidence. Do not auto-label all venue events as Music.

- Mississippi Studios: Your Song: A Valentine’s Singalong Tribute to Elton John — https://www.etix.com/ticket/p/68828085/your-songa-valentines-singalong-tribute-to-elton-john-portland-mississippi-studios
- Mississippi Studios: Your Song: A Valentine’s Singalong Tribute to Elton John — https://www.etix.com/ticket/p/31176809/your-songa-valentines-singalong-tribute-to-elton-john-portland-mississippi-studios
- Mississippi Pizza / Atlantis Lounge: River Scheuerell & Eros Faulk — https://mississippipizza.com/event/river-scheuerell-eros-faulk/
- Mississippi Pizza / Atlantis Lounge: The Occidental Tourists — https://mississippipizza.com/event/the-occidental-tourists-3/
- Mississippi Pizza / Atlantis Lounge: FREE! Covers Only — https://mississippipizza.com/event/free-covers-only/
- Mississippi Pizza / Atlantis Lounge: Brazi Beats — https://mississippipizza.com/event/brazi-beats-2/

### Connections requiring work

- High Limit Room: **adapter-needed** (priority venue).
- Doomtown PDX: **adapter-needed**.
- Shanghai Tunnel: **adapter-needed**.
- Republic Cafe / Ming Lounge: **adapter-needed**.
- B-Side Tavern: **adapter-needed**.
- Wyrd Hut: **adapter-needed**.
- Star Bar: **adapter-needed**.
- Moda Center: **adapter-needed**.
- The Alleyway: **adapter-needed**.
- AZØTH: **adapter-needed**.
- Hawthorne Lounge: **adapter-needed**.
- Word Virus Books: **adapter-needed**.
- The Goodfoot: **adapter-needed**.
- Keys Lounge: **adapter-needed**.
- Music Millennium: **source-blocked**.
- Laurelthirst Public House: **adapter-needed**.
- My Vinyl Underground / Jigsaw Records: **adapter-needed**.
- The Get Down — official Tixr group: **adapter-needed**.
- Oregon Symphony concert calendar: **adapter-needed**.
- The Blue Diamond: **adapter-needed**.
- Kelly’s Olympian: **adapter-needed**.
- Havalina: **adapter-needed**.
- The Spare Room: **adapter-needed**.
- Artichoke Community Music: **adapter-needed**.
- Hostel Cafe: **adapter-needed**.

### Failed source checks

- crystal-ballroom: The operation was aborted due to timeout
- stumptown-music-hall: Original page HTTP 403


## Changes to previously published events (review only)

Compared only **uniquely matched event-specific primary URLs** or the same verified Off Beat provider occurrence (ID, date, room) or original Coffin VenuePilot event suffix or Turn OpenDate event ID or Revolution Hall Etix ID (same room/date) found again in this run. An event absent from a source feed is not proof of cancellation. Different labels for doors and showtime are not treated as changes. **Nothing is edited or deleted automatically.**

**Potential changes: 12** · Ambiguous matching source URLs: 21.

| Change | Venue and event | Approved → observed | Official event evidence |
| --- | --- | --- | --- |
| Original listing details require review | No Fun — A Very Nirvana New Year: Sludge FORMATION • Creep O-Negative | billing: A Very Nirvana New Year: Sludge FORMATION • Creep O-Negative; new source-billed artists or artist links | https://www.nofunportland.com/events/a-very-nirvana-new-year |
| Date changed | Mississippi Pizza / Atlantis Lounge — FREE! Acoustic Song Sharing Circle | 2027-01-03 → 2027-01-10 | https://mississippipizza.com/event/free-acoustic-song-sharing-circle-2/ |
| Original listing details require review | Polaris Hall — Stomptown | doors 18:00 → 18:30 | https://www.etix.com/ticket/p/92800626/stomptown-portland-polaris-hall |
| Listed time changed | Mississippi Pizza / Atlantis Lounge — Mr. Hoo | 00:00 → 17:00 | https://mississippipizza.com/event/mr-hoo-4/ |
| Listed time changed | Star Theater — Midwinter Indulgence | 18:00 → 19:00 | https://www.startheaterportland.com/tm-event/midwinter-indulgence/ |
| Original listing details require review | No Fun — Space Vampires • Girl Drink Drunks • The Shitfits | billing: Space Vampires • Girl Drink Drunks • The Shitfits; new source-billed artists or artist links | https://www.nofunportland.com/events/space-vampires-girl-drink-drunks-the-shitfits |
| Listed time changed | Hawthorne Theatre — CODEFENDANTS + Jakob Nowell and THE CASTLE | 20:00 → 19:00 | https://hawthornetheatre.com/event/codefendants-jakob-nowell-and-the-castle/hawthorne-theatre/portland-oregon/ |
| Original listing details require review | No Fun — Strangle the Priest • TBA • TBA | billing: Strangle the Priest • The Plane Crash • The Hatchets; new source-billed artists or artist links | https://www.nofunportland.com/events/strangle-the-priest-tba-tba |
| Original listing details require review | No Fun — When We Met • TBA • TBA | billing: When We Met • Polybanderous • MANX; new source-billed artists or artist links | https://www.nofunportland.com/events/when-we-met-tba-tba |
| Original Turn billing / ticket link changed | Turn! Turn! Turn! — Dirt Twins + The Fur Coats + Sad Horse + RLLRBLL | Dirt Twins + The Fur Coats + Sad Horse + RLLRBLL → Dirt Twins + Sad Horse + The Fur Coats + RLLRBLL (same OpenDate event ID; review billing, date and time) | https://app.opendate.io/e/dirt-twins-sad-horse-the-fur-coats-rllrbll-december-31-2026-817030 |
| Original Revolution Hall ticket title / link changed | Revolution Hall — SOLD OUT: The Disco Biscuits NYE | SOLD OUT: The Disco Biscuits NYE → The Disco Biscuits NYE (same Etix event ID, date and room; review details) | https://www.etix.com/ticket/p/95972752/the-disco-biscuits-nye-portland-revolution-hall |
| Original Revolution Hall ticket title / link changed | Show Bar at Revolution Hall — Locked On Blazers (Live Podcast) | Locked On Blazers (Live Podcast) → SOLD OUT: Locked On Blazers (Live Podcast) (same Etix event ID, date and room; review details); sold-out label observed, verify current availability | https://www.etix.com/ticket/p/86641653/sold-outlocked-on-blazers-live-podcast-portland-show-bar-at-revolution-hall |

The 21 ambiguous URLs were not classified as changes. Investigate duplicated or reused event links before updating any approved listing.

## Artist evidence ingestion pilot (this run)

Distinct valid source occurrences before reconciliation, including already-published events. Structured rosters do not establish full lineup completeness. Unclassified event types are excluded from the known-music denominator. No source support is inferred from a failed or empty run.

| Source | Status | Observed | Known music | Structured roster | Matched bills | Performer records | Matched | Unmatched | New genre on bill | Lineup unverified |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| twilight | checked | 23 | 23 | 23 | 0 | 23 | 0 | 23 | 0 | 23 |

### Unmatched artist identity diagnostics

Reasons are evidence gaps, not genre assertions. Name and URL candidate counts are separate: a missing link can also coincide with a registry gap. Only uniquely matched name-and-link pairs qualify for reuse.

| Source | Reason | Performer observations |
| --- | --- | ---: |
| twilight | missing-identity-link | 23 |

#### twilight — individual unresolved performers

| Date | Event | Performer | Reason | Registry name candidates | Registry URL candidates | Source identity links | Original listing |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| 2026-12-31 | Understatement of the Year (Pop-Punk Covers)-A NYE Pop-Punk Dance Party! | Understatement of the Year (Pop-Punk Covers)-A NYE Pop-Punk Dance Party! | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469468/understatement-of-the-year-pop-punk-covers-a-nye-pop-punk-dance-party |
| 2027-01-02 | Witch, Please! "Sparkle Motion"-Your Monthly Magical Queer Dance Party w/ Dj Blanche Deverheaux | Witch, Please! "Sparkle Motion"-Your Monthly Magical Queer Dance Party w/ Dj Blanche Deverheaux | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469263/witch-please-sparkle-motion-your-monthly-magical-queer-dance-party-w-dj-blanche-deverheaux |
| 2027-01-03 | Conjurer w/ Armed for Apocalypse &amp; Guest | Conjurer w/ Armed for Apocalypse &amp; Guest | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/468546/conjurer-w-armed-for-apocalypse-guest |
| 2027-01-05 | Twilight Open Mic Night-Hosted by Jess Bushnell | Twilight Open Mic Night-Hosted by Jess Bushnell | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469883/twilight-open-mic-night-hosted-by-jess-bushnell |
| 2027-01-06 | Wicked Wednesday w/ DJ Barbie Saint &amp; DJ Speedo | Wicked Wednesday w/ DJ Barbie Saint &amp; DJ Speedo | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469884/wicked-wednesday-w-dj-barbie-saint-dj-speedo |
| 2027-01-08 | Gossip! 5 Minutes in Drama-Portland Dating Edition w/ Mx. Dahlia Belle, Nick Altishin, Danelle Porter | Gossip! 5 Minutes in Drama-Portland Dating Edition w/ Mx. Dahlia Belle, Nick Altishin, Danelle Porter | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470559/-gossip-5-minutes-in-drama-portland-dating-edition-w-mx-dahlia-belle-nick-altishin-danelle-porter |
| 2027-01-09 | Cumbia Night!!! | Cumbia Night!!! | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470228/cumbia-night |
| 2027-01-15 | Dark Oz w/ Barely Man Enough, Dartgun &amp; The Vignettes, Doombia | Dark Oz w/ Barely Man Enough, Dartgun &amp; The Vignettes, Doombia | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470487/dark-oz-w-barely-man-enough-dartgun-the-vignettes-doombia |
| 2027-01-16 | The Pantry Boys w/ Thee Daywalkers, Bull Thistle | The Pantry Boys w/ Thee Daywalkers, Bull Thistle | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470489/the-pantry-boys-w-thee-daywalkers-bull-thistle |
| 2027-01-21 | Noche de Reggaeton Y2K w/ NIKKI WILD MIND &amp; DJs Josefina del Norte &amp; Lissex | Noche de Reggaeton Y2K w/ NIKKI WILD MIND &amp; DJs Josefina del Norte &amp; Lissex | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470490/noche-de-reggaeton-y2k-w-nikki-wild-mind-djs-josefina-del-norte-lissex |
| 2027-01-22 | Popular Front w/ Equalize, Chained Heat, Carny Cumm | Popular Front w/ Equalize, Chained Heat, Carny Cumm | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470488/popular-front-w-equalize-chained-heat-carny-cumm |
| 2027-01-28 | Shanea w/ Cooler King, Scratching Tongues, Poptimism | Shanea w/ Cooler King, Scratching Tongues, Poptimism | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470168/shanea-w-cooler-king-scratching-tongues-poptimism |
| 2027-01-29 | Sad Boy Union w/ 3ST, Vicious Cycle, WALLCRAWLER | Sad Boy Union w/ 3ST, Vicious Cycle, WALLCRAWLER | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470557/sad-boy-union-w-3st-vicious-cycle-wallcrawler |
| 2027-01-30 | DAMAG3 (Album Release Party) | DAMAG3 (Album Release Party) | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470564/damag3-album-release-party |
| 2027-02-06 | NOpeFX (NOFX Tribute) w/ Me Last and the Takey Takeys (Me First and the Gimme Gimmes Tribute) | NOpeFX (NOFX Tribute) w/ Me Last and the Takey Takeys (Me First and the Gimme Gimmes Tribute) | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470561/nopefx-nofx-tribute-w-me-last-and-the-takey-takeys-me-first-and-the-gimme-gimmes-tribute |
| 2027-02-09 | Possessed by Paul James w/ Lightnin' Luke, Aage Birch | Possessed by Paul James w/ Lightnin' Luke, Aage Birch | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470558/possessed-by-paul-james-w-lightnin-luke-aage-birch |
| 2027-02-12 | Benefit for BAYAN Peace Mission w/ Scratching Tongues, Cosmic Threats, Hey There | Benefit for BAYAN Peace Mission w/ Scratching Tongues, Cosmic Threats, Hey There | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470417/benefit-for-bayan-peace-mission-w-scratching-tongues-cosmic-threats-hey-there |
| 2027-02-13 | Scott Pilgrim vs. The Dance Floor-A night of Dance-Punk, Electroclash, Indietronic | Scott Pilgrim vs. The Dance Floor-A night of Dance-Punk, Electroclash, Indietronic | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469290/scott-pilgrim-vs-the-dance-floor-a-night-of-dance-punk-electroclash-indietronic |
| 2027-02-17 | Ebenezer &amp; The Scrooges w/ Jeshua Marshal, BAE | Ebenezer &amp; The Scrooges w/ Jeshua Marshal, BAE | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470355/ebenezer-the-scrooges-w-jeshua-marshal-bae |
| 2027-03-17 | "St Paddy's Day Assault" w/ Red Panda Death March w/ Archvile, Kill.Murder.Kill, Maneater | "St Paddy's Day Assault" w/ Red Panda Death March w/ Archvile, Kill.Murder.Kill, Maneater | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470560/st-paddys-day-assault-w-red-panda-death-march-w-archvile-killmurderkill-maneater |
| 2027-03-18 | Lesser Demons w/ Ray Ramano, Goodtime Cowboy | Lesser Demons w/ Ray Ramano, Goodtime Cowboy | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470416/-lesser-demons-w-ray-ramano-goodtime-cowboy |
| 2027-03-19 | Los Hackals w/ Diva Knievel, Complaint Department | Los Hackals w/ Diva Knievel, Complaint Department | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470563/los-hackals-w-diva-knievel-complaint-department |
| 2027-04-24 | Trans Panic w/ Lizz Shine &amp; The HRT, Juliet &amp; the East | Trans Panic w/ Lizz Shine &amp; The HRT, Juliet &amp; the East | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470162/trans-panic-w-lizz-shine-the-hrt-juliet-the-east |

### Collapsed lineup research (candidates only)

These names are parsed from a source field that repeats the full event title without identity links. They are leads, not verified artist identities or genre claims. Registry name candidates never authorize reuse. Program and ambiguous titles may require manual interpretation.

| Source | Collapsed fields | Fields with candidates | Artist candidate observations | Unparsed fields |
| --- | ---: | ---: | ---: | ---: |
| twilight | 23 | 17 | 50 | 6 |

| Date | Original event title | Parsing status | Artist candidates (registry name candidates in parentheses) | Original listing |
| --- | --- | --- | --- | --- |
| 2026-12-31 | Understatement of the Year (Pop-Punk Covers)-A NYE Pop-Punk Dance Party! | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469468/understatement-of-the-year-pop-punk-covers-a-nye-pop-punk-dance-party |
| 2027-01-02 | Witch, Please! "Sparkle Motion"-Your Monthly Magical Queer Dance Party w/ Dj Blanche Deverheaux | candidate-lineup | Dj Blanche Deverheaux (0) | https://www.twilightcafeandbar.com/event/469263/witch-please-sparkle-motion-your-monthly-magical-queer-dance-party-w-dj-blanche-deverheaux |
| 2027-01-03 | Conjurer w/ Armed for Apocalypse &amp; Guest | candidate-lineup | Conjurer (1); Armed for Apocalypse (1) | https://www.twilightcafeandbar.com/event/468546/conjurer-w-armed-for-apocalypse-guest |
| 2027-01-05 | Twilight Open Mic Night-Hosted by Jess Bushnell | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469883/twilight-open-mic-night-hosted-by-jess-bushnell |
| 2027-01-06 | Wicked Wednesday w/ DJ Barbie Saint &amp; DJ Speedo | candidate-lineup | Wicked Wednesday (0); DJ Barbie Saint &amp; DJ Speedo (0) | https://www.twilightcafeandbar.com/event/469884/wicked-wednesday-w-dj-barbie-saint-dj-speedo |
| 2027-01-08 | Gossip! 5 Minutes in Drama-Portland Dating Edition w/ Mx. Dahlia Belle, Nick Altishin, Danelle Porter | candidate-lineup | Gossip! 5 Minutes in Drama-Portland Dating Edition (0); Mx. Dahlia Belle (0); Nick Altishin (0); Danelle Porter (0) | https://www.twilightcafeandbar.com/event/470559/-gossip-5-minutes-in-drama-portland-dating-edition-w-mx-dahlia-belle-nick-altishin-danelle-porter |
| 2027-01-09 | Cumbia Night!!! | ambiguous-single-title | (manual review) | https://www.twilightcafeandbar.com/event/470228/cumbia-night |
| 2027-01-15 | Dark Oz w/ Barely Man Enough, Dartgun &amp; The Vignettes, Doombia | candidate-lineup | Dark Oz (0); Barely Man Enough (0); Dartgun &amp; The Vignettes (0); Doombia (0) | https://www.twilightcafeandbar.com/event/470487/dark-oz-w-barely-man-enough-dartgun-the-vignettes-doombia |
| 2027-01-16 | The Pantry Boys w/ Thee Daywalkers, Bull Thistle | candidate-lineup | The Pantry Boys (0); Thee Daywalkers (0); Bull Thistle (0) | https://www.twilightcafeandbar.com/event/470489/the-pantry-boys-w-thee-daywalkers-bull-thistle |
| 2027-01-21 | Noche de Reggaeton Y2K w/ NIKKI WILD MIND &amp; DJs Josefina del Norte &amp; Lissex | candidate-lineup | Noche de Reggaeton Y2K (0); NIKKI WILD MIND &amp; DJs Josefina del Norte &amp; Lissex (0) | https://www.twilightcafeandbar.com/event/470490/noche-de-reggaeton-y2k-w-nikki-wild-mind-djs-josefina-del-norte-lissex |
| 2027-01-22 | Popular Front w/ Equalize, Chained Heat, Carny Cumm | candidate-lineup | Popular Front (0); Equalize (0); Chained Heat (0); Carny Cumm (0) | https://www.twilightcafeandbar.com/event/470488/popular-front-w-equalize-chained-heat-carny-cumm |
| 2027-01-28 | Shanea w/ Cooler King, Scratching Tongues, Poptimism | candidate-lineup | Shanea (0); Cooler King (0); Scratching Tongues (0); Poptimism (0) | https://www.twilightcafeandbar.com/event/470168/shanea-w-cooler-king-scratching-tongues-poptimism |
| 2027-01-29 | Sad Boy Union w/ 3ST, Vicious Cycle, WALLCRAWLER | candidate-lineup | Sad Boy Union (0); 3ST (0); Vicious Cycle (0); WALLCRAWLER (0) | https://www.twilightcafeandbar.com/event/470557/sad-boy-union-w-3st-vicious-cycle-wallcrawler |
| 2027-01-30 | DAMAG3 (Album Release Party) | program-review | (manual review) | https://www.twilightcafeandbar.com/event/470564/damag3-album-release-party |
| 2027-02-06 | NOpeFX (NOFX Tribute) w/ Me Last and the Takey Takeys (Me First and the Gimme Gimmes Tribute) | candidate-lineup | NOpeFX (NOFX Tribute) (0); Me Last and the Takey Takeys (Me First and the Gimme Gimmes Tribute) (0) | https://www.twilightcafeandbar.com/event/470561/nopefx-nofx-tribute-w-me-last-and-the-takey-takeys-me-first-and-the-gimme-gimmes-tribute |
| 2027-02-09 | Possessed by Paul James w/ Lightnin' Luke, Aage Birch | candidate-lineup | Possessed by Paul James (0); Lightnin' Luke (0); Aage Birch (0) | https://www.twilightcafeandbar.com/event/470558/possessed-by-paul-james-w-lightnin-luke-aage-birch |
| 2027-02-12 | Benefit for BAYAN Peace Mission w/ Scratching Tongues, Cosmic Threats, Hey There | candidate-lineup | Scratching Tongues (0); Cosmic Threats (0); Hey There (0) | https://www.twilightcafeandbar.com/event/470417/benefit-for-bayan-peace-mission-w-scratching-tongues-cosmic-threats-hey-there |
| 2027-02-13 | Scott Pilgrim vs. The Dance Floor-A night of Dance-Punk, Electroclash, Indietronic | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469290/scott-pilgrim-vs-the-dance-floor-a-night-of-dance-punk-electroclash-indietronic |
| 2027-02-17 | Ebenezer &amp; The Scrooges w/ Jeshua Marshal, BAE | candidate-lineup | Ebenezer &amp; The Scrooges (0); Jeshua Marshal (0); BAE (0) | https://www.twilightcafeandbar.com/event/470355/ebenezer-the-scrooges-w-jeshua-marshal-bae |
| 2027-03-17 | "St Paddy's Day Assault" w/ Red Panda Death March w/ Archvile, Kill.Murder.Kill, Maneater | ambiguous-billing | (manual review) | https://www.twilightcafeandbar.com/event/470560/st-paddys-day-assault-w-red-panda-death-march-w-archvile-killmurderkill-maneater |
| 2027-03-18 | Lesser Demons w/ Ray Ramano, Goodtime Cowboy | candidate-lineup | Lesser Demons (0); Ray Ramano (0); Goodtime Cowboy (0) | https://www.twilightcafeandbar.com/event/470416/-lesser-demons-w-ray-ramano-goodtime-cowboy |
| 2027-03-19 | Los Hackals w/ Diva Knievel, Complaint Department | candidate-lineup | Los Hackals (0); Diva Knievel (0); Complaint Department (0) | https://www.twilightcafeandbar.com/event/470563/los-hackals-w-diva-knievel-complaint-department |
| 2027-04-24 | Trans Panic w/ Lizz Shine &amp; The HRT, Juliet &amp; the East | candidate-lineup | Trans Panic (1); Lizz Shine &amp; The HRT (0); Juliet &amp; the East (0) | https://www.twilightcafeandbar.com/event/470162/trans-panic-w-lizz-shine-the-hrt-juliet-the-east |

### Prior approved performer evidence (identity research leads only)

These records connect an extracted name to artist-specific Bandcamp evidence from a different approved original event. They do not establish that the same artist plays the current event. Review identity before binding or transferring genres.

| Current event | Candidate | Prior artist profile | Prior original listing | Prior genre evidence |
| --- | --- | --- | --- | --- |

## New candidates: 46

- twilight: 7 proposals
- dantes: 13 proposals
- mississippi-polaris: 2 proposals
- lonely-god: 1 proposals
- 45-east: 1 proposals
- the-1905: 1 proposals
- atlantis-lounge: 21 proposals

| Date | Event | Venue | Listed time | Primary listing |
| --- | --- | --- | --- | --- |
| 2027-01-08 | Gossip! 5 Minutes in Drama-Portland Dating Edition w/ Mx. Dahlia Belle, Nick Altishin, Danelle Porter | Twilight Cafe and Bar | 20:00 (doors/show unverified) | https://www.twilightcafeandbar.com/event/470559/-gossip-5-minutes-in-drama-portland-dating-edition-w-mx-dahlia-belle-nick-altishin-danelle-porter |
| 2027-01-29 | Sad Boy Union w/ 3ST, Vicious Cycle, WALLCRAWLER | Twilight Cafe and Bar | 20:30 (doors/show unverified) | https://www.twilightcafeandbar.com/event/470557/sad-boy-union-w-3st-vicious-cycle-wallcrawler |
| 2027-01-30 | DAMAG3 (Album Release Party) | Twilight Cafe and Bar | 20:00 (doors/show unverified) | https://www.twilightcafeandbar.com/event/470564/damag3-album-release-party |
| 2027-02-06 | NOpeFX (NOFX Tribute) w/ Me Last and the Takey Takeys (Me First and the Gimme Gimmes Tribute) | Twilight Cafe and Bar | 20:00 (doors/show unverified) | https://www.twilightcafeandbar.com/event/470561/nopefx-nofx-tribute-w-me-last-and-the-takey-takeys-me-first-and-the-gimme-gimmes-tribute |
| 2027-02-09 | Possessed by Paul James w/ Lightnin' Luke, Aage Birch | Twilight Cafe and Bar | 20:30 (doors/show unverified) | https://www.twilightcafeandbar.com/event/470558/possessed-by-paul-james-w-lightnin-luke-aage-birch |
| 2027-03-17 | "St Paddy's Day Assault" w/ Red Panda Death March w/ Archvile, Kill.Murder.Kill, Maneater | Twilight Cafe and Bar | 20:00 (doors/show unverified) | https://www.twilightcafeandbar.com/event/470560/st-paddys-day-assault-w-red-panda-death-march-w-archvile-killmurderkill-maneater |
| 2027-03-19 | Los Hackals w/ Diva Knievel, Complaint Department | Twilight Cafe and Bar | 20:30 (doors/show unverified) | https://www.twilightcafeandbar.com/event/470563/los-hackals-w-diva-knievel-complaint-department |
| 2027-01-15 | HOTWAX disco~glam~metal~punk~hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop-4/ |
| 2027-01-16 | SMASH disco~glam~metal~punk-hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/smash-discoglammetalpunk-hiphop-3/ |
| 2027-01-23 | SMASH disco~glam~metal~punk-hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/smash-discoglammetalpunk-hiphop-4/ |
| 2027-01-29 | HOTWAX disco~glam~metal~punk~hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop-6/ |
| 2027-01-30 | SMASH disco~glam~metal~punk-hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/smash-discoglammetalpunk-hiphop-5/ |
| 2027-02-05 | HOTWAX disco~glam~metal~punk~hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop-7/ |
| 2027-02-06 | SMASH disco~glam~metal~punk-hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/smash-discoglammetalpunk-hiphop-6/ |
| 2027-02-12 | HOTWAX disco~glam~metal~punk~hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop-8/ |
| 2027-02-13 | SMASH disco~glam~metal~punk-hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/smash-discoglammetalpunk-hiphop-7/ |
| 2027-02-19 | HOTWAX disco~glam~metal~punk~hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop-9/ |
| 2027-02-20 | SMASH disco~glam~metal~punk-hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/smash-discoglammetalpunk-hiphop-8/ |
| 2027-02-26 | HOTWAX disco~glam~metal~punk~hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop-10/ |
| 2027-02-27 | SMASH disco~glam~metal~punk-hiphop | Dante's | 23:55 (doors/show unverified) | https://www.danteslive.com/tm-event/smash-discoglammetalpunk-hiphop-9/ |
| 2027-02-12 | Your Song: A Valentine’s Singalong Tribute to Elton John | Mississippi Studios | 20:00 (doors/show unverified) | https://www.etix.com/ticket/p/68828085/your-songa-valentines-singalong-tribute-to-elton-john-portland-mississippi-studios |
| 2027-02-13 | Your Song: A Valentine’s Singalong Tribute to Elton John | Mississippi Studios | 20:00 (doors/show unverified) | https://www.etix.com/ticket/p/31176809/your-songa-valentines-singalong-tribute-to-elton-john-portland-mississippi-studios |
| 2027-01-15 | Elsewhere: A variety show featuring drag, burlesque, & beyond. | Swan Dive | 20:00 (doors/show unverified) | https://app.opendate.io/e/elsewhere-a-variety-show-featuring-drag-burlesque-beyond-january-15-2027-823476 |
| 2027-02-05 | SKWEEZY JIBBS | 45 East | 00:00 (doors/show unverified) | https://tixr.com/groups/45east/skweezyjibbs0205 |
| 2027-01-03 | Camille Tredoux — 7:30 PM show | The 1905 | 19:30 (doors/show unverified) | https://the1905.turntabletickets.com/shows/13916/2027-01-03 |
| 2027-01-09 | Forró Beleza | Mississippi Pizza / Atlantis Lounge | 20:00 (doors/show unverified) | https://mississippipizza.com/event/forr%c3%b3-beleza/ |
| 2027-01-11 | Portland Songwriters Open Mic | Mississippi Pizza / Atlantis Lounge | 18:30 (doors/show unverified) | https://mississippipizza.com/event/portland-songwriters-open-mic-2/ |
| 2027-01-13 | River Scheuerell & Eros Faulk | Mississippi Pizza / Atlantis Lounge | 20:30 (doors/show unverified) | https://mississippipizza.com/event/river-scheuerell-eros-faulk/ |
| 2027-01-14 | Red Yarn | Mississippi Pizza / Atlantis Lounge | 17:00 (doors/show unverified) | https://mississippipizza.com/event/red-yarn-3/ |
| 2027-01-16 | Pura Vida Orquesta – Salsa and more | Mississippi Pizza / Atlantis Lounge | 20:30 (doors/show unverified) | https://mississippipizza.com/event/pura-vida-orquesta-salsa-and-more-3/ |
| 2027-01-17 | The Occidental Tourists | Mississippi Pizza / Atlantis Lounge | 19:00 (doors/show unverified) | https://mississippipizza.com/event/the-occidental-tourists-3/ |
| 2027-01-19 | Atlantis Open Mic | Mississippi Pizza / Atlantis Lounge | 19:30 (doors/show unverified) | https://mississippipizza.com/event/atlantis-open-mic-14/ |
| 2027-01-21 | Red Yarn | Mississippi Pizza / Atlantis Lounge | 17:00 (doors/show unverified) | https://mississippipizza.com/event/red-yarn-4/ |
| 2027-01-22 | Brenna Larsen, Stacey Marshall | Mississippi Pizza / Atlantis Lounge | 20:00 (doors/show unverified) | https://mississippipizza.com/event/brenna-larsen-stacey-marshall/ |
| 2027-01-23 | Soda Jinx + Brites + Wifi Baby | Mississippi Pizza / Atlantis Lounge | 20:00 (doors/show unverified) | https://mississippipizza.com/event/soda-jinx-brites-wifi-baby/ |
| 2027-01-24 | Hungry Hungry Hip Hop | Mississippi Pizza / Atlantis Lounge | 20:00 (doors/show unverified) | https://mississippipizza.com/event/hungry-hungry-hip-hop-2/ |
| 2027-01-25 | FREE! Covers Only | Mississippi Pizza / Atlantis Lounge | 19:00 (doors/show unverified) | https://mississippipizza.com/event/free-covers-only/ |
| 2027-01-26 | Atlantis Open Mic | Mississippi Pizza / Atlantis Lounge | 19:30 (doors/show unverified) | https://mississippipizza.com/event/atlantis-open-mic-15/ |
| 2027-01-28 | Red Yarn | Mississippi Pizza / Atlantis Lounge | 17:00 (doors/show unverified) | https://mississippipizza.com/event/red-yarn-5/ |
| 2027-01-30 | Tits Up Comedy | Mississippi Pizza / Atlantis Lounge | 20:00 (doors/show unverified) | https://mississippipizza.com/event/tits-up-comedy/ |
| 2027-02-13 | Cooler King + Keeley Jo + Trades | Mississippi Pizza / Atlantis Lounge | 17:00 (doors/show unverified) | https://mississippipizza.com/event/cooler-king-keeley-jo-trades/ |
| 2027-02-26 | Brazi Beats | Mississippi Pizza / Atlantis Lounge | 20:30 (doors/show unverified) | https://mississippipizza.com/event/brazi-beats-2/ |
| 2027-03-05 | BbyMutha | Mississippi Pizza / Atlantis Lounge | 20:00 (doors/show unverified) | https://mississippipizza.com/event/bbymutha/ |
| 2027-03-10 | FREE! John Aaron Cockburn | Mississippi Pizza / Atlantis Lounge | 20:00 (doors/show unverified) | https://mississippipizza.com/event/free-john-aaron-cockburn/ |
| 2027-03-25 | STAND-UP: Toni Nagy | Mississippi Pizza / Atlantis Lounge | 20:30 (doors/show unverified) | https://mississippipizza.com/event/stand-up-toni-nagy/ |
| 2027-07-09 | Maurice | Mississippi Pizza / Atlantis Lounge | 20:00 (doors/show unverified) | https://mississippipizza.com/event/maurice/ |

## Held for review: 160

- [revolution-hall] (source date unknown; approved 2026-12-30) Hear You Loud & Queer Holiday Comedy Show — Missing full weekday/year or source-provided UTC date on official show card [Related approved listing: Hear You Loud & Queer Holiday Comedy Show, 2026-12-30; review details] https://www.etix.com/ticket/p/54491098/hear-you-loud-queer-holiday-comedy-show-portland-show-bar-at-revolution-hall
- [coffin-club] (2026-12-31) New Year's Eve Ball — Coffin Club provider ID or ticket link matches an existing event; review the billing, link and time before changing that listing [Related approved listing: New Year's Eve Ball: Altar De Fey / Deathcharge, 2026-12-31; review details] https://tickets.venuepilot.com/e/new-year-s-eve-ball-2026-12-31-the-coffin-portland-24ef1a
- [dantes] (2026-12-31) JERRY JOSEPH & THE JACKMORMONS with Brooklyn Dell & The Revelators — Original Dante's permalink matches an existing occurrence; review changed billing or showtime [Related approved listing: JERRY JOSEPH, 2026-12-31; review details] https://www.danteslive.com/tm-event/jerry-joseph/
- [lonely-god] (2026-12-31) Dirt Twins + Sad Horse + The Fur Coats + RLLRBLL — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://app.opendate.io/e/dirt-twins-sad-horse-the-fur-coats-rllrbll-december-31-2026-817030
- [revolution-hall] (2026-12-31) The Disco Biscuits NYE — Original Revolution Hall Etix ID, date and room match an existing listing; review title, link, time and availability [Related approved listing: SOLD OUT: The Disco Biscuits NYE, 2026-12-31; review details] https://www.etix.com/ticket/p/95972752/the-disco-biscuits-nye-portland-revolution-hall
- [turn-turn-turn] (2026-12-31) Dirt Twins + Sad Horse + The Fur Coats + RLLRBLL — Original Turn OpenDate event ID matches an existing listing; review billing, link, date and time [Related approved listing: Dirt Twins + The Fur Coats + Sad Horse + RLLRBLL, 2026-12-31; review details] https://app.opendate.io/e/dirt-twins-sad-horse-the-fur-coats-rllrbll-december-31-2026-817030
- [coffin-club] (2027-01-01) HAPPY NEW YEAR! — Holiday greeting only; no public program or ticket details verified [No unique approved match established; check identity] 
- [als-den] (2027-01-02) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279592&venueid=156
- [dantes] (2027-01-02) SMASH disco~glam~metal~punk-hiphop — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.danteslive.com/tm-event/smash-discoglammetalpunk-hiphop/
- [jack-london-revue] (2027-01-02) BURLY-Q REVUE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue/
- [dantes] (2027-01-03) SINFERNO CABARET — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.danteslive.com/tm-event/sinferno-cabaret/
- [coffin-club] (2027-01-06) Italo Disco — Event-specific public page did not corroborate VenuePilot title, Portland room and local start: HTTP 502 [Related approved listing: Italo Disco, 2027-01-06; review details] https://tickets.venuepilot.com/e/italo-disco-2027-01-06-the-coffin-portland-386eef
- [white-eagle-saloon] (2027-01-07) Alpha Cricket — Original McMenamins event ID overlaps another occurrence; review room, dates, billing and clock before changing [Related approved listing: Alpha Cricket / Paulinna Coffin, 2027-01-07; review details] https://www.mcmenamins.com/events/280773-alpha-cricket
- [als-den] (2027-01-08) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279576&venueid=156
- [black-water] (2027-01-08) NEIGHBORHOOD BRATS (CA) / SWEAT (CA) / SNEER BRUTE / PAUSES — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://bar.blackwaterpdx.com/
- [coffin-club] (2027-01-08) DARK DANSE NITE — Event-specific public page did not corroborate VenuePilot title, Portland room and local start: HTTP 502 [Related approved listing: DARK DANSE NITE, 2027-01-08; review details] https://tickets.venuepilot.com/e/dark-danse-nite-2027-01-08-the-coffin-portland-290b9d
- [dantes] (2027-01-08) HOTWAX disco~glam~metal~punk~hiphop — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop-2/
- [alberta-rose-theatre] (2027-01-09) Fernando Viciconte – The Lucky House Album Release with special guest Luther Russell — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/fernando-viciconte-the-lucky-house-album-release-with-special-guest-luther-russell/alberta-rose-theatre/portland-oregon/
- [als-den] (2027-01-09) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279591&venueid=156
- [coffin-club] (2027-01-09) DJ Aurora — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/dj-aurora-2027-01-09-the-coffin-portland-bab231 — Source description (unverified room/admission): Official public event page verified; ticket and door admission details need review. DJ Aurora brings a spooky flavor in the form of darkwave/synthwave/gothwave, retro flavor with a kick of industrial/deathrock/graverock and much more! She is request friendly and is ready to rock the dead & undead!
- [coffin-club] (2027-01-09) Sarcophagus Saloon — Event-specific public page did not corroborate VenuePilot title, Portland room and local start: HTTP 502 [Related approved listing: Sarcophagus Saloon, 2027-01-09; review details] https://tickets.venuepilot.com/e/sarcophagus-saloon-2027-01-09-the-coffin-portland-4c50c8
- [dantes] (2027-01-09) SMASH disco~glam~metal~punk-hiphop — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.danteslive.com/tm-event/smash-discoglammetalpunk-hiphop-2/
- [jack-london-revue] (2027-01-09) BURLY-Q REVUE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue-2/
- [mississippi-polaris] (2027-01-09) SOLD OUT: Lil' Lilith Fair — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/69296420/sold-outlillilith-fair-portland-mississippi-studios
- [als-den] (2027-01-10) ORGANically Dead / Dead in the Den — Original McMenamins event ID overlaps another occurrence; review room, dates, billing and clock before changing [Related approved listing: ORGANically Dead, 2027-01-10; review details] https://www.mcmenamins.com/venueevent.aspx?id=279635&venueid=156
- [atlantis-lounge] (2027-01-10) FREE! Acoustic Song Sharing Circle — Potential reschedule of an existing event URL [No unique approved match established; check identity] https://mississippipizza.com/event/free-acoustic-song-sharing-circle-2/
- [mission-theater] (2027-01-12) OMSI Science Pub: Volcanos, Earthquakes, and Catastrophic Floods: The Geology of the Portland Under Our Feet OMSI Science Pub — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/events/280310-omsi-science-pub-volcanos-earthquakes-and-catastrophic-floods-the-geology-of-the-portland-under-our-feet
- [showdown] (2027-01-13) Whiskey Wednesday with Intermediate Two-Step Lessons and The Spare Parts and J. Killen — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/whiskey-wednesday-with-intermediate-two-step-lessons-and-j-killen/
- [als-den] (2027-01-15) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279575&venueid=156
- [atlantis-lounge] (2027-01-15) FREE! The Portland Old Time Music Gathering — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mississippipizza.com/event/free-the-portland-old-time-music-gathering-2/
- [soundcontrol-pdx] (2027-01-15) Mustard Plug, The Planet Smashers, The Venomous Pinks — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204952/soundcontrol
- [als-den] (2027-01-16) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279590&venueid=156
- [als-den] (2027-01-16) Ripple & Roses: A celebration of The Grateful Dead / Dead in the Den — Original McMenamins event ID overlaps another occurrence; review room, dates, billing and clock before changing [Related approved listing: Ripple & Roses: A Celebration of the Grateful Dead, 2027-01-16; review details] https://www.mcmenamins.com/venueevent.aspx?id=279918&venueid=156
- [atlantis-lounge] (2027-01-16) The Mitch Whitaker Band — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mississippipizza.com/event/the-mitch-whitaker-band/
- [dantes] (2027-01-16) Wacken Metal Battle with Battle Cattle , Dying in Salem , Tar Pit , Thrash Course , Two Piece Face , Within Caskets — Original Dante's permalink matches an existing occurrence; review changed billing or showtime [Related approved listing: WACKEN METAL BATTLE, 2027-01-16; review details] https://www.danteslive.com/tm-event/wacken-metal-battle/
- [jack-london-revue] (2027-01-16) BURLY-Q REVUE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue-8/
- [mammoth-nw] (2027-01-16) Elvin Bishop & His Raisin’ Hell Revue — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mammothnw.com/event/elvin-bishop-his-raisin-hell-revue/roseland-theater/portland-oregon/
- [white-eagle-saloon] (2027-01-16) The POF Filthy/Freaky Late Show — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/events/280771-the-pof-filthyfreaky-late-show
- [coffin-club] (2027-01-20) Collision — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/collision-2027-01-20-the-coffin-portland-99ea36 — Source description (unverified room/admission): Official public event page verified; ticket and door admission details need review. darkwave, EDM, industrial, hard beat dance. All genres and decades!
- [dantes] (2027-01-21) Mouthfeel with Lexi Nevermind , Tragic Lovers , Male Biter — Original Dante's permalink matches an existing occurrence; review changed billing or showtime [Related approved listing: MOUTHFEEL with Lexi Nevermind and Male Biter, 2027-01-21; review details] https://www.danteslive.com/tm-event/mouthfeel-with-lexi-nevermind-and-male-biter/
- [als-den] (2027-01-22) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279574&venueid=156
- [dantes] (2027-01-22) All Out with Proleterror , Scontro , Not Here Anymore — Original Dante's permalink matches an existing occurrence; review changed billing or showtime [Related approved listing: All Out (album release) / Not Here (album release) / Proleterror / Scontro, 2027-01-22; review details] https://www.danteslive.com/tm-event/all-out-album-release-with-not-heer-any-more-album-release/
- [dantes] (2027-01-22) HOTWAX disco~glam~metal~punk~hiphop — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop-5/
- [als-den] (2027-01-23) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279589&venueid=156
- [coffin-club] (2027-01-23) SILENCE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/silence-2027-01-23-the-coffin-portland-bcc1ce — Source description (unverified room/admission): Official public event page verified; ticket and door admission details need review. SILENCE : DJ Tobias spinning all vinyl all night! Goth Ebm synth pop and post punk Once you are in the Coffin you’ll dance FOREVER …
- [dantes] (2027-01-23) Western Standard Time with The Cascadians , Weekend Kids — Original Dante's permalink matches an existing occurrence; review changed billing or showtime [Related approved listing: WESTERN STANDARD TIME (Ska Orchestra) with The Cascadians & Weekend Kids, 2027-01-23; review details] https://www.danteslive.com/tm-event/western-standard-time-ska-orchestra-with-the-cascadians-weekend-kids/
- [holocene] (2027-01-23) Dungeons & Drag Queens featuring Heidi N Closet — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-23-dungeons-drag-queens-featuring-heidi-n-closet-early-show
- [soundcontrol-pdx] (2027-01-23) Western Standard Time, The Cascadians, Weekend Kids, Impact Sound! — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204960/soundcontrol
- [white-eagle-saloon] (2027-01-23) Emmy and Everything — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/events/280304-emmy-and-everything
- [alberta-rose-theatre] (2027-01-24) Ballet of Lights: Sleeping Beauty in a Sparkling Show — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/ballet-of-lights-sleeping-beauty-in-a-sparkling-show-6/alberta-rose-theatre/portland-oregon/
- [holocene] (2027-01-27) RENDER FAIRE 2027: FULL DUNGEON ACTIVATION, A Feast of Fools and NPCs feat. Morgan Garrett — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-27-render-faire-2027-full-dungeon-activation-a-feast-of-fools-and-npcs-feat-morgan-
- [dantes] (2027-01-28) The Drowns with Zoinks! , My Life in Black & White — Original Dante's permalink matches an existing occurrence; review changed billing or showtime [Related approved listing: The Drowns with My Life in Black & White, 2027-01-28; review details] https://www.danteslive.com/tm-event/the-drowns-with-guests/
- [holocene] (2027-01-28) Madds Buckley 2026/2027 North American Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-28-madds-buckley-2026-2027-north-american-tour-w-sparkbird
- [alberta-rose-theatre] (2027-01-29) New Wave for the New Year – featuring Glass of Hearts (Blondie), This Year’s Model (Elvis Costello) & Precious (Pretenders) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/new-wave-for-the-new-year-featuring-glass-of-hearts-blondie-this-years-model-elvis-costello-precious-pretenders/alberta-rose-theatre/portland-oregon/
- [als-den] (2027-01-29) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279573&venueid=156
- [dantes] (2027-01-29) TRHÄ with Saidan , Barbelith — Original Dante's permalink matches an existing occurrence; review changed billing or showtime [Related approved listing: TRH&Auml; with Saidan & Barbelith, 2027-01-29; review details] https://www.danteslive.com/tm-event/trha-with-saidan-barbelith/
- [revolution-hall] (2027-01-29) SOLD OUT: Locked On Blazers (Live Podcast) — Original Revolution Hall Etix ID, date and room match an existing listing; review title, link, time and availability; sold-out label observed; verify current availability [Related approved listing: Locked On Blazers (Live Podcast), 2027-01-29; review details] https://www.etix.com/ticket/p/86641653/sold-outlocked-on-blazers-live-podcast-portland-show-bar-at-revolution-hall
- [als-den] (2027-01-30) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279588&venueid=156
- [jack-london-revue] (2027-01-30) BURLY-Q REVUE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue-10/
- [holocene] (2027-02-04) Romare (live) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-02-04-romare-live-w-limanjaya-oscurita
- [dantes] (2027-02-05) THE MUMMIES with Special Guests — Original Dante's permalink matches an existing occurrence; review changed billing or showtime [Related approved listing: THE MUMMIES, 2027-02-05; review details] https://www.danteslive.com/tm-event/the-mummies/
- [als-den] (2027-02-06) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279587&venueid=156
- [soundcontrol-pdx] (2027-02-09) Wolves in the Throne Room, Stygian Bough, Spirit Possession — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204942/soundcontrol
- [monqui-presents] (2027-02-12) Forty Feet Tall — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Forty Feet Tall, 2027-02-12; review details] https://monqui.com/event/forty-feet-tall/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-02-13) CIARAN — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: CIARAN, 2027-02-13; review details] https://monqui.com/event/ciaran/doug-fir-lounge/portland-oregon/
- [mammoth-nw] (2027-02-16) Andrea Gibson’s Love Letter from the Afterlife with Megan Falley, the Goosebump Orchestra, and extremely special guests — Mammoth original room label does not match Portland permalink; verify [No unique approved match established; check identity] https://mammothnw.com/event/andrea-gibsons-love-letter-from-the-afterlife-with-megan-falley-the-goosebump-orchestra-and-extremely-special-guests/revolution-hall/portland-oregon/
- [dantes] (2027-02-17) Beyond Creation with Decrepit Birth , Vulvodynia — Original Dante's permalink matches an existing occurrence; review changed billing or showtime [Related approved listing: BEYOND CREATION “The Aura” 15th Anniversary Tour with Decrepit Birth & Vulvodynia, 2027-02-17; review details] https://www.danteslive.com/tm-event/beyond-creation-the-aura-15th-anniversary-tour-with-decrepit-birth-vulvodynia/
- [mammoth-nw] (2027-02-17) Andrea Gibson’s Love Letter from the Afterlife with Megan Falley, the Goosebump Orchestra, and extremely special guests — Mammoth original room label does not match Portland permalink; verify [No unique approved match established; check identity] https://mammothnw.com/event/andrea-gibsons-love-letter-from-the-afterlife-with-megan-falley-the-goosebump-orchestra-and-extremely-special-guests-2/revolution-hall/portland-oregon/
- [dantes] (2027-02-18) Jeffrey Nothing with Sister Kill Cycle , Particle Son , Leader-1 — Original Dante's permalink matches an existing occurrence; review changed billing or showtime [Related approved listing: JEFFREY NOTHING with Sister Kill Cycle & Guests, 2027-02-18; review details] https://www.danteslive.com/tm-event/jeffrey-nothing-with-sister-kill-cycle-guests/
- [monqui-presents] (2027-02-18) Horse Feathers — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Horse Feathers, 2027-02-18; review details] https://monqui.com/event/horse-feathers/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-02-19) Horse Feathers — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Horse Feathers, 2027-02-19; review details] https://monqui.com/event/horse-feathers-2/doug-fir-lounge/portland-oregon/
- [hawthorne-theatre] (2027-02-20) HEATED DANCE PARTY: The Ultimate Rivalry Night — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://hawthornetheatre.com/event/heated-dance-party-the-ultimate-rivalry-night/hawthorne-theatre/portland-oregon/
- [jack-london-revue] (2027-02-20) BURLY-Q REVUE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue-14/
- [mammoth-nw] (2027-02-20) HEATED DANCE PARTY: The Ultimate Rivalry Night — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mammothnw.com/event/heated-dance-party-the-ultimate-rivalry-night/hawthorne-theatre/portland-oregon/
- [monqui-presents] (2027-02-20) Deerhoof (Masks Requested by Artist) — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Deerhoof (Masks Requested by Artist), 2027-02-20; review details] https://monqui.com/event/deerhoof-masks-requested-by-artist/doug-fir-lounge/portland-oregon/
- [star-theater] (2027-02-20) JOS&Eacute; JAMES SINGS SINATRA — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.startheaterportland.com/tm-event/jose-james-sings-sinatra-2/
- [mississippi-polaris] (2027-02-21) SOLD OUT: @ — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/59168154/sold-out-portland-polaris-hall
- [monqui-presents] (2027-02-21) Deerhoof (Masks Requested by Artist) — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Deerhoof (Masks Requested by Artist), 2027-02-21; review details] https://monqui.com/event/deerhoof-masks-requested-by-artist-2/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-02-22) Sylvan Esso (DJ Set) — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Sylvan Esso (DJ Set), 2027-02-22; review details] https://monqui.com/event/sylvan-esso-dj-set/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-02-23) Sylvan Esso (DJ Set) — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Sylvan Esso (DJ Set), 2027-02-23; review details] https://monqui.com/event/sylvan-esso-dj-set-2/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-02-24) Cloud Nothings — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Cloud Nothings, 2027-02-24; review details] https://monqui.com/event/cloud-nothings/doug-fir-lounge/portland-oregon/
- [alberta-rose-theatre] (2027-02-25) Sugar and Whiskey presents “LORE” Legends, myths, and monsters — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/sugar-and-whiskey-presents-lore-legends-myths-and-monsters/alberta-rose-theatre/portland-oregon/
- [jack-london-revue] (2027-02-25) MEL BROWN B-3 ORGAN GROUP - Jazz Titan Thursdays — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/mel-brown-b3-organ-group-jazz-titan-thursdays/
- [monqui-presents] (2027-02-25) STRFKR (DJ Set) — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: STRFKR (DJ Set), 2027-02-25; review details] https://monqui.com/event/strfkr-dj-set/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-02-26) Stephen Malkmus — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Stephen Malkmus, 2027-02-26; review details] https://monqui.com/event/stephen-malkmus-4/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-02-27) Stephen Malkmus — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Stephen Malkmus, 2027-02-27; review details] https://monqui.com/event/stephen-malkmus/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-02-28) Stephen Malkmus — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Stephen Malkmus, 2027-02-28; review details] https://monqui.com/event/stephen-malkmus-2/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-03-01) Stephen Malkmus — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Stephen Malkmus, 2027-03-01; review details] https://monqui.com/event/stephen-malkmus-3/doug-fir-lounge/portland-oregon/
- [holocene] (2027-03-06) Sam Gendel + Sam Wilkes — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-06-sam-gendel-sam-wilkes
- [mission-theater] (2027-03-08) Biamp Portland Jazz Festival Presented by PDX Jazz Stumptown Sirens Jazz Orchestra — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/events/279176-biamp-portland-jazz-festival-presented-by-pdx-jazz-stumptown-sirens-jazz-orchestra
- [mississippi-polaris] (2027-03-09) SOLD OUT: Danielle Ponder - Everything Has Changed: The Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/52316729/sold-outdanielle-ponder-everything-has-changedthe-tour-portland-mississippi-studios
- [alberta-rose-theatre] (2027-03-10) Biamp Portland Jazz Festival: Particle Kid / Daniel Lanois with Cowboy Jazz — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/biamp-portland-jazz-festival-particle-kid-daniel-lanois-with-cowboy-jazz/alberta-rose-theatre/portland-oregon/
- [alberta-rose-theatre] (2027-03-11) Biamp Portland Jazz Festival: Gretchen Parlato with M.A.I.N.S. — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/biamp-portland-jazz-festival-gretchen-parlato-with-m-a-i-n-s/alberta-rose-theatre/portland-oregon/
- [monqui-presents] (2027-03-11) Brant Bjork — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Brant Bjork, 2027-03-11; review details] https://monqui.com/event/brant-bjork/doug-fir-lounge/portland-oregon/
- [als-den] (2027-03-12) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279567&venueid=156
- [monqui-presents] (2027-03-12) Ural Thomas & The Pain — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Ural Thomas & The Pain, 2027-03-12; review details] https://monqui.com/event/ural-thomas-the-pain/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-03-19) Natalie Jinju – The Make Me Blush Tour — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Natalie Jinju – The Make Me Blush Tour, 2027-03-19; review details] https://monqui.com/event/natalie-jinju-the-make-me-blush-tour/doug-fir-lounge/portland-oregon/
- [aladdin-theater] (2027-03-20) SOLD OUT: Rising Appalachia - Trade My Troubles Tour (Early Show) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/71350484/sold-outrising-appalachia-trade-my-troubles-tour-early-show-portland-aladdin-theater
- [holocene] (2027-03-20) Helena Deland — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-20-helena-deland-w-le-ren-early-show
- [monqui-presents] (2027-03-21) Forrest Nolan – Indie Movie Soundtrack Live — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Forrest Nolan – Indie Movie Soundtrack Live, 2027-03-21; review details] https://monqui.com/event/forrest-nolan-indie-movie-soundtrack-live/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-03-25) Victor Jones – Broken Brain Tour — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Victor Jones – Broken Brain Tour, 2027-03-25; review details] https://monqui.com/event/victor-jones-broken-brain-tour/doug-fir-lounge/portland-oregon/
- [als-den] (2027-03-26) Late Night Comedy at Al's Den hosted by Brandon Lyons — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/venueevent.aspx?id=279565&venueid=156
- [monqui-presents] (2027-03-26) Garcia Birthday Band — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Garcia Birthday Band, 2027-03-26; review details] https://monqui.com/event/garcia-birthday-band/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-03-27) Garcia Birthday Band — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Garcia Birthday Band, 2027-03-27; review details] https://monqui.com/event/garcia-birthday-band-2/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-03-29) Delivery — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Delivery, 2027-03-29; review details] https://monqui.com/event/delivery/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-03-31) Flooding + Her New Knife — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Flooding + Her New Knife, 2027-03-31; review details] https://monqui.com/event/flooding-her-new-knife/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-04-02) Fat Dog — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Fat Dog, 2027-04-02; review details] https://monqui.com/event/fat-dog/doug-fir-lounge/portland-oregon/
- [coffin-club] (2027-04-03) Tim Cappello — Ticketing venue identity/address not verified as The Coffin Portland [No unique approved match established; check identity] https://tickets.venuepilot.com/e/tim-cappello-2027-04-03-the-coffin-portland-2889e1
- [coffin-club] (2027-04-04) Tim Cappello — Ticketing venue identity/address not verified as The Coffin Portland [No unique approved match established; check identity] https://tickets.venuepilot.com/e/tim-cappello-2027-04-04-the-coffin-portland-5d5ad1
- [aladdin-theater] (2027-04-05) Bruce Cockburn with Jeff Pevar and Inger Nova — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/57495192/bruce-cockburn-with-jeff-pevar-and-inger-nova-portland-aladdin-theater
- [monqui-presents] (2027-04-05) Gotts Street Park Presents: Somewhere Here Tour 2027 USA — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Gotts Street Park Presents: Somewhere Here Tour 2027 USA, 2027-04-05; review details] https://monqui.com/event/gotts-street-park-presents-somewhere-here-tour-2027-usa/doug-fir-lounge/portland-oregon/
- [holocene] (2027-04-11) Jack & Jack — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-04-11-jack-jack
- [monqui-presents] (2027-04-16) KUMO 99 – UP FOR AIR TOUR — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: KUMO 99 – UP FOR AIR TOUR, 2027-04-16; review details] https://monqui.com/event/kumo-99-up-for-air-tour/doug-fir-lounge/portland-oregon/
- [mammoth-nw] (2027-04-21) SiM – HOOMAN AFTER ALL WORLD TOUR *NEW VENUE* — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mammothnw.com/event/sim-hooman-after-all-world-tour/hawthorne-theatre/portland-oregon/
- [monqui-presents] (2027-04-21) *Rescheduled & Moved to Hawthorne Theatre* SiM – HOOMAN WORLD TOUR — Original Monqui card has status change [No unique approved match established; check identity] https://monqui.com/event/rescheduled-moved-to-hawthorne-theatre-sim-hooman-world-tour/wonder-ballroom/portland-oregon/
- [monqui-presents] (2027-04-23) Quasi — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Quasi, 2027-04-23; review details] https://monqui.com/event/quasi/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-04-24) Quasi — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Quasi, 2027-04-24; review details] https://monqui.com/event/quasi-2/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-04-27) The Palms — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: The Palms, 2027-04-27; review details] https://monqui.com/event/the-palms/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-04-28) Jack White — Monqui Stumptown listing needs matching authorized AXS occurrence/clock; do not duplicate or substitute the promoter clock [Related approved listing: Jack White, 2027-04-28; review details] https://monqui.com/event/jack-white-2/stumptown-music-hall/portland-oregon/
- [monqui-presents] (2027-04-30) Of the Trees — Monqui Stumptown listing needs matching authorized AXS occurrence/clock; do not duplicate or substitute the promoter clock [Related approved listing: Of The Trees, 2027-04-30; review details] https://monqui.com/event/of-the-trees/stumptown-music-hall/portland-oregon/
- [holocene] (2027-05-04) Terrian: Mad Big World Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-05-04-terrian-mad-big-world-tour
- [monqui-presents] (2027-05-04) Earth Tongue — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Earth Tongue, 2027-05-04; review details] https://monqui.com/event/earth-tongue/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-05-10) Panchiko — Monqui Stumptown listing needs matching authorized AXS occurrence/clock; do not duplicate or substitute the promoter clock [Related approved listing: Panchiko, 2027-05-10; review details] https://monqui.com/event/panchiko/stumptown-music-hall/portland-oregon/
- [monqui-presents] (2027-05-11) Rehash — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Rehash, 2027-05-11; review details] https://monqui.com/event/rehash/doug-fir-lounge/portland-oregon/
- [mississippi-polaris] (2027-05-19) SOLD OUT: Madra Salach — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/56194896/sold-outmadra-salach-portland-mississippi-studios
- [monqui-presents] (2027-05-21) Jerry’s Middle Finger — Monqui original detail disagrees with card identity, date, clock, status, ticket or Portland venue [No unique approved match established; check identity] https://monqui.com/event/jerrys-middle-finger/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-05-22) Jerry’s Middle Finger — Monqui original detail disagrees with card identity, date, clock, status, ticket or Portland venue [No unique approved match established; check identity] https://monqui.com/event/jerrys-middle-finger-2/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-05-28) The Apricots — Monqui original detail disagrees with card identity, date, clock, status, ticket or Portland venue [No unique approved match established; check identity] https://monqui.com/event/the-apricots/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-06-04) Blitzen Trapper — Monqui original detail disagrees with card identity, date, clock, status, ticket or Portland venue [No unique approved match established; check identity] https://monqui.com/event/blitzen-trapper/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-06-04) They Might Be Giants — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://monqui.com/event/they-might-be-giants-june-4/crystal-ballroom/portland-oregon/
- [monqui-presents] (2027-06-05) Blitzen Trapper — Monqui original detail disagrees with card identity, date, clock, status, ticket or Portland venue [No unique approved match established; check identity] https://monqui.com/event/blitzen-trapper-2/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-06-05) They Might Be Giants — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://monqui.com/event/they-might-be-giants-june-5/crystal-ballroom/portland-oregon/
- [monqui-presents] (2027-06-06) They Might Be Giants — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://monqui.com/event/they-might-be-giants-june-6/crystal-ballroom/portland-oregon/
- [monqui-presents] (2027-08-10) Leon Bridges — Monqui Stumptown listing needs matching authorized AXS occurrence/clock; do not duplicate or substitute the promoter clock [Related approved listing: Leon Bridges, 2027-08-10; review details] https://monqui.com/event/leon-bridges/stumptown-music-hall/portland-oregon/
- [monqui-presents] (2027-08-13) Joe Russo’s Almost Dead — Monqui Stumptown listing needs matching authorized AXS occurrence/clock; do not duplicate or substitute the promoter clock [Related approved listing: Joe Russo's Almost Dead, 2027-08-13; review details] https://monqui.com/event/joe-russos-almost-dead/stumptown-music-hall/portland-oregon/
- [aladdin-theater] (date unknown) Dara Ó Briain: Re:Creation — Missing Aladdin title or matching original ticket room [No unique approved match established; check identity] 
- [aladdin-theater] (date unknown) MOVED TO REVOLUTION HALL: PISS — Official changed-status or ticket-addon listing requires review [No unique approved match established; check identity] https://www.etix.com/ticket/p/98333044/moved-to-revolution-hallpiss-portland-aladdin-theater
- [aladdin-theater] (date unknown) RESCHEDULED TO 2/19/27: Ladysmith Black Mambazo — Official changed-status or ticket-addon listing requires review [No unique approved match established; check identity] https://www.etix.com/ticket/p/75251922/rescheduled-to-21927ladysmith-black-mambazo-portland-aladdin-theater
- [alberta-rose-theatre] (date unknown) Ballet of Lights: Sleeping Beauty in a Sparkling Show 2/21 — Original series performance date or independent ticket ID missing [No unique approved match established; check identity] https://albertarosetheatre.com/calendar/category/series/ballet-of-lights-sleeping-beauty-in-a-sparkling-show-2-21/alberta-rose-theatre/portland-oregon/
- [alberta-rose-theatre] (date unknown) Ballet of Lights: Sleeping Beauty in a Sparkling Show 2/21 — Original series performance date or independent ticket ID missing [No unique approved match established; check identity] https://albertarosetheatre.com/calendar/category/series/ballet-of-lights-sleeping-beauty-in-a-sparkling-show-2-21/alberta-rose-theatre/portland-oregon/
- [alberta-rose-theatre] (date unknown) Lúnasa featuring special guest Daoirí Farrell — Original Alberta Rose single event title/URL unverified [No unique approved match established; check identity] 
- [alberta-rose-theatre] (date unknown) Onóir — Original Alberta Rose single event title/URL unverified [No unique approved match established; check identity] 
- [atlantis-lounge] (date unknown) Arthur Buezo + Stephanie Strange — Event-specific title/Atlantis Lounge room cannot be verified [No unique approved match established; check identity] https://mississippipizza.com/event/arthur-buezo-stephanie-strange/
- [atlantis-lounge] (date unknown) FREE! School Of Rock — Event-specific title/Atlantis Lounge room cannot be verified [No unique approved match established; check identity] https://mississippipizza.com/event/free-school-of-rock/
- [atlantis-lounge] (date unknown) Mary Eliza and Chipped Nail Polish — Event-specific title/Atlantis Lounge room cannot be verified [No unique approved match established; check identity] https://mississippipizza.com/event/mary-eliza-and-chipped-nail-polish/
- [atlantis-lounge] (date unknown) Midnight Theory — Event-specific title/Atlantis Lounge room cannot be verified [No unique approved match established; check identity] https://mississippipizza.com/event/midnight-theory/
- [atlantis-lounge] (date unknown) Temp Lez Bar: NYE — Event-specific title/Atlantis Lounge room cannot be verified [No unique approved match established; check identity] https://mississippipizza.com/event/temp-lez-bar-nye/
- [doug-fir] (date unknown) Garcia Birthday Band 2-SHOW PACKAGE — Ticket package/add-on, not another performance [No unique approved match established; check identity] https://dougfirlounge.com/event/garcia-birthday-band-2-show-package/doug-fir/portland-oregon/
- [doug-fir] (date unknown) Stephen Malkmus 3-SHOW PACKAGE — Ticket package/add-on, not another performance [No unique approved match established; check identity] https://dougfirlounge.com/event/stephen-malkmus-3-show-package/doug-fir/portland-oregon/
- [holocene] (date unknown) MOVED TO WONDER BALLROOM: sophia stel: the greatest tour of all time — Source marks changed schedule or cancellation [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-18-moved-to-wonder-ballroom-sophia-stel-the-greatest-tour-of-all-time
- [lolas-room] (date unknown) 2000s New Year's Eve Y2K Ball 2010s in Lola's Room — Shared Crystal Ballroom and Lola's Room event needs room-specific review [No unique approved match established; check identity] https://www.mcmenamins.com/events/278503-2000s-new-years-eve-y2k-ball
- [mammoth-nw] (date unknown) Jack Kays – Jack Kays And His Band — Full-year event date and weekday disagree [No unique approved match established; check identity] https://mammothnw.com/event/jack-kays-jack-kays-and-his-band/wonder-ballroom/portland-oregon/
- [mission-theater] (date unknown) Forests Forest Pub — Original Mission search billing and card disagree [No unique approved match established; check identity] https://www.mcmenamins.com/events/280397-forests-3-lichen
- [mississippi-polaris] (date unknown) Charlotte Adigéry & Bolis Pupul - Mainland Madinina — Source venue ID and original ticket room disagree [No unique approved match established; check identity] 
- [mississippi-polaris] (date unknown) MOVED TO REVOLUTION HALL: Ruby Waters - Suppre$$ions North America Tour — Original listing indicates change or cancellation [No unique approved match established; check identity] 
- [revolution-hall] (date unknown) Frankie Quiñones - Good Vibes Only Tour — Missing original Etix ticket URL, exact room or title [No unique approved match established; check identity] 
- [roseland] (date unknown) Power Trip — No explicit year + dated performance time in venue detail [No unique approved match established; check identity] https://roselandpdx.com/event/power-trip-2/roseland-theater/portland-oregon/
- [roseland] (date unknown) Smith & Myers – Early Entry Package ADD-ON (ENTRY TICKET NOT INCLUDED) — Ticket add-on, not an independent event [No unique approved match established; check identity] https://roselandpdx.com/event/smith-myers-early-entry-package-add-on-entry-ticket-not-included/roseland-theater/portland-oregon/
- [the-1905] (date unknown) CLOSED FOR THE HOLIDAYS — Original ticket performance lacks a linked event-specific page [No unique approved match established; check identity] https://the1905.turntabletickets.com/shows/13797/2026-12-30
- [wonder-ballroom] (date unknown) *Rescheduled & Moved to Hawthorne Theatre* SiM – HOOMAN WORLD TOUR — Moved, postponed or canceled show; not at Wonder Ballroom [No unique approved match established; check identity] https://wonderballroom.com/event/rescheduled-moved-to-hawthorne-theatre-sim-hooman-world-tour/wonder-ballroom/portland-oregon/

## Source errors: 2

- crystal-ballroom: The operation was aborted due to timeout
- stumptown-music-hall: Original page HTTP 403

## Required editorial checks

- Verify event type, actual performers and classify musical events as live, DJ or another format before approval.
- Distinguish doors from showtime before merging; change the listed-time label if verified.
- Check duplicates, source permalink, venue/date, ticket status, age, and cancellation information.
- Leave genre, cost, accessibility and end times unknown without evidence.
- After approving and merging this PR, review the corresponding portfolio sync PR.

## Original Turn OpenDate billing updates for review

0 prepared corrections; 0 held as bulk drift. Same provider ID, room, date and clock required; curated/ambiguous changes stay held.


## Explicit editorial-only import candidates

- Not added: midnight-asilo-2026-12-11 — Past occurrence
- Not added: midnight-dead-of-winter-2026-12-13 — Past occurrence
- Not added: midnight-secret-light-2026-12-19 — Past occurrence
- Not added: midnight-nye-2026-12-31 — Existing ID or original ticket URL
- Not added: midnight-mirroreye-rayon-2027-01-09 — Existing ID or original ticket URL
- Not added: the-coffin-club-soriah-2026-12-12 — Past occurrence
- Not added: the-coffin-club-krampus-nacht-2026-12-18 — Past occurrence
- Not added: the-coffin-club-new-years-eve-ball-2026-12-31 — Existing ID or original ticket URL
- Not added: azoth-neon-wasteland-2026-12-12 — Past occurrence
- Not added: the-goodfoot-night-school-2026-12-10 — Past occurrence
- Not added: the-goodfoot-soul-stew-2026-12-11 — Past occurrence
- Not added: high-limit-room-sunday-cruise-friend-2026-12-10 — Past occurrence
- Not added: high-limit-room-bleakhouse-benefit-2026-12-11 — Past occurrence
