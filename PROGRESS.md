# SHOWS objective progress

Owner-directed outcomes, not a count of PRs. See [PRODUCT.md](PRODUCT.md) for durable requirements, [ROADMAP.md](ROADMAP.md) for priority and [AGENTS.md](AGENTS.md) for execution rules. This is the human-readable outcome ledger, not a second backlog. Use existing issues for actionable exceptions.

**Last reviewed:** 2026-12-08 (Pacific). **Scope:** Portland, approved geography, full upcoming calendar. Current measured baseline below is a dated observation, not a claim about the current live site.

## At a glance

| Objective | Status | Completion / sustained success criteria | Current evidence and remaining work |
| --- | --- | --- | --- |
| All events meaningfully classified | In progress | 100% eligible listings have specific interests; 100% confirmed music has evidence-backed genre; no unresolved event types silently excluded; ongoing intake reports exceptions | 394/1,025 specific interests; 198/352 confirmed music with genres on canonical main. 631 interest gaps, 154 confirmed-music genre gaps. [Classification scorecard](https://github.com/julegan/shows/actions/workflows/operational-scorecard.yml). |
| Underground music is first-class | In progress | Original-source reconciliation across core venues/promoters; missing genres and mixed-bill supporting artists reviewed; no venue-name inference; live genre filters return verified bills | 246 core-scene review candidates, 19 explicitly incomplete artist rosters; 26 music occurrences have artist evidence. Counts are not scene completeness. [#158](https://github.com/julegan/shows/issues/158), [#100](https://github.com/julegan/shows/issues/100). |
| Complete priority-source coverage, including Doug Fir | In progress / blocked sources | Every eligible original-source occurrence reconciled as published, held with reason, or explicitly excluded; measured source coverage with unresolved exceptions visible | Doug Fir 32 upcoming, zero genre-tagged, 30 unresolved type. High Limit Room and Coffin Club gaps remain. [#103](https://github.com/julegan/shows/issues/103), [#75](https://github.com/julegan/shows/issues/75), [#77](https://github.com/julegan/shows/issues/77), [#158](https://github.com/julegan/shows/issues/158). Coverage denominators not yet established for every priority source. |
| Broaden independent scene coverage | In progress | Reconcile original promoter/venue calendars for documented gaps, including punk/hardcore, hip-hop/R&B, social-first venues; activate only verified authorized sources | [#95](https://github.com/julegan/shows/issues/95), [#164](https://github.com/julegan/shows/issues/164), [#120](https://github.com/julegan/shows/issues/120), [#198](https://github.com/julegan/shows/issues/198). Restricted or unavailable sources must remain explicit blockers, not guessed data. |
| Daily automated expansion and resilient source lifecycle | In progress | Daily collection and source health runs produce evidence of useful outcomes, investigate degradation and missing coverage, deduplicate incidents and validate repairs; unknown coverage remains visible | [Discovery](https://github.com/julegan/shows/actions/workflows/discover.yml), [scouting](https://github.com/julegan/shows/actions/workflows/scout-scene-sources.yml), source-health history, [#255](https://github.com/julegan/shows/issues/255), [#256](https://github.com/julegan/shows/issues/256). Automated collection exists; expansion/repair is not end-to-end autonomous. |
| Reduce AI and owner operational burden | In progress | Routine collection, enrichment, validation, reporting and publishing run within approved policy without manual prompting; exceptions are actionable; measure owner approval handoffs, manual research and actual workflow outcomes; no claimed independence rate without telemetry | Trusted additive publication and rolling sync exist; classification code still requires two-repo releases. Baseline handoff and maintenance effort not instrumented. [Operational scorecard](https://github.com/julegan/shows/actions/workflows/operational-scorecard.yml). |
| Automated quality, accessibility and usability | In progress | Repeatable Chromium and WebKit desktop/mobile checks, keyboard/accessibility checks and critical user journeys; reproducible failures triaged, repaired and retested; live deployment validated separately | [Browser regression](https://github.com/julegan/shows/actions/workflows/browser-regression.yml), [accessibility](https://github.com/julegan/shows/actions/workflows/accessibility.yml), [live monitor](https://github.com/julegan/shows/actions/workflows/live-monitor.yml). Not a substitute for real-device or screen-reader QA; full automated usability diagnosis not established. |
| Reliable filters and date/place browsing | In progress | Relevant verified listings discoverable by date, venue, genre and activity; no accidental mobile picker activation, filter regressions or missing valid matches; classify unknowns without hiding them | Filtering implemented; tag gaps undermine usefulness. Test and verify actual deployed journeys before closing. |
| Visual redesign and sticky navigation/day headings | Implemented; live QA open | Approved neutral visual direction and navigation persist while scrolling; verify mobile/desktop, event detail and accessibility | [Portfolio #141](https://github.com/julegan/portfolio/pull/141) and prior redesign merges. Do not claim every viewport/device independently verified. |
| Consolidate durable project documentation | Implemented; maintain | Product, editorial, architecture, roadmap, operational and progress documents have distinct ownership and remain accurate | Existing canonical docs and this outcome ledger; update in substantive delivery PRs. |
| Region-ready architecture | In progress / deferred rollout | Shared adapters, region boundaries/timezone, identifiers, source registry, repeatable onboarding and comparable metrics demonstrated without bespoke maintenance | Portland only; other regions, city header changes, standalone domain and monetization remain exploratory, not authorized rollout. |

No completion percentage is assigned to objectives with no measured denominator. Implemented means the mechanism/change exists, not that every outcome has been validated. These are sustained goals; reopen if evidence shows regression.

## Quantitative baseline — December 8, 2026

Measured by the canonical prepared-record and eligibility logic in [report-tag-coverage.js](scripts/report-tag-coverage.js), local dates >= 2026-12-08 (inclusive), through the entire snapshot. Same events blob in both repositories, distinct classification code. Canonical commit [7b82b76](https://github.com/julegan/shows/commit/7b82b767c7a37c063083915125d8da2f31c0349e); Portfolio commit [8ed10d9](https://github.com/julegan/portfolio/commit/8ed10d9d346de7d60e114887d9bfd683410f2509). Portfolio main is the deployment candidate, not independently verified Cloudflare/browser content. [SHOWS #284](https://github.com/julegan/shows/pull/284) is merged but not yet synchronized to Portfolio at this observation.

| Measure | Portfolio main | SHOWS main | Target |
| --- | ---: | ---: | --- |
| Eligible upcoming dated occurrences | 1,025 | 1,025 | Report population; not a quota |
| Specific interest classification | 393/1,025 (38.3%) | 394/1,025 (38.4%) | 100% |
| Missing specific interest | 632 | 631 | 0 |
| Confirmed music with genre | 197/351 (56.1%) | 198/352 (56.3%) | 100% |
| Confirmed music lacking genre | 154 | 154 | 0 |
| Music occurrences with artist evidence | 25 | 26 | Track, verify applicability |
| Core-scene review candidates | 251 | 246 | Resolve evidenced gaps and explicit exceptions |

Core-scene review candidates are not confirmed missing genres. Music with unconfirmed event type is excluded from the confirmed-music denominator; its separate interest/type gap must remain visible. Dated occurrences are not unique bills. Compare dates, source snapshots and denominators; do not claim improvements caused by expired events or additions alone.

| Selected canonical venue | All listings | Known music | Genre tagged | Unresolved type |
| --- | ---: | ---: | ---: | ---: |
| Doug Fir Lounge | 32 | 2 | 0 | 30 |
| Star Theater | 37 | 37 | 15 | 0 |
| Holocene | 54 | 43 | 10 | 11 |
| Twilight Cafe and Bar | 15 | 13 | 10 | 0 |
| Hawthorne Theatre | 38 | 16 | 14 | 22 |
| Black Water | 8 | 4 | 2 | 4 |
| High Water Mark Lounge | 63 | 8 | 7 | 15 |
| High Limit Room | 3 | 0 | 0 | 3 |

## Proposed delivery checkpoint — December 9, 2026: Doug Fir classification recovery

Status: **draft, not review-ready**. The approved December 8 baseline was retrieved from [scorecard run 48246924500](https://github.com/julegan/shows/actions/runs/48246924500), artifact 16256533984, head 9bf6cdaae0ffc66157ad5d1613f027c7377f5990. It covers all eligible local dates on or after December 8 in the canonical snapshot (events blob dfb426fcf425ff742db87d48baf9857ba53ec8c7).

Acceptance slice: recover supported genre tags for Doug Fir's upcoming cohort, with exact artist-to-occurrence bindings, no changes to approved raw event data, and explicit unresolved roster evidence. This checkpoint adds 15 reviewed artist records across 22 existing dated occurrences (February 18–June 5, 2027). Multiple nights are independently bound to their existing IDs, dates and source URLs; no new dates are generated. The mixed Flooding/Her New Knife bill has separate artist evidence. Unverified supporting acts remain in the research queue, including Earthball and Spite House.

| Measure, same December 8 snapshot | Merged baseline | Proposed expected after (pending CI) |
| --- | ---: | ---: |
| Eligible dated occurrences | 1,025 | 1,025 |
| Specific interest | 394 (38.4%) | 416 (40.6%) |
| Missing specific interest | 631 | 609 |
| Confirmed music with genre | 198/352 (56.3%) | 220/374 (58.8%) |
| Confirmed music missing genre | 154 | 154 |
| Doug Fir listings with genre | 0/32 | 22/32 |
| Doug Fir unresolved type | 30 | 8 |

The 22 repairs were previously unresolved event types, not resolutions of the already-confirmed music genre queue. Figures in the proposed column are arithmetic expectations, not measured merged or live results. PR CI runs the canonical prepared-record report and tests all 22 exact bindings plus title, venue, date, URL and ID mismatch guards; it logs the dated full-snapshot observation. The main-branch baseline workflow, browser regression, WCAG and security checks passed at the inspected head; new head checks have not yet been verified. Portfolio main and the public site remain unchanged.

Remaining: ten Doug Fir occurrences without genres (including two DJ sets whose musical repertoire needs event-specific evidence), roster/support verification, then the nearest and largest remaining gaps including 45 East (18 confirmed music without genre), Holocene, Star Theater, Mississippi Studios and Polaris Hall. Review the main scorecard/discovery reports again before claiming new baseline counts. Prepare a coordinated Portfolio code/cache-version release only after the canonical package is validated. No approval requested.

Delivery risk: December 18 remains the target for review-ready packages, December 21–22 for approvals/deployment contingency. From the fixed baseline, the proposed batch would retire 22 of 631 missing-specific-interest records; it does not reduce the 154 known-music genre gaps. If no other repairs are merged, the nine calendar days from December 9 to December 18 require approximately 68 additional specific-interest repairs per day after this proposed batch, and 17 confirmed-music genre repairs per day, before new imports/expiration and assuming all proposals are accepted. This is required pace, not observed sustainable throughput. A 7–14 day forecast is low confidence until cohort-wide extraction and verified delivery throughput are demonstrated; the remaining development objectives are at risk. Continue substantive cohorts and reusable source metadata extraction rather than relying on hourly personal automation or isolated tags.

### Subsequent checkpoint — December 9: 45 East cohort

The initial Doug Fir checkpoint passed all five workflows on head 0fdf22b8f75677ce804aefb4d14e24356469a963. [Scorecard run 48427827833](https://github.com/julegan/shows/actions/runs/48427827833) measured 416/1,025 specific-interest classifications, 220/374 confirmed music with genre, 154 music genre gaps and 22/32 Doug Fir genre-tagged occurrences, with eight unresolved types and 21 incomplete rosters. These are tested branch results, not merged or deployed results.

Nine additional previously genre-less confirmed music bills at 45 East now have exact occurrence bindings to ten artist evidence records, with source URLs and separate provenance for the Artifakts/parkbreezy bill. The same December 8 population should now reach 425/1,025 specific interests (41.5%), 229/374 confirmed music with genre (61.2%), 600 specific-interest gaps and 145 confirmed music genre gaps. These updated figures are expectations pending CI on the new head; the previous head's checks do not transfer. Total proposed scope: 31 dated occurrences at two venues. Remaining 45 East bills need primary evidence; the January and April anamē records share a ticket URL and a reschedule is reported, so verify with the original promoter before changing either. Do not count a duplicate or canceled event as a genre repair. The remaining ten Doug Fir records also need evidence. Target December 18 remains at risk: on the fixed baseline, approximately 67 specific-interest and 17 known-music genre repairs per calendar day are still needed, before new imports and expiry. Portfolio and live remain unchanged.

### Subsequent checkpoint — December 9: four additional bindings

All five workflows passed on preceding head `a9ba7501c2d7165df1c2c06e3b6f433f2d1ee302` ([scorecard run 48428614825](https://github.com/julegan/shows/actions/runs/48428614825)); the new head must be checked independently. Added Delivery, Victor Jones and The Apricots at Doug Fir and April 17 anamē at 45 East, using original artist/label/venue and promoter evidence in `listing-tags.js`. Red Cube's original calendar confirms April 17; January 16 shares the exact ticket URL but explicit reschedule/removal evidence remains unavailable from the original ticket page. Leave the January raw record unchanged and unclassified, and do not count it as a repair. Both queues remain active. Four new exact identity fixtures cover mismatches and the disputed date. Projected same-snapshot totals (not fresh measured results): 429/1,025 specific interests, 233/377 known music with genre, 596 interest gaps, 144 known-music genre gaps; 35 proposed occurrences, 25/32 Doug Fir genre-tagged. Remaining Doug Fir seven, 45 East eight including disputed January record. Original venue/ticket URLs were intermittently inaccessible via web retrieval; promoter calendar and performer/label pages provided alternate primary evidence. Remaining work: verify Garcia Birthday Band genre, The Palms, Forrest Nolan, Ciarán and DJ-set repertoire, then remaining 45 East and broader cohorts. Required pace remains roughly 66 interest and 16 genre gaps per calendar day to Dec 18; no merge, deployment or review requested. Portfolio release and CI outstanding.

## Current machine-generated observations

- [Latest operational/classification scorecard runs](https://github.com/julegan/shows/actions/workflows/operational-scorecard.yml): approved canonical main metrics, venue/genre/format breakdown, research queues, rolling 30-day workflow reliability. Markdown and JSON observations retained as artifacts; no main-branch writes. A failed/missing observation is not zero.
- [Discovery runs](https://github.com/julegan/shows/actions/workflows/discover.yml): source health, reconciliation, candidate queues and verified/trusted publication. Distinguish proposed data from approved data.
- [Portfolio publishing runs](https://github.com/julegan/portfolio/actions/workflows/sync-shows.yml) and [Portfolio main](https://github.com/julegan/portfolio/tree/main/dist/projects/shows): approved data/code parity, then [public SHOWS](https://julieowens.me/projects/shows/) verification.
- [Open issues](https://github.com/julegan/shows/issues) contain source-specific blockers and exception work; [PRs](https://github.com/julegan/shows/pulls) contain proposed changes.

## Update and delivery discipline

At the start of each human or assistant task, read this ledger and the roadmap, reconcile the latest merged work and reports, and select the highest-priority unfinished outcome. Define an outcome-sized acceptance slice, planned tests and baseline before implementation. Do not create a new initiative simply because existing work is difficult.

Work in small commits but consolidate related changes on a single assistant-owned branch/draft PR per coherent delivery slice. Continue research, implementation, tests and repairs on that branch without asking the owner to approve intermediate steps. Do not open a separate PR for every artist, fixture or documentation edit. Avoid unreviewably large or unrelated changes. Use a draft while incomplete; request owner review only when the package is coherent, checks have passed where observable, and known limitations are described. If execution limits prevent completion, persist a checkpoint and next actions on the branch or PR, resume there on the next authorized run, and do not call the incomplete package ready. Never modify someone else's or the bot's rolling PR without authorization. Do not wait for a merge to perform independent research, testing or preparation that does not depend on that merge.

For a release spanning SHOWS and Portfolio, prepare the complete coordinated release on separate reviewable branches, record dependencies and cache/version parity, and present the required approvals together where safe. Never bypass branch protection, owner merges, source trust, or the approved publication model. A failed check is a repair task, not an automatic owner handoff. Escalate consequential policy/design/cost/security decisions and genuine external-access blockers; routine implementation choices within scope are delegated.

Update this file's dated observations and affected objective rows in the same substantive work PR when evidence changes; do not create a daily documentation-only PR. Where the outcome is still pending merge/deployment, record that explicitly. Automatic scorecard runs refresh quantitative observations without an approval or commit; link to evidence and distinguish measured from unknown. On subsequent work reconcile the preceding release and its verified outcomes. Retain historic baseline or dated comparisons; do not overwrite history to hide regressions. If no substantive change, report no change without opening a PR.

Each delivery report must include objective(s), acceptance slice, before/after counts with scope and denominators where applicable, verification and failed/unrun checks, remaining work and blockers, exact PRs, and owner actions required (if any). Track approval handoffs per outcome slice and across repositories; do not equate PR count or workflow success with operational independence. No new user approval or access is implied by this document.
