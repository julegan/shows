# SHOWS editorial and verification policy

[PRODUCT.md](PRODUCT.md) defines durable product intent; [ROADMAP.md](ROADMAP.md) sets current work priorities. This document owns decisions about inclusion, evidence and review. [Discovery operations](discovery/README.md) describes how the policy is implemented.

## Inclusion: music-first, not genre-exclusive

- Independent live music across genres is the core. Punk, metal, hardcore, goth, darkwave and adjacent DIY scenes remain essential strengths, not limits on inclusion. Actively cover jazz, blues, hip-hop, R&B, soul, funk, folk, Americana, country, electronic, reggae, global, classical, experimental and other music. Include larger venues where relevant; do not characterize all music as underground.
- Queer-friendly and inclusive spaces matter. Identity alone is not a substitute for relevant programming. Generic drag brunches and unrelated nightlife are not expansion priorities.
- Independent art, zines, DIY, unusual markets, vintage/record/tattoo/occult pop-ups and related creative culture fit the mixed feed. Do not expand into a generic civic calendar or inflate counts with unrelated recurring events.
- Collect every eligible, source-published future event within the Portland operating boundary, including new or unfamiliar venues, before classification. Venue registry membership, venue size, promoter preference and genre are not admission requirements. Preserve the underground and independent editorial focus through discovery effort and features, not by excluding eligible varieties of shows or venues. Verify the actual event location, keep unavailable street/genre data unknown, and add new venue discoveries to the ongoing coverage worklist. Review new venues and source evidence through existing PRs. Hold geographic, identity or status conflicts, not mere unfamiliarity. Display approved events even when genre/type is unconfirmed. Explicit exclusions are routine farmers markets and operational venue-closure notices. Preserve historic records.
- Karaoke has its own category and is not automatically live music even when associated with a genre or DJ. Preserve combined activities and original titles.
- The live calendar defaults to current local-date chronological browsing; user-selected filters narrow it, not hidden classification gates. Places and Month are secondary views.

## Venue and source priorities

Use the canonical owner-directed unordered editorial groups in [discovery/venues.json](discovery/venues.json). Preferred and other fully relevant venues have equal active research and coverage priority; only explicitly secondary groups are lower priority. Importer convenience, technical status or old rank does not determine relevance. A listed venue is not proof of operation or complete coverage. Keep source status independently in [discovery/sources.json](discovery/sources.json).

Proactively identify emerging independent venues, artists, promoters and community sources across all genres, including original ticket providers. Track leads separately in the [scene source backlog](discovery/scene-source-backlog.json) and [scout leads](discovery/scene-scout-leads.json). Owner-requested leads (including 777 Booking and Third Eye Booking) are not approved sources until verified. Original promoters such as Mammoth Northwest, Doomtown, Soundcontrol and The Thesis are not physical venues. Match exact venue/room per event and avoid conflating similar organizer names. Respect geographic boundaries and source access restrictions. Do not bypass a blocked website or restricted social API.

Source-scout research PRs do not authorize events or activate importers. Verify primary evidence, identity, region, date/time, status and permissions first. The current registry and latest runs determine integration status; see [historical source research](discovery/HISTORY.md) for dated evidence.

### Featured curation and submitted shows

Calendar inclusion and featured editorial selection are separate. Genres lead featured ranking, with the established preferred venue group favored **within** each genre tier. Aim for five distinctive on-voice events; preserve the quality gates and investigate genuine shortages. An exact, dated original listing confirming core-scene DJ/dance programming may qualify without treating all nightlife as live music. Other eligible music remains visible, and a broader featured choice requires an explicit owner editorial override. An unfamiliar/new venue does not require registry membership for inclusion or featuring, nor should it be promoted to preferred without reviewed owner direction; investigate programming and actual sources proactively.

**Standing artist priorities (owner approval December 21, 2026):** select eligible bills with independently verified standing-priority artist identities before ordinary genre/venue ranking, after explicit occurrence-level owner ordering. A standing choice is an editorial exception to ordinary genre tier ranking, not to the original-source, date, format, artwork, status or freshness gates. Use existing stable artist IDs and exact reviewed artist-bill matches or explicit original performer names plus matching identity URLs; a name-only result remains a research lead. Keep formation/region and evidence-backed scene affiliation separate from owner-approved priority. Local prominence is not defined by stream counts or venue size. Report priority omissions (including capacity/repeated bills) and uncertain identity matches; ask the owner to resolve genuine editorial conflicts rather than silently changing the five-slot target or assuming another artist deserves standing status. High on Fire is the initial standing choice.

Treat all missing-show submissions as first-class discovery leads; review using the same P0/P1/P2 chronology, exact original source and named roster evidence, status, location, genre research, duplicates and rights checks. Once verified and approved, apply the same featured rules as imported events. The current free-text feedback receiver is review-only; neither submission nor a venue name confers automatic classification, trusted-source status or publishing authority. Research each billed artist using matching artist/label/organizer evidence; reuse only confirmed identities. Ask Julie about actual editorial ambiguity after source research, not routine verification or individual lineup QA.

