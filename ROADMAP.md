# SHOWS roadmap

Living priorities, not delivery commitments. Use GitHub issues for actionable work and PRs for reviewed changes. Update this document when the owner changes direction, an objective is achieved, or priorities shift. Do not treat unapproved options as requirements.

## Now: date-first calendar trust — complete coverage and accurate classification

**Highest priority (owner direction December 10, 2026):** reconcile original venue and promoter calendars and accurately classify their events together, across all relevant Portland sources, in ascending local-date order. Missing shows and incorrect classifications both break user trust; classification completeness on an incomplete dataset is not product completion. Do not run independent coverage and classification campaigns that leave imminent gaps behind.

Use consecutive rolling Portland-local date windows (owner correction December 10, 2026): P0 = today and tomorrow (offsets 0–1 inclusive); P1 = following five days (offsets 2–6); P2 = following twelve days (offsets 7–18); P3 onward = progressively longer consecutive future windows, continuing chronologically through the full published horizon. Exact later tier boundaries remain to be defined; until then treat offsets 19+ as the remaining chronological queue. Recompute windows daily. Coverage and classification share these priorities and the same acceptance standard; priority is work order, not permission for lower quality. Within each date, prioritize imminent known times, underground/core-scene venues and known source deficiencies without dropping other genres or venues. Do not require one venue's entire future calendar to be finished first. Batch source retrieval across dates for efficiency, but direct research, repairs and release decisions by event date. Reuse verified evidence across dates when applicability is established.

For each date window: establish the expected eligible source roster independently of SHOWS; reconcile missing, duplicate, changed, canceled and postponed occurrences; classify every new and existing event using event-specific and verified artist evidence; capture useful original details/artwork references; validate prepared records and user-facing filters; and verify approved publication/live parity. Preserve unknowns visibly, distinguish review candidates from publication, and never manufacture genre, status or source access to satisfy a target. A source with unavailable or partial evidence is an explicit blocker, not zero events or a passed audit. Advance to other actionable work while retaining and revisiting blocked earlier rows.

**Completion gate:** a date is not complete unless all relevant sources have been reconciled against sufficiently complete original rosters, all eligible active occurrences are present once in the published calendar, source-confirmed status and essential details match, and each eligible occurrence is accurately classified. Target 100% eligible occurrence capture, 100% evidence-backed meaningful classification, 100% genre coverage for confirmed music, and zero unresolved discrepancies. Track artist-roster evidence and classification correctness separately: a genre-tagged bill does not establish complete or correct genre coverage. Document blockers without marking them as resolved. Distinguish reviewed, proposed, merged and live; release verified improvements promptly rather than hold imminent fixes for unrelated exceptions.

**Core-scene priority:** metal, underground punk, hardcore, goth/darkwave, post-punk, industrial/EBM, noise and adjacent DIY scenes are first-class within the inclusive music calendar. Prioritize recovery of missing events and missing/incorrect genre tags equally. Bind reviewed artists to exact dated occurrences, not artist names alone; never infer genre from venue. Track unique bills and dated occurrences separately, including recurring DJ programming. Coordinate code and data releases with Portfolio.

Use existing source reconciliation, discovery and classification reports together: [#158](https://github.com/julegan/shows/issues/158), [#100](https://github.com/julegan/shows/issues/100), source-specific issues, and the operational scorecard. Next instrumentation: date/venue-level joined coverage and classification evidence, source roster denominators, missing/held/stale/ambiguous records, unknown sources, classification quality and live parity. Keep independent denominators; do not average them into a reassuring composite score. Until implemented and measured, report these measures as unknown where necessary. Do not repeat completed audits or count unmerged proposals as live repairs.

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

Alongside date-first coverage and classification, inventory existing browser and deployment checks, close high-impact gaps, and establish repeatable scheduled UI/UX, accessibility and regression diagnostics. Route reproducible findings to deduplicated issues and reviewed fixes. Track routine AI/human intervention and progressively automate recurring work. Preserve human approval for design and policy decisions. Prioritize based on observed failures and maintenance burden rather than building a separate testing platform prematurely.

### Operational limits and visual review

Source recovery probes currently cover at most five anomalous sources per run with a ten-second timeout per request. Surface evidence of deferred probes or timeout pressure and notify the owner before proposing increases; do not silently raise either limit. Visual review captures representative mobile and desktop states in the existing browser workflow. Establish stable fixtures and owner-approved reference images before enforcing pixel-difference thresholds; changing event content is not itself a visual regression.

### Operational scorecard

Measure rolling 30-day scheduled workflow outcomes and rerun counts in Actions summaries. These are reliability proxies, not an independence percentage. Next instrument actual useful outcomes (accepted events, trusted publication, incident recovery), explicitly attributed intervention where observable, and cross-repository publishing. Do not infer AI/human identity from GitHub author or bot account. Report missing telemetry as unknown. Preserve date-first coverage and classification together as the highest product priority.
