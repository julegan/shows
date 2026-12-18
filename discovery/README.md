# SHOWS discovery operations

This guide describes the current operating process, not the historical implementation record. Read [PRODUCT.md](../PRODUCT.md), [ARCHITECTURE.md](../ARCHITECTURE.md), [ROADMAP.md](../ROADMAP.md) and [EDITORIAL.md](../EDITORIAL.md) for product direction, target architecture, priorities and policy.

## Sources of truth

| Item | Where to look |
| --- | --- |
| Venue identity, eligibility and editorial priorities | [venues.json](venues.json) |
| Source integration status and adapter configuration | [sources.json](sources.json) |
| Authorized append-only trust exceptions | [trusted-sources.json](trusted-sources.json) and [validation code](../scripts/trusted-publication.js) |
| Current run results | [GitHub Actions](https://github.com/julegan/shows/actions): Summary and retained artifacts |
| Approved event snapshot | [events.js](../events.js) plus [program.js](../program.js) and [listing-tags.js](../listing-tags.js) for the prepared browser records |
| Leads and investigations | [scene-scout-leads.json](scene-scout-leads.json), [scene-source-backlog.json](scene-source-backlog.json), and [open issues](https://github.com/julegan/shows/issues) |
| Dated source tests, evidence and prior procedures | [HISTORY.md](HISTORY.md), [provider-feed-readiness.md](provider-feed-readiness.md), [scene-sources.md](scene-sources.md) |

Historical notes are useful evidence, not authority on whether a source is connected today. Check the current registry, adapter, and latest run before repeating a probe or quoting a coverage count.

## Daily refresh and publication

1. [Refresh SHOWS listings and flyers](../.github/workflows/discover.yml) runs daily at 16:17 UTC (GitHub scheduling is best effort), and on configured triggers. It collects supported sources, validates identities and dates, collects original artwork, and produces coverage, classification, discrepancy and health reports.
2. The narrow trusted-original lane may commit qualifying new event records to canonical main, subject to the enabled policy, source restrictions, per-run and date bounds, independent verification, tests and safe push. It never automatically changes or removes previously approved events, accepts unverified metadata or publishes pending-rights artwork. Do not extend this lane without owner approval.
3. Remaining verified proposals and eligible evidence-backed corrections go into one rolling canonical review PR. Subsequent refreshes can update that bot-owned branch within its safeguards. Reports are retained even when there is no data change; no empty PR is needed. Failed trust checks or pushes fall back to review.
4. [Portfolio sync](https://github.com/julegan/portfolio/blob/main/.github/workflows/sync-shows.yml) runs every two hours at minute 47. It independently checks trusted append-only data changes; otherwise it proposes or refreshes the rolling publication PR. Cloudflare deploys portfolio main. UI, prepared classification code and configuration changes are separate, coordinated releases.
5. Review code, new sources, policy changes, corrections and removals through owner-approved PRs. Never bypass an approval gate, force main or merge on behalf of the owner.


### Standalone beta publication

When Julie enables production deployment, the standalone Worker publishes the approved canonical app and event snapshot from main. The workflow checks the currently served publication and verifies deployed bytes after publication. Scheduled runs catch the existing independently verified trusted append lane. Discovery proposals, cancellations, edits and source trust changes stay under their current review requirements. Keep Portfolio sync active until verified cutover and rollback observation are complete. See the [release and rollback checklist](../RELEASE-BETA.md).

## Coverage and classification

Collect every eligible future dated event from supported sources within configured geographic and date boundaries. Use the approved event identity and original category, keep unknowns visible, and distinguish show, doors and listed times. Do not generate future recurrence from a generic schedule. See [EDITORIAL.md](../EDITORIAL.md) for evidence and exclusions.

The daily workflow runs `scripts/report-tag-coverage.js` and retains `discovery/tag-coverage.md` in its artifact. Use the prepared, eligible records and both overlapping queues: missing specific interests and confirmed music missing genre. Research earliest upcoming bills and under-tagged venues first, then continue across the full horizon. Report counts by venue and date window; keep proposed changes distinct from merged and live changes.

### Structured artist evidence pilot

Twilight's original event JSON-LD is the first adapter to retain explicitly typed musical performers and their HTTPS identity links. Ingestion can reuse an existing artist record in `listing-tags.js` only when both the normalized performer name and a reviewed identity URL match exactly and uniquely. Name-only and unmatched performers remain research candidates; the structured roster is not proof of full lineup coverage. Explicit nonmusic formats retain precedence. The pilot does not modify approved event records, expand trusted publication, or require an external artist API. Inspect real source metadata availability before extending to additional adapters; fixtures prove behavior, not live match yield.

The first measured discovery run ([48233009921](https://github.com/julegan/shows/actions/runs/48233009921)) observed 15 valid Twilight events, including 13 known music events with structured performers, but zero matches among 13 performer records. The discovery review now reports the per-performer match failure reason, original event link, normalized eligible identity links, and separate registry name/URL candidate counts before reconciliation. Inspect the `latest-review.md` artifact even when there are no new events. A missing identity link may coexist with a registry gap; a known name or known link alone does not qualify for reuse. Use the diagnostics to prioritize verified identity research, not to weaken matching or automatically assign genres. No new fetches, credentials, publication authority, or source trust are introduced.

The second measured run ([48234803406](https://github.com/julegan/shows/actions/runs/48234803406)) established that all 13 structured performer fields repeat the full event title and have no identity URLs. The shared `scripts/lineup-candidates.js` parser now extracts review-only artist candidates from explicit `with` / `w/` and comma-separated bills when an otherwise known-music event has exactly one linkless performer field identical to its title. It preserves artist-internal ampersands, removes narrowly recognized release/reunion annotations and generic guest placeholders, and leaves ambiguous or themed programs for review. The discovery artifact lists candidate names and registry name-match counts, including already-published events, so a known name becomes a targeted identity-research lead rather than an automatic genre claim. Fixtures cover all 13 observed titles (9 candidate-bearing fields, 29 candidate observations, 4 manual-review fields). These are parser fixture counts, not a claim that all names are accurate or a complete roster. No raw performer fields, approved events, source trust, or classification matching requirements change. Other adapters can reuse the parser after their original billing formats are inspected.

Prior approved TreeTix performer cards supply artist-specific Bandcamp links and genre terms. The discovery report now cross-references those records against extracted Twilight names as research leads only; a matching name across two bills does not establish identity. The existing performer-tag collector covers both the highwatermark and soundcontrol producer calendars at the verified High Water Mark Lounge venue. The ticket page must still confirm the date, venue, bill, and individual artist card before a proposed event edit is created. No additional provider, credential, or trust lane is introduced. The Soundcontrol extension requires live observation to establish whether those pages expose useful cards.

## Source health, investigation and recovery

The per-run source-health summary distinguishes checked, empty, failed and held results; it is not a persistent uptime history or proof of coverage. Inspect counts, date horizon and source-specific holds. Treat unexplained zeros, schema changes, redirects, access errors and source disappearance as investigation work, not as cancellations or proof that a venue has no shows.

When all event details from a source are held, Atlantis and Wonder retain the individual hold rows and examined count but still report FAILED; this is not an empty roster or proof of cancellation. Coffin's event-specific public page checks distinguish transport/HTTP failures, missing or ambiguous evidence controls, and individual title/date/timezone/clock/room/permalink/status conflicts without exposing credentials. Atlantis permits a bounded set of explicit calendar-provider menu labels only after the known Add to Calendar control, and records a short single-line public date/clock context when the parser still cannot verify the clock. No-link holds retain separately validated API-derived local dates for chronological review, without claiming independent public-page corroboration. When VenuePilot's calendar button is absent from the raw HTML, the Coffin adapter accepts only the event-specific public hero with matching title, explicit date/weekday, labeled clock(s), verified Portland room/address and exact active breadcrumb URL; the API must confirm Pacific timezone and non-canceled status. Contradictory legacy calendar controls remain holds. Wonder may use the explicit month/year and same-month dated event permalink from the original calendar if the detail title lacks a year, provided its detail weekday/date and showtime agree; conflicting date evidence is held. Inspect the specific hold rows and do not relax admission criteria to make a count look healthy.

Use the current adapter and deterministic tests first; run the relevant read-only probe from Actions when live evidence is needed. Compare source rosters, review conflicting dates or venues, and use authorized alternative original pages when appropriate. Preserve source URLs, check dates, stable venue/event IDs and known limitations. Explicitly verified cancellations or moves require reviewed corrections; absence alone cannot establish either.

New scene leads are collected through the read-only scout and rolling research PR. A lead is not an approved event or activated source. Verify scope, venue/publisher identity, original event-specific evidence, permissions and tests before connecting an adapter. Social-first coverage remains a research area ([#120](https://github.com/julegan/shows/issues/120)); never bypass restrictions. Persistent source health, migration and retirement tracking are target capabilities, described in [ARCHITECTURE.md](../ARCHITECTURE.md), not guarantees of today's system.

## Artwork and troubleshooting

See [ARTWORK.md](../ARTWORK.md) for original image evidence, usage and manual backfills. Check the run artifact for full reports before making changes. If the problem is a specific source, link the run and evidence in its existing issue or create a focused issue. Keep diagnostic workflows while they are needed; remove them only after confirming no active dependencies.

Historical notes remain available in [HISTORY.md](HISTORY.md). Do not treat their dated observations, older source states or superseded publishing procedures as current instructions.

## Operational outcomes

The refresh workflow records `shows-discovery-outcomes` (90-day artifact) after trusted publication and before rolling review reconciliation. Counts distinguish new proposed IDs, successfully pushed trusted additions, and remaining new proposals. Failed or absent trusted pushes count zero accepted. Pending proposals can repeat across runs; do not sum them as unique discoveries. This does not establish review PR creation, human acceptance, or portfolio deployment. Missing artifacts are unknown, not zero.

### Published-calendar validation

Every successful discovery run reconciles all upcoming approved occurrences against the current source scan and retains `published-validation.json` and `published-validation.md`. The workflow summary counts the full population and unresolved next-seven-day events. Observed means an occurrence was matched, not all fields reverified. Missing from a nonempty source, unavailable source, held, ambiguous and uncovered are distinct review outcomes; none alone establishes cancellation. Original Off Beat event links now participate in the existing today/tomorrow page rechecks. Review corrections under existing approval rules; do not silently delete listings. This does not automatically refresh the public per-event verification timestamp.

The same discovery review begins with a date-first trust triage using the existing P0/P1/P2 windows. New proposals, held records uniquely related to an already-approved occurrence, unmatched holds, published-source rechecks and unavailable sources are separate, potentially overlapping measures, not a percentage of completeness. Preserve explicitly reported local dates on holds where possible; never derive dates from ticket slugs or convert a hold to an approved event solely because related identity exists. Undated holds are an explicit investigation queue. Important listing details (date-only, doors/listed clocks, classification) are counted separately from event presence; review optional metadata without hiding eligible approved events or inventing details. Use the today/tomorrow review links then the full chronological held list. The rolling PR describes actual measured accepted/proposed counts in plain language, and links its run evidence. The initial trust triage describes the scan-time approved dataset, not live publication. Existing publication gates are unchanged. Turn! Turn! Turn!'s verified original OpenDate numeric ID now recognizes renamed ticket-link slugs within that exact adapter and room. A unique uncurated source-discovered event with unchanged room/date/listed clock and category can prepare a billing/link edit for the existing owner-review PR; preserve the stable SHOWS ID, keep any changed identity/time/status or curated enrichment held, and never auto-publish these corrections.


### Fashion runway discovery pilot

The scene scout watches three original Portland runway producer pages: Muse Behavior, FashioNXT and Le Pasefika. It keeps leads review-only and filters links for runway shows or public collection presentations, not design applications, auditions, classes, retail or markets. Reviewers must confirm a dated public program and Portland venue from original evidence. Do not carry a prior year's schedule forward. If an exact date is confirmed without a showtime, list it date-only under Arts & DIY; do not infer admission, age rules, time, or image rights. Muse Behavior's March 13, 2027 public announcement is the first proposed listing; FashioNXT's 2027 dates remain source-watch material while session details are unconfirmed.
