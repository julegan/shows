# SHOWS product direction

Status: living product guidance. Portland is the first operating region, not the intended limit of the product.

## Purpose

Help people discover something worth attending in their local music and independent culture scene, understand what is known about it, and put it on their own calendar. SHOWS is music-first, not genre-exclusive; underground and independent communities are its center of gravity. It is not a generic city events directory, a complete inventory of everything a bar schedules, or a popularity-ranked entertainment guide.

## Principles

- **Coverage is a continuing responsibility.** Venues, promoters, publishing channels and communities change; discover new sources, detect degradation, repair integrations and retire obsolete sources with evidence. A successful fetch is not proof of complete coverage.
- **Coverage and classification together.** Reconcile original source rosters and accurately classify their events in the same date-prioritized workstream; follow the rolling priority windows in [ROADMAP.md](ROADMAP.md). Include verified, editorially relevant source-listed events even when nonessential metadata is incomplete; a calendar entry alone is not an editorial reason to include it. Research every music event for evidence-supported genre tags and every non-music event for specific activity tags. Unknowns remain visible in the default feed; do not invent classifications.
- **Local discovery, inclusive default.** Make it easy to browse by date, venue, genre or activity without prescribing individual taste. Venue preferences and independently evidenced programming direct research effort, not public feed order or a reason to suppress venues globally. The venue registry is a growing inventory, never an admission allowlist. Verified, eligible Portland shows at newly encountered venues must reach discovery and classification review; the underground and independent focus informs discovery and inclusion judgment, not exclusion by venue or genre. Core-scene music comes first in research; other independent live music across genres receives active coverage, and distinctive independent culture is selective. Routine programming is not a coverage target merely because it is easy to collect.
- **Evidence before convenience.** Prioritize relevant scenes and original sources even when a source is difficult to integrate. Preserve provenance, identity, uncertainty and artwork rights; respect access restrictions.
- **Accessible, account-free, useful.** Maintain accessible controls, mobile and desktop usability, and calendar sharing/export. Avoid user accounts, attendance/social features and intentional collection of personal information. Keep personal preferences on-device if approved.
- **Design locally, architect for expansion.** Build a repeatable regional coverage system with shared schema, taxonomy, source lifecycle, validation and UI. Do not make the cost of maintaining each new city proportional to manual effort. Portland remains the operating scope until another regional boundary is explicitly approved.
- **Sustainable operations.** Prefer deterministic automation and reusable source adapters. AI-assisted research helps discover, reconcile and repair sources, but the project must remain understandable and operable without any single AI provider or maintainer.

## Scope and non-goals

See [EDITORIAL.md](EDITORIAL.md) for precise inclusion, evidence and publication policy. SHOWS currently includes music of all genres and a selective layer of independent culture. Routine farmers markets and venue closure notices are explicit exclusions. It is not an endorsement of venues or events, a ticket seller, a social network, or a guarantee of complete or current listings. Do not expand the active geographic scope or introduce a multi-city UI without a product decision.


## Release maturity

Public beta establishes independent Portland hosting, the existing calendar experience and a reviewed community reporting channel. V1 depends on measured source coverage, dependable ingestion and publication, evidence-backed classification and ongoing verification. See [release acceptance](RELEASE-BETA.md). Calendar publication freshness describes the served dataset. Individual listings retain their own source and verification evidence.

## Success measures

Measure within a defined region and future date window; report denominators and changes in the population. Counts alone are not evidence of coverage.

| Measure | Definition / direction |
| --- | --- |
| Classification | Eligible upcoming events with a specific interest tag; target 100%. Track confirmed music with at least one evidenced genre separately; target 100%. Track unresolved event types and known music without genre. |
| Source coverage | Verified eligible dated listings against independently established original source rosters; target 100% capture of eligible music and selected independent culture, not every entry on every calendar. Report uncovered venues, gaps, holds and unknown denominators, not merely number of adapters. |
| Freshness | Time between verifiable source announcement/change and discovery or approved publication, where source timestamps exist. |
| Resilience | Time to detect changed or failing sources and recover or establish replacements; track silent/empty responses and unresolved anomalies. |
| Maintenance cost | Manual research, review and repair effort per region and per run; seek fewer routine interventions without reducing integrity. |
| Usability | People can find events by relevant interests and venue, reach the original source, and export dates; test accessibility and collect real feedback. |
| Audience utility | Primary audience measure: distinct days of SHOWS use per measured visitor per week. Also report weekly visitors, sessions per visitor, repeat-week retention, brief visits, Today entry/use, event details, outbound links and calendar exports. A small dedicated Portland audience is a valid successful outcome. Do not optimize for time on site, popularity or maximum reach. |

