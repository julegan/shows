# SHOWS architecture and sustainability

This document distinguishes current implementation from target architecture. It does not authorize changes to production data, trust policies, geographic scope or deployment.

## Current system

- [julegan/shows](https://github.com/julegan/shows) is canonical for UI, approved event data, source registries, adapters and policy. Browser UI is static HTML/CSS/JavaScript; `events.js` is the published data snapshot. `program.js` and `listing-tags.js` prepare editorial and classification evidence for browsing.
- `discovery/venues.json` identifies venues and editorial priority groups; `discovery/sources.json` identifies source integrations. A venue, promoter, publisher and source URL are distinct concepts. A registered venue is not proof of active coverage.
- [Daily discovery](.github/workflows/discover.yml) collects eligible records, artwork and reports; the canonical tag coverage report is generated from prepared records. Source scouting is review-only. See [discovery/README.md](discovery/README.md) for operations.
- [Trusted publication policy](discovery/trusted-sources.json) permits only independently verified append-only records from explicitly authorized sources, subject to validation and bounds. Everything outside that lane is review-only. Code, configuration, trust changes, corrections and removals require owner review.
- [Portfolio sync](https://github.com/julegan/portfolio/blob/main/.github/workflows/sync-shows.yml) deploys the approved canonical dataset through its own narrow trusted-additive check or rolling review PR. UI and classification-code changes must be coordinated separately; sync is not a general code deployment. This lane supports the legacy snapshot. The Portland public beta runs at https://shows.city/.
- The optional ChatGPT coverage task can research gaps and propose reviewable changes when enabled. It is not a GitHub Action or required runtime dependency. Its instructions should refer to these repository documents.


## Standalone public beta

The Cloudflare Worker serves an allowlisted static build and the same-origin feedback receiver. The reviewed canonical branch supplies both application code and event data. Event sharing uses the approved snapshot and preserves IDs and aliases. An enabled GitHub Actions deployment consumes only latest canonical main. Its periodic check catches eligible trusted pushes made with `GITHUB_TOKEN`, while discovery retains the existing review gate. The Worker serves a publication receipt with the build, carrying forward the prior timestamp when the calendar asset hashes match. See [RELEASE-BETA.md](RELEASE-BETA.md) for the preview, activation and fallback steps. Portfolio remains an independent deployment and keeps the legacy route during validation.

### Sharing a show

The production build runs `node scripts/build-event-cards.mjs` after the standalone build, with the pinned canvas package from the publish workflow. It paints 1200 × 630 PNGs using local type and the existing SHOWS mark. No artist assets are fetched. The Worker uses the same prepared event and content hash to select a card, preserving separately approved social artwork. Increment the version in `eventCardPath` for layout changes. The calendar uses `share-card.png`, rendered from `share-card.svg` at native size.

The build marks the HTML only after every card is written. Builds without the marker retain the calendar fallback. PR previews serve reviewed static paths using the trusted Worker from main. The [short bill](flyers/bill-v1-bc7d2da012df85ce3b47c329.png) and [multi-act bill](flyers/bill-v1-8cd971dbca01cbcac8446753.png) are visual examples from the initial build. Production regenerates matching paths on each release.

## Target: continuous source lifecycle

Current per-run health and discrepancy reports provide a starting point, not a persistent historical health system. Evolve existing registries and reports rather than inventing a second source database.

1. **Discover:** continually find new venues, promoters, original ticket/artist sites and community publishers; observe migration to social-first channels. Register leads separately from approved sources.
2. **Verify:** establish identity, geographic scope, rights/access, event-specific evidence and source quality. Prefer authorized feeds, exports and public first-party pages. Do not bypass blocked pages or use unofficial restricted APIs.
3. **Connect:** use reusable adapters with deterministic fixtures, explicit coverage limits and clear failure modes; review new configurations and trust assignments.
4. **Monitor:** record last attempted and successful check, last verified event, result counts, holds, parse/schema errors, coverage horizon, and changes relative to previous runs. Distinguish reachable-empty, unexpectedly empty, blocked, degraded and unverified. A 200 response alone is insufficient.
5. **Investigate and recover:** compare expected cadence and independent evidence; identify renamed/relocated venues, migrated publishers, new ticket providers, changed markup and alternate first-party sources. Propose repairs with tests and source evidence.
6. **Retire:** verify closure, permanent migration or obsolescence before disabling collection; retain stable identities, provenance, prior events and reason/date of retirement. Never infer event cancellation from an empty/missing source. All changes to already approved records require review.

Proposed persistent health fields and statuses are design candidates, not an implemented schema. Determine retention, baselines, alert thresholds and ownership through incremental issues. Anomalies should produce actionable evidence and not create repeated empty PRs.

## Target: region-ready architecture

Use Portland to prove the operating model. Separate reusable capabilities (schema, classification, adapter interfaces, deduplication, review gates, health reports, accessibility and UI) from regional configuration (boundary, timezone, venues, promoters, regional publishers, local priorities and source credentials). Keep venue IDs stable and design for collisions across regions; do not conflate similarly named venues. Use region-local dates and timezones, not a global assumption that every event is Pacific time. Keep editorial inclusion and source eligibility separate from technical integration status.

Future region onboarding should have explicit boundary/timezone configuration, local source discovery and validation, baseline coverage, health monitoring, and an owner-reviewed launch gate. Do not generalize current code prematurely or start importing another region until approved.

## Classification and maintenance

Apply verified genre evidence at event level, including mixed bills with performer-specific provenance. Normalize to shared taxonomy; use a specific activity for non-music. Treat unknowns as research work, not an exclusion. Prioritize repeatable source metadata extraction, verified recurring-program/artist evidence, and exception queues. Never use venue reputation as a substitute for genre evidence.

Routine collection, validation, anomaly detection and supported enrichment belong in GitHub Actions; assisted investigation handles ambiguous cases and proposes changes. Preserve fail-closed behavior, stable event IDs, deterministic tests, data review and the narrow trusted lane. Keep secrets out of registries and public issues.

## Related guidance

[Product](PRODUCT.md) · [Roadmap](ROADMAP.md) · [Editorial](EDITORIAL.md) · [Discovery operations](discovery/README.md) · [Contributor rules](AGENTS.md)

## Target: continuous product quality and operational independence

Prefer deterministic scheduled and PR-triggered checks for repeatable operations. Extend existing tests rather than duplicate them. Cover critical browser journeys (date, genre/activity filters, search, Places, event details, sharing), mobile focus and scrolling, sticky navigation, visual regressions, accessibility, performance and canonical/deployed consistency. Use representative viewport sizes and stable fixtures; distinguish external availability failures from code regressions. Retain actionable diagnostics, screenshots where appropriate, and reproducible steps. Deduplicate findings against existing issues; propose tested fixes through reviewed PRs. AI-assisted investigation and exploratory UX review should focus on novel failures and design questions, not routine execution. Never auto-merge code or weaken tests to hide failures. Evaluate recurring AI work for conversion into durable software capabilities. These are target capabilities, not claims that all checks exist today.

## Calendar-wide listening preparation

`program.prepare` resolves existing reviewed artist IDs and explicit original performer-card profile/recording evidence for all music and DJ occurrences. The verified recording index reuses exact normalized performer name + Bandcamp identity URL, preserving original player-reference provenance. No generic Bandcamp catalog endpoint, network fetch in event details, or audio hosting is introduced. The existing horizontal on-demand iframe and direct links remain in the details sheet; daily refresh coverage is derived from the same preparation logic. Known matching and report generation are implemented independently of the still-unverified automated external discovery path.
