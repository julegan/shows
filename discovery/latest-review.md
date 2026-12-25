# SHOWS automated discovery review — 2026-12-25

Proposed entries **must be approved before publishing**. Source-listed times are NOT verified as show times.

## Calendar trust: review priorities

Counts describe the approved dataset at the start of collection and the current source observations—not the deployed calendar or every booking. New candidates are not published yet.
A hold connected to an approved listing needs detail/status review; a possible component needs confirmation that it is part of an existing bill rather than a separately attendable event. An unmatched hold may be a missing event, a duplicate, or a non-event. Neither is proof of a missing show. All holds remain visible; the approved-source recheck and hold columns can overlap.

| Window | Approved events | New candidates | Holds tied to approved events | Possible components of existing bills | Holds needing identity/date review | Approved source rechecks unresolved |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| P0 (2026-12-25 – 2026-12-26) | 28 | 0 | 0 | 0 | 1 | 7 |
| P1 (2026-12-27 – 2026-12-31) | 85 | 0 | 2 | 0 | 1 | 11 |
| P2 (2027-01-01 – 2027-01-12) | 141 | 5 | 0 | 0 | 7 | 14 |
| remaining (2027-01-13 – horizon) | 912 | 6 | 42 | 0 | 45 | 80 |

**27 holds lack a usable review date** (inspect separately; don't assume they are far away). 40 holds relate to an earlier date. 2 enabled sources returned empty, failed, or were not checked; their inventory is unknown.

### Known listing details (not missing events)

| Window | Date only / time TBA | Doors or listed time, not confirmed showtime | Type unclassified | Music with no style evidence |
| --- | ---: | ---: | ---: | ---: |
| P0 | 3 | 20 | 7 | 8 |
| P1 | 4 | 65 | 23 | 20 |
| P2 | 8 | 110 | 49 | 26 |
| remaining | 56 | 658 | 581 | 179 |

These detail categories can overlap. Unknown optional fields such as price, end time or artwork do not themselves indicate a missing event. No coverage percentage is inferred from this run.

### Today and tomorrow — review first

Review original links and resolve urgent records first. These examples are capped; see the full candidate, hold, and published-validation reports for all records.

**New candidates awaiting approval (0)**

**Source holds to investigate (1)**
- 2026-12-26 · Club Fashion — Check identity / possible gap; Same venue/date; different existing bill; manual comparison https://tickets.venuepilot.com/e/club-fashion-2026-12-26-the-coffin-portland-6e9559 — Source description (unverified room/admission): Official public event page verified; ticket and door admission details need review.

**Previously approved listings needing source recheck (7)**
- 2026-12-25 · Kenton Club · Closed Merry Christmas — Source returned listings but this occurrence was not matched https://www.kentonclub.com/
- 2026-12-25 · No Fun · CLOSED — Venue closure, not an event https://www.nofunportland.com/events/closed-2
- 2026-12-25 · Starday Tavern · Country Side Ride — Source returned listings but this occurrence was not matched https://www.google.com/calendar/event?eid=MzVmajJxa2w1a2FxamExcHYxNjRjYmN0cDJfMjAyNjEyMjZUMDUwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- 2026-12-25 · Starday Tavern · Heather Christie & The Starlettes — Source returned listings but this occurrence was not matched https://www.google.com/calendar/event?eid=OW92ZzFmMHJwM3ExbXJjYTJhZmFtdGRjb2NfMjAyNjEyMjZUMDIwMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- 2026-12-26 · Kenton Club · NO Show — Source returned listings but this occurrence was not matched https://www.kentonclub.com/
- 2 more in the full report.

## Source health (this run)

A successful fetch only confirms the configured endpoint responded; it does **not** establish complete venue coverage. Empty sources and failures require investigation. Held records include missing/ambiguous data, not just new-event conflicts.

| Source | Result | Items checked | New | Music | Unclassified | With art | Held | Skipped |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Black Water | Checked | 2 | 0 | 0 | 0 | 0 | 0 | 2 |
| High Water Mark | Checked | 62 | 6 | 0 | 6 | 0 | 0 | 56 |
| Soundcontrol PDX | Checked | 6 | 0 | 0 | 0 | 0 | 3 | 3 |
| Twilight Cafe and Bar | Checked | 26 | 0 | 0 | 0 | 0 | 0 | 26 |
| The Coffin Club | Checked | 22 | 0 | 0 | 0 | 0 | 6 | 16 |
| Star Theater | Checked | 47 | 2 | 2 | 0 | 2 | 1 | 44 |
| Dante's | Checked | 38 | 1 | 0 | 1 | 1 | 0 | 37 |
| Roseland Theater | Checked | 37 | 0 | 0 | 0 | 0 | 2 | 35 |
| Wonder Ballroom | Checked | 28 | 0 | 0 | 0 | 0 | 1 | 27 |
| Hawthorne Theatre | Checked | 39 | 0 | 0 | 0 | 0 | 1 | 38 |
| Crystal Ballroom | Checked | 50 | 0 | 0 | 0 | 0 | 3 | 47 |
| Revolution Hall | Checked | 30 | 0 | 0 | 0 | 0 | 3 | 27 |
| Turn! Turn! Turn! | Checked | 17 | 0 | 0 | 0 | 0 | 0 | 17 |
| Kenton Club | Checked | 13 | 0 | 0 | 0 | 0 | 1 | 12 |
| Mississippi Studios / Polaris Hall | Checked | 124 | 0 | 0 | 0 | 0 | 6 | 118 |
| Holocene | Checked | 57 | 0 | 0 | 0 | 0 | 10 | 47 |
| Starday Tavern | Checked | 1595 | 0 | 0 | 0 | 0 | 40 | 1555 |
| No Fun | Checked | 34 | 0 | 0 | 0 | 0 | 0 | 34 |
| The Off Beat / Friends of Noise | Checked | 16 | 0 | 0 | 0 | 0 | 0 | 16 |
| Aladdin Theater | Checked | 78 | 0 | 0 | 0 | 0 | 5 | 73 |
| Mission Theater | Checked | 56 | 0 | 0 | 0 | 0 | 3 | 53 |
| Nova PDX | Checked | 11 | 0 | 0 | 0 | 0 | 0 | 11 |
| Lola's Room | Checked | 13 | 0 | 0 | 0 | 0 | 1 | 12 |
| The Showdown | Checked | 49 | 0 | 0 | 0 | 0 | 1 | 48 |
| 45 East | Checked | 21 | 0 | 0 | 0 | 0 | 0 | 21 |
| Doug Fir Lounge | Checked | 38 | 0 | 0 | 0 | 0 | 2 | 36 |
| The Six (Midnight PDX Bar) | Checked | 5 | 0 | 0 | 0 | 0 | 0 | 5 |
| Mammoth Northwest | Checked | 70 | 0 | 0 | 0 | 0 | 6 | 64 |
| The 1905 | Checked | 8 | 1 | 1 | 0 | 1 | 1 | 6 |
| Jack London Revue | Checked | 50 | 1 | 0 | 1 | 1 | 7 | 42 |
| Alberta Street Pub | Checked | 57 | 0 | 0 | 0 | 0 | 0 | 57 |
| Alberta Rose Theatre | Checked | 60 | 0 | 0 | 0 | 0 | 10 | 50 |
| A Beat Happening | EMPTY | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Mississippi Pizza / Atlantis Lounge | Checked | 36 | 0 | 0 | 0 | 0 | 7 | 29 |
| REALM PDX | Checked | 30 | 0 | 0 | 0 | 0 | 0 | 30 |
| Oregon Convention Center | Checked | 2 | 0 | 0 | 0 | 0 | 0 | 2 |
| SOS Booking & Production | Checked | 1 | 0 | 0 | 0 | 0 | 0 | 1 |
| Stumptown Music Hall (official AXS) | FAILED | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Monqui Presents | Checked | 112 | 0 | 0 | 0 | 0 | 45 | 67 |

### Classification review

New candidate categories: **Music** 3 · **Unclassified** 8.
**8 unclassified** candidates need evidence-based review; artist names and venue reputation alone are not genre evidence. Do not auto-label all venue events as Music.

- High Water Mark Lounge: Noahtheghost, Jory Hill, Rat Caviar, Snails on Shrooms — https://www.treetix.com/event/204981/highwatermark
- High Water Mark Lounge: National Diet, Exploding Whales, Sentient Meat — https://www.treetix.com/event/204982/highwatermark
- High Water Mark Lounge: Fatal State, Feversleep, Raw Force — https://www.treetix.com/event/204983/highwatermark
- High Water Mark Lounge: Sandbath, Sleep Debts, Mouthbreather — https://www.treetix.com/event/204984/highwatermark
- High Water Mark Lounge: Shady Pines Open Mic! — https://www.treetix.com/event/204985/highwatermark
- High Water Mark Lounge: Henderfest III — https://www.treetix.com/event/204986/highwatermark
- Dante's: ARTHUR BUEZO followed by Sinferno Cabaret — https://www.danteslive.com/tm-event/arthur-buezo-followed-by-sinferno-cabaret/
- Jack London Revue: BURLY-Q REVUE — https://www.jacklondonrevue.com/tm-event/burly-q-revue-11/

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

### Failed source checks

- stumptown-music-hall: Original page HTTP 403


## Changes to previously published events (review only)

Compared only **uniquely matched event-specific primary URLs** or the same verified Off Beat provider occurrence (ID, date, room) or original Coffin VenuePilot event suffix or Turn OpenDate event ID or Revolution Hall Etix ID (same room/date) found again in this run. An event absent from a source feed is not proof of cancellation. Different labels for doors and showtime are not treated as changes. **Nothing is edited or deleted automatically.**

**Potential changes: 9** · Ambiguous matching source URLs: 6.

| Change | Venue and event | Approved → observed | Official event evidence |
| --- | --- | --- | --- |
| Listed time changed | The Showdown — The Night After Christmas with Gabriel John and Two-Step Lessons with Peggy | 20:00 → 19:30 | https://www.showdownpdx.com/tm-event/the-night-after-christmas-with-gabriel-john-and-two-step-lessons-with-peggy/ |
| Original listing details require review | No Fun — A Very Nirvana New Year: Sludge FORMATION • Creep O-Negative | billing: A Very Nirvana New Year: Sludge FORMATION • Creep O-Negative; new source-billed artists or artist links | https://www.nofunportland.com/events/a-very-nirvana-new-year |
| Listed time changed | Crystal Ballroom — 2nd Annual Dry January Fest | 14:00 → 11:00 | https://www.crystalballroompdx.com/events/273672-2nd-annual-dry-january-fest/ |
| Listed time changed | Dante's — DALARAN with Stunt Drummer, The Misery Science, & The Grenades& | 20:00 → 20:30 | https://www.danteslive.com/tm-event/dalaran-with-stunt-drummer-the-misery-science-the-grenades/ |
| Listed time changed | Star Theater — Midwinter Indulgence | 18:00 → 19:00 | https://www.startheaterportland.com/tm-event/midwinter-indulgence/ |
| Original listing details require review | No Fun — Space Vampires • Girl Drink Drunks • The Shitfits | billing: Space Vampires • Girl Drink Drunks • The Shitfits; new source-billed artists or artist links | https://www.nofunportland.com/events/space-vampires-girl-drink-drunks-the-shitfits |
| Listed time changed | Hawthorne Theatre — CODEFENDANTS + Jakob Nowell and THE CASTLE | 20:00 → 19:00 | https://hawthornetheatre.com/event/codefendants-jakob-nowell-and-the-castle/hawthorne-theatre/portland-oregon/ |
| Original Revolution Hall ticket title / link changed | Revolution Hall — The Disco Biscuits NYE | The Disco Biscuits NYE → SOLD OUT: The Disco Biscuits NYE (same Etix event ID, date and room; review details); sold-out label observed, verify current availability | https://www.etix.com/ticket/p/95972752/sold-outthe-disco-biscuits-nye-portland-revolution-hall |
| Original Revolution Hall ticket title / link changed | Show Bar at Revolution Hall — Locked On Blazers (Live Podcast) | Locked On Blazers (Live Podcast) → SOLD OUT: Locked On Blazers (Live Podcast) (same Etix event ID, date and room; review details); sold-out label observed, verify current availability | https://www.etix.com/ticket/p/86641653/sold-outlocked-on-blazers-live-podcast-portland-show-bar-at-revolution-hall |

The 6 ambiguous URLs were not classified as changes. Investigate duplicated or reused event links before updating any approved listing.

## Artist evidence ingestion pilot (this run)

Distinct valid source occurrences before reconciliation, including already-published events. Structured rosters do not establish full lineup completeness. Unclassified event types are excluded from the known-music denominator. No source support is inferred from a failed or empty run.

| Source | Status | Observed | Known music | Structured roster | Matched bills | Performer records | Matched | Unmatched | New genre on bill | Lineup unverified |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| twilight | checked | 10 | 10 | 10 | 0 | 10 | 0 | 10 | 0 | 10 |

### Unmatched artist identity diagnostics

Reasons are evidence gaps, not genre assertions. Name and URL candidate counts are separate: a missing link can also coincide with a registry gap. Only uniquely matched name-and-link pairs qualify for reuse.

| Source | Reason | Performer observations |
| --- | --- | ---: |
| twilight | missing-identity-link | 10 |

#### twilight — individual unresolved performers

| Date | Event | Performer | Reason | Registry name candidates | Registry URL candidates | Source identity links | Original listing |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| 2026-12-31 | Understatement of the Year (Pop-Punk Covers)-A NYE Pop-Punk Dance Party! | Understatement of the Year (Pop-Punk Covers)-A NYE Pop-Punk Dance Party! | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469468/understatement-of-the-year-pop-punk-covers-a-nye-pop-punk-dance-party |
| 2027-01-02 | Witch, Please! "Sparkle Motion"-Your Monthly Magical Queer Dance Party w/ Dj Blanche Deverheaux | Witch, Please! "Sparkle Motion"-Your Monthly Magical Queer Dance Party w/ Dj Blanche Deverheaux | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469263/witch-please-sparkle-motion-your-monthly-magical-queer-dance-party-w-dj-blanche-deverheaux |
| 2027-01-03 | Conjurer w/ Armed for Apocalypse &amp; Guest | Conjurer w/ Armed for Apocalypse &amp; Guest | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/468546/conjurer-w-armed-for-apocalypse-guest |
| 2027-01-05 | Twilight Open Mic Night-Hosted by Jess Bushnell | Twilight Open Mic Night-Hosted by Jess Bushnell | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469883/twilight-open-mic-night-hosted-by-jess-bushnell |
| 2027-01-06 | Wicked Wednesday w/ DJ Barbie Saint &amp; DJ Speedo | Wicked Wednesday w/ DJ Barbie Saint &amp; DJ Speedo | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469884/wicked-wednesday-w-dj-barbie-saint-dj-speedo |
| 2027-01-09 | Cumbia Night!!! | Cumbia Night!!! | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470228/cumbia-night |
| 2027-01-28 | Shanea w/ Cooler King, Scratching Tongues, Poptimism | Shanea w/ Cooler King, Scratching Tongues, Poptimism | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470168/shanea-w-cooler-king-scratching-tongues-poptimism |
| 2027-02-13 | Scott Pilgrim vs. The Dance Floor-A night of Dance-Punk, Electroclash, Indietronic | Scott Pilgrim vs. The Dance Floor-A night of Dance-Punk, Electroclash, Indietronic | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469290/scott-pilgrim-vs-the-dance-floor-a-night-of-dance-punk-electroclash-indietronic |
| 2027-02-17 | Ebenezer &amp; The Scrooges w/ Jeshua Marshal, BAE | Ebenezer &amp; The Scrooges w/ Jeshua Marshal, BAE | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470355/ebenezer-the-scrooges-w-jeshua-marshal-bae |
| 2027-04-24 | Trans Panic w/ Lizz Shine &amp; The HRT, Juliet &amp; the East | Trans Panic w/ Lizz Shine &amp; The HRT, Juliet &amp; the East | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470162/trans-panic-w-lizz-shine-the-hrt-juliet-the-east |

### Collapsed lineup research (candidates only)

These names are parsed from a source field that repeats the full event title without identity links. They are leads, not verified artist identities or genre claims. Registry name candidates never authorize reuse. Program and ambiguous titles may require manual interpretation.

| Source | Collapsed fields | Fields with candidates | Artist candidate observations | Unparsed fields |
| --- | ---: | ---: | ---: | ---: |
| twilight | 10 | 6 | 15 | 4 |

| Date | Original event title | Parsing status | Artist candidates (registry name candidates in parentheses) | Original listing |
| --- | --- | --- | --- | --- |
| 2026-12-31 | Understatement of the Year (Pop-Punk Covers)-A NYE Pop-Punk Dance Party! | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469468/understatement-of-the-year-pop-punk-covers-a-nye-pop-punk-dance-party |
| 2027-01-02 | Witch, Please! "Sparkle Motion"-Your Monthly Magical Queer Dance Party w/ Dj Blanche Deverheaux | candidate-lineup | Dj Blanche Deverheaux (0) | https://www.twilightcafeandbar.com/event/469263/witch-please-sparkle-motion-your-monthly-magical-queer-dance-party-w-dj-blanche-deverheaux |
| 2027-01-03 | Conjurer w/ Armed for Apocalypse &amp; Guest | candidate-lineup | Conjurer (1); Armed for Apocalypse (1) | https://www.twilightcafeandbar.com/event/468546/conjurer-w-armed-for-apocalypse-guest |
| 2027-01-05 | Twilight Open Mic Night-Hosted by Jess Bushnell | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469883/twilight-open-mic-night-hosted-by-jess-bushnell |
| 2027-01-06 | Wicked Wednesday w/ DJ Barbie Saint &amp; DJ Speedo | candidate-lineup | Wicked Wednesday (0); DJ Barbie Saint &amp; DJ Speedo (0) | https://www.twilightcafeandbar.com/event/469884/wicked-wednesday-w-dj-barbie-saint-dj-speedo |
| 2027-01-09 | Cumbia Night!!! | ambiguous-single-title | (manual review) | https://www.twilightcafeandbar.com/event/470228/cumbia-night |
| 2027-01-28 | Shanea w/ Cooler King, Scratching Tongues, Poptimism | candidate-lineup | Shanea (0); Cooler King (0); Scratching Tongues (0); Poptimism (0) | https://www.twilightcafeandbar.com/event/470168/shanea-w-cooler-king-scratching-tongues-poptimism |
| 2027-02-13 | Scott Pilgrim vs. The Dance Floor-A night of Dance-Punk, Electroclash, Indietronic | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469290/scott-pilgrim-vs-the-dance-floor-a-night-of-dance-punk-electroclash-indietronic |
| 2027-02-17 | Ebenezer &amp; The Scrooges w/ Jeshua Marshal, BAE | candidate-lineup | Ebenezer &amp; The Scrooges (0); Jeshua Marshal (0); BAE (0) | https://www.twilightcafeandbar.com/event/470355/ebenezer-the-scrooges-w-jeshua-marshal-bae |
| 2027-04-24 | Trans Panic w/ Lizz Shine &amp; The HRT, Juliet &amp; the East | candidate-lineup | Trans Panic (1); Lizz Shine &amp; The HRT (0); Juliet &amp; the East (0) | https://www.twilightcafeandbar.com/event/470162/trans-panic-w-lizz-shine-the-hrt-juliet-the-east |

### Prior approved performer evidence (identity research leads only)

These records connect an extracted name to artist-specific Bandcamp evidence from a different approved original event. They do not establish that the same artist plays the current event. Review identity before binding or transferring genres.

| Current event | Candidate | Prior artist profile | Prior original listing | Prior genre evidence |
| --- | --- | --- | --- | --- |

## New candidates: 11

- high-water: 6 proposals
- star-theater: 2 proposals
- dantes: 1 proposals
- the-1905: 1 proposals
- jack-london-revue: 1 proposals

| Date | Event | Venue | Listed time | Primary listing |
| --- | --- | --- | --- | --- |
| 2027-01-01 | Noahtheghost, Jory Hill, Rat Caviar, Snails on Shrooms | High Water Mark Lounge | 20:30 (doors/show unverified) | https://www.treetix.com/event/204981/highwatermark |
| 2027-01-08 | National Diet, Exploding Whales, Sentient Meat | High Water Mark Lounge | 20:30 (doors/show unverified) | https://www.treetix.com/event/204982/highwatermark |
| 2027-01-15 | Fatal State, Feversleep, Raw Force | High Water Mark Lounge | 20:30 (doors/show unverified) | https://www.treetix.com/event/204983/highwatermark |
| 2027-01-16 | Sandbath, Sleep Debts, Mouthbreather | High Water Mark Lounge | 20:30 (doors/show unverified) | https://www.treetix.com/event/204984/highwatermark |
| 2027-01-27 | Shady Pines Open Mic! | High Water Mark Lounge | 19:00 (doors/show unverified) | https://www.treetix.com/event/204985/highwatermark |
| 2027-01-28 | Henderfest III | High Water Mark Lounge | 20:30 (doors/show unverified) | https://www.treetix.com/event/204986/highwatermark |
| 2027-02-05 | Honeydrome, Dopamean, Earkiller, Redfishbluefish | Star Theater | 19:00 (doors/show unverified) | https://www.startheaterportland.com/tm-event/honeydrome-dopamean-earkiller-redfishbluefish/ |
| 2027-02-12 | Flirt Season starring Cuuhraig | Star Theater | 20:00 (doors/show unverified) | https://www.startheaterportland.com/tm-event/flirt-season-starring-cuuhraig/ |
| 2027-01-03 | ARTHUR BUEZO followed by Sinferno Cabaret | Dante's | 20:30 (doors/show unverified) | https://www.danteslive.com/tm-event/arthur-buezo-followed-by-sinferno-cabaret/ |
| 2027-01-01 | CLOSED ON NEW YEAR'S DAY — 1:00 PM show | The 1905 | 13:00 (doors/show unverified) | https://the1905.turntabletickets.com/shows/13799/2027-01-01 |
| 2027-01-10 | BURLY-Q REVUE | Jack London Revue | 22:30 (doors/show unverified) | https://www.jacklondonrevue.com/tm-event/burly-q-revue-11/ |

## Held for review: 165

- [starday-tavern] (2023-12-31) 22RE + Martian Church + Labrat + Bottom Blade + Odor Eater — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MXUzY3E1NmZqYWdrMmE0cGdsZWRianZncTAgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2024-02-10) Volume Bomb — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2RoNmFlMWk2MHBqOGI5aWNjcWphYjlrNzBwNmNiYjE2NG9qZWI5bjZwZ2pncDFtY2NzbWFwaGo2byBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-03-23) Long Kife + Vueltas + Andy Place and the Coolheads + Deathcharge — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjFobWFjYjM3MHFqZWJiMjc1ajY0YjlrNzVnajRiOW82aGk2OGJiNDZrcjMwZGoxNmNvMzJkMWo2ZyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-06-22) DJ DOUBLE A — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2dzM2VjOWg2OHAzNmI5aTY1aTNpYjlrNjlnamFiYjFjOHJqaWI5bDY1aTM4ZHI2NnBpamljajI2NCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-06-22) Foster Neighborhood Summer Soiree — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjRwamNvaGs3NHIzNmI5ZzZrcmplYjlrNzBxajJiOXA2NWkzYWI5bTZvc204cGhpY2dyamFvOWtjOCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-07-04) Renegade Leathers — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzRzMzBkMWljNWdqMGJiNjc0cGo4YjlrYzhvamliYjE2MG9qMmI5aGM0bzNnZDM2NmdzajJwYjRjZyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-08-01) Bar Is Closed — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=djE3bmlnYTNoMmg1YjE1bmt1dmxnaWU2dGcgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2024-08-04) DJ DOUBLE A — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzBzNjJwYjE3MHE2Y2I5aWNkajNpYjlrYzhybWNiYjI2OWgzY2I5bTcxZ2pncDltNjFoajRjcGc2MCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-08-17) All Out/Dead Friends (Jeff Walter 56th Bday Bash) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=YzRvbTJjcjQ2a282YWI5a2Nnc202YjlrNnRnbTZiYjJjb3BtNGI5azY4cW1hY3I0NmRoMzZkcG5jYyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-10-11) Marks birthday bash — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjZobGh1aDltNmhyMnFobGpmdnRtN3ZsMW8gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2024-10-19) Sarah Parsons — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2dvamNwMzRjZGlqNmJiMjZzczYyYjlrNzBwamdiYjE2aGozZ2JiNmNjcDMwZTlpNzVqNmFvOWo2ayBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-10-27) Antwan's Magic Party — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Nm9zMzZkcjM3MHIzMmI5aTZwajNlYjlrNmdzNmFiYjE2b29tOGI5bDZvbzM4ZTlsNmNyamNjcjQ3NCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-11-30) Friendsgiving Fest — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NW9sZHQ0czVkcXZjdjV1OHI2NWJnNGxwZHMgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-01-25) Creature Party video shoot! 🤘 — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NnNwajJvaHA2c3IzaWI5bzYwcmphYjlrNzByMzhiYjJjcGkzMmI5cDYwcm02ZTlsNzBybWNvcGw2cyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-01-30) Costas Big Ass Birthday Bash — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MDVtZG1icDlqY2pidmhubmxoZjhra21sazQgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-02-02) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NmtxbTRlYjJjNWhqNGI5bDZkaTNnYjlrY29vM2FiYjE3MHA2NGJiNjZrcmpnZTloYzhybWNjaG1jbyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-02-09) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2dzajZwaHA2Z3I2NmJiNTZvcDY0YjlrYzRvajBiYjE2NG9qNmI5bjY5ajNhYzFqNzFnamljcjU2MCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-02-15) Volume Bomb Valentine's Day Bangover! — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=YzlnbTZvaG03MHM2OGI5aTc0cmppYjlrNmxnajRiOXBja3BqYWI5aWM0cW0ycDFqNzBxbWFjaGtjbyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-02-16) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NnRoNjJvaG42NHA2YWI5bGNrcTNnYjlrY2tyNjRiOW9jb28zZ2I5a2NncTMycDM2YzVqM2VjOWo2ayBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-02-23) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjhxNjRlYjVjZGk2MmI5a2NvcGphYjlrNmdxajJiOXA2Y28zNmI5Z2M4cG00YzFtY2tvbTZkMWc2NCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-03-16) Noah powell fundraiser — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzQ5aGgyZGdsdnRzbjNtMmFrcnJtb28wZG8gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-06-14) Costas Pride Party — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=dW9lM2VnbTlrMmp2aDhhamZ1bXZ2ZWd1YTggbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-07-07) Closed for Staff Party — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=bHM3aDRndW43ZXQ3dXNrY2o4dW4xbmpzazRfMjAyNTA3MDhUMDEzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-08-28) Comedy Roast of Justin — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NDZudDhoNmhvOXA0c20zbnZmMXNvOWtwbjIgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-08-30) Elvis + LaPRedature + Witness the End + Lab Rat + Latter Day Skanks — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MnY1MnYzYWx2M2g1NnBoZ2w3ZzFmZW5lOW0gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-08-30) Starday 10 year Anniversary Party! — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NmNzM2VjOW5jb3BqZWI5aTYxaG1jYjlrY2hpMzJiYjI3NWg2Y2JiNjY1ajM0ZGhvNjBzajBjOWhjNCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-08-31) Jenny Sizzler — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=N3U4M2ZlOWxhMG8wNmRoY3RmY2N2dmY4MnAgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-08-31) Starday 10 Year Anniversary Party! 💥 Simon Howlett/Jolby (B2B) Michael Manahan/Rob Noble (B2B) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzVobThwMXA2MWhqZWI5a2NnbzMyYjlrY29xbThiYjFjY3EzMmI5bjZwajYycGIxNjhyMzRkMWg2NCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-10-01) Portland Elvis' Birthday Bash! — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjhvNjZvaG42b3MzNmI5a2Nnc200YjlrNzRxMzJiYjI2Y29tNGI5bGNncmo0ZGo1NmdybTRkYjI2NCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-10-04) Beelzebabes/Renegade Leathers/Ninjas with Syringes — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzVoNjRwaGs2aGhtNmI5cGNvcDZhYjlrY2xpM2liYjE2b282Y2I5bzZkajY2cGhpY2RpamlkaGo2MCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-10-22) Scary Movie Sip and Scream — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjZnMTE4cW5vcWkzbXFxbjRxcjI2YWs5cDMgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-11-06) Decliners 20th Anniversary! — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2tyM2VvaHA3NWlqNGJiNTZncmphYjlrNjhyM2ViYjI2Y3I2MmI5bjZoaTMyZDlrYzlqMzJvcHBjZyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2026-01-01) Closed for staff party — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=OGY1M2hudGl0ajQ5dWRlZTNvYW05OWNkZm8gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-02-22) Alex bday party — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzBwNjhjOXA3NHEzNmI5bGNjcG0yYjlrYzhwM2FiYjE3MWhqNGI5bWM5ajM0ZGI1NmNyMzRwMzQ2cyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2026-06-20) Punk Rock Pride — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=cmMxa2ljNWVydHJuY2FsbXFjaDRucjhnMjQgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-08-01) Beezlebabes/Baby Graves/Velvet Merkin — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2NybThkMW9ja29qZ2JiNmNvcG1jYjlrNm9xMzRiYjI2OHJtOGJiMTZzcW1hY2o0NnBnamFkcjFjZyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2026-10-03) DYE DYE FUN RAISER — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NXRlOXRiYnUwZG1pODJicWZnZHVqM3M2bGggbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-10-08) Fuck by fuck off 2026 — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=bmtwYm1uZTI5OW9vYThiZ2ZiaWk3c3VscXMgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-12-12) Happy HoliGays! 2 Day Fest — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MzdyMHF0N3R0dXFjbzJhMGExMzhsdDhqZGcgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-12-17) CLOSED FOR REPAIR — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=bHUyc2ltZTZiMDllcWk0b3Q3b3NzbzQ1MDAgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [coffin-club] (2026-12-26) Club Fashion — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/club-fashion-2026-12-26-the-coffin-portland-6e9559 — Source description (unverified room/admission): Official public event page verified; ticket and door admission details need review.
- [coffin-club] (2026-12-31) New Year's Eve Ball — Coffin Club provider ID or ticket link matches an existing event; review the billing, link and time before changing that listing [Related approved listing: New Year's Eve Ball: Altar De Fey / Deathcharge, 2026-12-31; review details] https://tickets.venuepilot.com/e/new-year-s-eve-ball-2026-12-31-the-coffin-portland-24ef1a
- [jack-london-revue] (2026-12-31) STORYVILLE CONFIDENTIAL "WEST COAST" NYE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/storyville-confidential-west-coast-nye/
- [revolution-hall] (2026-12-31) SOLD OUT: The Disco Biscuits NYE — Original Revolution Hall Etix ID, date and room match an existing listing; review title, link, time and availability; sold-out label observed; verify current availability [Related approved listing: The Disco Biscuits NYE, 2026-12-31; review details] https://www.etix.com/ticket/p/95972752/sold-outthe-disco-biscuits-nye-portland-revolution-hall
- [coffin-club] (2027-01-01) HAPPY NEW YEAR! — Holiday greeting only; no public program or ticket details verified [No unique approved match established; check identity] 
- [jack-london-revue] (2027-01-02) BURLY-Q REVUE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue/
- [holocene] (2027-01-03) The Hugs // Brites // Tradie — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-03-the-hugs-brites-tradie
- [alberta-rose-theatre] (2027-01-09) Fernando Viciconte – The Lucky House Album Release with special guest Luther Russell — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/fernando-viciconte-the-lucky-house-album-release-with-special-guest-luther-russell/alberta-rose-theatre/portland-oregon/
- [jack-london-revue] (2027-01-09) BURLY-Q REVUE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue-2/
- [mississippi-polaris] (2027-01-09) SOLD OUT: Lil' Lilith Fair — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/69296420/sold-outlillilith-fair-portland-mississippi-studios
- [mission-theater] (2027-01-12) OMSI Science Pub: Volcanos, Earthquakes, and Catastrophic Floods: The Geology of the Portland Under Our Feet OMSI Science Pub — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/events/280310-omsi-science-pub-volcanos-earthquakes-and-catastrophic-floods-the-geology-of-the-portland-under-our-feet
- [showdown] (2027-01-13) Whiskey Wednesday with Intermediate Two-Step Lessons and The Spare Parts and J. Killen — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/whiskey-wednesday-with-intermediate-two-step-lessons-and-j-killen/
- [atlantis-lounge] (2027-01-15) FREE! The Portland Old Time Music Gathering — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mississippipizza.com/event/free-the-portland-old-time-music-gathering-2/
- [soundcontrol-pdx] (2027-01-15) Mustard Plug, The Planet Smashers, The Venomous Pinks — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204952/soundcontrol
- [atlantis-lounge] (2027-01-16) The Mitch Whitaker Band — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mississippipizza.com/event/the-mitch-whitaker-band/
- [jack-london-revue] (2027-01-16) BURLY-Q REVUE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue-8/
- [mammoth-nw] (2027-01-16) Elvin Bishop & His Raisin’ Hell Revue — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mammothnw.com/event/elvin-bishop-his-raisin-hell-revue/roseland-theater/portland-oregon/
- [coffin-club] (2027-01-23) SILENCE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/silence-2027-01-23-the-coffin-portland-bcc1ce — Source description (unverified room/admission): Official public event page verified; ticket and door admission details need review. SILENCE : DJ Tobias spinning all vinyl all night! Goth Ebm synth pop and post punk Once you are in the Coffin you’ll dance FOREVER …
- [holocene] (2027-01-23) Dungeons & Drag Queens featuring Heidi N Closet — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-23-dungeons-drag-queens-featuring-heidi-n-closet-early-show
- [soundcontrol-pdx] (2027-01-23) Western Standard Time, The Cascadians, Weekend Kids, Impact Sound! — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204960/soundcontrol
- [alberta-rose-theatre] (2027-01-24) Ballet of Lights: Sleeping Beauty in a Sparkling Show — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/ballet-of-lights-sleeping-beauty-in-a-sparkling-show-6/alberta-rose-theatre/portland-oregon/
- [holocene] (2027-01-27) RENDER FAIRE 2027: FULL DUNGEON ACTIVATION, A Feast of Fools and NPCs feat. Morgan Garrett — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-27-render-faire-2027-full-dungeon-activation-a-feast-of-fools-and-npcs-feat-morgan-
- [holocene] (2027-01-28) Madds Buckley 2026/2027 North American Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-28-madds-buckley-2026-2027-north-american-tour-w-sparkbird
- [alberta-rose-theatre] (2027-01-29) New Wave for the New Year – featuring Glass of Hearts (Blondie), This Year’s Model (Elvis Costello) & Precious (Pretenders) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/new-wave-for-the-new-year-featuring-glass-of-hearts-blondie-this-years-model-elvis-costello-precious-pretenders/alberta-rose-theatre/portland-oregon/
- [revolution-hall] (2027-01-29) SOLD OUT: Locked On Blazers (Live Podcast) — Original Revolution Hall Etix ID, date and room match an existing listing; review title, link, time and availability; sold-out label observed; verify current availability [Related approved listing: Locked On Blazers (Live Podcast), 2027-01-29; review details] https://www.etix.com/ticket/p/86641653/sold-outlocked-on-blazers-live-podcast-portland-show-bar-at-revolution-hall
- [jack-london-revue] (2027-01-30) BURLY-Q REVUE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue-10/
- [holocene] (2027-02-04) Romare (live) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-02-04-romare-live-w-limanjaya-oscurita
- [crystal-ballroom] (2027-02-06) 4th Annual Celebration of the 1968 Grateful Dead Concerts — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.crystalballroompdx.com/events/279578-4th-annual-celebration-of-the-1968-grateful-dead-concerts/
- [soundcontrol-pdx] (2027-02-09) Wolves in the Throne Room, Stygian Bough, Spirit Possession — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204942/soundcontrol
- [monqui-presents] (2027-02-12) Forty Feet Tall — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Forty Feet Tall, 2027-02-12; review details] https://monqui.com/event/forty-feet-tall/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-02-13) CIARAN — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: CIARAN, 2027-02-13; review details] https://monqui.com/event/ciaran/doug-fir-lounge/portland-oregon/
- [mammoth-nw] (2027-02-16) Andrea Gibson’s Love Letter from the Afterlife with Megan Falley, the Goosebump Orchestra, and extremely special guests — Mammoth original room label does not match Portland permalink; verify [No unique approved match established; check identity] https://mammothnw.com/event/andrea-gibsons-love-letter-from-the-afterlife-with-megan-falley-the-goosebump-orchestra-and-extremely-special-guests/revolution-hall/portland-oregon/
- [mammoth-nw] (2027-02-17) Andrea Gibson’s Love Letter from the Afterlife with Megan Falley, the Goosebump Orchestra, and extremely special guests — Mammoth original room label does not match Portland permalink; verify [No unique approved match established; check identity] https://mammothnw.com/event/andrea-gibsons-love-letter-from-the-afterlife-with-megan-falley-the-goosebump-orchestra-and-extremely-special-guests-2/revolution-hall/portland-oregon/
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
- [crystal-ballroom] (2027-02-27) Line ’em Up – Queer Line Dancing — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.crystalballroompdx.com/events/280683-line-em-up-queer-line-dancing/
- [monqui-presents] (2027-02-27) Stephen Malkmus — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Stephen Malkmus, 2027-02-27; review details] https://monqui.com/event/stephen-malkmus/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-02-28) Stephen Malkmus — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Stephen Malkmus, 2027-02-28; review details] https://monqui.com/event/stephen-malkmus-2/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-03-01) Stephen Malkmus — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Stephen Malkmus, 2027-03-01; review details] https://monqui.com/event/stephen-malkmus-3/doug-fir-lounge/portland-oregon/
- [holocene] (2027-03-06) Sam Gendel + Sam Wilkes — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-06-sam-gendel-sam-wilkes
- [mission-theater] (2027-03-08) Biamp Portland Jazz Festival Presented by PDX Jazz Stumptown Sirens Jazz Orchestra — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/events/279176-biamp-portland-jazz-festival-presented-by-pdx-jazz-stumptown-sirens-jazz-orchestra
- [mississippi-polaris] (2027-03-09) SOLD OUT: Danielle Ponder - Everything Has Changed: The Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/52316729/sold-outdanielle-ponder-everything-has-changedthe-tour-portland-mississippi-studios
- [alberta-rose-theatre] (2027-03-10) Biamp Portland Jazz Festival: Particle Kid / Daniel Lanois with Cowboy Jazz — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/biamp-portland-jazz-festival-particle-kid-daniel-lanois-with-cowboy-jazz/alberta-rose-theatre/portland-oregon/
- [alberta-rose-theatre] (2027-03-11) Biamp Portland Jazz Festival: Gretchen Parlato with M.A.I.N.S. — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/biamp-portland-jazz-festival-gretchen-parlato-with-m-a-i-n-s/alberta-rose-theatre/portland-oregon/
- [monqui-presents] (2027-03-11) Brant Bjork — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Brant Bjork, 2027-03-11; review details] https://monqui.com/event/brant-bjork/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-03-12) Ural Thomas & The Pain — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Ural Thomas & The Pain, 2027-03-12; review details] https://monqui.com/event/ural-thomas-the-pain/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-03-19) Natalie Jinju – The Make Me Blush Tour — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Natalie Jinju – The Make Me Blush Tour, 2027-03-19; review details] https://monqui.com/event/natalie-jinju-the-make-me-blush-tour/doug-fir-lounge/portland-oregon/
- [aladdin-theater] (2027-03-20) SOLD OUT: Rising Appalachia - Trade My Troubles Tour (Early Show) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/71350484/sold-outrising-appalachia-trade-my-troubles-tour-early-show-portland-aladdin-theater
- [holocene] (2027-03-20) Helena Deland — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-20-helena-deland-w-le-ren-early-show
- [monqui-presents] (2027-03-21) Forrest Nolan – Indie Movie Soundtrack Live — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Forrest Nolan – Indie Movie Soundtrack Live, 2027-03-21; review details] https://monqui.com/event/forrest-nolan-indie-movie-soundtrack-live/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-03-25) Victor Jones – Broken Brain Tour — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Victor Jones – Broken Brain Tour, 2027-03-25; review details] https://monqui.com/event/victor-jones-broken-brain-tour/doug-fir-lounge/portland-oregon/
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
- [monqui-presents] (2027-05-21) Jerry’s Middle Finger — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Jerry’s Middle Finger, 2027-05-21; review details] https://monqui.com/event/jerrys-middle-finger/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-05-22) Jerry’s Middle Finger — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Jerry’s Middle Finger, 2027-05-22; review details] https://monqui.com/event/jerrys-middle-finger-2/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-05-28) The Apricots — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: The Apricots, 2027-05-28; review details] https://monqui.com/event/the-apricots/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-06-04) Blitzen Trapper — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Blitzen Trapper, 2027-06-04; review details] https://monqui.com/event/blitzen-trapper/doug-fir-lounge/portland-oregon/
- [monqui-presents] (2027-06-04) They Might Be Giants — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://monqui.com/event/they-might-be-giants-june-4/crystal-ballroom/portland-oregon/
- [monqui-presents] (2027-06-05) Blitzen Trapper — Original Monqui address conflicts with the registered Portland room: 830 E Burnside, Portland, Oregon [Related approved listing: Blitzen Trapper, 2027-06-05; review details] https://monqui.com/event/blitzen-trapper-2/doug-fir-lounge/portland-oregon/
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
- [crystal-ballroom] (date unknown) Untitled — Original event metadata reports another room or venue move [No unique approved match established; check identity] https://www.crystalballroompdx.com/events/281017-crystal-blocks-113th-birthday-bash/
- [doug-fir] (date unknown) Garcia Birthday Band 2-SHOW PACKAGE — Ticket package/add-on, not another performance [No unique approved match established; check identity] https://dougfirlounge.com/event/garcia-birthday-band-2-show-package/doug-fir/portland-oregon/
- [doug-fir] (date unknown) Stephen Malkmus 3-SHOW PACKAGE — Ticket package/add-on, not another performance [No unique approved match established; check identity] https://dougfirlounge.com/event/stephen-malkmus-3-show-package/doug-fir/portland-oregon/
- [holocene] (date unknown) MOVED TO WONDER BALLROOM: sophia stel: the greatest tour of all time — Source marks changed schedule or cancellation [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-18-moved-to-wonder-ballroom-sophia-stel-the-greatest-tour-of-all-time
- [kenton-club] (date unknown) New Years Eve Celebration featuring Lab Rat-War Hero-Conspire American Spectrum — Standalone undated holiday bill; verify dated organizer evidence before intake [No unique approved match established; check identity] https://www.kentonclub.com/
- [lolas-room] (date unknown) 2000s New Year's Eve Y2K Ball 2010s in Lola's Room — Shared Crystal Ballroom and Lola's Room event needs room-specific review [No unique approved match established; check identity] https://www.mcmenamins.com/events/278503-2000s-new-years-eve-y2k-ball
- [mammoth-nw] (date unknown) Jack Kays – Jack Kays And His Band — Full-year event date and weekday disagree [No unique approved match established; check identity] https://mammothnw.com/event/jack-kays-jack-kays-and-his-band/wonder-ballroom/portland-oregon/
- [mission-theater] (date unknown) Forests Forest Pub — Original Mission search billing and card disagree [No unique approved match established; check identity] https://www.mcmenamins.com/events/280397-forests-3-lichen
- [mississippi-polaris] (date unknown) Charlotte Adigéry & Bolis Pupul - Mainland Madinina — Source venue ID and original ticket room disagree [No unique approved match established; check identity] 
- [mississippi-polaris] (date unknown) MOVED TO REVOLUTION HALL: Ruby Waters - Suppre$$ions North America Tour — Original listing indicates change or cancellation [No unique approved match established; check identity] 
- [revolution-hall] (date unknown) Frankie Quiñones - Good Vibes Only Tour — Missing original Etix ticket URL, exact room or title [No unique approved match established; check identity] 
- [roseland] (date unknown) Power Trip — No explicit year + dated performance time in venue detail [No unique approved match established; check identity] https://roselandpdx.com/event/power-trip-2/roseland-theater/portland-oregon/
- [roseland] (date unknown) Smith & Myers – Early Entry Package ADD-ON (ENTRY TICKET NOT INCLUDED) — Ticket add-on, not an independent event [No unique approved match established; check identity] https://roselandpdx.com/event/smith-myers-early-entry-package-add-on-entry-ticket-not-included/roseland-theater/portland-oregon/
- [the-1905] (date unknown) CLOSED FOR THE HOLIDAYS — Original ticket performance lacks a linked event-specific page [No unique approved match established; check identity] https://the1905.turntabletickets.com/shows/13792/2026-12-25
- [wonder-ballroom] (date unknown) *Rescheduled & Moved to Hawthorne Theatre* SiM – HOOMAN WORLD TOUR — Moved, postponed or canceled show; not at Wonder Ballroom [No unique approved match established; check identity] https://wonderballroom.com/event/rescheduled-moved-to-hawthorne-theatre-sim-hooman-world-tour/wonder-ballroom/portland-oregon/

## Source errors: 1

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