Coverage and classification of the eligible, editorially relevant inventory have explicit 100% targets and must be measured together by rolling date window; unresolved discrepancies and unknown source denominators preclude completion. Other measures require baselines before setting numeric thresholds. See [ROADMAP.md](ROADMAP.md) for priorities and [ARCHITECTURE.md](ARCHITECTURE.md) for implementation boundaries.

See [ANALYTICS.md](ANALYTICS.md) for measurement definitions, privacy boundaries and reporting setup. Short useful sessions are successes; a page view does not prove satisfaction or attendance. Keep measurement aggregate and account-free, with no new visitor identifiers or engagement incentives.

## Operational independence and continuous quality

SHOWS should remain reliable for extended periods without AI-assisted operations. Measure the share of collection and classification completed by deterministic automation, human and AI interventions per region, operating cost, and time to detect and resolve failures. Establish baselines before numeric targets. Continuous UI/UX quality is part of operational reliability: measure functional regressions, accessibility, mobile usability and deployed-site consistency. Automated checks complement, not replace, real-user feedback and human design judgment.

## Artist listening

Every performing act with a verified available Bandcamp recording should offer an on-demand player in its event details, whether featured or not. Treat supporting acts, DJs and headliners equally; preserve direct artist links, never guess identity or infer unavailability from missing evidence. Reuse verified artist/recording references across occurrences, integrate discovery and coverage into the daily refresh, and leave unknown or unavailable recordings without blocking event publication. Track incomplete rosters, linked artists needing verified player references, and known artist appearances whose Bandcamp availability is unresolved. See [ROADMAP.md](ROADMAP.md).

## Weekly editorial feature

Aim for five distinct, verified upcoming Portland bills per Monday–Sunday week. Genre leads: exhaust eligible underground metal, punk, hardcore, goth, darkwave, industrial and post-punk before adjacent noise, experimental and alternative scenes. Within each genre tier prefer the owner’s preferred venue group, balanced across distinct bills and rooms; unfamiliar venues compete on programming, not registry membership. Broader verified music remains visible in the calendar and is an explicit editorial option rather than automatic filler. A dated, original-source-confirmed core-scene DJ or dance event can qualify; generic nightlife and karaoke do not. Owner overrides still require evidence. Preserve source-backed classification, original artwork, the 14-day source freshness gate and status/expiration guards. Investigate a shortfall before asking for judgment; never manufacture a fifth pick. Rotate the starting card locally between visits, support swipe/keyboard/manual navigation, and never autoplay. Neither eligibility nor a code change establishes live verification, automated rights clearance or reliable turnover.

Submitted shows are first-class discovery leads, reviewed promptly by date using the same original-source, lineup, classification, deduplication and editorial standards as other shows. Submission alone does not verify a listing or grant publication authority. Emerging venues merit immediate source discovery and programming-based review; do not wait for a venue registry entry to include an otherwise eligible show.

Owner-approved standing artist priorities apply to every independently verified dated Portland appearance of that exact artist, before ordinary genre and venue ranking and after event-specific owner choices. Store factual scene affiliations (formation, Portland connection, evidence and check date) separately from owner editorial priority. A local affiliation, name resemblance, streaming popularity or a related band member does not automatically earn priority. Preserve the five-slot target and all original-source, genre, time, format, artwork and status/expiry gates; report blocked or unselected priority artists and unverified identity leads for follow-up. High on Fire is the first owner-approved standing artist, with a documented Portland member connection rather than a claim that the band formed in Portland.
