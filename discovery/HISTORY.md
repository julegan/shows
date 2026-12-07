# Historical discovery research and operational snapshots

**Archive:** The following notes preserve the earlier discovery guide, including dated probes, decisions, and implementation milestones. They are not current operating instructions. Source status, workflow behavior, priorities and policy may have changed. Consult [the current discovery guide](README.md), [source registry](sources.json), [venue registry](venues.json), [EDITORIAL.md](../EDITORIAL.md), and current Actions reports before acting.

## Discovering small Portland DIY venues, organizers and unusual markets

A separate read-only daily workflow, `Scout new Portland DIY organizers and unusual markets (review only)`, checks a bounded set of **curated original organizer pages, original maker/vendor appearance pages, and selective Portland event indexes** from `discovery/scene-scout-seeds.json`. This complements venue-specific automated event importers instead of broadening them into generic community calendars. It is especially useful for **zines, DIY prints, queer makers, gothic/occult/oddities art, record fairs, indie markets, holiday pop-ups and small emerging promoters**. The watchlist is intentionally biased toward independent culture; routine farmers markets and mass seasonal bazaars are not default targets.

The scout extracts *links*, not event claims. It compares discoveries against the approved SHOWS calendar, registered sources and past research leads. A venue or vendor linking to an unknown organizer becomes a **research lead**, not a publishable event. It does **not** crawl those outbound links, infer that all linked shows are in Portland, decide a flyer is current, interpret venue names from social handles, use unofficial Instagram APIs, or download/reuse imagery. Source failures are explicit. A vendor posting "I will be at this market" may reveal a promising source but is insufficient proof of date, time, room, event status or complete festival lineup.

Once enabled on main, every daily run creates an **Actions source-health report/artifact**. New unreviewed URLs are accumulated in `discovery/scene-scout-leads.json` and proposed in **one separate rolling bot-owned source-research PR**. Later runs retain candidates already in that open PR and update the same bot branch, never overwrite a human branch. After an owner merges a source-scout PR, its links are recorded so the same announcements don't create new PRs every day. Research reviewers should then verify primary organizer sources and, if useful, submit **separate importer/source-configuration PRs** with source-specific proof. Only after original year, time type, venue, location, current status, classification, duplication and artwork rights are checked may any event enter the canonical SHOWS editorial PR. The scout never changes `events.js`, and its PR is unrelated to Portfolio publishing until actual approved events are merged.