## Classification and event evidence

- Every eligible public listing should be findable by a specific interest. Research billed artists' genres for music; use specific activity tags for non-music. A general Music label, venue, date or unknown classification is not sufficient. Keep incomplete records visible while research continues.
- Preserve original source categories separately from curated event types and music styles. Cite the artist, label, venue, promoter or official ticket listing that supports a genre. Mixed bills may carry multiple genres; record which performer supports the tag. Reuse recurring-program or artist evidence only when identity and applicability are established. Never infer genre from venue reputation, name or appearance.
- The daily [tag coverage report](discovery/README.md#coverage-and-classification) groups repeated bills/venues and tracks two overlapping queues: missing specific interests and confirmed music lacking genre. Sort by next local date and report dated occurrences. Prioritize the nearest gaps, but work through the entire upcoming horizon.
- Verify local date/year, exact venue/room, original event-specific URL, status and time semantics independently. Distinguish doors, listed and show clocks; do not generate repeat dates from a generic schedule. An announcement, release or label membership is not a local event without verified details.
- Keep unknown price, age, access, end time and unconfirmed formats unknown. Hold conflicts. Deduplicate by identity, venue, date, lineup and separately ticketed performances; preserve IDs and do not create a second listing to add metadata.
- Collect event-specific original flyers with attribution and rights status. Do not substitute generic venue images or invent imagery. See [ARTWORK.md](ARTWORK.md).

## Source health and corrections

An empty, blocked, changed or missing source is a coverage issue, not proof that events are canceled. Investigate with original venue, promoter, artist or official ticket evidence and retain holds. Do not erase history or deactivate a source solely because one check fails.

Prioritize the venue's event-specific published listing and its official ticketing provider (including VenuePilot) over unofficial aggregators. An aggregator may reveal a research lead, but stale or conflicting secondary data alone must not override verified original-source information or keep an otherwise resolved conflict warning active. Reconcile actual conflicts between current original sources; do not infer a cancellation from a failed recheck. This evidence hierarchy does not confer automatic publication authority on any source.

The collector may propose evidence-backed corrections when a known original adapter independently verifies the same event URL, title, address, room and date, with an explicitly labeled SHOW time and a small same-day clock difference. Preserve its ID and unrelated data. Other moves, reschedules, cancellations, conflicting times and removals need reviewed evidence. Never silently change/delete approved records. Report-only discrepancies belong in the run summary/artifact, not empty PRs. A reviewer should assess decisions and exceptions, not manually fact-check every source row in lieu of verification.

## Publication and review

Owner-authorized trusted-original exception (November 6, 2026): only the scheduled data bot may publish qualifying *new*, append-only independently corroborated original-source records under [trusted-sources.json](discovery/trusted-sources.json) and [trusted-publication.js](scripts/trusted-publication.js). The policy initially admits Jack London Revue individual show details and standalone Alberta Rose Theatre dated calendar events with explicit SHOW clocks. Consult the current machine-readable policy for enabled sources, dates and run bounds. No same-venue/date collisions, uncertain event identities or pending-rights artwork; unknown metadata remains unknown.

Review remains mandatory for all other sources, adapters, trust assignments, ambiguous dates/rooms/times, independent multi-performance ticket series, cancellations, changes or removals, price/age/access assumptions, pending artwork rights and batches outside the trust thresholds. Code and configuration require owner-reviewed PRs. Report trusted, held and proposed outcomes; invalid policy, failed checks or rejected safe pushes fail closed into the rolling review PR.

The portfolio has a separate narrow trusted-additive check and review path. Neither exception authorizes an assistant to push to main or merge a PR. See [discovery operations](discovery/README.md#daily-refresh-and-publication).

## Research and reporting

For artwork and original-event rechecks, prioritize today then tomorrow across all eligible event formats, including already pictured events. Then scan the next seven days and rotate longer-range bounded batches so busy venues are not permanently starved. Do not spend resources on past artwork backfills. A matching page title alone does not establish the accuracy of all details; report stale checks and failed rechecks without falsely refreshing timestamps.

Report actual dated coverage, unique music bills, genre/activity gaps, missing source connections and original flyer coverage separately. Count recurring market dates separately; large totals do not establish coverage. Report unresolved sources and holds with evidence, and use current reports rather than historical counts. See [PRODUCT.md](PRODUCT.md#success-measures).

## Decision history

Earlier detailed source-specific decisions and tests are preserved in [discovery/HISTORY.md](discovery/HISTORY.md), source registries, issues, PRs and the [prior editorial guide](https://github.com/julegan/shows/blob/eaa665acccc2162cef2a3b158f740abd897b6ddd/EDITORIAL.md). Historical source states do not supersede current machine-readable configuration.
