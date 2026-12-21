# SHOWS automated discovery review — 2026-12-20

Proposed entries **must be approved before publishing**. Source-listed times are NOT verified as show times.

## Calendar trust: review priorities

Counts describe the approved dataset at the start of collection and the current source observations—not the deployed calendar or every booking. New candidates are not published yet.
A hold connected to an approved listing needs detail/status review; a possible component needs confirmation that it is part of an existing bill rather than a separately attendable event. An unmatched hold may be a missing event, a duplicate, or a non-event. Neither is proof of a missing show. All holds remain visible; the approved-source recheck and hold columns can overlap.

| Window | Approved events | New candidates | Holds tied to approved events | Possible components of existing bills | Holds needing identity/date review | Approved source rechecks unresolved |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| P0 (2026-12-20 – 2026-12-21) | 34 | 0 | 1 | 0 | 1 | 7 |
| P1 (2026-12-22 – 2026-12-26) | 51 | 0 | 0 | 0 | 6 | 10 |
| P2 (2026-12-27 – 2027-01-07) | 138 | 0 | 11 | 0 | 4 | 27 |
| remaining (2027-01-08 – horizon) | 872 | 2 | 45 | 0 | 38 | 146 |

**52 holds lack a usable review date** (inspect separately; don't assume they are far away). 45 holds relate to an earlier date. 2 enabled sources returned empty, failed, or were not checked; their inventory is unknown.

### Known listing details (not missing events)

| Window | Date only / time TBA | Doors or listed time, not confirmed showtime | Type unclassified | Music with no style evidence |
| --- | ---: | ---: | ---: | ---: |
| P0 | 0 | 32 | 15 | 8 |
| P1 | 3 | 45 | 27 | 13 |
| P2 | 6 | 127 | 76 | 31 |
| remaining | 59 | 779 | 601 | 149 |

These detail categories can overlap. Unknown optional fields such as price, end time or artwork do not themselves indicate a missing event. No coverage percentage is inferred from this run.

### Today and tomorrow — review first

Review original links and resolve urgent records first. These examples are capped; see the full candidate, hold, and published-validation reports for all records.

**New candidates awaiting approval (0)**

**Source holds to investigate (2)**
- 2026-12-20 · VACILANDO followed by Sinferno Cabaret — Check identity / possible gap; Same venue/date; different existing bill; manual comparison https://www.danteslive.com/tm-event/vacilando-followed-by-sinferno-cabaret/
- source date unknown; approved 2026-12-20 · An Evening with Patterson Hood (of Drive-By Truckers) — Review existing listing; Missing full weekday/year or source-provided UTC date on official show card https://www.etix.com/ticket/p/30431441/an-evening-with-patterson-hood-of-driveby-truckers-portland-show-bar-at-revolution-hall

**Previously approved listings needing source recheck (7)**
- 2026-12-20 · Alberta Rose Theatre · Stumptown Soul Holiday Spectacular — 3:00 PM show — Source returned listings but this occurrence was not matched https://www.etix.com/ticket/p/41664852/stumptown-soul-holiday-spectacular-portland-alberta-rose-theatre
- 2026-12-20 · Dante's · SINFERNO CABARET — Dante's detail HTTP 504 https://www.danteslive.com/tm-event/sinferno-cabaret-16/
- 2026-12-20 · Show Bar at Revolution Hall · An Evening with Patterson Hood (of Drive-By Truckers) — Missing full weekday/year or source-provided UTC date on official show card https://www.etix.com/ticket/p/30431441/an-evening-with-patterson-hood-of-driveby-truckers-portland-show-bar-at-revolution-hall
- 2026-12-20 · Everett West · PDX Moon Market — No active source observation for this occurrence https://www.pdxmoonmarket.com/
- 2026-12-21 · Alberta Street Pub · GOOD IN THE HOOD — Source returned listings but this occurrence was not matched https://www.albertastreetpub.com/music/2026/12/21/good-in-the-hood
- 2 more in the full report.

## Source health (this run)

A successful fetch only confirms the configured endpoint responded; it does **not** establish complete venue coverage. Empty sources and failures require investigation. Held records include missing/ambiguous data, not just new-event conflicts.

| Source | Result | Items checked | New | Music | Unclassified | With art | Held | Skipped |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Black Water | Checked | 2 | 0 | 0 | 0 | 0 | 0 | 2 |
| High Water Mark | Checked | 55 | 0 | 0 | 0 | 0 | 0 | 55 |
| Soundcontrol PDX | Checked | 7 | 0 | 0 | 0 | 0 | 3 | 4 |
| Twilight Cafe and Bar | Checked | 24 | 0 | 0 | 0 | 0 | 0 | 24 |
| The Coffin Club | Checked | 24 | 0 | 0 | 0 | 0 | 6 | 18 |
| Star Theater | Checked | 42 | 0 | 0 | 0 | 0 | 1 | 41 |
| Dante's | Checked | 38 | 0 | 0 | 0 | 0 | 8 | 30 |
| Roseland Theater | Checked | 37 | 0 | 0 | 0 | 0 | 2 | 35 |
| Wonder Ballroom | Checked | 28 | 0 | 0 | 0 | 0 | 1 | 27 |
| Hawthorne Theatre | Checked | 39 | 0 | 0 | 0 | 0 | 1 | 38 |
| Crystal Ballroom | Checked | 50 | 0 | 0 | 0 | 0 | 3 | 47 |
| Revolution Hall | Checked | 30 | 0 | 0 | 0 | 0 | 5 | 25 |
| Turn! Turn! Turn! | Checked | 20 | 1 | 1 | 0 | 1 | 0 | 19 |
| Kenton Club | Checked | 12 | 0 | 0 | 0 | 0 | 1 | 11 |
| Mississippi Studios / Polaris Hall | Checked | 126 | 0 | 0 | 0 | 0 | 5 | 121 |
| Holocene | Checked | 55 | 0 | 0 | 0 | 0 | 10 | 45 |
| Starday Tavern | Checked | 1595 | 0 | 0 | 0 | 0 | 45 | 1550 |
| The Off Beat / Friends of Noise | Checked | 19 | 0 | 0 | 0 | 0 | 0 | 19 |
| Aladdin Theater | Checked | 78 | 0 | 0 | 0 | 0 | 5 | 73 |
| Mission Theater | Checked | 56 | 0 | 0 | 0 | 0 | 3 | 53 |
| Nova PDX | Checked | 12 | 1 | 0 | 1 | 1 | 0 | 11 |
| Lola's Room | Checked | 13 | 0 | 0 | 0 | 0 | 1 | 12 |
| The Showdown | Checked | 52 | 0 | 0 | 0 | 0 | 42 | 10 |
| 45 East | Checked | 19 | 0 | 0 | 0 | 0 | 0 | 19 |
| Doug Fir Lounge | Checked | 38 | 0 | 0 | 0 | 0 | 2 | 36 |
| Mammoth Northwest | Checked | 70 | 0 | 0 | 0 | 0 | 6 | 64 |
| The 1905 | Checked | 8 | 0 | 0 | 0 | 0 | 0 | 8 |
| Jack London Revue | Checked | 50 | 0 | 0 | 0 | 0 | 33 | 17 |
| Alberta Street Pub | Checked | 32 | 0 | 0 | 0 | 0 | 3 | 29 |
| Alberta Rose Theatre | Checked | 62 | 0 | 0 | 0 | 0 | 10 | 52 |
| A Beat Happening | EMPTY | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Mississippi Pizza / Atlantis Lounge | Checked | 41 | 0 | 0 | 0 | 0 | 7 | 34 |
| REALM PDX | FAILED | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Oregon Convention Center | Checked | 2 | 0 | 0 | 0 | 0 | 0 | 2 |
| SOS Booking & Production | Checked | 1 | 0 | 0 | 0 | 0 | 0 | 1 |

### Classification review

New candidate categories: **Music** 1 · **Unclassified** 1.
**1 unclassified** candidates need evidence-based review; artist names and venue reputation alone are not genre evidence. Do not auto-label all venue events as Music.

- Nova PDX: Mike: Path to nowehere — https://tixr.com/e/219575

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
- The Six (Midnight PDX Bar): **adapter-needed**.
- The Goodfoot: **adapter-needed**.
- Keys Lounge: **adapter-needed**.

### Failed source checks

- realm-pdx: REALM's published calendar metadata is unavailable


## Changes to previously published events (review only)

Compared only **uniquely matched event-specific primary URLs** or the same verified Off Beat provider occurrence (ID, date, room) or original Coffin VenuePilot event suffix or Turn OpenDate event ID or Revolution Hall Etix ID (same room/date) found again in this run. An event absent from a source feed is not proof of cancellation. Different labels for doors and showtime are not treated as changes. **Nothing is edited or deleted automatically.**

**Potential changes: 5** · Ambiguous matching source URLs: 5.

| Change | Venue and event | Approved → observed | Official event evidence |
| --- | --- | --- | --- |
| Listed time changed | Starday Tavern — Ringer & The Bells | 20:00 → 19:00 | https://www.google.com/calendar/event?eid=MWR1YjNmOWJsOXJuMXNuMWJvbnVqdXE5OW8gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw |
| Listed time changed | Star Theater — Midwinter Indulgence | 18:00 → 19:00 | https://www.startheaterportland.com/tm-event/midwinter-indulgence/ |
| Listed time changed | Hawthorne Theatre — CODEFENDANTS + Jakob Nowell and THE CASTLE | 20:00 → 19:00 | https://hawthornetheatre.com/event/codefendants-jakob-nowell-and-the-castle/hawthorne-theatre/portland-oregon/ |
| Original Revolution Hall ticket title / link changed | Revolution Hall — The Disco Biscuits NYE | The Disco Biscuits NYE → SOLD OUT: The Disco Biscuits NYE (same Etix event ID, date and room; review details); sold-out label observed, verify current availability | https://www.etix.com/ticket/p/95972752/sold-outthe-disco-biscuits-nye-portland-revolution-hall |
| Original Revolution Hall ticket title / link changed | Show Bar at Revolution Hall — Locked On Blazers (Live Podcast) | Locked On Blazers (Live Podcast) → SOLD OUT: Locked On Blazers (Live Podcast) (same Etix event ID, date and room; review details); sold-out label observed, verify current availability | https://www.etix.com/ticket/p/86641653/sold-outlocked-on-blazers-live-podcast-portland-show-bar-at-revolution-hall |

The 5 ambiguous URLs were not classified as changes. Investigate duplicated or reused event links before updating any approved listing.

## Artist evidence ingestion pilot (this run)

Distinct valid source occurrences before reconciliation, including already-published events. Structured rosters do not establish full lineup completeness. Unclassified event types are excluded from the known-music denominator. No source support is inferred from a failed or empty run.

| Source | Status | Observed | Known music | Structured roster | Matched bills | Performer records | Matched | Unmatched | New genre on bill | Lineup unverified |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| twilight | checked | 10 | 9 | 9 | 0 | 9 | 0 | 9 | 0 | 9 |

### Unmatched artist identity diagnostics

Reasons are evidence gaps, not genre assertions. Name and URL candidate counts are separate: a missing link can also coincide with a registry gap. Only uniquely matched name-and-link pairs qualify for reuse.

| Source | Reason | Performer observations |
| --- | --- | ---: |
| twilight | missing-identity-link | 9 |

#### twilight — individual unresolved performers

| Date | Event | Performer | Reason | Registry name candidates | Registry URL candidates | Source identity links | Original listing |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| 2026-12-23 | Alterlatino Night! | Alterlatino Night! | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469752/alterlatino-night |
| 2026-12-31 | Understatement of the Year (Pop-Punk Covers)-A NYE Pop-Punk Dance Party! | Understatement of the Year (Pop-Punk Covers)-A NYE Pop-Punk Dance Party! | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469468/understatement-of-the-year-pop-punk-covers-a-nye-pop-punk-dance-party |
| 2027-01-02 | Witch, Please! "Sparkle Motion"-Your Monthly Magical Queer Dance Party w/ Dj Blanche Deverheaux | Witch, Please! "Sparkle Motion"-Your Monthly Magical Queer Dance Party w/ Dj Blanche Deverheaux | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469263/witch-please-sparkle-motion-your-monthly-magical-queer-dance-party-w-dj-blanche-deverheaux |
| 2027-01-03 | Conjurer w/ Armed for Apocalypse &amp; Guest | Conjurer w/ Armed for Apocalypse &amp; Guest | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/468546/conjurer-w-armed-for-apocalypse-guest |
| 2027-01-05 | Twilight Open Mic Night-Hosted by Jess Bushnell | Twilight Open Mic Night-Hosted by Jess Bushnell | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469883/twilight-open-mic-night-hosted-by-jess-bushnell |
| 2027-01-06 | Wicked Wednesday w/ DJ Barbie Saint &amp; DJ Speedo | Wicked Wednesday w/ DJ Barbie Saint &amp; DJ Speedo | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469884/wicked-wednesday-w-dj-barbie-saint-dj-speedo |
| 2027-01-28 | Shanea w/ Cooler King, Scratching Tongues, Poptimism | Shanea w/ Cooler King, Scratching Tongues, Poptimism | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470168/shanea-w-cooler-king-scratching-tongues-poptimism |
| 2027-02-13 | Scott Pilgrim vs. The Dance Floor-A night of Dance-Punk, Electroclash, Indietronic | Scott Pilgrim vs. The Dance Floor-A night of Dance-Punk, Electroclash, Indietronic | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469290/scott-pilgrim-vs-the-dance-floor-a-night-of-dance-punk-electroclash-indietronic |
| 2027-04-24 | Trans Panic w/ Lizz Shine &amp; The HRT, Juliet &amp; the East | Trans Panic w/ Lizz Shine &amp; The HRT, Juliet &amp; the East | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/470162/trans-panic-w-lizz-shine-the-hrt-juliet-the-east |

### Collapsed lineup research (candidates only)

These names are parsed from a source field that repeats the full event title without identity links. They are leads, not verified artist identities or genre claims. Registry name candidates never authorize reuse. Program and ambiguous titles may require manual interpretation.

| Source | Collapsed fields | Fields with candidates | Artist candidate observations | Unparsed fields |
| --- | ---: | ---: | ---: | ---: |
| twilight | 9 | 5 | 12 | 4 |

| Date | Original event title | Parsing status | Artist candidates (registry name candidates in parentheses) | Original listing |
| --- | --- | --- | --- | --- |
| 2026-12-23 | Alterlatino Night! | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469752/alterlatino-night |
| 2026-12-31 | Understatement of the Year (Pop-Punk Covers)-A NYE Pop-Punk Dance Party! | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469468/understatement-of-the-year-pop-punk-covers-a-nye-pop-punk-dance-party |
| 2027-01-02 | Witch, Please! "Sparkle Motion"-Your Monthly Magical Queer Dance Party w/ Dj Blanche Deverheaux | candidate-lineup | Dj Blanche Deverheaux (0) | https://www.twilightcafeandbar.com/event/469263/witch-please-sparkle-motion-your-monthly-magical-queer-dance-party-w-dj-blanche-deverheaux |
| 2027-01-03 | Conjurer w/ Armed for Apocalypse &amp; Guest | candidate-lineup | Conjurer (1); Armed for Apocalypse (1) | https://www.twilightcafeandbar.com/event/468546/conjurer-w-armed-for-apocalypse-guest |
| 2027-01-05 | Twilight Open Mic Night-Hosted by Jess Bushnell | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469883/twilight-open-mic-night-hosted-by-jess-bushnell |
| 2027-01-06 | Wicked Wednesday w/ DJ Barbie Saint &amp; DJ Speedo | candidate-lineup | Wicked Wednesday (0); DJ Barbie Saint &amp; DJ Speedo (0) | https://www.twilightcafeandbar.com/event/469884/wicked-wednesday-w-dj-barbie-saint-dj-speedo |
| 2027-01-28 | Shanea w/ Cooler King, Scratching Tongues, Poptimism | candidate-lineup | Shanea (0); Cooler King (0); Scratching Tongues (0); Poptimism (0) | https://www.twilightcafeandbar.com/event/470168/shanea-w-cooler-king-scratching-tongues-poptimism |
| 2027-02-13 | Scott Pilgrim vs. The Dance Floor-A night of Dance-Punk, Electroclash, Indietronic | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469290/scott-pilgrim-vs-the-dance-floor-a-night-of-dance-punk-electroclash-indietronic |
| 2027-04-24 | Trans Panic w/ Lizz Shine &amp; The HRT, Juliet &amp; the East | candidate-lineup | Trans Panic (1); Lizz Shine &amp; The HRT (0); Juliet &amp; the East (0) | https://www.twilightcafeandbar.com/event/470162/trans-panic-w-lizz-shine-the-hrt-juliet-the-east |

### Prior approved performer evidence (identity research leads only)

These records connect an extracted name to artist-specific Bandcamp evidence from a different approved original event. They do not establish that the same artist plays the current event. Review identity before binding or transferring genres.

| Current event | Candidate | Prior artist profile | Prior original listing | Prior genre evidence |
| --- | --- | --- | --- | --- |

## New candidates: 2

- turn-turn-turn: 1 proposals
- nova-pdx: 1 proposals

| Date | Event | Venue | Listed time | Primary listing |
| --- | --- | --- | --- | --- |
| 2027-04-01 | Fireballs of Freedom + The Leather Uppers (Mtl) + M.O.T.O. | Turn! Turn! Turn! | 20:00 (doors/show unverified) | https://app.opendate.io/e/fireballs-of-freedom-the-leather-uppers-mtl-m-o-t-o-april-01-2027-821801 |
| 2027-04-27 | Mike: Path to nowehere | Nova PDX | 21:00 (doors/show unverified) | https://tixr.com/e/219575 |

## Held for review: 203

- [starday-tavern] (2023-12-31) 22RE + Martian Church + Labrat + Bottom Blade + Odor Eater — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MXUzY3E1NmZqYWdrMmE0cGdsZWRianZncTAgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2024-02-10) Volume Bomb — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2RoNmFlMWk2MHBqOGI5aWNjcWphYjlrNzBwNmNiYjE2NG9qZWI5bjZwZ2pncDFtY2NzbWFwaGo2byBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-03-23) Long Kife + Vueltas + Andy Place and the Coolheads + Deathcharge — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjFobWFjYjM3MHFqZWJiMjc1ajY0YjlrNzVnajRiOW82aGk2OGJiNDZrcjMwZGoxNmNvMzJkMWo2ZyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-06-22) DJ DOUBLE A — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2dzM2VjOWg2OHAzNmI5aTY1aTNpYjlrNjlnamFiYjFjOHJqaWI5bDY1aTM4ZHI2NnBpamljajI2NCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-06-22) Foster Neighborhood Summer Soiree — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjRwamNvaGs3NHIzNmI5ZzZrcmplYjlrNzBxajJiOXA2NWkzYWI5bTZvc204cGhpY2dyamFvOWtjOCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-07-04) Renegade Leathers — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzRzMzBkMWljNWdqMGJiNjc0cGo4YjlrYzhvamliYjE2MG9qMmI5aGM0bzNnZDM2NmdzajJwYjRjZyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-08-01) Bar Is Closed — Source lists closure or schedule change (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=djE3bmlnYTNoMmg1YjE1bmt1dmxnaWU2dGcgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2024-08-04) DJ DOUBLE A — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzBzNjJwYjE3MHE2Y2I5aWNkajNpYjlrYzhybWNiYjI2OWgzY2I5bTcxZ2pncDltNjFoajRjcGc2MCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-08-17) All Out/Dead Friends (Jeff Walter 56th Bday Bash) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=YzRvbTJjcjQ2a282YWI5a2Nnc202YjlrNnRnbTZiYjJjb3BtNGI5azY4cW1hY3I0NmRoMzZkcG5jYyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-10-11) Marks birthday bash — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjZobGh1aDltNmhyMnFobGpmdnRtN3ZsMW8gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2024-10-19) Sarah Parsons — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2dvamNwMzRjZGlqNmJiMjZzczYyYjlrNzBwamdiYjE2aGozZ2JiNmNjcDMwZTlpNzVqNmFvOWo2ayBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-10-27) Antwan's Magic Party — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Nm9zMzZkcjM3MHIzMmI5aTZwajNlYjlrNmdzNmFiYjE2b29tOGI5bDZvbzM4ZTlsNmNyamNjcjQ3NCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2024-11-28) Closed For Holiday — Source lists closure or schedule change (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MGJvaDBtZ2M5bjRpcnRkMmtucXZycmU1OWwgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2024-11-30) Friendsgiving Fest — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NW9sZHQ0czVkcXZjdjV1OHI2NWJnNGxwZHMgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-01-05) Closed For Holiday — Source lists closure or schedule change (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MTJjNHJoYWUzdDNuY3NqNXJuOXRkZjNvbTggbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-01-25) Creature Party video shoot! 🤘 — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NnNwajJvaHA2c3IzaWI5bzYwcmphYjlrNzByMzhiYjJjcGkzMmI5cDYwcm02ZTlsNzBybWNvcGw2cyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-01-30) Costas Big Ass Birthday Bash — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MDVtZG1icDlqY2pidmhubmxoZjhra21sazQgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-02-02) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NmtxbTRlYjJjNWhqNGI5bDZkaTNnYjlrY29vM2FiYjE3MHA2NGJiNjZrcmpnZTloYzhybWNjaG1jbyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-02-09) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2dzajZwaHA2Z3I2NmJiNTZvcDY0YjlrYzRvajBiYjE2NG9qNmI5bjY5ajNhYzFqNzFnamljcjU2MCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-02-15) Volume Bomb Valentine's Day Bangover! — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=YzlnbTZvaG03MHM2OGI5aTc0cmppYjlrNmxnajRiOXBja3BqYWI5aWM0cW0ycDFqNzBxbWFjaGtjbyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-02-16) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NnRoNjJvaG42NHA2YWI5bGNrcTNnYjlrY2tyNjRiOW9jb28zZ2I5a2NncTMycDM2YzVqM2VjOWo2ayBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-02-23) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjhxNjRlYjVjZGk2MmI5a2NvcGphYjlrNmdxajJiOXA2Y28zNmI5Z2M4cG00YzFtY2tvbTZkMWc2NCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-03-16) Noah powell fundraiser — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzQ5aGgyZGdsdnRzbjNtMmFrcnJtb28wZG8gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-06-14) Costas Pride Party — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=dW9lM2VnbTlrMmp2aDhhamZ1bXZ2ZWd1YTggbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-07-07) Closed for Staff Party — Source lists closure or schedule change (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=bHM3aDRndW43ZXQ3dXNrY2o4dW4xbmpzazRfMjAyNTA3MDhUMDEzMDAwWiBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-08-28) Comedy Roast of Justin — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NDZudDhoNmhvOXA0c20zbnZmMXNvOWtwbjIgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-08-30) Elvis + LaPRedature + Witness the End + Lab Rat + Latter Day Skanks — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MnY1MnYzYWx2M2g1NnBoZ2w3ZzFmZW5lOW0gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-08-30) Starday 10 year Anniversary Party! — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NmNzM2VjOW5jb3BqZWI5aTYxaG1jYjlrY2hpMzJiYjI3NWg2Y2JiNjY1ajM0ZGhvNjBzajBjOWhjNCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-08-31) Jenny Sizzler — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=N3U4M2ZlOWxhMG8wNmRoY3RmY2N2dmY4MnAgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-08-31) Starday 10 Year Anniversary Party! 💥 Simon Howlett/Jolby (B2B) Michael Manahan/Rob Noble (B2B) — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzVobThwMXA2MWhqZWI5a2NnbzMyYjlrY29xbThiYjFjY3EzMmI5bjZwajYycGIxNjhyMzRkMWg2NCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-10-01) Portland Elvis' Birthday Bash! — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjhvNjZvaG42b3MzNmI5a2Nnc200YjlrNzRxMzJiYjI2Y29tNGI5bGNncmo0ZGo1NmdybTRkYjI2NCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-10-04) Beelzebabes/Renegade Leathers/Ninjas with Syringes — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzVoNjRwaGs2aGhtNmI5cGNvcDZhYjlrY2xpM2liYjE2b282Y2I5bzZkajY2cGhpY2RpamlkaGo2MCBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2025-10-22) Scary Movie Sip and Scream — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NjZnMTE4cW5vcWkzbXFxbjRxcjI2YWs5cDMgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2025-11-06) Decliners 20th Anniversary! — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2tyM2VvaHA3NWlqNGJiNTZncmphYjlrNjhyM2ViYjI2Y3I2MmI5bjZoaTMyZDlrYzlqMzJvcHBjZyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2026-01-01) Closed for staff party — Source lists closure or schedule change (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=OGY1M2hudGl0ajQ5dWRlZTNvYW05OWNkZm8gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-02-22) Alex bday party — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NzBwNjhjOXA3NHEzNmI5bGNjcG0yYjlrYzhwM2FiYjE3MWhqNGI5bWM5ajM0ZGI1NmNyMzRwMzQ2cyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2026-06-20) Punk Rock Pride — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=cmMxa2ljNWVydHJuY2FsbXFjaDRucjhnMjQgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-08-01) Beezlebabes/Baby Graves/Velvet Merkin — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=Y2NybThkMW9ja29qZ2JiNmNvcG1jYjlrNm9xMzRiYjI2OHJtOGJiMTZzcW1hY2o0NnBnamFkcjFjZyBtNTl2amh2Y3YwaWZscHYyaWtub3FsbXVxb0Bn
- [starday-tavern] (2026-10-03) DYE DYE FUN RAISER — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=NXRlOXRiYnUwZG1pODJicWZnZHVqM3M2bGggbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-10-08) Fuck by fuck off 2026 — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=bmtwYm1uZTI5OW9vYThiZ2ZiaWk3c3VscXMgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-11-26) Closed — Source lists closure or schedule change (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=YTNlZWkwNWI4dWhnYjZkZWhmZjI3a2xlN3MgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [jack-london-revue] (source date unknown; approved 2026-11-28) BURLY-Q REVUE — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: BURLY-Q REVUE, 2026-11-28; review details] https://www.jacklondonrevue.com/tm-event/burly-q-revue-8/
- [jack-london-revue] (source date unknown; approved 2026-12-12) BURLY-Q REVUE — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: BURLY-Q REVUE, 2026-12-12; review details] https://www.jacklondonrevue.com/tm-event/burly-q-revue-10/
- [starday-tavern] (2026-12-12) Happy HoliGays! 2 Day Fest — Event lacks independently verified Portland source timezone (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MzdyMHF0N3R0dXFjbzJhMGExMzhsdDhqZGcgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-12-17) CLOSED FOR REPAIR — Source lists closure or schedule change (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=bHUyc2ltZTZiMDllcWk0b3Q3b3NzbzQ1MDAgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [dantes] (2026-12-20) VACILANDO followed by Sinferno Cabaret — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.danteslive.com/tm-event/vacilando-followed-by-sinferno-cabaret/
- [revolution-hall] (source date unknown; approved 2026-12-20) An Evening with Patterson Hood (of Drive-By Truckers) — Missing full weekday/year or source-provided UTC date on official show card [Related approved listing: An Evening with Patterson Hood (of Drive-By Truckers), 2026-12-20; review details] https://www.etix.com/ticket/p/30431441/an-evening-with-patterson-hood-of-driveby-truckers-portland-show-bar-at-revolution-hall
- [alberta-street-pub] (2026-12-22) Bridgetown Trivia on the Heated Patio! — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.albertastreetpub.com/music/2023/3/13/bridgetown-trivia-on-the-heated-patio-6cwzx-dg47h-78jwb-2lt32-azz6n-gd4lz-rd6wg-6ghnc-653hl-dnb5c-42dcy-r6ztl-37cda-7ljxc-fwzrf-73ywh-cx3r9-ntcsl-xhnmh-6nrbx
- [starday-tavern] (2026-12-24) Elvis' Christmas Eve Special! — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MWN1ZDNuanBqdGVqcmNzb3BkMjVzaG5xMW4gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [starday-tavern] (2026-12-25) CLOSED FOR CHRISTMAS — Source lists closure or schedule change (Reported date or Pacific-offset start; source timezone unconfirmed or conflicting) [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=a2RrcnRzaGkzZzZtbXUyNHA4Njk0dTZoOWMgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [alberta-street-pub] (2026-12-26) Ms Vee — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.albertastreetpub.com/music/2026/12/26/ms-vee
- [coffin-club] (2026-12-26) Club Fashion — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/club-fashion-2026-12-26-the-coffin-portland-6e9559 — Source description (unverified room/admission): Official public event page verified; ticket and door admission details need review.
- [kenton-club] (2026-12-26) NO Show New Years Eve Celebration featuring Lab Rat-War Hero-Conspire American Spectrum — Kenton roster already has a bill on this date; check for a lineup update or a separate event [No unique approved match established; check identity] https://www.kentonclub.com/
- [dantes] (2026-12-27) BAZ MOTO followed by Sinferbno Cabaret — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.danteslive.com/tm-event/baz-moto-followed-by-sinferbno-cabaret/
- [showdown] (source date unknown; approved 2026-12-27) Casual Eddie — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Casual Eddie, 2026-12-27; review details] https://www.showdownpdx.com/tm-event/casual-eddie-10/
- [alberta-street-pub] (2026-12-29) Bridgetown Trivia on the Heated Patio! — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.albertastreetpub.com/music/2023/3/13/bridgetown-trivia-on-the-heated-patio-6cwzx-dg47h-78jwb-2lt32-azz6n-gd4lz-rd6wg-6ghnc-653hl-dnb5c-42dcy-r6ztl-37cda-7ljxc-fwzrf-73ywh-cx3r9-ntcsl-e9nfn
- [coffin-club] (2026-12-31) New Year's Eve Ball — Coffin Club provider ID or ticket link matches an existing event; review the billing, link and time before changing that listing [Related approved listing: New Year's Eve Ball: Altar De Fey / Deathcharge, 2026-12-31; review details] https://tickets.venuepilot.com/e/new-year-s-eve-ball-2026-12-31-the-coffin-portland-24ef1a
- [revolution-hall] (2026-12-31) SOLD OUT: The Disco Biscuits NYE — Original Revolution Hall Etix ID, date and room match an existing listing; review title, link, time and availability; sold-out label observed; verify current availability [Related approved listing: The Disco Biscuits NYE, 2026-12-31; review details] https://www.etix.com/ticket/p/95972752/sold-outthe-disco-biscuits-nye-portland-revolution-hall
- [coffin-club] (2027-01-01) HAPPY NEW YEAR! — Holiday greeting only; no public program or ticket details verified [No unique approved match established; check identity] 
- [showdown] (source date unknown; approved 2027-01-01) JERRY JOSEPH & THE JACKMORMONS with Ezra Meredith — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: JERRY JOSEPH & THE JACKMORMONS with Ezra Meredith, 2027-01-01; review details] https://www.showdownpdx.com/tm-event/jerry-joseph-and-the-jackmormons-with-ezra-meredith-the-deer-lodge-all-stars/
- [jack-london-revue] (source date unknown; approved 2027-01-02) Kota Dosa with Special Guests TBA — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: Kota Dosa with Special Guests TBA, 2027-01-02; review details] https://www.jacklondonrevue.com/tm-event/kota-dosa-with-special-guests-tba/
- [showdown] (source date unknown; approved 2027-01-02) MY LIFE IN BLACK & WHITE + DRY COUNTY CROOKS CD Release Party and Advisory — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: MY LIFE IN BLACK & WHITE + DRY COUNTY CROOKS CD Release Party and Advisory, 2027-01-02; review details] https://www.showdownpdx.com/tm-event/my-life-in-black-white-dry-county-crooks-cd-release-party/
- [holocene] (2027-01-03) The Hugs // Brites // Tradie — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-03-the-hugs-brites-tradie
- [showdown] (source date unknown; approved 2027-01-03) Casual Eddie — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Casual Eddie, 2027-01-03; review details] https://www.showdownpdx.com/tm-event/casual-eddie-11/
- [showdown] (source date unknown; approved 2027-01-04) Square Dancing with Caller Tighe Hauze and Wild Geese String Band / Karaoke @ 9:30 — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Square Dancing with Caller Tighe Hauze and Wild Geese String Band / Karaoke @ 9:30, 2027-01-04; review details] https://www.showdownpdx.com/tm-event/square-dancing-with-caller-tighe-hauze-and-wild-geese-string-band-karaoke-930/
- [showdown] (source date unknown; approved 2027-01-05) Two-Step Tuesday with Patsy's Decline and Two Step Lessons with Robbie — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Two-Step Tuesday with Patsy's Decline and Two Step Lessons with Robbie, 2027-01-05; review details] https://www.showdownpdx.com/tm-event/two-step-tuesday-with-patsys-decline-and-two-step-lessons-with-robbie/
- [showdown] (source date unknown; approved 2027-01-06) Madam Cooper's Country Cabaret — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Madam Cooper's Country Cabaret, 2027-01-06; review details] https://www.showdownpdx.com/tm-event/madam-coopers-country-cabaret-70/
- [showdown] (source date unknown; approved 2027-01-07) Line Dancing Lessons with Kat — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Line Dancing Lessons with Kat, 2027-01-07; review details] https://www.showdownpdx.com/tm-event/line-dancing-lessons-with-kat-17/
- [showdown] (source date unknown; approved 2027-01-08) Rose Gerber and The Lowtimers — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Rose Gerber and The Lowtimers, 2027-01-08; review details] https://www.showdownpdx.com/tm-event/rose-gerber-and-the-lowtimers/
- [alberta-rose-theatre] (2027-01-09) Fernando Viciconte – The Lucky House Album Release with special guest Luther Russell — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/fernando-viciconte-the-lucky-house-album-release-with-special-guest-luther-russell/alberta-rose-theatre/portland-oregon/
- [jack-london-revue] (2027-01-09) BURLY-Q REVUE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue-2/
- [showdown] (source date unknown; approved 2027-01-09) Shannon McNally — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Shannon McNally, 2027-01-09; review details] https://www.showdownpdx.com/tm-event/shannon-mcnally/
- [showdown] (source date unknown; approved 2027-01-10) Casual Eddie — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Casual Eddie, 2027-01-10; review details] https://www.showdownpdx.com/tm-event/casual-eddie-12/
- [showdown] (source date unknown; approved 2027-01-11) Square Dancing with Caller Andy Grummon and Probably Polly String Band — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Square Dancing with Caller Andy Grummon and Probably Polly String Band, 2027-01-11; review details] https://www.showdownpdx.com/tm-event/square-dancing-with-caller-andy-grummon-and-probably-polly-string-band-2/
- [mission-theater] (2027-01-12) OMSI Science Pub: Volcanos, Earthquakes, and Catastrophic Floods: The Geology of the Portland Under Our Feet OMSI Science Pub — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/events/280310-omsi-science-pub-volcanos-earthquakes-and-catastrophic-floods-the-geology-of-the-portland-under-our-feet
- [showdown] (source date unknown; approved 2027-01-12) Two-Step Tuesday with Shorty and the Mustangs and Dance Lessons with Peggy — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Two-Step Tuesday with Shorty and the Mustangs and Dance Lessons with Peggy, 2027-01-12; review details] https://www.showdownpdx.com/tm-event/two-step-tuesday-with-shorty-and-the-mustangs-and-dance-lessons-with-peggy-3/
- [showdown] (source date unknown; approved 2027-01-13) Whiskey Wednesday with Intermediate Two-Step Lessons and The Spare Parts — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Whiskey Wednesday with Intermediate Two-Step Lessons and The Spare Parts, 2027-01-13; review details] https://www.showdownpdx.com/tm-event/whiskey-wednesday-with-intermediate-two-step-lessons-and-the-spare-parts-2/
- [atlantis-lounge] (2027-01-15) FREE! The Portland Old Time Music Gathering — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mississippipizza.com/event/free-the-portland-old-time-music-gathering-2/
- [showdown] (source date unknown; approved 2027-01-15) MAITA with Isabeau Waia'u Walker — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: MAITA with Isabeau Waia'u Walker, 2027-01-15; review details] https://www.showdownpdx.com/tm-event/maita-with-isabeau-waiau-walker/
- [soundcontrol-pdx] (2027-01-15) Mustard Plug, The Planet Smashers, The Venomous Pinks — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204952/soundcontrol
- [atlantis-lounge] (2027-01-16) The Mitch Whitaker Band — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mississippipizza.com/event/the-mitch-whitaker-band/
- [mammoth-nw] (2027-01-16) Elvin Bishop & His Raisin’ Hell Revue — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mammothnw.com/event/elvin-bishop-his-raisin-hell-revue/roseland-theater/portland-oregon/
- [showdown] (source date unknown; approved 2027-01-17) Casual Eddie — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Casual Eddie, 2027-01-17; review details] https://www.showdownpdx.com/tm-event/casual-eddie-13/
- [showdown] (source date unknown; approved 2027-01-18) Square Dancing with Caller Steph Noll and Big Chimney Barn Dance — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Square Dancing with Caller Steph Noll and Big Chimney Barn Dance, 2027-01-18; review details] https://www.showdownpdx.com/tm-event/square-dancing-with-caller-steph-noll-and-big-chimney-barn-dance/
- [showdown] (source date unknown; approved 2027-01-19) Two-Step Tuesday with Gabriel John and Dance Lessons with Peggy — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Two-Step Tuesday with Gabriel John and Dance Lessons with Peggy, 2027-01-19; review details] https://www.showdownpdx.com/tm-event/two-step-tuesday-with-gabriel-john-and-dance-lessons-with-peggy/
- [showdown] (source date unknown; approved 2027-01-20) Whiskey Wednesday with William Surly & the Barroom Gospel and Keston Brouillette & the Pickled Hearts — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Whiskey Wednesday with William Surly & the Barroom Gospel and Keston Brouillette & the Pickled Hearts, 2027-01-20; review details] https://www.showdownpdx.com/tm-event/whiskey-wednesday-with-william-surly-the-barroom-gospel-and-keston-brouillette-the-pickled-hearts-8/
- [showdown] (source date unknown; approved 2027-01-21) Line Dancing Lessons with Kat — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Line Dancing Lessons with Kat, 2027-01-21; review details] https://www.showdownpdx.com/tm-event/line-dancing-lessons-with-kat-18/
- [jack-london-revue] (source date unknown; approved 2027-01-22) MATT MAYHALL / AARON ARNTZ — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: Matt Mayhall / Aaron Arntz, 2027-01-22; review details] https://www.jacklondonrevue.com/tm-event/matt-mayhall-aaron-arntz/
- [showdown] (source date unknown; approved 2027-01-22) Jacob Weldon & the Cobras and Aaron McDonnell with Dance Lessons by Robbie — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Jacob Weldon & the Cobras and Aaron McDonnell with Dance Lessons by Robbie, 2027-01-22; review details] https://www.showdownpdx.com/tm-event/jacob-weldon-and-aaron-mcdonnell-with-dance-lessons-by-robbie/
- [coffin-club] (2027-01-23) SILENCE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/silence-2027-01-23-the-coffin-portland-bcc1ce — Source description (unverified room/admission): Official public event page verified; ticket and door admission details need review. SILENCE : DJ Tobias spinning all vinyl all night! Goth Ebm synth pop and post punk Once you are in the Coffin you’ll dance FOREVER …
- [holocene] (2027-01-23) Dungeons & Drag Queens featuring Heidi N Closet — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-23-dungeons-drag-queens-featuring-heidi-n-closet-early-show
- [jack-london-revue] (source date unknown; approved 2027-01-23) LUIS J GOMEZ — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: LUIS J GOMEZ, 2027-01-23; review details] https://www.jacklondonrevue.com/tm-event/luis-j-gomez/
- [showdown] (source date unknown; approved 2027-01-23) Cosmic Country: Brown Stallion Covers Ween and Hot Honey Covers Ladies of Americana — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Cosmic Country: Brown Stallion Covers Ween and Hot Honey Covers Ladies of Americana, 2027-01-23; review details] https://www.showdownpdx.com/tm-event/cosmic-country-brown-stallion-covers-ween-and-hot-honey-covers-ladies-of-americana/
- [soundcontrol-pdx] (2027-01-23) Western Standard Time, The Cascadians, Weekend Kids, Impact Sound! — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204960/soundcontrol
- [alberta-rose-theatre] (2027-01-24) Ballet of Lights: Sleeping Beauty in a Sparkling Show — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/ballet-of-lights-sleeping-beauty-in-a-sparkling-show-6/alberta-rose-theatre/portland-oregon/
- [showdown] (source date unknown; approved 2027-01-24) Casual Eddie — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Casual Eddie, 2027-01-24; review details] https://www.showdownpdx.com/tm-event/casual-eddie-14/
- [showdown] (source date unknown; approved 2027-01-25) Square Dancing with Caller Amy Hofer and Old Time Highway — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Square Dancing with Caller Amy Hofer and Old Time Highway, 2027-01-25; review details] https://www.showdownpdx.com/tm-event/square-dancing-with-caller-amy-hofer-and-old-time-highway/
- [holocene] (2027-01-27) RENDER FAIRE 2027: FULL DUNGEON ACTIVATION, A Feast of Fools and NPCs feat. Morgan Garrett — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-27-render-faire-2027-full-dungeon-activation-a-feast-of-fools-and-npcs-feat-morgan-
- [showdown] (source date unknown; approved 2027-01-27) Whiskey Wednesday with Intermediate Two-Step Lessons and Brooklyn Del and the Revelators and Special Guests — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Whiskey Wednesday with Intermediate Two-Step Lessons and Brooklyn Del and the Revelators and Special Guests, 2027-01-27; review details] https://www.showdownpdx.com/tm-event/whiskey-wednesday-with-intermediate-two-step-lessons-and-brooklyn-del-and-the-revelators-and-special-guests-2/
- [holocene] (2027-01-28) Madds Buckley 2026/2027 North American Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-28-madds-buckley-2026-2027-north-american-tour-w-sparkbird
- [alberta-rose-theatre] (2027-01-29) New Wave for the New Year – featuring Glass of Hearts (Blondie), This Year’s Model (Elvis Costello) & Precious (Pretenders) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/new-wave-for-the-new-year-featuring-glass-of-hearts-blondie-this-years-model-elvis-costello-precious-pretenders/alberta-rose-theatre/portland-oregon/
- [jack-london-revue] (source date unknown; approved 2027-01-29) BANG BANG EXPERIENCE — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: Bang Bang Experience, 2027-01-29; review details] https://www.jacklondonrevue.com/tm-event/bang-bang-experience/
- [revolution-hall] (2027-01-29) SOLD OUT: Locked On Blazers (Live Podcast) — Original Revolution Hall Etix ID, date and room match an existing listing; review title, link, time and availability; sold-out label observed; verify current availability [Related approved listing: Locked On Blazers (Live Podcast), 2027-01-29; review details] https://www.etix.com/ticket/p/86641653/sold-outlocked-on-blazers-live-podcast-portland-show-bar-at-revolution-hall
- [showdown] (source date unknown; approved 2027-01-31) Casual Eddie — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Casual Eddie, 2027-01-31; review details] https://www.showdownpdx.com/tm-event/casual-eddie-15/
- [showdown] (source date unknown; approved 2027-02-03) Madam Cooper's Country Cabaret — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Madam Cooper's Country Cabaret, 2027-02-03; review details] https://www.showdownpdx.com/tm-event/madam-coopers-country-cabaret-71/
- [holocene] (2027-02-04) Romare (live) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-02-04-romare-live-w-limanjaya-oscurita
- [jack-london-revue] (source date unknown; approved 2027-02-05) ROSE TINTED: A TRIBUTE TO J DILLA — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: ROSE TINTED: A TRIBUTE TO J DILLA, 2027-02-05; review details] https://www.jacklondonrevue.com/tm-event/rose-tinted-a-tribute-to-j-dilla/
- [crystal-ballroom] (2027-02-06) 4th Annual Celebration of the 1968 Grateful Dead Concerts — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.crystalballroompdx.com/events/279578-4th-annual-celebration-of-the-1968-grateful-dead-concerts/
- [jack-london-revue] (source date unknown; approved 2027-02-06) BURLY-Q REVUE — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: BURLY-Q REVUE, 2027-02-06; review details] https://www.jacklondonrevue.com/tm-event/burly-q-revue-12/
- [showdown] (source date unknown; approved 2027-02-07) Casual Eddie — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Casual Eddie, 2027-02-07; review details] https://www.showdownpdx.com/tm-event/casual-eddie-16/
- [soundcontrol-pdx] (2027-02-09) Wolves in the Throne Room, Stygian Bough, Spirit Possession — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204942/soundcontrol
- [jack-london-revue] (source date unknown; approved 2027-02-12) VINCEN GARCIA — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: VINCEN GARCIA, 2027-02-12; review details] https://www.jacklondonrevue.com/tm-event/vincen-garcia/
- [showdown] (source date unknown; approved 2027-02-12) Shakedown at The Showdown: JT Wise Band Plays Dead with Rhapsody In Red — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Shakedown at The Showdown: JT Wise Band Plays Dead with Rhapsody In Red, 2027-02-12; review details] https://www.showdownpdx.com/tm-event/shakedown-at-the-showdown-jt-wise-band-plays-dead-with-rhapsody-in-red/
- [jack-london-revue] (source date unknown; approved 2027-02-13) BURLY-Q REVUE — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: BURLY-Q REVUE, 2027-02-13; review details] https://www.jacklondonrevue.com/tm-event/burly-q-revue-13/
- [jack-london-revue] (source date unknown; approved 2027-02-13) Mouse Powell — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: Mouse Powell, 2027-02-13; review details] https://www.jacklondonrevue.com/tm-event/mouse-powell/
- [showdown] (source date unknown; approved 2027-02-14) Take This Love and Shove It: An Evening of Cheating Songs with Best Intentions — Showdown event detail unavailable: The operation was aborted due to timeout [Related approved listing: Take This Love and Shove It: An Evening of Cheating Songs with Best Intentions, 2027-02-14; review details] https://www.showdownpdx.com/tm-event/take-this-love-and-shove-it-an-evening-of-cheating-songs-with-best-intentions/
- [mammoth-nw] (2027-02-16) Andrea Gibson’s Love Letter from the Afterlife with Megan Falley, the Goosebump Orchestra, and extremely special guests — Mammoth original room label does not match Portland permalink; verify [No unique approved match established; check identity] https://mammothnw.com/event/andrea-gibsons-love-letter-from-the-afterlife-with-megan-falley-the-goosebump-orchestra-and-extremely-special-guests/revolution-hall/portland-oregon/
- [mammoth-nw] (2027-02-17) Andrea Gibson’s Love Letter from the Afterlife with Megan Falley, the Goosebump Orchestra, and extremely special guests — Mammoth original room label does not match Portland permalink; verify [No unique approved match established; check identity] https://mammothnw.com/event/andrea-gibsons-love-letter-from-the-afterlife-with-megan-falley-the-goosebump-orchestra-and-extremely-special-guests-2/revolution-hall/portland-oregon/
- [jack-london-revue] (source date unknown; approved 2027-02-18) REVEREND HORTON HEAT with Special Guest — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: REVEREND HORTON HEAT with Special Guest, 2027-02-18; review details] https://www.jacklondonrevue.com/tm-event/reverend-horton-heat-with-special-guest/
- [jack-london-revue] (source date unknown; approved 2027-02-19) An Evening With Trio Subtonic — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: An Evening With Trio Subtonic, 2027-02-19; review details] https://www.jacklondonrevue.com/tm-event/an-evening-with-trio-subtonic/
- [hawthorne-theatre] (2027-02-20) HEATED DANCE PARTY: The Ultimate Rivalry Night — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://hawthornetheatre.com/event/heated-dance-party-the-ultimate-rivalry-night/hawthorne-theatre/portland-oregon/
- [mammoth-nw] (2027-02-20) HEATED DANCE PARTY: The Ultimate Rivalry Night — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mammothnw.com/event/heated-dance-party-the-ultimate-rivalry-night/hawthorne-theatre/portland-oregon/
- [star-theater] (2027-02-20) JOS&Eacute; JAMES SINGS SINATRA — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.startheaterportland.com/tm-event/jose-james-sings-sinatra-2/
- [mississippi-polaris] (2027-02-21) SOLD OUT: @ — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/59168154/sold-out-portland-polaris-hall
- [showdown] (source date unknown; approved 2027-02-21) REVEREND HORTON HEAT with Special Guest — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: REVEREND HORTON HEAT with Special Guest, 2027-02-21; review details] https://www.showdownpdx.com/tm-event/reverend-horton-heat-with-special-guest/
- [jack-london-revue] (source date unknown; approved 2027-02-23) TINSLEY ELLIS — JLR official event page unavailable: The operation was aborted due to timeout [Related approved listing: Tinsley Ellis, 2027-02-23; review details] https://www.jacklondonrevue.com/tm-event/tinsley-ellis/
- [jack-london-revue] (source date unknown; approved 2027-02-26) Sgt Splendor duo feat. Kate Vargas and Eric McFadden — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [Related approved listing: Sgt Splendor duo feat. Kate Vargas and Eric McFadden, 2027-02-26; review details] https://www.jacklondonrevue.com/tm-event/sgt-splendor-duo-feat-kate-vargas-and-eric-mcfadden/
- [crystal-ballroom] (2027-02-27) Line ’em Up – Queer Line Dancing — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.crystalballroompdx.com/events/280683-line-em-up-queer-line-dancing/
- [jack-london-revue] (source date unknown; approved 2027-02-27) BURLY-Q REVUE — JLR official event page unavailable: The operation was aborted due to timeout [Related approved listing: BURLY-Q REVUE, 2027-02-27; review details] https://www.jacklondonrevue.com/tm-event/burly-q-revue-19/
- [showdown] (source date unknown; approved 2027-02-28) Casual Eddie — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Casual Eddie, 2027-02-28; review details] https://www.showdownpdx.com/tm-event/casual-eddie-17/
- [jack-london-revue] (source date unknown; approved 2027-03-01) HOT 8 BRASS BAND — JLR official event page unavailable: The operation was aborted due to timeout [Related approved listing: Hot 8 Brass Band, 2027-03-01; review details] https://www.jacklondonrevue.com/tm-event/hot-8-brass-band/
- [holocene] (2027-03-06) Sam Gendel + Sam Wilkes — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-06-sam-gendel-sam-wilkes
- [mission-theater] (2027-03-08) Biamp Portland Jazz Festival Presented by PDX Jazz Stumptown Sirens Jazz Orchestra — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/events/279176-biamp-portland-jazz-festival-presented-by-pdx-jazz-stumptown-sirens-jazz-orchestra
- [mississippi-polaris] (2027-03-09) SOLD OUT: Danielle Ponder - Everything Has Changed: The Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/52316729/sold-outdanielle-ponder-everything-has-changedthe-tour-portland-mississippi-studios
- [alberta-rose-theatre] (2027-03-10) Biamp Portland Jazz Festival: Particle Kid / Daniel Lanois with Cowboy Jazz — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/biamp-portland-jazz-festival-particle-kid-daniel-lanois-with-cowboy-jazz/alberta-rose-theatre/portland-oregon/
- [alberta-rose-theatre] (2027-03-11) Biamp Portland Jazz Festival: Gretchen Parlato with M.A.I.N.S. — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/biamp-portland-jazz-festival-gretchen-parlato-with-m-a-i-n-s/alberta-rose-theatre/portland-oregon/
- [showdown] (source date unknown; approved 2027-03-19) The Lowest Pair — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: The Lowest Pair, 2027-03-19; review details] https://www.showdownpdx.com/tm-event/the-lowest-pair/
- [aladdin-theater] (2027-03-20) SOLD OUT: Rising Appalachia - Trade My Troubles Tour (Early Show) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/71350484/sold-outrising-appalachia-trade-my-troubles-tour-early-show-portland-aladdin-theater
- [holocene] (2027-03-20) Helena Deland — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-20-helena-deland-w-le-ren-early-show
- [showdown] (source date unknown; approved 2027-04-01) Surfing for Daisy — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Surfing for Daisy, 2027-04-01; review details] https://www.showdownpdx.com/tm-event/surfing-for-daisy/
- [coffin-club] (2027-04-03) Tim Cappello — Ticketing venue identity/address not verified as The Coffin Portland [No unique approved match established; check identity] https://tickets.venuepilot.com/e/tim-cappello-2027-04-03-the-coffin-portland-2889e1
- [showdown] (source date unknown; approved 2027-04-03) Gwenifer Raymond with Beefheart & McQuinn — Showdown event detail unavailable: The operation was aborted due to timeout [Related approved listing: Gwenifer Raymond with Beefheart & McQuinn, 2027-04-03; review details] https://www.showdownpdx.com/tm-event/gwenifer-raymond-with-beefheart-mcquinn/
- [coffin-club] (2027-04-04) Tim Cappello — Ticketing venue identity/address not verified as The Coffin Portland [No unique approved match established; check identity] https://tickets.venuepilot.com/e/tim-cappello-2027-04-04-the-coffin-portland-5d5ad1
- [aladdin-theater] (2027-04-05) Bruce Cockburn with Jeff Pevar and Inger Nova — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/57495192/bruce-cockburn-with-jeff-pevar-and-inger-nova-portland-aladdin-theater
- [showdown] (source date unknown; approved 2027-04-09) Anna Ash with Sam Plecker — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Anna Ash with Sam Plecker, 2027-04-09; review details] https://www.showdownpdx.com/tm-event/anna-ash-with-sam-plecker/
- [holocene] (2027-04-11) Jack & Jack — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-04-11-jack-jack
- [showdown] (source date unknown; approved 2027-04-19) The Wellermen — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: The Wellermen, 2027-04-19; review details] https://www.showdownpdx.com/tm-event/the-wellermen/
- [mammoth-nw] (2027-04-21) SiM – HOOMAN AFTER ALL WORLD TOUR *NEW VENUE* — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mammothnw.com/event/sim-hooman-after-all-world-tour/hawthorne-theatre/portland-oregon/
- [holocene] (2027-05-04) Terrian: Mad Big World Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-05-04-terrian-mad-big-world-tour
- [mississippi-polaris] (2027-05-19) SOLD OUT: Madra Salach — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/56194896/sold-outmadra-salach-portland-mississippi-studios
- [showdown] (source date unknown; approved 2027-06-12) Uncle Strut — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [Related approved listing: Uncle Strut, 2027-06-12; review details] https://www.showdownpdx.com/tm-event/uncle-strut/
- [aladdin-theater] (date unknown) Dara Ó Briain: Re:Creation — Missing Aladdin title or matching original ticket room [No unique approved match established; check identity] 
- [aladdin-theater] (date unknown) MOVED TO REVOLUTION HALL: PISS — Official changed-status or ticket-addon listing requires review [No unique approved match established; check identity] https://www.etix.com/ticket/p/98333044/moved-to-revolution-hallpiss-portland-aladdin-theater
- [aladdin-theater] (date unknown) RESCHEDULED TO 2/19/27: Ladysmith Black Mambazo — Official changed-status or ticket-addon listing requires review [No unique approved match established; check identity] https://www.etix.com/ticket/p/75251922/rescheduled-to-21927ladysmith-black-mambazo-portland-aladdin-theater
- [alberta-rose-theatre] (date unknown) Ballet of Lights: Sleeping Beauty in a Sparkling Show 2/21 — Original series performance date or independent ticket ID missing [No unique approved match established; check identity] https://albertarosetheatre.com/calendar/category/series/ballet-of-lights-sleeping-beauty-in-a-sparkling-show-2-21/alberta-rose-theatre/portland-oregon/
- [alberta-rose-theatre] (date unknown) Ballet of Lights: Sleeping Beauty in a Sparkling Show 2/21 — Original series performance date or independent ticket ID missing [No unique approved match established; check identity] https://albertarosetheatre.com/calendar/category/series/ballet-of-lights-sleeping-beauty-in-a-sparkling-show-2-21/alberta-rose-theatre/portland-oregon/
- [alberta-rose-theatre] (date unknown) Lúnasa featuring special guest Daoirí Farrell — Original Alberta Rose single event title/URL unverified [No unique approved match established; check identity] 
- [alberta-rose-theatre] (date unknown) Onóir — Original Alberta Rose single event title/URL unverified [No unique approved match established; check identity] 
- [alberta-rose-theatre] (date unknown) Stumptown Soul Holiday Spectacular — Original series performance date or independent ticket ID missing [No unique approved match established; check identity] https://albertarosetheatre.com/calendar/category/series/stumptown-soul-holiday-spectacular/alberta-rose-theatre/portland-oregon/
- [atlantis-lounge] (date unknown) Arthur Buezo + Stephanie Strange — Event-specific title/Atlantis Lounge room cannot be verified [No unique approved match established; check identity] https://mississippipizza.com/event/arthur-buezo-stephanie-strange/
- [atlantis-lounge] (date unknown) FREE! School Of Rock — Event-specific title/Atlantis Lounge room cannot be verified [No unique approved match established; check identity] https://mississippipizza.com/event/free-school-of-rock/
- [atlantis-lounge] (date unknown) Mary Eliza and Chipped Nail Polish — Event-specific title/Atlantis Lounge room cannot be verified [No unique approved match established; check identity] https://mississippipizza.com/event/mary-eliza-and-chipped-nail-polish/
- [atlantis-lounge] (date unknown) Midnight Theory — Event-specific title/Atlantis Lounge room cannot be verified [No unique approved match established; check identity] https://mississippipizza.com/event/midnight-theory/
- [atlantis-lounge] (date unknown) Temp Lez Bar: NYE — Event-specific title/Atlantis Lounge room cannot be verified [No unique approved match established; check identity] https://mississippipizza.com/event/temp-lez-bar-nye/
- [crystal-ballroom] (date unknown) Untitled — Original event metadata reports another room or venue move [No unique approved match established; check identity] https://www.crystalballroompdx.com/events/281017-crystal-blocks-113th-birthday-bash/
- [dantes] (date unknown) Untitled — Dante's detail HTTP 504 [No unique approved match established; check identity] https://www.danteslive.com/tm-event/sinferno-cabaret-16/
- [dantes] (date unknown) Untitled — Dante's detail HTTP 504 [No unique approved match established; check identity] https://www.danteslive.com/tm-event/hotwax-discoglammetalpunkhiphop/
- [dantes] (date unknown) Untitled — Dante's detail HTTP 504 [No unique approved match established; check identity] https://www.danteslive.com/tm-event/smash-discoglammetalpunk-hiphop-3/
- [dantes] (date unknown) Untitled — Dante's detail HTTP 504 [No unique approved match established; check identity] https://www.danteslive.com/tm-event/sinferno-cabaret-17/
- [dantes] (date unknown) Untitled — Dante's detail HTTP 504 [No unique approved match established; check identity] https://www.danteslive.com/tm-event/karaoke-from-hell/
- [dantes] (date unknown) Untitled — Dante's detail HTTP 504 [No unique approved match established; check identity] https://www.danteslive.com/tm-event/emo-vs-pop-punk-myspace-music-video-party-2/
- [doug-fir] (date unknown) Garcia Birthday Band 2-SHOW PACKAGE — Ticket package/add-on, not another performance [No unique approved match established; check identity] https://dougfirlounge.com/event/garcia-birthday-band-2-show-package/doug-fir/portland-oregon/
- [doug-fir] (date unknown) Stephen Malkmus 3-SHOW PACKAGE — Ticket package/add-on, not another performance [No unique approved match established; check identity] https://dougfirlounge.com/event/stephen-malkmus-3-show-package/doug-fir/portland-oregon/
- [holocene] (date unknown) MOVED TO WONDER BALLROOM: sophia stel: the greatest tour of all time — Source marks changed schedule or cancellation [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-18-moved-to-wonder-ballroom-sophia-stel-the-greatest-tour-of-all-time
- [jack-london-revue] (date unknown) BURLY-Q REVUE — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue/
- [jack-london-revue] (date unknown) BURLY-Q REVUE — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue-9/
- [jack-london-revue] (date unknown) BURLY-Q REVUE — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/burly-q-revue-14/
- [jack-london-revue] (date unknown) CHUCK ISRAELS JAZZ ORCH – Jazz Titan Thursdays — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/chuck-israels-jazz-orch-jazz-titan-thursdays-2/
- [jack-london-revue] (date unknown) CHUCK ISRAELS JAZZ ORCH – Jazz Titan Thursdays — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/chuck-israels-jazz-orch-jazz-titan-thursdays-4/
- [jack-london-revue] (date unknown) IRON PROPHECY – BOB MARLEY B-DAY BASH — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/iron-prophecy-bob-marley-b-day-bash/
- [jack-london-revue] (date unknown) Kahil El'Zabar – Ethnic Heritage Ensemble – Black History Month Tour – EARLY SHOW — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/kahil-elzabar-ethnic-heritage-ensemble-black-history-month-tour-early-show/
- [jack-london-revue] (date unknown) Kahil El'Zabar – Ethnic Heritage Ensemble – Black History Month Tour – LATE SHOW — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/kahil-elzabar-ethnic-heritage-ensemble-black-history-month-tour-late-show/
- [jack-london-revue] (date unknown) Late Show – Delfeayo Marsalis — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/late-show-delfeayo-marsalis/
- [jack-london-revue] (date unknown) MEL BROWN B-3 ORGAN GROUP – Jazz Titan Thursdays — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/mel-brown-b3-organ-group-jazz-titan-thursdays-3/
- [jack-london-revue] (date unknown) MEL BROWN B-3 ORGAN GROUP – Jazz Titan Thursdays — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/mel-brown-b3-organ-group-jazz-titan-thursdays-12/
- [jack-london-revue] (date unknown) MEL BROWN B-3 ORGAN GROUP – Jazz Titan Thursdays — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/mel-brown-b3-organ-group-jazz-titan-thursdays/
- [jack-london-revue] (date unknown) Olli Soikkeli – Django Trio — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/olli-soikkeli-django-trio/
- [jack-london-revue] (date unknown) STORYVILLE CONFIDENTIAL "WEST COAST" NYE — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/storyville-confidential-west-coast-nye/
- [jack-london-revue] (date unknown) The Mike Dillon Band Feat Brian Haas & Otto Schrang — JLR official event page unavailable: JLR original page HTTP 504 or non-HTML [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/the-mike-dillon-band-feat-brad-haas/
- [lolas-room] (date unknown) 2000s New Year's Eve Y2K Ball 2010s in Lola's Room — Shared Crystal Ballroom and Lola's Room event needs room-specific review [No unique approved match established; check identity] https://www.mcmenamins.com/events/278503-2000s-new-years-eve-y2k-ball
- [mammoth-nw] (date unknown) Jack Kays – Jack Kays And His Band — Full-year event date and weekday disagree [No unique approved match established; check identity] https://mammothnw.com/event/jack-kays-jack-kays-and-his-band/wonder-ballroom/portland-oregon/
- [mission-theater] (date unknown) Forests Forest Pub — Original Mission search billing and card disagree [No unique approved match established; check identity] https://www.mcmenamins.com/events/280397-forests-3-lichen
- [mississippi-polaris] (date unknown) Charlotte Adigéry & Bolis Pupul - Mainland Madinina — Source venue ID and original ticket room disagree [No unique approved match established; check identity] 
- [mississippi-polaris] (date unknown) MOVED TO REVOLUTION HALL: Ruby Waters - Suppre$$ions North America Tour — Original listing indicates change or cancellation [No unique approved match established; check identity] 
- [revolution-hall] (date unknown) Frankie Quiñones - Good Vibes Only Tour — Missing original Etix ticket URL, exact room or title [No unique approved match established; check identity] 
- [revolution-hall] (date unknown) RESCHEDULED TO 4/11/27: An Evening with Peter Sagal - Host of Wait Wait Don't Tell me — Rescheduled, canceled or non-show listing [No unique approved match established; check identity] https://www.etix.com/ticket/p/80850909/rescheduled-to-41127an-evening-with-peter-sagal-host-of-wait-wait-dont-tell-me-portland-revolution-hall
- [roseland] (date unknown) Power Trip — No explicit year + dated performance time in venue detail [No unique approved match established; check identity] https://roselandpdx.com/event/power-trip-2/roseland-theater/portland-oregon/
- [roseland] (date unknown) Smith & Myers – Early Entry Package ADD-ON (ENTRY TICKET NOT INCLUDED) — Ticket add-on, not an independent event [No unique approved match established; check identity] https://roselandpdx.com/event/smith-myers-early-entry-package-add-on-entry-ticket-not-included/roseland-theater/portland-oregon/
- [showdown] (date unknown) Lincoln Durham with The Woodbrains — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/lincoln-durham-album-release-with-the-woodbrains/
- [showdown] (date unknown) Mariee Siou with Tispur — Showdown event detail unavailable: The operation was aborted due to timeout [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/mariee-siou-2/
- [showdown] (date unknown) Uncle Tupelo to Wilco Tribute Night — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/no-depression-uncle-tupelo-and-wilco-tribute-with-left-of-the-dial-and-wilclone/
- [showdown] (date unknown) Whiskey Wednesday with Intermediate Two-Step Lessons and J. Killen — Showdown event detail unavailable: Showdown source unavailable HTTP 504, NOT evidence of zero shows [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/whiskey-wednesday-with-intermediate-two-step-lessons-and-j-killen/
- [wonder-ballroom] (date unknown) *Rescheduled & Moved to Hawthorne Theatre* SiM – HOOMAN WORLD TOUR — Moved, postponed or canceled show; not at Wonder Ballroom [No unique approved match established; check identity] https://wonderballroom.com/event/rescheduled-moved-to-hawthorne-theatre-sim-hooman-world-tour/wonder-ballroom/portland-oregon/

## Source errors: 1

- realm-pdx: REALM's published calendar metadata is unavailable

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
