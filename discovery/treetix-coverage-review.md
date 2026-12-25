# TreeTix provider-wide source reconciliation — 2026-12-25

**Evidence:** one observed public TreeTix feed response at https://api.treetix.com/events.json. Provider updated: 2026-12-25T12:00:15Z. No verified pagination or upstream total; coverage is limited to this response.
**Scope:** publicly listed events with source dates from 2026-12-25 through 2028-01-29 and provider-labeled Portland, OR locations; unverified/new producer venues require investigation before publication.
**Safety:** this report does not import new producers, approve events, infer genres, or delete missing/rescheduled listings. Every source format is considered; unknown type is not an exclusion.

## Snapshot dispositions

- Raw provider records: **87**; records not excluded for time/geography: **69**.
- Disposition is source-specific; a possible duplicate is **not** proof of an approved matching event.

| Disposition | Records |
| --- | ---: |
| approved | 59 |
| outside-geography | 18 |
| possible-cross-source-match | 3 |
| proposed | 6 |
| unconnected-producer | 1 |

## Original producer calendars

| Producer calendar | Source records in reporting scope | Approved by ID | Proposed by ID | Needs review |
| --- | ---: | ---: | ---: | ---: |
| highwatermark | 62 | 56 | 6 | 0 |
| soundcontrol | 6 | 3 | 0 | 3 |
| wyrdwar | 1 | 0 | 0 | 1 |

## Near-term source denominator (30 / 60 / 90 days)

Counts describe the observed feed, not an expected quota. Missing upstream pages or entries are not detectable from this response.

| Horizon | Through | Provider records in scope | Approved by ID | Proposed by ID | Exception / investigation |
| --- | --- | ---: | ---: | ---: | ---: |
| 30 days | 2027-01-24 | 19 | 13 | 4 | 2 |
| 60 days | 2027-02-23 | 32 | 22 | 6 | 4 |
| 90 days | 2027-03-25 | 38 | 28 | 6 | 4 |

## Event-by-event exceptions

This review queue shows pending and unresolved rows, with the nearest dated events first. Geographic and date exclusions are in the full inventory.

