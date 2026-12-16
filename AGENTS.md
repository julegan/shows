# Working on SHOWS

Julie directs and approves SHOWS. Submit changes through pull requests; never commit assistant changes directly to main or merge a PR on her behalf. The narrowly scoped trusted-data bot exception is defined in [EDITORIAL.md](EDITORIAL.md) and [discovery/trusted-sources.json](discovery/trusted-sources.json); it does not authorize assistant writes to main or unreviewed code, configuration or trust changes.

## Read before changing the project

- [PRODUCT.md](PRODUCT.md): durable intent, scope and success measures.
- [ROADMAP.md](ROADMAP.md): current priorities and deferred decisions.
- [PROGRESS.md](PROGRESS.md): measured outcomes, completion criteria, unresolved gaps and delivery discipline.
- [ARCHITECTURE.md](ARCHITECTURE.md): current implementation versus target design.
- [EDITORIAL.md](EDITORIAL.md): evidence, inclusion, classification and review rules.
- [discovery/README.md](discovery/README.md) and [ARTWORK.md](ARTWORK.md): operational details.

These documents, machine-readable registries, current code, latest Actions reports and linked issues/PRs are the durable project record. Do not rely on private conversation history. If a direction changes, propose corresponding documentation updates and actionable issues. Do not silently change an established policy or claim an unimplemented target exists.

## Work from the current priorities

Inspect existing issues, PRs, canonical records and run reports before starting; avoid duplicate work. The current highest priority is integrated date-first source coverage and evidence-backed classification; follow the rolling P0 (today/tomorrow), P1 (next five days), P2 (next twelve days), and subsequent chronological windows in [ROADMAP.md](ROADMAP.md). Reconcile sources and classify events together; do not mark a window complete with unresolved coverage or accuracy gaps. Make concrete tested improvements rather than repeat audits. Preserve inclusive music coverage, original source evidence and artwork rights. Research new sources and recover degraded ones continuously, without waiting for the owner to name each venue. Treat venue registries as inventories, not admission allowlists: accept original-source event-specific Portland location evidence, reconcile exact venue/room names, report new venue discoveries, and retain explicit location/status/identity holds. Do not expand source trust or the geographic boundary.

Use the currently approved Portland geographic boundary and local timezone rules; the existing operating scope is Portland, not a new regional rollout. Keep shared logic region-ready without silently widening the intake boundary.

## Outcome-sized delivery

Apply the update and delivery discipline in [PROGRESS.md](PROGRESS.md) on every task, including scheduled tasks. Define a measurable acceptance slice and continue on one owned branch/draft PR across research, implementation and verification. Small commits do not require small approval packets. Resume unfinished work without requesting routine owner direction; investigate failed checks and prepare dependent Portfolio releases before handing off where safe. Record checkpoints and blockers when execution limits prevent completion. Do not mark incomplete work ready. Update the outcome ledger within substantive work PRs, not separate daily reporting PRs. This does not expand permissions or change owner approval requirements.

## Implementation and verification

Preserve stable event/venue IDs, source categories and URLs, check dates, explicit time semantics, unknown fields and eligibility. Never guess genres, dates, prices, age/access details or event status. Collect eligible listings before classification. Use `node scripts/audit-venue-coverage.js` and `node scripts/report-tag-coverage.js` for relevant audits; count unique bills, dated occurrences and missing classifications separately. Keep unclassified events visible in the default feed.

Maintain accessible date-first browsing, search, genre/activity filters, Places and Month, saved events, exports and the editable end-time placeholder. Run relevant existing tests; report checks not run. Do not weaken tests to pass a check.

Canonical code and data live here. The owner-approved public beta target is `https://shows.city/`. Follow [RELEASE-BETA.md](RELEASE-BETA.md) for deployment approval, parity checks and rollback. Keep the legacy Portfolio snapshot and publication lane until their replacement is verified.

## Preview before approval

For each PR, provide the verified Cloudflare link from the GitHub Actions bot comment alongside the PR link. Check the commit matches. If unavailable, diagnose the preview workflow and report the blocker. Keep review browser-based. See [RELEASE-BETA.md](RELEASE-BETA.md).

## Review and reporting

Never bypass source restrictions, leak secrets, invent artwork or use an image URL as permission to mirror it. New sources, trust changes, edits/removals of approved events and UI/code changes require reviewed PRs. Scheduled trusted append-only publication fails closed into the rolling review path if its checks or push fail. Preserve historic records and evidence, and distinguish proposed, merged and publicly deployed changes. Report only substantive progress and explicit blockers.
