# SHOWS roadmap

Living priorities, not delivery commitments. Use GitHub issues for actionable work and PRs for reviewed changes. Update this document when the owner changes direction, an objective is achieved, or priorities shift. Do not treat unapproved options as requirements.

## Now: make listings meaningfully discoverable

**Highest priority:** classify all eligible upcoming listings across the full calendar, not just today/tomorrow. Every music event should have at least one evidenced genre; every non-music event should have a specific activity. Keep unclassified events visible. Use the two overlapping research queues introduced by [#243](https://github.com/julegan/shows/pull/243) and report coverage by venue and region/date window. **Date-first research order (owner decision December 9, 2026):** prioritize eligible current and upcoming unclassified occurrences across all Portland venues in ascending local-date order, with imminent events first. Today and the next seven days take precedence over later dates; then advance chronologically through the entire horizon. Within a date, prioritize imminent known start times and core-scene evidence while covering all genres and venues. Do not require a venue cohort to be finished before moving to another venue. Record unresolved evidence blockers and advance to the next actionable occurrence; revisit blockers as evidence becomes available. Reusable verified artist/series evidence may resolve later occurrences incidentally. Report near-term and full-horizon coverage separately; do not count expired events as repairs. Expedite coherent tested near-term releases so repairs benefit visitors before the events occur. Improve classification at ingestion and apply verified recurring-program and artist evidence only where identity/applicability is established. Preserve evidence and test the user-facing filters.

**Core-scene classification recovery (first-class priority):** metal, punk, hardcore, goth, post-punk, industrial, noise and adjacent DIY scenes must remain strengths within the inclusive calendar. Prioritize evidence-backed repair of known missing genres and supporting-act research across the full horizon. The artist evidence registry in `listing-tags.js` binds artist identities to exact reviewed occurrences; reuse verified artist records via new confirmed bindings, not artist-name guessing. The daily report distinguishes explicitly incomplete rosters from broader core-scene review candidates even if a genre is already assigned. Expand these bindings and improve original event-specific performer extraction incrementally; a tagged event is not necessarily a fully classified bill. Keep unclassified records visible and do not use venue identity to assign genre. Monitor unique bills and dated occurrences separately, including recurring DJ programming. Coordinate classification code publication with portfolio.

Continue source health, source recovery and essential coverage work alongside classification; do not allow core source loss while filling genre gaps. Use [#158](https://github.com/julegan/shows/issues/158), [#100](https://github.com/julegan/shows/issues/100) and current source-specific issues for reconciliation. Do not repeat old audits or count unmerged proposals as published changes.

## Next: make coverage resilient

Permanent product responsibility, not a one-time milestone. Extend current per-run health diagnostics into historical anomaly detection and source lifecycle tracking; investigate empty or degraded sources, verify closures and moves, discover replacement channels, and retire obsolete integrations without destroying history. Preserve original evidence and authorized access. Social-first discovery remains a difficult but important research area ([#120](https://github.com/julegan/shows/issues/120)); alternate feeds, direct publisher relationships and source-owner cooperation are preferable to restricted scraping.

Progressively move repeatable collection, evidence normalization, reporting and health checks into GitHub Actions so AI-assisted research focuses on exceptions and source changes. See [ARCHITECTURE.md](ARCHITECTURE.md) for the target design; implement in coherent, tested outcome-sized delivery packages; small commits may be grouped into one reviewed PR.

## Later: region-ready operation

Portland is the proving ground for shared adapters, regional source configuration, canonical identifiers, timezones, metrics and review processes. Identify Portland-specific assumptions as changes touch them. Design for repeatable region onboarding and lower manual maintenance cost, not a separate bespoke calendar per city. No additional region or multi-city interface is approved yet.

## Deferred / research

- [#245: Personal venue preferences](https://github.com/julegan/shows/issues/245). Capture further user feedback before deciding whether temporary venue filters, persistent favorites, prioritization or another approach is warranted. Do not implement yet.
- Editorial roundups and other new browsing concepts may be explored later; keep the calendar and discovery quality central.

## Tracking

[Product success measures](PRODUCT.md#success-measures) define what to report. [PROGRESS.md](PROGRESS.md) tracks measurable acceptance criteria, current outcome status, evidence and remaining work; follow its delivery discipline. Use the canonical Actions reports and merged code/data for current status; historic source reviews are evidence, not the current backlog. Link issue and PR numbers as work is proposed or completed.

## Cross-cutting: operational independence and quality

Alongside classification and source resilience, inventory existing browser and deployment checks, close high-impact gaps, and establish repeatable scheduled UI/UX, accessibility and regression diagnostics. Route reproducible findings to deduplicated issues and reviewed fixes. Track routine AI/human intervention and progressively automate recurring work. Preserve human approval for design and policy decisions. Prioritize based on observed failures and maintenance burden rather than building a separate testing platform prematurely.

### Operational limits and visual review

Source recovery probes currently cover at most five anomalous sources per run with a ten-second timeout per request. Surface evidence of deferred probes or timeout pressure and notify the owner before proposing increases; do not silently raise either limit. Visual review captures representative mobile and desktop states in the existing browser workflow. Establish stable fixtures and owner-approved reference images before enforcing pixel-difference thresholds; changing event content is not itself a visual regression.

### Operational scorecard

Measure rolling 30-day scheduled workflow outcomes and rerun counts in Actions summaries. These are reliability proxies, not an independence percentage. Next instrument actual useful outcomes (accepted events, trusted publication, incident recovery), explicitly attributed intervention where observable, and cross-repository publishing. Do not infer AI/human identity from GitHub author or bot account. Report missing telemetry as unknown. Preserve classification as the highest product priority.