- 2027-01-01 — [Noahtheghost, Jory Hill, Rat Caviar, Snails on Shrooms](https://www.treetix.com/event/204981/highwatermark) · High Water Mark Lounge · producer highwatermark · **proposed**: Present in pending discovery dataset, not yet approved. SHOWS ID(s): auto-high-water-2027-01-01-2ef2a0b0de42
- 2027-01-08 — [National Diet, Exploding Whales, Sentient Meat](https://www.treetix.com/event/204982/highwatermark) · High Water Mark Lounge · producer highwatermark · **proposed**: Present in pending discovery dataset, not yet approved. SHOWS ID(s): auto-high-water-2027-01-08-c34c0e4c1865
- 2027-01-15 — [Fatal State, Feversleep, Raw Force](https://www.treetix.com/event/204983/highwatermark) · High Water Mark Lounge · producer highwatermark · **proposed**: Present in pending discovery dataset, not yet approved. SHOWS ID(s): auto-high-water-2027-01-15-1427970d04aa
- 2027-01-15 — [Mustard Plug, The Planet Smashers, The Venomous Pinks](https://www.treetix.com/event/204952/soundcontrol) · Dante's · producer soundcontrol · **possible-cross-source-match**: Likely same bill at the same venue/date based on distinctive title words, but no shared original provider ID; verify before asserting coverage. Intake: Same venue/date; different existing bill; manual comparison. SHOWS ID(s): auto-dantes-2027-01-15-994729e5f0a0
- 2027-01-16 — [Sandbath, Sleep Debts, Mouthbreather](https://www.treetix.com/event/204984/highwatermark) · High Water Mark Lounge · producer highwatermark · **proposed**: Present in pending discovery dataset, not yet approved. SHOWS ID(s): auto-high-water-2027-01-16-3dd4315b12af
- 2027-01-23 — [Western Standard Time, The Cascadians, Weekend Kids, Impact Sound!](https://www.treetix.com/event/204960/soundcontrol) · Dante's · producer soundcontrol · **possible-cross-source-match**: Likely same bill at the same venue/date based on distinctive title words, but no shared original provider ID; verify before asserting coverage. Intake: Same venue/date; different existing bill; manual comparison. SHOWS ID(s): auto-dantes-2027-01-23-8e200ad20dfc
- 2027-01-27 — [Shady Pines Open Mic!](https://www.treetix.com/event/204985/highwatermark) · High Water Mark Lounge · producer highwatermark · **proposed**: Present in pending discovery dataset, not yet approved. SHOWS ID(s): auto-high-water-2027-01-27-92d52b3ed6d6
- 2027-01-28 — [Henderfest III](https://www.treetix.com/event/204986/highwatermark) · High Water Mark Lounge · producer highwatermark · **proposed**: Present in pending discovery dataset, not yet approved. SHOWS ID(s): auto-high-water-2027-01-28-a7e00d3e2bfd
- 2027-01-30 — [NOSFERATU (1922) with live score by Attila Csihar](https://www.treetix.com/event/204978/wyrdwar) · Sanctuary Hall · producer wyrdwar · **unconnected-producer**: Portland-labeled original event from a provider calendar not connected to SHOWS; check actual venue and source scope
- 2027-02-09 — [Wolves in the Throne Room, Stygian Bough, Spirit Possession](https://www.treetix.com/event/204942/soundcontrol) · Wonder Ballroom · producer soundcontrol · **possible-cross-source-match**: Likely same bill at the same venue/date based on distinctive title words, but no shared original provider ID; verify before asserting coverage. Intake: Same venue/date; different existing bill; manual comparison. SHOWS ID(s): auto-wonder-ballroom-2027-02-09-cba3ae68a926

## Full source inventory

Each feed row appears once below. Matching SHOWS IDs are references for investigation; tentative matches still need verification.

| Feed row | Producer | TreeTix ID | Source date | Event | Location | Disposition | SHOWS ID(s) | Reason |
| ---: | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | peacock | 204824 | 2026-12-25 | [Night Journey Rewind Presents](https://www.treetix.com/event/204824/peacock) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 2 | highwatermark | 204966 | 2026-12-26 | [DJ Autism Kitty](https://www.treetix.com/event/204966/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2026-12-26-5a7a8812c07a | Exact original TreeTix event identity in approved SHOWS data |
| 3 | whatssofunnynetwork | 204849 | 2026-12-27 | [Sucka Free Sundays @Peacock Lounge!](https://www.treetix.com/event/204849/whatssofunnynetwork) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 4 | peacock | 204945 | 2026-12-27 | [The Peacock Lounge hosts Destiny Muhammad](https://www.treetix.com/event/204945/peacock) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 5 | highwatermark | 204956 | 2026-12-27 | [Paint Fight! - Wrastle in the Castle](https://www.treetix.com/event/204956/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2026-12-27-d706d74caf6a | Exact original TreeTix event identity in approved SHOWS data |
| 6 | highwatermark | 204728 | 2026-12-29 | [Karaoke Night - Free!](https://www.treetix.com/event/204728/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2026-12-29-7c563399179a | Exact original TreeTix event identity in approved SHOWS data |
| 7 | highwatermark | 204968 | 2026-12-30 | [Free Show! Nate's birthday party!](https://www.treetix.com/event/204968/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2026-12-30-7d5660040c62 | Exact original TreeTix event identity in approved SHOWS data |
| 8 | highwatermark | 204980 | 2026-12-31 | [New Year New Boo!](https://www.treetix.com/event/204980/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2026-12-31-7f8c68fff131 | Exact original TreeTix event identity in approved SHOWS data |
| 9 | highwatermark | 204981 | 2027-01-01 | [Noahtheghost, Jory Hill, Rat Caviar, Snails on Shrooms](https://www.treetix.com/event/204981/highwatermark) | High Water Mark Lounge · Portland, OR | proposed | auto-high-water-2027-01-01-2ef2a0b0de42 | Present in pending discovery dataset, not yet approved |
| 10 | highwatermark | 204958 | 2027-01-02 | [Fixin to Die, Beast Parade, Heaper](https://www.treetix.com/event/204958/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-01-02-18beeb1320e0 | Exact original TreeTix event identity in approved SHOWS data |
| 11 | whatssofunnynetwork | 204850 | 2027-01-03 | [Sucka Free Sundays @Peacock Lounge!](https://www.treetix.com/event/204850/whatssofunnynetwork) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 12 | highwatermark | 204972 | 2027-01-04 | [Lenny's 50TH Birthday!](https://www.treetix.com/event/204972/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-01-04-153f0732e652 | Exact original TreeTix event identity in approved SHOWS data |
| 13 | highwatermark | 204729 | 2027-01-05 | [Karaoke Night - Free!](https://www.treetix.com/event/204729/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-01-05-b5af73007ca2 | Exact original TreeTix event identity in approved SHOWS data |
| 14 | highwatermark | 204982 | 2027-01-08 | [National Diet, Exploding Whales, Sentient Meat](https://www.treetix.com/event/204982/highwatermark) | High Water Mark Lounge · Portland, OR | proposed | auto-high-water-2027-01-08-c34c0e4c1865 | Present in pending discovery dataset, not yet approved |
| 15 | highwatermark | 204963 | 2027-01-09 | [Less Light, Years of Sun, Smokeeater, World Three](https://www.treetix.com/event/204963/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-01-09-572effd458ea | Exact original TreeTix event identity in approved SHOWS data |
| 16 | whatssofunnynetwork | 204851 | 2027-01-10 | [Sucka Free Sundays @Peacock Lounge!](https://www.treetix.com/event/204851/whatssofunnynetwork) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 17 | highwatermark | 204730 | 2027-01-12 | [Karaoke Night - Free!](https://www.treetix.com/event/204730/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-01-12-e04539eaf485 | Exact original TreeTix event identity in approved SHOWS data |
| 18 | highwatermark | 204908 | 2027-01-14 | [Hear You Loud & Queer!](https://www.treetix.com/event/204908/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-01-14-5be3ced904b9 | Exact original TreeTix event identity in approved SHOWS data |
| 19 | highwatermark | 204983 | 2027-01-15 | [Fatal State, Feversleep, Raw Force](https://www.treetix.com/event/204983/highwatermark) | High Water Mark Lounge · Portland, OR | proposed | auto-high-water-2027-01-15-1427970d04aa | Present in pending discovery dataset, not yet approved |
| 20 | soundcontrol | 204952 | 2027-01-15 | [Mustard Plug, The Planet Smashers, The Venomous Pinks](https://www.treetix.com/event/204952/soundcontrol) | Dante's · Portland, OR | possible-cross-source-match | auto-dantes-2027-01-15-994729e5f0a0 | Likely same bill at the same venue/date based on distinctive title words, but no shared original provider ID; verify before asserting coverage. Intake: Same venue/date; different existing bill; manual comparison |
| 21 | highwatermark | 204984 | 2027-01-16 | [Sandbath, Sleep Debts, Mouthbreather](https://www.treetix.com/event/204984/highwatermark) | High Water Mark Lounge · Portland, OR | proposed | auto-high-water-2027-01-16-3dd4315b12af | Present in pending discovery dataset, not yet approved |
| 22 | whatssofunnynetwork | 204852 | 2027-01-17 | [Sucka Free Sundays @Peacock Lounge!](https://www.treetix.com/event/204852/whatssofunnynetwork) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 23 | highwatermark | 204731 | 2027-01-19 | [Karaoke Night - Free!](https://www.treetix.com/event/204731/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-01-19-1fc717644e18 | Exact original TreeTix event identity in approved SHOWS data |
| 24 | soundcontrol | 204971 | 2027-01-22 | [Great Falls, Lana del Rabies, Dry Wedding, Victory Over the Sun](https://www.treetix.com/event/204971/soundcontrol) | High Water Mark Lounge · Portland, OR | approved | auto-soundcontrol-pdx-2027-01-22-cbd3d172e62c | Exact original TreeTix event identity in approved SHOWS data |
| 25 | soundcontrol | 204960 | 2027-01-23 | [Western Standard Time, The Cascadians, Weekend Kids, Impact Sound!](https://www.treetix.com/event/204960/soundcontrol) | Dante's · Portland, OR | possible-cross-source-match | auto-dantes-2027-01-23-8e200ad20dfc | Likely same bill at the same venue/date based on distinctive title words, but no shared original provider ID; verify before asserting coverage. Intake: Same venue/date; different existing bill; manual comparison |
| 26 | whatssofunnynetwork | 204853 | 2027-01-24 | [Sucka Free Sundays @Peacock Lounge!](https://www.treetix.com/event/204853/whatssofunnynetwork) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 27 | highwatermark | 204732 | 2027-01-26 | [Karaoke Night - Free!](https://www.treetix.com/event/204732/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-01-26-81ecf6dbb53f | Exact original TreeTix event identity in approved SHOWS data |
| 28 | highwatermark | 204985 | 2027-01-27 | [Shady Pines Open Mic!](https://www.treetix.com/event/204985/highwatermark) | High Water Mark Lounge · Portland, OR | proposed | auto-high-water-2027-01-27-92d52b3ed6d6 | Present in pending discovery dataset, not yet approved |
| 29 | highwatermark | 204986 | 2027-01-28 | [Henderfest III](https://www.treetix.com/event/204986/highwatermark) | High Water Mark Lounge · Portland, OR | proposed | auto-high-water-2027-01-28-a7e00d3e2bfd | Present in pending discovery dataset, not yet approved |
| 30 | peacock | 204825 | 2027-01-29 | [Night Journey Rewind Presents](https://www.treetix.com/event/204825/peacock) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 31 | highwatermark | 204979 | 2027-01-29 | [X Suns, Yelm, Goldwing, Mend](https://www.treetix.com/event/204979/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-01-29-e87668720ee3 | Exact original TreeTix event identity in approved SHOWS data |
| 32 | wyrdwar | 204978 | 2027-01-30 | [NOSFERATU (1922) with live score by Attila Csihar](https://www.treetix.com/event/204978/wyrdwar) | Sanctuary Hall · Portland, OR | unconnected-producer |  | Portland-labeled original event from a provider calendar not connected to SHOWS; check actual venue and source scope |
| 33 | highwatermark | 204970 | 2027-01-30 | [Kill Michael, Ember Vale, Sonnam, Madame Suture](https://www.treetix.com/event/204970/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-01-30-ba45aa038420 | Exact original TreeTix event identity in approved SHOWS data |
| 34 | whatssofunnynetwork | 204854 | 2027-01-31 | [Sucka Free Sundays @Peacock Lounge!](https://www.treetix.com/event/204854/whatssofunnynetwork) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 35 | highwatermark | 204733 | 2027-02-02 | [Karaoke Night - Free!](https://www.treetix.com/event/204733/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-02-02-adb0d066f6a9 | Exact original TreeTix event identity in approved SHOWS data |
| 36 | soundcontrol | 204974 | 2027-02-05 | [Eight Bells, Esses, Semuta](https://www.treetix.com/event/204974/soundcontrol) | High Water Mark Lounge · Portland, OR | approved | auto-soundcontrol-pdx-2027-02-05-1ad5f024f25a | Exact original TreeTix event identity in approved SHOWS data |
| 37 | whatssofunnynetwork | 204855 | 2027-02-07 | [Sucka Free Sundays @Peacock Lounge!](https://www.treetix.com/event/204855/whatssofunnynetwork) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 38 | soundcontrol | 204942 | 2027-02-09 | [Wolves in the Throne Room, Stygian Bough, Spirit Possession](https://www.treetix.com/event/204942/soundcontrol) | Wonder Ballroom · Portland, OR | possible-cross-source-match | auto-wonder-ballroom-2027-02-09-cba3ae68a926 | Likely same bill at the same venue/date based on distinctive title words, but no shared original provider ID; verify before asserting coverage. Intake: Same venue/date; different existing bill; manual comparison |
| 39 | highwatermark | 204734 | 2027-02-09 | [Karaoke Night - Free!](https://www.treetix.com/event/204734/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-02-09-525c5151fccb | Exact original TreeTix event identity in approved SHOWS data |
| 40 | highwatermark | 204909 | 2027-02-11 | [Hear You Loud & Queer!](https://www.treetix.com/event/204909/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-02-11-91b419d75300 | Exact original TreeTix event identity in approved SHOWS data |
| 41 | whatssofunnynetwork | 204856 | 2027-02-14 | [Sucka Free Sundays @Peacock Lounge!](https://www.treetix.com/event/204856/whatssofunnynetwork) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 42 | highwatermark | 204735 | 2027-02-16 | [Karaoke Night - Free!](https://www.treetix.com/event/204735/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-02-16-58cae085b59d | Exact original TreeTix event identity in approved SHOWS data |
| 43 | highwatermark | 204736 | 2027-02-23 | [Karaoke Night - Free!](https://www.treetix.com/event/204736/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-02-23-8d41a5680764 | Exact original TreeTix event identity in approved SHOWS data |
| 44 | peacock | 204826 | 2027-02-26 | [Night Journey Rewind Presents](https://www.treetix.com/event/204826/peacock) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 45 | soundcontrol | 204959 | 2027-02-26 | [Acephalix, Sulfuric Cautery, Blood Monolith, Torture Rack](https://www.treetix.com/event/204959/soundcontrol) | High Water Mark Lounge · Portland, OR | approved | auto-soundcontrol-pdx-2027-02-26-e47984094271 | Exact original TreeTix event identity in approved SHOWS data |
| 46 | highwatermark | 204737 | 2027-03-02 | [Karaoke Night - Free!](https://www.treetix.com/event/204737/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-03-02-db61ec202c98 | Exact original TreeTix event identity in approved SHOWS data |
| 47 | highwatermark | 204738 | 2027-03-09 | [Karaoke Night - Free!](https://www.treetix.com/event/204738/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-03-09-ceb1b71e01e0 | Exact original TreeTix event identity in approved SHOWS data |
| 48 | highwatermark | 204910 | 2027-03-11 | [Hear You Loud & Queer!](https://www.treetix.com/event/204910/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-03-11-34afdc0b7a41 | Exact original TreeTix event identity in approved SHOWS data |
| 49 | highwatermark | 204739 | 2027-03-16 | [Karaoke Night - Free!](https://www.treetix.com/event/204739/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-03-16-e6e0de32dd86 | Exact original TreeTix event identity in approved SHOWS data |
| 50 | highwatermark | 204740 | 2027-03-23 | [Karaoke Night - Free!](https://www.treetix.com/event/204740/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-03-23-ceea31353119 | Exact original TreeTix event identity in approved SHOWS data |
| 51 | peacock | 204827 | 2027-03-26 | [Night Journey Rewind Presents](https://www.treetix.com/event/204827/peacock) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 52 | highwatermark | 204741 | 2027-03-30 | [Karaoke Night - Free!](https://www.treetix.com/event/204741/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-03-30-967bb1f30fe0 | Exact original TreeTix event identity in approved SHOWS data |
| 53 | highwatermark | 204742 | 2027-04-06 | [Karaoke Night - Free!](https://www.treetix.com/event/204742/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-04-06-e5a28b57f3d3 | Exact original TreeTix event identity in approved SHOWS data |
| 54 | highwatermark | 204911 | 2027-04-08 | [Hear You Loud & Queer!](https://www.treetix.com/event/204911/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-04-08-d181a67dd184 | Exact original TreeTix event identity in approved SHOWS data |
| 55 | highwatermark | 204743 | 2027-04-13 | [Karaoke Night - Free!](https://www.treetix.com/event/204743/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-04-13-a2bd44aafd37 | Exact original TreeTix event identity in approved SHOWS data |
| 56 | highwatermark | 204744 | 2027-04-20 | [Karaoke Night - Free!](https://www.treetix.com/event/204744/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-04-20-666ac9a92b7e | Exact original TreeTix event identity in approved SHOWS data |
| 57 | highwatermark | 204745 | 2027-04-27 | [Karaoke Night - Free!](https://www.treetix.com/event/204745/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-04-27-49905e470be0 | Exact original TreeTix event identity in approved SHOWS data |
| 58 | peacock | 204828 | 2027-04-30 | [Night Journey Rewind Presents](https://www.treetix.com/event/204828/peacock) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 59 | highwatermark | 204746 | 2027-05-04 | [Karaoke Night - Free!](https://www.treetix.com/event/204746/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-05-04-81e03c10c567 | Exact original TreeTix event identity in approved SHOWS data |
| 60 | highwatermark | 204887 | 2027-05-11 | [Karaoke Night - Free!](https://www.treetix.com/event/204887/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-05-11-207193c53f61 | Exact original TreeTix event identity in approved SHOWS data |
| 61 | highwatermark | 204912 | 2027-05-13 | [Hear You Loud & Queer!](https://www.treetix.com/event/204912/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-05-13-7a37fe90b32f | Exact original TreeTix event identity in approved SHOWS data |
| 62 | highwatermark | 204888 | 2027-05-18 | [Karaoke Night - Free!](https://www.treetix.com/event/204888/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-05-18-03d3cde43975 | Exact original TreeTix event identity in approved SHOWS data |
| 63 | highwatermark | 204973 | 2027-05-24 | [Runner and Bobby](https://www.treetix.com/event/204973/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-05-24-8fa7e7fa9800 | Exact original TreeTix event identity in approved SHOWS data |
| 64 | highwatermark | 204889 | 2027-05-25 | [Karaoke Night - Free!](https://www.treetix.com/event/204889/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-05-25-652687f26533 | Exact original TreeTix event identity in approved SHOWS data |
| 65 | peacock | 204829 | 2027-05-28 | [Night Journey Rewind Presents](https://www.treetix.com/event/204829/peacock) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 66 | highwatermark | 204890 | 2027-06-01 | [Karaoke Night - Free!](https://www.treetix.com/event/204890/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-06-01-3f8b60d8d590 | Exact original TreeTix event identity in approved SHOWS data |
| 67 | highwatermark | 204891 | 2027-06-08 | [Karaoke Night - Free!](https://www.treetix.com/event/204891/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-06-08-4573f4d1e233 | Exact original TreeTix event identity in approved SHOWS data |
| 68 | highwatermark | 204913 | 2027-06-10 | [Hear You Loud & Queer!](https://www.treetix.com/event/204913/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-06-10-830fe87f850e | Exact original TreeTix event identity in approved SHOWS data |
| 69 | highwatermark | 204892 | 2027-06-15 | [Karaoke Night - Free!](https://www.treetix.com/event/204892/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-06-15-ffb02f4d8751 | Exact original TreeTix event identity in approved SHOWS data |
| 70 | highwatermark | 204893 | 2027-06-22 | [Karaoke Night - Free!](https://www.treetix.com/event/204893/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-06-22-9512c46aabed | Exact original TreeTix event identity in approved SHOWS data |
| 71 | peacock | 204830 | 2027-06-25 | [Night Journey Rewind Presents](https://www.treetix.com/event/204830/peacock) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 72 | highwatermark | 204894 | 2027-06-29 | [Karaoke Night - Free!](https://www.treetix.com/event/204894/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-06-29-9af2638fac33 | Exact original TreeTix event identity in approved SHOWS data |
| 73 | highwatermark | 204895 | 2027-07-06 | [Karaoke Night - Free!](https://www.treetix.com/event/204895/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-07-06-e58cf0047aaa | Exact original TreeTix event identity in approved SHOWS data |
| 74 | highwatermark | 204914 | 2027-07-08 | [Hear You Loud & Queer!](https://www.treetix.com/event/204914/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-07-08-2d263f4dc520 | Exact original TreeTix event identity in approved SHOWS data |
| 75 | highwatermark | 204896 | 2027-07-13 | [Karaoke Night - Free!](https://www.treetix.com/event/204896/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-07-13-ac3ddb68ac86 | Exact original TreeTix event identity in approved SHOWS data |
| 76 | highwatermark | 204897 | 2027-07-20 | [Karaoke Night - Free!](https://www.treetix.com/event/204897/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-07-20-f1b09e8e823f | Exact original TreeTix event identity in approved SHOWS data |
| 77 | highwatermark | 204898 | 2027-07-27 | [Karaoke Night - Free!](https://www.treetix.com/event/204898/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-07-27-6ed81a4db9fd | Exact original TreeTix event identity in approved SHOWS data |
| 78 | peacock | 204831 | 2027-07-30 | [Night Journey Rewind Presents](https://www.treetix.com/event/204831/peacock) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 79 | highwatermark | 204899 | 2027-08-03 | [Karaoke Night - Free!](https://www.treetix.com/event/204899/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-08-03-511216aead91 | Exact original TreeTix event identity in approved SHOWS data |
| 80 | highwatermark | 204900 | 2027-08-10 | [Karaoke Night - Free!](https://www.treetix.com/event/204900/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-08-10-61f3d5597d13 | Exact original TreeTix event identity in approved SHOWS data |
| 81 | highwatermark | 204915 | 2027-08-12 | [Hear You Loud & Queer!](https://www.treetix.com/event/204915/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-08-12-9e0bb19fc116 | Exact original TreeTix event identity in approved SHOWS data |
| 82 | highwatermark | 204901 | 2027-08-17 | [Karaoke Night - Free!](https://www.treetix.com/event/204901/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-08-17-5ce597a5f2cf | Exact original TreeTix event identity in approved SHOWS data |
| 83 | highwatermark | 204902 | 2027-08-24 | [Karaoke Night - Free!](https://www.treetix.com/event/204902/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-08-24-de6cd00d646d | Exact original TreeTix event identity in approved SHOWS data |
| 84 | peacock | 204832 | 2027-08-27 | [Night Journey Rewind Presents](https://www.treetix.com/event/204832/peacock) | Peacock Lounge · San Francisco, CA | outside-geography |  | Provider city/state is outside Portland, OR |
| 85 | highwatermark | 204903 | 2027-08-31 | [Karaoke Night - Free!](https://www.treetix.com/event/204903/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-08-31-72771b6a4fe5 | Exact original TreeTix event identity in approved SHOWS data |
| 86 | highwatermark | 204904 | 2027-09-07 | [Karaoke Night - Free!](https://www.treetix.com/event/204904/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-09-07-9a85c76b18bb | Exact original TreeTix event identity in approved SHOWS data |
| 87 | highwatermark | 204916 | 2027-09-09 | [Hear You Loud & Queer!](https://www.treetix.com/event/204916/highwatermark) | High Water Mark Lounge · Portland, OR | approved | auto-high-water-2027-09-09-931fa1d9020f | Exact original TreeTix event identity in approved SHOWS data |

## Next actions

1. Resolve connected-source unaccounted records and original-ID/date conflicts first, prioritizing near-term events.
2. Investigate additional Portland producer calendars and venues; source inclusion is an editorial/source decision, **not** a per-event genre filter.
3. Treat malformed IDs/dates, unverified venues, and possible duplicates as explicit holds; never assume a blank or inaccessible feed means zero shows.
4. Recheck cancellations and reschedules against original ticket pages. TreeTix does not provide a cancellation roster; disappearance alone never cancels an event.
5. Keep additions, source configuration, and any venue-map expansion under the normal owner-reviewed SHOWS PR and separate Portfolio sync.