Seeded November/December 2026 opportunities include [Plus Plus Bizarre Bazaar](https://portlandartmuseum.org/event/plus-plus-media-market/), [NoPo Creatives](https://nopocreatives.com/), [PDX Moon Market](https://www.pdxmoonmarket.com/), [Portland Flea](https://www.pdxflea.com/), the [Portland Indie Book & Art Fair vendor network](https://www.portlandindie.com/2026), and [independent vendor appearance notices](https://www.woodlandshrine.com/2026-events-and-where-you-can-find-our-work). Different pages may refer to different years or places; this is **not** a confirmed 2026 event list. In particular, nationally touring oddities markets are frequently outside Oregon. The separate Instagram-first venue authorization investigation remains [issue #120](https://github.com/julegan/shows/issues/120).

## Mammoth Northwest — original promoter subset for missing Portland rooms (November 2026)

The owner-requested [Mammoth NW events](https://mammothnw.com/events/) page is a **regional promoter calendar**, not a physical venue and not a source of complete bookings for any single room. A bounded [live GitHub runner probe](https://github.com/julegan/shows/actions/runs/41767348790) observed 83 original event detail links, including 66 `/portland-oregon/` event links (39 Hawthorne Theatre main, 20 Roseland, 4 Hawthorne Theatre Lounge, 2 High Limit Room, 1 Wonder). The main-stage feeds are already connected; collecting them twice from Mammoth adds little and risks reworded duplicate listings.

A second [read-only live adapter verification](https://github.com/julegan/shows/actions/runs/41767633123) validated **all six exact-room original detail pages** for **Hawthorne Theatre Lounge (four) and High Limit Room (two)**: year, weekday, showtime label, independently printed full date/time, room name, original permalink and local Pacific offset. This is why the narrowly scoped `mammoth-original-promoter` adapter is enabled in `discovery/sources.json`.

The importer checks each matching original detail page and stages source-backed candidates through the canonical **review-only** refresh. It never uses the Doors clock as the show start, guesses missing years/styles, mistakes Hawthorne Lounge for the Theatre, imports Seattle/Eugene or adds Roseland/main-Hawthorne duplicates. It holds visibly contradictory or canceled/rescheduled pages. Original images remain source-attributed with `usageApproved:null`. Only reviewed canonical data may reach the separately reviewed Portfolio sync.

**Coverage caveat:** Two verified High Limit Room promoter events do not replace its missing complete Afton/venue feed. Four Hawthorne Lounge promoter shows do not guarantee that all lounge dates have been found. These venue-level source gaps remain tracked separately and must not be marked fully covered based on promoter observations.

Use **Actions → Probe original Mammoth Northwest calendar (read-only)** for on-demand source health testing if the promoter changes its HTML, and inspect its daily refresh source-hold report for regressions.

## Source-backed changes to already approved shows

The existing collector compares future approved listings with **uniquely matching, event-specific original URLs** fetched from the venue/promoter again. If the original page now explicitly indicates cancellation, rescheduling, a changed date, a changed venue or a different **listed** show time, the action now writes a dedicated `discovery/published-change-review.md` evidence report and proposes or refreshes the **one rolling SHOWS review PR**, **even when no new events or flyer art were discovered**.

This is a targeted editorial alert, *not* permission to delete, move or republish an event. The report links back to the official event source for a reviewer to check and then correct an existing record separately. A missing record in a short venue feed is **never** automatically treated as a cancellation. Reused/shared URLs, duplicate source identities and inconsistent time semantics remain ambiguous; time values marked Doors are not silently compared to show clocks.

Every successful daily source scan also saves the status report in its downloadable review artifact and includes a short status snapshot in the Actions run summary. If there are no actionable original-source changes and no event data changes, it does not create needless status-only PRs. A source failure remains visible as a source-health failure, never proof of canceled events.


## Turn! Turn! Turn! — official OpenDate calendar research

The [official venue entertainment page](https://turnturnturnpdx.com/entertainment/) embeds its original [OpenDate show roster](https://app.opendate.io/v/turn-turn-turn-3116?layout=iframe). Read-only GitHub runner probe [40170844776](https://github.com/julegan/shows/actions/runs/40170844776) confirmed HTTPS access to the official venue and provider, event-specific ticketing URLs, separately labeled **doors** and **show** times, original per-event images, and source event schema. This provider is referenced from the actual venue site, not an unverified listing aggregator.

The adapter must additionally validate every detail page's unique event URL, published date, title, venue name, 8 NE Killingsworth location, and `EventScheduled` status before proposing candidates. Published showtime is used only when explicitly labeled `Show:`, normalized in the Portland Pacific timezone across daylight saving changes. Images remain source-attributed external references with `usageApproved:null`, not a blanket copyright license. Event category/genre is not guessed from band names or venue reputation; primary descriptive evidence is required. Multiple performances on one venue date remain distinct when their ticket URLs and start times differ.

**Activated:** The official event-detail importer is now `pilot-enabled` following the [successful live GitHub Actions probe](https://github.com/julegan/shows/actions/runs/40171261702): 22 event-specific records verified; 16 new candidate events with official artwork; five already represented and one held by reconciliation. Its output still requires a separate human-reviewed discovery PR. Every candidate remains editorial review-only; SHOWS must not auto-publish. This importer does not resolve the separately blocked Coffin Club VenuePilot credential or High Limit Afton feed.

## Kenton Club — verified first-party roster (October 2026)

Kenton Club's [official show calendar](https://www.kentonclub.com/) was reachable from GitHub Actions in [live probe 40170404712](https://github.com/julegan/shows/actions/runs/40170404712). It returned **12** date-confirmed upcoming roster entries, of which **10** were candidates not already represented in SHOWS. The daily collector now includes this venue as `pilot-enabled` / `active-adapter`.

The source generally omits confirmed showtimes, explicit years and event-specific permalinks. Its importer requires a uniquely matching future weekday/date within 120 days and stores a **date-only** event with an explicitly labeled midnight sorting anchor. It never invents showtimes, genres or artwork. The official shared roster URL is displayed as attribution but is never treated as event-specific cancellation evidence. Markets take precedence over broad music-show classification. Every proposed bill requires editorial verification before merge.

If the source removes its official heading, changes its roster layout or blocks the runner, collection must hold or fail visibly rather than guessing.

## Keep the single discovery review current

The combined SHOWS action runs daily and after discovery importer/source/workflow changes merge to `main`. It collects source records, images, venue coverage, discrepancies and research leads every time. Reports are uploaded as artifacts even if there are no new proposals.

A source-confirmed change to `events.js` creates **one rolling canonical editorial PR**. While that PR is open, a subsequent refresh updates the same bot-owned review branch with the **latest findings** rather than silently discarding new candidates or opening a competing PR. If the event dataset is unchanged since the prior proposal, the open PR is left alone and the latest health reports remain available in the action artifacts.

The bot only updates a branch matching its generated review-branch naming convention and only when that branch is bot-authored and changes expected data/report files. It uses a force-with-lease guard to reject concurrent branch changes. It never writes directly to `main`, automatically merges, alters existing approved events without editorial review, or publishes to Portfolio.

Once the canonical proposal is merged, Portfolio checks the approved `main` snapshot every two hours and opens or refreshes **one rolling publication PR**. A human still merges that publishing PR to deploy via Cloudflare. GitHub schedules are best-effort rather than instantaneous cross-repository triggers.

## Changes to already-published event listings

The daily combined workflow also performs a **non-destructive discrepancy review** using live source records from the same venue discovery run. It compares previously approved future events only when the official event-specific HTTPS permalink occurs **exactly once** in both the approved dataset and the current observed source rows.

- Date changes, venue moves, and newly listed performance-time changes (only when the old and new time semantics are both `listed`) are flagged for review.
- If an original source explicitly reports that a matching event is canceled, postponed or rescheduled, it is flagged. The collector **does not** automatically change, hide, delete, mark canceled, or reschedule any approved record.
- A venue's missing entry is **never** treated as a cancellation: calendars may paginate incompletely or temporarily omit shows. Shared homepages and reused event URLs are not considered unique event identifiers.
- Potential changes appear near the top of `discovery/latest-review.md` and the GitHub Action Summary. If there are no new events or artwork, the evidence remains in the workflow's uploaded report artifact, without generating an empty data PR.

This is an initial safety-oriented observation layer, **not** a complete recurring revalidation or cancellation-alert service. Detailed official source confirmation and editorial approval remain mandatory.


## Review quality and source-health reporting

Each combined refresh now places a concise **Source health (this run)** table before its detailed candidate listings. The table distinguishes checked, empty and failed sources; lists their examined items, new events, music/unclassified records, source artwork, holds and skips. It does not equate successful fetching with complete venue coverage.

The classification section highlights titles requiring human confirmation instead of inferring a concert or genre from the venue alone. A separate source-connection list identifies `adapter-needed` and `source-blocked` venues. Full candidate/hold evidence remains in `discovery/latest-review.md` and the 30-day Actions artifact, while the workflow Summary prints only the concise beginning. When a run has no event-data changes, its health report is still uploaded as an artifact; no empty PR is created.

**Important:** The `source health` table is a per-run observation, not a persistent historical uptime tracker or a guarantee that listings have not moved/canceled. Future monitoring should compare consecutive runs and flag vanished or changed approved events without automatically deleting them.


# SHOWS coordinated discovery and artwork reviews

**Current workflow (October 2026):** Discovery and original music artwork collection run together in one daily, review-only GitHub Action. The earlier separate artwork action is retained **only for manual targeted backfills**.

## Daily update cycle

1. **At 16:17 UTC daily (best effort)**, `.github/workflows/discover.yml` checks for another open discovery/artwork/refresh PR. It pauses rather than generating an overlapping proposal while the previous one is awaiting approval.
2. **Discover new venue events** from existing verified first-party venue and promoter adapters. Dates from the current Portland day through **400 calendar days ahead** are eligible; next-year dates are not artificially capped at December. This is a collection *window*, not a claim that venues have announced that many months.
3. **Collect original event artwork** from eligible official event-specific pages against the freshly discovered dataset. Scheduled runs rotate through up to 35 missing-image music entries; the manual `artwork_batch` input selects an exact zero-based group.
4. **Validate and report** source holds/errors, missing artwork, priority venue coverage and future counts **by month**, including empty months. Both source and artwork reports are saved as downloadable Actions artifacts even if no new data is proposed.
5. **Open one combined canonical PR** when new events or artwork exist. Human review of event identity, venue, times, classification, provenance and image use is mandatory. The workflow never commits to `main`.
6. **Sync only approved SHOWS data** to `julegan/portfolio` through the separate scheduled, review-only portfolio sync. A second merge and successful Cloudflare deployment are required before the live calendar changes.

## Setup and operational constraints

Both repositories require GitHub Actions permission to **create pull requests**. The workflows do not auto-approve or auto-merge. Once this infrastructure PR merges, run **Actions → Refresh SHOWS listings and original artwork (review-only) → Run workflow** and inspect its report and proposed PR. Resolve pending automated PRs to permit future cycles. GitHub cron and Cloudflare deployment are not real-time guarantees.

Prioritize Black Water, High Water Mark, Twilight, Coffin Club, Star Theater, Dante's, Roseland, Wonder, Hawthorne, High Limit and adjacent underground promoters. **No Fun stays paused** as a secondary daily source. Coffin Club and High Limit remain adapter-needed; High Water Mark's direct site remains blocked and must not be bypassed. Missing official flyers remain neutral placeholders; never synthesize event poster imagery. Honor source attribution and image rights.

**Still unresolved:** Source-side cancellations, reschedules and updates to previously approved entries are not tracked by this append-only collector. Artwork and new-event intake are automated; ongoing event validity will need a separate reconciliation workflow. Public source calendars often publish only a few months ahead, so an empty summer 2027 does not mean the 400-day importer failed.

## Historical October 17 pilot probe (for reference)

The October 17, 2026 trial reached the No Fun public Squarespace JSON presentation from a GitHub Actions runner. It returned **71 event collection items**. A conservative first pass surfaced 17 date/lineup candidates, many of which were newer than the existing December 13 snapshot; an additional source hold now suppresses the November 13 and November 21 conflicting-date candidates. The final count will vary as the venue schedule changes. Test data includes correctly normalized January 2027 shows, and the full existing test suite passed on the resulting proposed calendar.

These are **candidates**, not 17 (or 15) approved new music listings; the review PR is still the mandatory editorial gate. Some other records were excluded as trivia/karaoke, duplicates or ambiguous items. The public JSON feed worked in that one test, but remains a presentation-format endpoint rather than a guaranteed supported API. Detect 403s, empty or changed schemas, or changed rights/access conditions; do not silently treat them as complete event coverage.


## Priority source assessment — October 17, 2026

| Order | Priority source | Official link | Access / integration note |
| --- | --- | --- | --- |
| 1 | Twilight Cafe and Bar | https://www.twilightcafeandbar.com/calendar/ | Venue HTML calendar and `/event/{id}/...` detail pages are accessible to GitHub Actions; adapter still requires extraction and validation. |
| 2 | Black Water | https://bar.blackwaterpdx.com/ | GitHub Actions received 403 Forbidden during the access check. Honor the restriction; locate permissioned primary promoter, ticketing, or venue-supplied sources. Current official location: 5115 NE Sandy Blvd. |
| 3 | High Water Mark Lounge | https://www.highwatermarklounge.com/ | Primary venue event listing is publicly viewable; event time and year extraction still need testing. Some dates also appear on Soundcontrol PDX. |
| 4 | Soundcontrol PDX | https://www.soundcontrolpdx.com/ | Independent promoter listing covering multiple venues (not itself a physical venue). Record venue per bill, and deduplicate against High Water Mark, Twilight, and Star Theater. |
| 5 | Star Theater | https://www.startheaterportland.com/event/ | Official `/tm-event/...` pages accessible to GitHub Actions, with dates and show/door distinctions. Handle event pages with outdated recurring dates cautiously. |
| Secondary | No Fun | https://www.nofunportland.com/events | Existing machine-readable source remains active in discovery pilot only; it is not an editorial priority. |

**Important distinction:** Source registry ranking changes what we research first. Twilight and Star Theater now generate time-bearing review candidates from their official pages; Soundcontrol stages multi-venue lineups, and only promotes a record if its linked ticket page supplies an explicit AM/PM performance time and agrees on date and venue. The protected Black Water and High Water Mark websites are not bypassed. Do not turn on a source just because an HTML page is reachable.

## Source adapter implementation — October 17, 2026

| Source | Data acquisition | Result | Limit |
| --- | --- | --- | --- |
| Twilight Cafe and Bar | Official calendar event permalinks, fetched event JSON-LD | Enabled: full event date/time and venue, cancellation/move holds | Event details are fetched conservatively once daily; published time still receives editorial review |
| Star Theater | Official dated `tw-section` event list | Enabled: dated show cards and performance time | A stale event page or conflicting series remains for review; no weekly recurring dates invented |
| Soundcontrol PDX | Promoter's public roster, including year in official flyer filename; optional linked TreeTix detail | Enabled: verified date and venue; time-bearing proposals only when ticket page publishes explicit AM/PM time | Some ticket pages return 403 or publish “Show 8:30” without AM/PM; date-only listings are held, not silently timed |
| High Water Mark | Promoter coverage through Soundcontrol | Partial: High Water Mark shows can be found through Soundcontrol with their original event URL | Venue site itself returned HTTP 403 to GitHub and is not bypassed |
| Black Water | Awaiting authorized primary promoter or venue data | Not enabled | Official site returned HTTP 403 from GitHub and is not bypassed |
| No Fun | Existing Squarespace JSON presentation | Enabled only as a secondary technical source | Not the editorial priority; future review can disable it if its volume crowds preferred venues |

**Live review-branch proof:** The integrated GitHub Actions probe examined **42 Twilight, 46 Star, 6 Soundcontrol, and 71 No Fun source records**, produced **46 proposed new listings** after editorial-category filtering (**7 Twilight, 24 Star Theater, 15 secondary No Fun**), with **71 held/review records** including Soundcontrol date-only leads. The proposed 228-occurrence calendar passed the full regression suite. Counts depend on the real source content and may differ on the next run. This test did not publish events. Counts and source status can change from run to run.

All adapters produce source-linked proposals, not an automatic public calendar update. SOURCE venue and time discrepancies are held. Approved candidates must still pass human PR review and the portfolio's separate snapshot-sync approval. The default scheduled workflow will begin using these adapters only after this implementation is approved and merged; existing open automation PRs may need reconciliation first.


## Roseland and Hawthorne official calendars — October 21, 2026

Official Roseland and Hawthorne event detail pages use first-party `/event/<slug>/<venue>/portland-oregon/` URLs. The review-only importer requires a visible full date with a year, showtime, and exact venue identity. It holds moved/postponed listings, VIP-only upgrades, contradictory times and room mismatches (Hawthorne Lounge is separate). The importer never guesses a year or ignores site access restrictions. It only links original event artwork with source and permission-review metadata.

**GitHub runner live verification:** [workflow run 39723996416](https://github.com/julegan/shows/actions/runs/39723996416) inspected 34 Roseland and 48 Hawthorne first-party event links, verified eight Roseland details and seven Hawthorne details, and correctly excluded a Hawthorne VIP upgrade. This supports enabling both review-only adapters. It is not a guarantee that every event or page will remain available or that every venue date is already present in SHOWS.

Use **Actions → Probe official Roseland and Hawthorne calendars (review-only) → Run workflow** to check current source health. Live external source fetches are intentionally not included in every pull-request CI run, to avoid unrelated edits failing because a venue site is temporarily offline. The daily discovery workflow continues to record source-specific failures and propose source-linked candidates through editorial review.


## Dante's official primary-event importer — October 21, 2026

Dante's official homepage links individual `/tm-event/<slug>/` show details. The dedicated adapter uses only first-party HTTPS event URLs and requires an explicit event title, venue name, full date and **Show:** time. It checks the Pacific timezone abbreviation against the date, holds moved/cancelled shows, rejects add-on upgrades and never infers unsupported end times, prices, genres, or door times.

A [live GitHub runner verification](https://github.com/julegan/shows/actions/runs/39724940711) found **50** first-party event links and verified exact dates and showtimes from **12 of 12** sampled detail pages. The initial check also revealed site-name suffixes on some event titles; the adapter strips these now. Dante's is enabled for **review-only** daily discovery following that verification. No new records from this adapter reach the public website without a separate reviewed SHOWS PR and Portfolio sync.

Use **Actions → Probe official Dante's event calendar (review-only)** to run a manual live source-health test. Ordinary PR checks run deterministic fixtures; external site uptime is not a CI gate on unrelated code changes.

**Outstanding top priorities:** Coffin Club (source/ticket provider connection), Wonder Ballroom (official page omits explicit years for some date displays; find authoritative date-year evidence), High Limit Room (embedded schedule/ticketing provider), and High Water Mark (authorized promoter detail coverage). Do not mark these adapters operational until tested.


## Wonder Ballroom — verified official year + showtime adapter (October 21, 2026)

The Wonder Ballroom venue listing is public at https://wonderballroom.com/events/. Its visible cards often display only month/day, but its **event-specific official page title publishes the year**. The new adapter only trusts first-party event URL patterns and requires the year-bearing title to agree with the independently visible weekday/month/day and a clearly marked `Show:` time. It never treats `Doors:` as showtime or guesses the year based on today's date. Moved/canceled/postponed events are held, not imported. Existing event-specific promo-image URLs retain source provenance and permissions review.

A live [GitHub Actions runner probe](https://github.com/julegan/shows/actions/runs/39726379458) found **36 official event links**; of the 12 pages checked, **10 had verified showtimes** and **2 were held for missing year information**. Both were held rather than guessed. The importer is now enabled for **review-only** proposals; publication still requires an approved SHOWS PR and a separate Portfolio sync PR.

Wonder sometimes schedules two distinct performances by the same artist on the same date. A narrowly limited reconciliation change preserves two **Wonder-sourced, separately ticketed URLs with explicitly different showtimes** while continuing to hold same-date/venue collisions from all other sources for human review. Exact duplicates are still skipped.

Run **Actions → Probe official Wonder Ballroom calendar (review-only)** manually for external source-health verification. Do not require live venue uptime for every unrelated pull request.

Coffin Club, High Limit Room and direct High Water Mark still need additional verified source coverage.

## Coffin Club / High Limit source audit — October 21, 2026

A live GitHub runner checked both official public venue sites. Coffin Club embeds VenuePilot's public events widget (account 3434). VenuePilot also provides a documented read-only event-data GraphQL API, but requires a **separately issued integration app ID**. SHOWS now includes a conservative, tested provider adapter and manual GitHub Actions health probe; Coffin stays **adapter-needed and disabled** until authorized credentials are supplied and a real probe passes. Do not use the public widget settings in place of an integration credential.

High Limit Room embeds an Afton Tickets checkout widget. The initial public HTML does not expose verified dated event cards, and no authorized event-feed API has been established. Do not mark the source complete or invent timings from third-party resale sites. Seek a supported export/feed from the venue or ticket provider.

See [provider feed readiness](provider-feed-readiness.md) for exact provider source evidence, security requirements, what has been implemented, and the activation sequence. Both venues remain in the owner's high-priority queue. No event records were added by this work.


## Crystal Ballroom and Revolution Hall — new core venue coverage

Added to the owner's explicit music discovery priority after the original top ten. Both venues were already in the venue directory but had **no dedicated discovery sources**, so being listed did not mean their event calendars were collected.

- **Crystal Ballroom:** The [McMenamins official music/events calendar](https://www.mcmenamins.com/to-do/live-music-events) supplies venue-specific event detail links with year, location, ticket and showtime evidence. McMenamins also hosts Lola's Room, Ringlers Pub, other Portland venues and out-of-town events. A parser must verify `Crystal Ballroom` at the **event-detail** level; do not attribute other rooms or locations to Crystal Ballroom.
- **Revolution Hall:** The [official venue calendar](https://www.revolutionhall.com/) mixes main hall, Show Bar and occasional other performance locations. Identify the room from each event entry; do not publish Show Bar or offsite events as Revolution Hall. Moved/postponed/canceled events need explicit review.
- A read-only source-shape probe at `scripts/probe-crystal-revolution.js` checks the publicly accessible HTML and reports official event-link coverage without modifying any calendar records. These sources remain `adapter-needed` until a source-specific adapter passes live review and regression tests.

No event or Portfolio publication occurs from this change. Continue approving source-linked event intake via SHOWS discovery PRs and a separate Portfolio sync.

### Live source audit results (GitHub Actions, October 21, 2026)

[Read-only probe run 39730461140](https://github.com/julegan/shows/actions/runs/39730461140) inspected the official sites without bypassing access controls or publishing events:

- **Revolution Hall:** The official HTML exposed 33 Etix ticket links. Ticket URL paths distinguish `portland-revolution-hall` from `portland-show-bar-at-revolution-hall`. The next connector must cross-check an event's full date and explicit showtime on the original venue listing or official ticket detail, and hold off-site or rescheduled listings. **Not yet active.**
- **Crystal Ballroom:** The generic McMenamins music calendar initially exposed nine McMenamins `/events/...` links; many were for other properties. The unverified `/crystal-ballroom/music-events/` URL returned HTTP 404. Find a working property-filtered listing/pagination scheme or trusted event-specific primary links, then independently verify exact venue, year and showtime from individual event detail pages. **Not yet active.**

To recheck current source health without changing event records, use **Actions → Probe Crystal Ballroom and Revolution Hall sources (review-only)**. Live external checks are not required for every unrelated PR.


## Revolution Hall and Show Bar — independently verified music-event sources

The [Revolution Hall official shows listing](https://www.revolutionhall.com/) contains a room-labeled event feed. SHOWS now reads venue-authored HTML with explicit source **room identifiers** (Revolution Hall main stage `16897`, Show Bar `21322`), full dated performance times, original Etix ticket links, and per-event source-linked artwork.

**GitHub Actions live verification:** [run 39731980080](https://github.com/julegan/shows/actions/runs/39731980080) identified 30 official event cards, **29 validated** (19 Revolution Hall and 10 Show Bar) and **one held** because the title announced a reschedule. The first public display cards used `Today` or `Tomorrow`; these are only accepted when the card itself provides an exact UTC doors timestamp that agrees with its explicitly labeled local doors time, avoiding assumptions about the current date. Dated cards must also pass weekday/year/calendar checks. No guessed showtimes.

This enables review-only proposals for both rooms, with **separate venue records and names**. Off-site venues, unknown room ids, bad ticket URLs, timing conflicts, cancellations/reschedules and unrelated ticket add-ons are held or excluded. We never relabel Show Bar bills as Revolution Hall performances. We retain the organizer's original artwork URL, with explicit source credit and `usageApproved: null` until rights are reviewed.

The collection does not auto-publish events; candidates enter a SHOWS discovery review PR, and Portfolio requires a separately approved sync. Use **Actions → Probe official Revolution Hall and Show Bar events (review-only)** for an opt-in source health check; ordinary PR CI stays deterministic.

Crystal Ballroom still requires accurate McMenamins property filtering and a verified original showtime source before it can be enabled.


## Crystal Ballroom — dedicated, venue-specific original archive (October 21, 2026)

The independent [Crystal Ballroom calendar](https://www.crystalballroompdx.com/events/) is a better source than the general McMenamins events listing, which mixes Ringlers, Lola's Room, Edgefield, Crystal Hotel and other properties. The dedicated site exposes paginated `/events/page/N/` archives and original `/events/<id>-<slug>/` event pages.

**Read-only GitHub Actions verification:** [run 39733648322](https://github.com/julegan/shows/actions/runs/39733648322) crawled the first-party archive and inspected **56 distinct original event pages**. **55 had verified Pacific dates, times and venue-specific event metadata**, with **one held** due to a room/move conflict. Archive pagination is bounded and detected: if pages extend beyond 12, stop with a coverage error rather than quietly truncating an advertised calendar.

The importer rejects third-party event URLs and mismatched canonical links; requires original event-specific `Crystal Ballroom` metadata and a matching schema.org `Event` record with a full dated `startDate` and the correct Pacific DST offset; holds location-conflicting, canceled, postponed, rescheduled and moved listings. Event-specific flyer references retain the original page as source and `usageApproved: null`. It does not assume shows at Lola's Room, Ringlers, Aladdin Theater or other McMenamins properties are Crystal Ballroom events.

The active adapter **proposes review candidates only**. Dates beyond the 92-day rolling intake window will remain source-visible but are not proposed until they enter the window. Records are not published automatically; owner approval is still required on the discovery PR and, separately, on the Portfolio sync. Run **Actions → Probe official Crystal Ballroom events (review-only)** manually to check continued site compatibility. CI uses deterministic fixture tests rather than requiring the external venue website to work on every code PR.

Source coverage should be revisited if the dedicated site changes, or if McMenamins begins labeling an alternate stage on a Crystal-hosted ticket listing.


## Mississippi Studios, Polaris Hall, and Holocene — new verified sources (October 22, 2026)

**Mississippi Studios + Polaris Hall** share [one official venue calendar](https://mississippistudios.com/calendar), but the venues are tracked separately using original room IDs (Mississippi `16896`, Polaris `16900`) and room-specific Etix ticket permalinks. [Read-only live validation](https://github.com/julegan/shows/actions/runs/39886101608) examined 30 original cards: **29 verified** (17 Mississippi Studios, 12 Polaris Hall), with one venue-ID mismatch held. The importer verifies the full weekday/year/date, explicitly labeled `Show:` time, doors-before-show, ticket identity, and original flyer attribution. Verified early and late shows with independently ticketed URLs may coexist; unrelated date collisions remain held.

**Holocene** publishes [original event pages](https://www.holocene.org/events/) with schema.org `Event` data. [Read-only live verification](https://github.com/julegan/shows/actions/runs/39886605096) inspected 49 original event pages; **43 had source-published dates, Pacific time offsets and a confirmed Holocene venue**, while six had another or ambiguous location and were held. A Holocene source-published start time may indicate **doors**, not verified performance start. Keep that distinction explicit in proposed records and verify times during editorial review. Festival/venue moves, cancellations and non-Holocene stages cannot be silently attributed to Holocene.

Both verified sources are marked `pilot-enabled`, and both send candidates into the daily **review-only** discovery workflow. Event-specific promo-image references remain attributed to the original official page with `usageApproved: null`, pending permission and editorial review. No direct website or Portfolio publishing occurs. A manual **Probe official Mississippi, Polaris and Holocene source health** GitHub Actions workflow can recheck the original sites; ordinary CI remains offline-fixture-based.

**Still not operational:** Coffin Club needs authorized VenuePilot public API access, High Limit Room needs an authorized Afton event feed, and High Water Mark still relies on Soundcontrol coverage. Smaller underground venues/promoters remain priority backlog items rather than falsely enabled sources.
