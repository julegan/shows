# Working on SHOWS

Julie Owens directs and approves SHOWS. Submit changes through pull requests; never commit assistant changes directly to main or merge a PR on her behalf. The narrowly scoped trusted-data bot exception is defined in [EDITORIAL.md](EDITORIAL.md) and [discovery/trusted-sources.json](discovery/trusted-sources.json); it does not authorize assistant writes to main or unreviewed code, configuration or trust changes.

## Read before changing the project

- [PRODUCT.md](PRODUCT.md): durable intent, scope and success measures.
- [ROADMAP.md](ROADMAP.md): current priorities and deferred decisions.
- [ARCHITECTURE.md](ARCHITECTURE.md): current implementation versus target design.
- [EDITORIAL.md](EDITORIAL.md): evidence, inclusion, classification and review rules.
- [discovery/README.md](discovery/README.md) and [ARTWORK.md](ARTWORK.md): operational details.

These documents, machine-readable registries, current code, latest Actions reports and linked issues/PRs are the durable project record. Do not rely on private conversation history. If a direction changes, propose corresponding documentation updates and actionable issues. Do not silently change an established policy or claim an unimplemented target exists.

## Work from the current priorities

Inspect existing issues, PRs, canonical records and run reports before starting; avoid duplicate work. The current highest priority is full-calendar evidence-backed classification; read [ROADMAP.md](ROADMAP.md) for the next work. Make concrete tested improvements rather than repeat audits. Preserve inclusive music coverage, original source evidence and artwork rights. Research new sources and recover degraded ones continuously, without waiting for the owner to name each venue.

Use the currently approved Portland geographic boundary and local timezone rules; the existing operating scope is Portland, not a new regional rollout. Keep shared logic region-ready without silently widening the intake boundary.

## Implementation and verification

Preserve stable event/venue IDs, source categories and URLs, check dates, explicit time semantics, unknown fields and eligibility. Never guess genres, dates, prices, age/access details or event status. Collect eligible listings before classification. Use `node scripts/audit-venue-coverage.js` and `node scripts/report-tag-coverage.js` for relevant audits; count unique bills, dated occurrences and missing classifications separately. Keep unclassified events visible in the default feed.

Maintain accessible date-first browsing, search, genre/activity filters, Places and Month, saved events, exports and the editable end-time placeholder. Run relevant existing tests; report checks not run. Do not weaken tests to pass a check.

Canonical code/data lives here; the public site is deployed from `julegan/portfolio` at `dist/projects/shows/`. Coordinate UI, classification code and cache-version changes in the portfolio release and preserve the return link to `/projects/`. Do not create a separate deployment without approval.

## Review and reporting

Never bypass source restrictions, leak secrets, invent artwork or use an image URL as permission to mirror it. New sources, trust changes, edits/removals of approved events and UI/code changes require reviewed PRs. Scheduled trusted append-only publication fails closed into the rolling review path if its checks or push fail. Preserve historic records and evidence, and distinguish proposed, merged and publicly deployed changes. Report only substantive progress and explicit blockers.
