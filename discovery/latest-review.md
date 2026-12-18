# SHOWS automated discovery review — 2026-12-18

Proposed entries **must be approved before publishing**. Source-listed times are NOT verified as show times.

## Calendar trust: review priorities

Counts describe the approved dataset at the start of collection and the current source observations—not the deployed calendar or every booking. New candidates are not published yet.
A hold connected to an approved listing needs detail/status review; an unmatched hold may be a missing event, a duplicate, or a non-event. Neither is proof of a missing show. The approved-source recheck and hold columns can overlap.

| Window | Approved events | New candidates | Holds tied to approved events | Holds needing identity/date review | Approved source rechecks unresolved |
| --- | ---: | ---: | ---: | ---: | ---: |
| P0 (2026-12-18 – 2026-12-19) | 66 | 0 | 2 | 4 | 10 |
| P1 (2026-12-20 – 2026-12-24) | 56 | 0 | 2 | 3 | 11 |
| P2 (2026-12-25 – 2027-01-05) | 144 | 0 | 1 | 8 | 16 |
| remaining (2027-01-06 – horizon) | 869 | 0 | 0 | 40 | 55 |

**85 holds lack a usable review date** (inspect separately; don't assume they are far away). 0 holds relate to an earlier date. 1 enabled sources returned empty, failed, or were not checked; their inventory is unknown.

### Known listing details (not missing events)

| Window | Date only / time TBA | Doors or listed time, not confirmed showtime | Type unclassified | Music with no style evidence |
| --- | ---: | ---: | ---: | ---: |
| P0 | 9 | 54 | 32 | 12 |
| P1 | 0 | 53 | 29 | 11 |
| P2 | 9 | 128 | 76 | 36 |
| remaining | 59 | 778 | 595 | 147 |

These detail categories can overlap. Unknown optional fields such as price, end time or artwork do not themselves indicate a missing event. No coverage percentage is inferred from this run.

### Today and tomorrow — review first

Review original links and resolve urgent records first. These examples are capped; see the full candidate, hold, and published-validation reports for all records.

**New candidates awaiting approval (0)**

**Source holds to investigate (6)**
- 2026-12-18 · DJ Amargada — Check identity / possible gap; Same venue/date; different existing bill; manual comparison https://tickets.venuepilot.com/e/dj-amargada-2026-12-18-the-coffin-portland-ac5057
- 2026-12-18 · Dj Danse du Corspe — Check identity / possible gap; Same venue/date; different existing bill; manual comparison https://tickets.venuepilot.com/e/dj-danse-du-corspe-2026-12-18-the-coffin-portland-e2ae6b
- 2026-12-18 · KRAMPUS NACHT — Review existing listing; Coffin Club provider ID or ticket link matches an existing event; review the billing, link and time before changing that listing https://tickets.venuepilot.com/e/krampus-nacht-2026-12-18-the-coffin-portland-96812d
- 2026-12-19 · DJ Dark Duchess — Check identity / possible gap; Same venue/date; different existing bill; manual comparison https://tickets.venuepilot.com/e/dj-dark-duchess-2026-12-19-the-coffin-portland-8441bb
- 2026-12-19 · SOLD OUT: Snow Bar Chorale — Check identity / possible gap; Same venue/date; different existing bill; manual comparison https://www.etix.com/ticket/p/57263739/sold-outsnow-bar-chorale-portland-revolution-hall
- 1 more in the full report.

**Previously approved listings needing source recheck (10)**
- 2026-12-18 · Mission Theater · Dr. Brady Smith — Mission card lacks event identity, date or unambiguous published start https://www.mcmenamins.com/events/278043-dr-brady-smith
- 2026-12-18 · Revolution Hall · Mohanad Elshieky: Green Books — Missing full weekday/year or source-provided UTC date on official show card https://www.etix.com/ticket/p/57958333/mohanad-elshiekygreen-books-portland-revolution-hall
- 2026-12-18 · Turn! Turn! Turn! · A Solstice + Stevie Nicks Celebration — Source returned listings but this occurrence was not matched https://app.opendate.io/e/a-solstice-stevie-nicks-celebration-december-18-2026-796890
- 2026-12-19 · Mission Theater · Holiday Cabaret: Featuring James Rossi & The Christmas Island Band — Source returned listings but this occurrence was not matched https://www.mcmenamins.com/events/279231-holiday-cabaret-featuring-james-rossi-the-christmas-island-band
- 2026-12-19 · No Fun · You, The Audience • TBA • TBA — No active source observation for this occurrence https://www.nofunportland.com/events/you-the-audience-tba-tba
- 5 more in the full report.

## Source health (this run)

A successful fetch only confirms the configured endpoint responded; it does **not** establish complete venue coverage. Empty sources and failures require investigation. Held records include missing/ambiguous data, not just new-event conflicts.

| Source | Result | Items checked | New | Music | Unclassified | With art | Held | Skipped |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Black Water | Checked | 4 | 0 | 0 | 0 | 0 | 0 | 4 |
| High Water Mark | Checked | 57 | 0 | 0 | 0 | 0 | 0 | 57 |
| Soundcontrol PDX | Checked | 7 | 0 | 0 | 0 | 0 | 3 | 4 |
| Twilight Cafe and Bar | Checked | 24 | 0 | 0 | 0 | 0 | 0 | 24 |
| The Coffin Club | Checked | 26 | 0 | 0 | 0 | 0 | 9 | 17 |
| Star Theater | Checked | 42 | 0 | 0 | 0 | 0 | 1 | 41 |
| Dante's | Checked | 41 | 0 | 0 | 0 | 0 | 2 | 39 |
| Roseland Theater | Checked | 37 | 0 | 0 | 0 | 0 | 2 | 35 |
| Wonder Ballroom | Checked | 28 | 0 | 0 | 0 | 0 | 1 | 27 |
| Hawthorne Theatre | Checked | 40 | 0 | 0 | 0 | 0 | 2 | 38 |
| Crystal Ballroom | Checked | 50 | 0 | 0 | 0 | 0 | 3 | 47 |
| Revolution Hall | Checked | 30 | 0 | 0 | 0 | 0 | 6 | 24 |
| Turn! Turn! Turn! | Checked | 20 | 0 | 0 | 0 | 0 | 3 | 17 |
| Kenton Club | Checked | 14 | 0 | 0 | 0 | 0 | 1 | 13 |
| Mississippi Studios / Polaris Hall | Checked | 129 | 0 | 0 | 0 | 0 | 5 | 124 |
| Holocene | Checked | 57 | 0 | 0 | 0 | 0 | 10 | 47 |
| Starday Tavern | Checked | 1595 | 0 | 0 | 0 | 0 | 45 | 1550 |
| The Off Beat / Friends of Noise | Checked | 21 | 0 | 0 | 0 | 0 | 0 | 21 |
| Aladdin Theater | Checked | 80 | 0 | 0 | 0 | 0 | 5 | 75 |
| Mission Theater | Checked | 57 | 0 | 0 | 0 | 0 | 4 | 53 |
| Nova PDX | Checked | 11 | 0 | 0 | 0 | 0 | 0 | 11 |
| Lola's Room | Checked | 15 | 0 | 0 | 0 | 0 | 1 | 14 |
| The Showdown | Checked | 54 | 0 | 0 | 0 | 0 | 12 | 42 |
| 45 East | Checked | 21 | 0 | 0 | 0 | 0 | 0 | 21 |
| Doug Fir Lounge | Checked | 38 | 0 | 0 | 0 | 0 | 2 | 36 |
| Mammoth Northwest | Checked | 72 | 0 | 0 | 0 | 0 | 7 | 65 |
| The 1905 | Checked | 8 | 0 | 0 | 0 | 0 | 0 | 8 |
| Jack London Revue | Checked | 50 | 0 | 0 | 0 | 0 | 2 | 48 |
| Alberta Street Pub | Checked | 37 | 0 | 0 | 0 | 0 | 3 | 34 |
| Alberta Rose Theatre | Checked | 64 | 0 | 0 | 0 | 0 | 9 | 55 |
| A Beat Happening | EMPTY | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Mississippi Pizza / Atlantis Lounge | Checked | 45 | 0 | 0 | 0 | 0 | 7 | 38 |
| REALM PDX | Checked | 31 | 0 | 0 | 0 | 0 | 0 | 31 |
| Oregon Convention Center | Checked | 2 | 0 | 0 | 0 | 0 | 0 | 2 |
| SOS Booking & Production | Checked | 1 | 0 | 0 | 0 | 0 | 0 | 1 |

### Classification review

New candidate categories: none.
**0 unclassified** candidates need evidence-based review; artist names and venue reputation alone are not genre evidence. Do not auto-label all venue events as Music.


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


## Changes to previously published events (review only)

Compared only **uniquely matched event-specific primary URLs** or the same verified Off Beat provider occurrence (ID, date, room) or original Coffin VenuePilot event suffix or Turn OpenDate event ID found again in this run. An event absent from a source feed is not proof of cancellation. Different labels for doors and showtime are not treated as changes. **Nothing is edited or deleted automatically.**

**Potential changes: 7** · Ambiguous matching source URLs: 9.

| Change | Venue and event | Approved → observed | Official event evidence |
| --- | --- | --- | --- |
| Listed time changed | Starday Tavern — The Last Argonauts + TBD + TBD | 20:00 → 17:00 | https://www.google.com/calendar/event?eid=NjFpOWQyYTBuNHA2OHVqbHVhODBtZ3VpcWEgbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw |
| Listed time changed | Starday Tavern — Ringer & The Bells | 20:00 → 19:00 | https://www.google.com/calendar/event?eid=MWR1YjNmOWJsOXJuMXNuMWJvbnVqdXE5OW8gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw |
| Listed time changed | Star Theater — Midwinter Indulgence | 18:00 → 19:00 | https://www.startheaterportland.com/tm-event/midwinter-indulgence/ |
| Listed time changed | Hawthorne Theatre — CODEFENDANTS + Jakob Nowell and THE CASTLE | 20:00 → 19:00 | https://hawthornetheatre.com/event/codefendants-jakob-nowell-and-the-castle/hawthorne-theatre/portland-oregon/ |
| Original Turn billing / ticket link changed | Turn! Turn! Turn! — Xmas Party w/ The Neon Prairie Dogs + Black Shelton | Xmas Party w/ The Neon Prairie Dogs + Black Shelton → Buddy Wynkoop + The Neon Prairie Dogs + Black Shelton (same OpenDate event ID; review billing, date and time) | https://app.opendate.io/e/buddy-wynkoop-the-neon-prairie-dogs-black-shelton-december-19-2026-814224 |
| Original Turn billing / ticket link changed | Turn! Turn! Turn! — Junkface + Happy Sad Face (LA) | Junkface + Happy Sad Face (LA) → Junkface + Happy Sad Face (LA) + Sweet Treats (same OpenDate event ID; review billing, date and time) | https://app.opendate.io/e/junkface-happy-sad-face-la-sweet-treats-december-20-2026-816331 |
| Original Turn billing / ticket link changed | Turn! Turn! Turn! — The Windshields (Wipers) w/ Karaoke | The Windshields (Wipers) w/ Karaoke → The Windshields (Wipers) w/ Karaoke After (same OpenDate event ID; review billing, date and time) | https://app.opendate.io/e/the-windshields-wipers-w-karaoke-after-december-21-2026-814228 |

The 9 ambiguous URLs were not classified as changes. Investigate duplicated or reused event links before updating any approved listing.

## Artist evidence ingestion pilot (this run)

Distinct valid source occurrences before reconciliation, including already-published events. Structured rosters do not establish full lineup completeness. Unclassified event types are excluded from the known-music denominator. No source support is inferred from a failed or empty run.

| Source | Status | Observed | Known music | Structured roster | Matched bills | Performer records | Matched | Unmatched | New genre on bill | Lineup unverified |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| twilight | checked | 12 | 11 | 11 | 0 | 11 | 0 | 11 | 0 | 11 |

### Unmatched artist identity diagnostics

Reasons are evidence gaps, not genre assertions. Name and URL candidate counts are separate: a missing link can also coincide with a registry gap. Only uniquely matched name-and-link pairs qualify for reuse.

| Source | Reason | Performer observations |
| --- | --- | ---: |
| twilight | missing-identity-link | 11 |

#### twilight — individual unresolved performers

| Date | Event | Performer | Reason | Registry name candidates | Registry URL candidates | Source identity links | Original listing |
| --- | --- | --- | --- | ---: | ---: | --- | --- |
| 2026-12-18 | Simple Shapes w/ Blister, Slender Gems, Mr. Boy | Simple Shapes w/ Blister, Slender Gems, Mr. Boy | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469098/simple-shapes-w-blister-slender-gems-mr-boy |
| 2026-12-19 | Cumbia Night! | Cumbia Night! | missing-identity-link | 0 | 0 | (none) | https://www.twilightcafeandbar.com/event/469751/cumbia-night |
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
| twilight | 11 | 6 | 16 | 5 |

| Date | Original event title | Parsing status | Artist candidates (registry name candidates in parentheses) | Original listing |
| --- | --- | --- | --- | --- |
| 2026-12-18 | Simple Shapes w/ Blister, Slender Gems, Mr. Boy | candidate-lineup | Simple Shapes (0); Blister (0); Slender Gems (1); Mr. Boy (0) | https://www.twilightcafeandbar.com/event/469098/simple-shapes-w-blister-slender-gems-mr-boy |
| 2026-12-19 | Cumbia Night! | program-review | (manual review) | https://www.twilightcafeandbar.com/event/469751/cumbia-night |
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

## New candidates: 0


| Date | Event | Venue | Listed time | Primary listing |
| --- | --- | --- | --- | --- |

## Held for review: 145

- [coffin-club] (2026-12-18) DJ Amargada — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/dj-amargada-2026-12-18-the-coffin-portland-ac5057
- [coffin-club] (2026-12-18) Dj Danse du Corspe — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/dj-danse-du-corspe-2026-12-18-the-coffin-portland-e2ae6b
- [coffin-club] (2026-12-18) KRAMPUS NACHT — Coffin Club provider ID or ticket link matches an existing event; review the billing, link and time before changing that listing [Related approved listing: Krampus Nacht: Ghost Fetish / Nightsister / Mourning Service, 2026-12-18; review details] https://tickets.venuepilot.com/e/krampus-nacht-2026-12-18-the-coffin-portland-96812d
- [coffin-club] (2026-12-19) DJ Dark Duchess — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/dj-dark-duchess-2026-12-19-the-coffin-portland-8441bb
- [revolution-hall] (2026-12-19) SOLD OUT: Snow Bar Chorale — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/57263739/sold-outsnow-bar-chorale-portland-revolution-hall
- [turn-turn-turn] (2026-12-19) Buddy Wynkoop + The Neon Prairie Dogs + Black Shelton — Original Turn OpenDate event ID matches an existing listing; review billing, link, date and time [Related approved listing: Xmas Party w/ The Neon Prairie Dogs + Black Shelton, 2026-12-19; review details] https://app.opendate.io/e/buddy-wynkoop-the-neon-prairie-dogs-black-shelton-december-19-2026-814224
- [dantes] (2026-12-20) VACILANDO followed by Sinferno Cabaret — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.danteslive.com/tm-event/vacilando-followed-by-sinferno-cabaret/
- [turn-turn-turn] (2026-12-20) Junkface + Happy Sad Face (LA) + Sweet Treats — Original Turn OpenDate event ID matches an existing listing; review billing, link, date and time [Related approved listing: Junkface + Happy Sad Face (LA), 2026-12-20; review details] https://app.opendate.io/e/junkface-happy-sad-face-la-sweet-treats-december-20-2026-816331
- [turn-turn-turn] (2026-12-21) The Windshields (Wipers) w/ Karaoke After — Original Turn OpenDate event ID matches an existing listing; review billing, link, date and time [Related approved listing: The Windshields (Wipers) w/ Karaoke, 2026-12-21; review details] https://app.opendate.io/e/the-windshields-wipers-w-karaoke-after-december-21-2026-814228
- [alberta-street-pub] (2026-12-22) Bridgetown Trivia on the Heated Patio! — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.albertastreetpub.com/music/2023/3/13/bridgetown-trivia-on-the-heated-patio-6cwzx-dg47h-78jwb-2lt32-azz6n-gd4lz-rd6wg-6ghnc-653hl-dnb5c-42dcy-r6ztl-37cda-7ljxc-fwzrf-73ywh-cx3r9-ntcsl-xhnmh-6nrbx
- [starday-tavern] (2026-12-24) Elvis' Christmas Eve Special! — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.google.com/calendar/event?eid=MWN1ZDNuanBqdGVqcmNzb3BkMjVzaG5xMW4gbTU5dmpodmN2MGlmbHB2Mmlrbm9xbG11cW9AZw
- [alberta-street-pub] (2026-12-26) Ms Vee — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.albertastreetpub.com/music/2026/12/26/ms-vee
- [kenton-club] (2026-12-26) NO Show New Years Eve Celebration featuring Lab Rat-War Hero-Conspire American Spectrum — Kenton roster already has a bill on this date; check for a lineup update or a separate event [No unique approved match established; check identity] https://www.kentonclub.com/
- [dantes] (2026-12-27) BAZ MOTO followed by Sinferbno Cabaret — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.danteslive.com/tm-event/baz-moto-followed-by-sinferbno-cabaret/
- [alberta-street-pub] (2026-12-29) Bridgetown Trivia on the Heated Patio! — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.albertastreetpub.com/music/2023/3/13/bridgetown-trivia-on-the-heated-patio-6cwzx-dg47h-78jwb-2lt32-azz6n-gd4lz-rd6wg-6ghnc-653hl-dnb5c-42dcy-r6ztl-37cda-7ljxc-fwzrf-73ywh-cx3r9-ntcsl-e9nfn
- [coffin-club] (2026-12-31) New Year's Eve Ball — Coffin Club provider ID or ticket link matches an existing event; review the billing, link and time before changing that listing [Related approved listing: New Year's Eve Ball: Altar De Fey / Deathcharge, 2026-12-31; review details] https://tickets.venuepilot.com/e/new-year-s-eve-ball-2026-12-31-the-coffin-portland-24ef1a
- [jack-london-revue] (2026-12-31) STORYVILLE CONFIDENTIAL "WEST COAST" NYE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/storyville-confidential-west-coast-nye/
- [revolution-hall] (2026-12-31) SOLD OUT: The Disco Biscuits NYE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/95972752/sold-outthe-disco-biscuits-nye-portland-revolution-hall
- [coffin-club] (2027-01-01) HAPPY NEW YEAR! — Holiday greeting only; no public program or ticket details verified [No unique approved match established; check identity] 
- [holocene] (2027-01-03) The Hugs // Brites // Tradie — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-03-the-hugs-brites-tradie
- [alberta-rose-theatre] (2027-01-09) Fernando Viciconte – The Lucky House Album Release with special guest Luther Russell — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/fernando-viciconte-the-lucky-house-album-release-with-special-guest-luther-russell/alberta-rose-theatre/portland-oregon/
- [mission-theater] (2027-01-12) OMSI Science Pub: Volcanos, Earthquakes, and Catastrophic Floods: The Geology of the Portland Under Our Feet OMSI Science Pub — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/events/280310-omsi-science-pub-volcanos-earthquakes-and-catastrophic-floods-the-geology-of-the-portland-under-our-feet
- [showdown] (2027-01-13) Whiskey Wednesday with Intermediate Two-Step Lessons and J. Killen — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/whiskey-wednesday-with-intermediate-two-step-lessons-and-j-killen/
- [atlantis-lounge] (2027-01-15) FREE! The Portland Old Time Music Gathering — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mississippipizza.com/event/free-the-portland-old-time-music-gathering-2/
- [soundcontrol-pdx] (2027-01-15) Mustard Plug, The Planet Smashers, The Venomous Pinks — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204952/soundcontrol
- [atlantis-lounge] (2027-01-16) The Mitch Whitaker Band — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mississippipizza.com/event/the-mitch-whitaker-band/
- [mammoth-nw] (2027-01-16) Elvin Bishop & His Raisin’ Hell Revue — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mammothnw.com/event/elvin-bishop-his-raisin-hell-revue/roseland-theater/portland-oregon/
- [coffin-club] (2027-01-23) SILENCE — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://tickets.venuepilot.com/e/silence-2027-01-23-the-coffin-portland-bcc1ce
- [holocene] (2027-01-23) Dungeons & Drag Queens featuring Heidi N Closet — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-23-dungeons-drag-queens-featuring-heidi-n-closet-early-show
- [soundcontrol-pdx] (2027-01-23) Western Standard Time, The Cascadians, Weekend Kids, Impact Sound! — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204960/soundcontrol
- [alberta-rose-theatre] (2027-01-24) Ballet of Lights: Sleeping Beauty in a Sparkling Show — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/ballet-of-lights-sleeping-beauty-in-a-sparkling-show-6/alberta-rose-theatre/portland-oregon/
- [holocene] (2027-01-27) RENDER FAIRE 2027: FULL DUNGEON ACTIVATION, A Feast of Fools and NPCs feat. Morgan Garrett — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-27-render-faire-2027-full-dungeon-activation-a-feast-of-fools-and-npcs-feat-morgan-
- [holocene] (2027-01-28) Madds Buckley 2026/2027 North American Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-01-28-madds-buckley-2026-2027-north-american-tour-w-sparkbird
- [alberta-rose-theatre] (2027-01-29) New Wave for the New Year – featuring Glass of Hearts (Blondie), This Year’s Model (Elvis Costello) & Precious (Pretenders) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/new-wave-for-the-new-year-featuring-glass-of-hearts-blondie-this-years-model-elvis-costello-precious-pretenders/alberta-rose-theatre/portland-oregon/
- [revolution-hall] (2027-01-29) SOLD OUT: Locked On Blazers (Live Podcast) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/86641653/sold-outlocked-on-blazers-live-podcast-portland-show-bar-at-revolution-hall
- [holocene] (2027-02-04) Romare (live) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-02-04-romare-live-w-limanjaya-oscurita
- [crystal-ballroom] (2027-02-06) 4th Annual Celebration of the 1968 Grateful Dead Concerts — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.crystalballroompdx.com/events/279578-4th-annual-celebration-of-the-1968-grateful-dead-concerts/
- [soundcontrol-pdx] (2027-02-09) Wolves in the Throne Room, Stygian Bough, Spirit Possession — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.treetix.com/event/204942/soundcontrol
- [mammoth-nw] (2027-02-16) Andrea Gibson’s Love Letter from the Afterlife with Megan Falley, the Goosebump Orchestra, and extremely special guests — Mammoth original room label does not match Portland permalink; verify [No unique approved match established; check identity] https://mammothnw.com/event/andrea-gibsons-love-letter-from-the-afterlife-with-megan-falley-the-goosebump-orchestra-and-extremely-special-guests/revolution-hall/portland-oregon/
- [mammoth-nw] (2027-02-17) Andrea Gibson’s Love Letter from the Afterlife with Megan Falley, the Goosebump Orchestra, and extremely special guests — Mammoth original room label does not match Portland permalink; verify [No unique approved match established; check identity] https://mammothnw.com/event/andrea-gibsons-love-letter-from-the-afterlife-with-megan-falley-the-goosebump-orchestra-and-extremely-special-guests-2/revolution-hall/portland-oregon/
- [hawthorne-theatre] (2027-02-20) HEATED DANCE PARTY: The Ultimate Rivalry Night — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://hawthornetheatre.com/event/heated-dance-party-the-ultimate-rivalry-night/hawthorne-theatre/portland-oregon/
- [mammoth-nw] (2027-02-20) HEATED DANCE PARTY: The Ultimate Rivalry Night — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mammothnw.com/event/heated-dance-party-the-ultimate-rivalry-night/hawthorne-theatre/portland-oregon/
- [star-theater] (2027-02-20) JOS&Eacute; JAMES SINGS SINATRA — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.startheaterportland.com/tm-event/jose-james-sings-sinatra-2/
- [mississippi-polaris] (2027-02-21) SOLD OUT: @ — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/59168154/sold-out-portland-polaris-hall
- [jack-london-revue] (2027-02-25) MEL BROWN B3 ORGAN GROUP - Jazz Titan Thursdays — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.jacklondonrevue.com/tm-event/mel-brown-b3-organ-group-jazz-titan-thursdays/
- [crystal-ballroom] (2027-02-27) Line ’em Up – Queer Line Dancing — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.crystalballroompdx.com/events/280683-line-em-up-queer-line-dancing/
- [holocene] (2027-03-06) Sam Gendel + Sam Wilkes — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-06-sam-gendel-sam-wilkes
- [mission-theater] (2027-03-08) Biamp Portland Jazz Festival Presented by PDX Jazz Stumptown Sirens Jazz Orchestra — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.mcmenamins.com/events/279176-biamp-portland-jazz-festival-presented-by-pdx-jazz-stumptown-sirens-jazz-orchestra
- [mississippi-polaris] (2027-03-09) SOLD OUT: Danielle Ponder - Everything Has Changed: The Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/52316729/sold-outdanielle-ponder-everything-has-changedthe-tour-portland-mississippi-studios
- [alberta-rose-theatre] (2027-03-10) Biamp Portland Jazz Festival: Particle Kid / Daniel Lanois with Cowboy Jazz — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/biamp-portland-jazz-festival-particle-kid-daniel-lanois-with-cowboy-jazz/alberta-rose-theatre/portland-oregon/
- [alberta-rose-theatre] (2027-03-11) Biamp Portland Jazz Festival: Gretchen Parlato with M.A.I.N.S. — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://albertarosetheatre.com/event/biamp-portland-jazz-festival-gretchen-parlato-with-m-a-i-n-s/alberta-rose-theatre/portland-oregon/
- [aladdin-theater] (2027-03-20) SOLD OUT: Rising Appalachia - Trade My Troubles Tour (Early Show) — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/71350484/sold-outrising-appalachia-trade-my-troubles-tour-early-show-portland-aladdin-theater
- [holocene] (2027-03-20) Helena Deland — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-20-helena-deland-w-le-ren-early-show
- [coffin-club] (2027-04-03) Tim Cappello — Ticketing venue identity/address not verified as The Coffin Portland [No unique approved match established; check identity] https://tickets.venuepilot.com/e/tim-cappello-2027-04-03-the-coffin-portland-2889e1
- [coffin-club] (2027-04-04) Tim Cappello — Ticketing venue identity/address not verified as The Coffin Portland [No unique approved match established; check identity] https://tickets.venuepilot.com/e/tim-cappello-2027-04-04-the-coffin-portland-5d5ad1
- [aladdin-theater] (2027-04-05) Bruce Cockburn with Jeff Pevar and Inger Nova — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/57495192/bruce-cockburn-with-jeff-pevar-and-inger-nova-portland-aladdin-theater
- [holocene] (2027-04-11) Jack & Jack — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-04-11-jack-jack
- [mammoth-nw] (2027-04-21) SiM – HOOMAN AFTER ALL WORLD TOUR *NEW VENUE* — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://mammothnw.com/event/sim-hooman-after-all-world-tour/hawthorne-theatre/portland-oregon/
- [holocene] (2027-05-04) Terrian: Mad Big World Tour — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.holocene.org/events/2027-05-04-terrian-mad-big-world-tour
- [mississippi-polaris] (2027-05-19) SOLD OUT: Madra Salach — Same venue/date; different existing bill; manual comparison [No unique approved match established; check identity] https://www.etix.com/ticket/p/56194896/sold-outmadra-salach-portland-mississippi-studios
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
- [hawthorne-theatre] (date unknown) Taylor Fest *RESCHEDULED DATE* — Venue reports show moved, canceled or postponed [No unique approved match established; check identity] https://hawthornetheatre.com/event/taylor-fest-rescheduled-date/hawthorne-theatre/portland-oregon/
- [holocene] (date unknown) MOVED TO WONDER BALLROOM: sophia stel: the greatest tour of all time — Source marks changed schedule or cancellation [No unique approved match established; check identity] https://www.holocene.org/events/2027-03-18-moved-to-wonder-ballroom-sophia-stel-the-greatest-tour-of-all-time
- [lolas-room] (date unknown) 2000s New Year's Eve Y2K Ball 2010s in Lola's Room — Shared Crystal Ballroom and Lola's Room event needs room-specific review [No unique approved match established; check identity] https://www.mcmenamins.com/events/278503-2000s-new-years-eve-y2k-ball
- [mammoth-nw] (date unknown) Jack Kays – Jack Kays And His Band — Full-year event date and weekday disagree [No unique approved match established; check identity] https://mammothnw.com/event/jack-kays-jack-kays-and-his-band/wonder-ballroom/portland-oregon/
- [mammoth-nw] (date unknown) Taylor Fest *RESCHEDULED DATE* — Promoter announces a moved, cancelled or rescheduled bill; manual review [No unique approved match established; check identity] https://mammothnw.com/event/taylor-fest-rescheduled-date/hawthorne-theatre/portland-oregon/
- [mission-theater] (date unknown) Dr. Brady Smith — Mission card lacks event identity, date or unambiguous published start [No unique approved match established; check identity] https://www.mcmenamins.com/events/278043-dr-brady-smith
- [mission-theater] (date unknown) Forests Forest Pub — Original Mission search billing and card disagree [No unique approved match established; check identity] https://www.mcmenamins.com/events/280397-forests-3-lichen
- [mississippi-polaris] (date unknown) Charlotte Adigéry & Bolis Pupul - Mainland Madinina — Source venue ID and original ticket room disagree [No unique approved match established; check identity] 
- [mississippi-polaris] (date unknown) MOVED TO REVOLUTION HALL: Ruby Waters - Suppre$$ions North America Tour — Original listing indicates change or cancellation [No unique approved match established; check identity] 
- [revolution-hall] (date unknown) Frankie Quiñones - Good Vibes Only Tour — Missing original Etix ticket URL, exact room or title [No unique approved match established; check identity] 
- [revolution-hall] (date unknown) Mohanad Elshieky: Green Books — Missing full weekday/year or source-provided UTC date on official show card [No unique approved match established; check identity] https://www.etix.com/ticket/p/57958333/mohanad-elshiekygreen-books-portland-revolution-hall
- [revolution-hall] (date unknown) RESCHEDULED TO 4/11/27: An Evening with Peter Sagal - Host of Wait Wait Don't Tell me — Rescheduled, canceled or non-show listing [No unique approved match established; check identity] https://www.etix.com/ticket/p/80850909/rescheduled-to-41127an-evening-with-peter-sagal-host-of-wait-wait-dont-tell-me-portland-revolution-hall
- [roseland] (date unknown) Power Trip — No explicit year + dated performance time in venue detail [No unique approved match established; check identity] https://roselandpdx.com/event/power-trip-2/roseland-theater/portland-oregon/
- [roseland] (date unknown) Smith & Myers – Early Entry Package ADD-ON (ENTRY TICKET NOT INCLUDED) — Ticket add-on, not an independent event [No unique approved match established; check identity] https://roselandpdx.com/event/smith-myers-early-entry-package-add-on-entry-ticket-not-included/roseland-theater/portland-oregon/
- [showdown] (date unknown) Gwenifer Raymond with Beefheart & McQuinn — Original Showdown calendar title conflicts with event-specific detail [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/gwenifer-raymond-with-beefheart-mcquinn/
- [showdown] (date unknown) Jacob Weldon & the Cobras and Aaron McDonnell with Dance Lessons by Robbie — Original Showdown calendar title conflicts with event-specific detail [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/jacob-weldon-and-aaron-mcdonnell-with-dance-lessons-by-robbie/
- [showdown] (date unknown) JERRY JOSEPH & THE JACKMORMONS with Ezra Meredith — Original Showdown calendar title conflicts with event-specific detail [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/jerry-joseph-and-the-jackmormons-with-ezra-meredith-the-deer-lodge-all-stars/
- [showdown] (date unknown) Madam Cooper's Country Cabaret — Original event detail lacks unambiguous full-year Google Calendar date [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/madam-coopers-country-cabaret-70/
- [showdown] (date unknown) Madam Cooper's Country Cabaret — Original event detail lacks unambiguous full-year Google Calendar date [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/madam-coopers-country-cabaret-71/
- [showdown] (date unknown) MAITA with Isabeau Waia'u Walker — Original event detail lacks unambiguous full-year Google Calendar date [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/maita-with-isabeau-waiau-walker/
- [showdown] (date unknown) MY LIFE IN BLACK & WHITE + DRY COUNTY CROOKS CD Release Party and Advisory — Original Showdown calendar title conflicts with event-specific detail [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/my-life-in-black-white-dry-county-crooks-cd-release-party/
- [showdown] (date unknown) Two-Step Tuesday with Patsy's Decline and Two Step Lessons with Robbie — Original event detail lacks unambiguous full-year Google Calendar date [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/two-step-tuesday-with-patsys-decline-and-two-step-lessons-with-robbie/
- [showdown] (date unknown) Whiskey Wednesday with Intermediate Two-Step Lessons and The James Sasser Quintet with TK's Four Dollars Short — Original event detail lacks unambiguous full-year Google Calendar date [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/whiskey-wednesday-with-intermediate-two-step-lessons-and-the-james-sasser-quintet/
- [showdown] (date unknown) Whiskey Wednesday with William Surly & the Barroom Gospel and Keston Brouillette & the Pickled Hearts — Original Showdown calendar title conflicts with event-specific detail [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/whiskey-wednesday-with-william-surly-the-barroom-gospel-and-keston-brouillette-the-pickled-hearts-8/
- [showdown] (date unknown) Winter Solstice Celebration: Butterchurch/Sm&ouml;rkyrka with Scandi Dance Lessons and A Winter Song Circle — Original Showdown calendar title conflicts with event-specific detail [No unique approved match established; check identity] https://www.showdownpdx.com/tm-event/winter-solstice-celebration-butterchurch-smorkyrka-with-scandi-dance-lessons-and-a-winter-song-circle/
- [starday-tavern] (date unknown) 22RE + Martian Church + Labrat + Bottom Blade + Odor Eater — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Alex bday party — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) All Out/Dead Friends (Jeff Walter 56th Bday Bash) — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Antwan's Magic Party — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Bar Is Closed — Source lists closure or schedule change [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Beelzebabes/Renegade Leathers/Ninjas with Syringes — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Beezlebabes/Baby Graves/Velvet Merkin — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Closed — Source lists closure or schedule change [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) CLOSED FOR CHRISTMAS — Source lists closure or schedule change [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Closed For Holiday — Source lists closure or schedule change [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Closed For Holiday — Source lists closure or schedule change [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) CLOSED FOR REPAIR — Source lists closure or schedule change [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Closed for staff party — Source lists closure or schedule change [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Closed for Staff Party — Source lists closure or schedule change [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Comedy Roast of Justin — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Costas Big Ass Birthday Bash — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Costas Pride Party — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Creature Party video shoot! 🤘 — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Decliners 20th Anniversary! — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) DJ DOUBLE A — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) DJ DOUBLE A — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) DYE DYE FUN RAISER — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Elvis + LaPRedature + Witness the End + Lab Rat + Latter Day Skanks — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Far Out West (FOWbruary Series) — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Foster Neighborhood Summer Soiree — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Friendsgiving Fest — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Fuck by fuck off 2026 — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Happy HoliGays! 2 Day Fest — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Jenny Sizzler — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Long Kife + Vueltas + Andy Place and the Coolheads + Deathcharge — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Marks birthday bash — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Noah powell fundraiser — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Portland Elvis' Birthday Bash! — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Punk Rock Pride — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Renegade Leathers — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Sarah Parsons — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Scary Movie Sip and Scream — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Starday 10 year Anniversary Party! — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Starday 10 Year Anniversary Party! 💥 Simon Howlett/Jolby (B2B) Michael Manahan/Rob Noble (B2B) — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Volume Bomb — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [starday-tavern] (date unknown) Volume Bomb Valentine's Day Bangover! — Event lacks independently verified Portland source timezone [No unique approved match established; check identity] 
- [wonder-ballroom] (date unknown) *Rescheduled & Moved to Hawthorne Theatre* SiM – HOOMAN WORLD TOUR — Moved, postponed or canceled show; not at Wonder Ballroom [No unique approved match established; check identity] https://wonderballroom.com/event/rescheduled-moved-to-hawthorne-theatre-sim-hooman-world-tour/wonder-ballroom/portland-oregon/

## Source errors: 0


## Required editorial checks

- Verify event type, actual performers and classify musical events as live, DJ or another format before approval.
- Distinguish doors from showtime before merging; change the listed-time label if verified.
- Check duplicates, source permalink, venue/date, ticket status, age, and cancellation information.
- Leave genre, cost, accessibility and end times unknown without evidence.
- After approving and merging this PR, review the corresponding portfolio sync PR.

## Original Turn OpenDate billing updates for review

3 prepared corrections; 0 held as bulk drift. Same provider ID, room, date and clock required; curated/ambiguous changes stay held.
- Xmas Party w/ The Neon Prairie Dogs + Black Shelton → Buddy Wynkoop + The Neon Prairie Dogs + Black Shelton — https://app.opendate.io/e/buddy-wynkoop-the-neon-prairie-dogs-black-shelton-december-19-2026-814224
- Junkface + Happy Sad Face (LA) → Junkface + Happy Sad Face (LA) + Sweet Treats — https://app.opendate.io/e/junkface-happy-sad-face-la-sweet-treats-december-20-2026-816331
- The Windshields (Wipers) w/ Karaoke → The Windshields (Wipers) w/ Karaoke After — https://app.opendate.io/e/the-windshields-wipers-w-karaoke-after-december-21-2026-814228

## Explicit editorial-only import candidates

- Not added: midnight-asilo-2026-12-11 — Past occurrence
- Not added: midnight-dead-of-winter-2026-12-13 — Past occurrence
- Not added: midnight-secret-light-2026-12-19 — Existing ID or original ticket URL
- Not added: midnight-nye-2026-12-31 — Existing ID or original ticket URL
- Not added: midnight-mirroreye-rayon-2027-01-09 — Existing ID or original ticket URL
- Not added: the-coffin-club-soriah-2026-12-12 — Past occurrence
- Not added: the-coffin-club-krampus-nacht-2026-12-18 — Existing ID or original ticket URL
- Not added: the-coffin-club-new-years-eve-ball-2026-12-31 — Existing ID or original ticket URL
- Not added: azoth-neon-wasteland-2026-12-12 — Past occurrence
- Not added: the-goodfoot-night-school-2026-12-10 — Past occurrence
- Not added: the-goodfoot-soul-stew-2026-12-11 — Past occurrence
- Not added: high-limit-room-sunday-cruise-friend-2026-12-10 — Past occurrence
- Not added: high-limit-room-bleakhouse-benefit-2026-12-11 — Past occurrence
