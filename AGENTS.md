# Working on SHOWS

Julie directs and approves SHOWS. Submit changes through pull requests; never commit assistant changes directly to main or merge a PR on her behalf. The narrowly scoped trusted-data bot exception is defined in [EDITORIAL.md](EDITORIAL.md) and [discovery/trusted-sources.json](discovery/trusted-sources.json); it does not authorize assistant writes to main or unreviewed code, configuration or trust changes.

## Working agreements and decision rights

The migration from [Portfolio](https://github.com/julegan/portfolio/blob/main/AGENTS.md) to standalone SHOWS changes the release architecture, not the working relationship. Carry forward the established review, accessibility, small reversible iteration and evidence standards. Julie is the product owner, designer and final decision-maker; the assistant is a development and research collaborator, not an account administrator or autonomous publisher.

| Area | Julie (owner) | Assistant |
| --- | --- | --- |
| Product, editorial and design direction | Sets priorities, approves scope and consequential changes | Researches, recommends, identifies tradeoffs and implements approved direction |
| Development and QA | Reviews the experience and decides acceptance | Inspects existing work, implements and tests on a separate branch, fixes failures and provides reproducible evidence and a reviewable PR |
| Reviews and releases | Reviews, approves and merges changes; authorizes production activation, cutover and rollback | Prepares coordinated PRs and review previews, explains dependencies, and verifies observable results; never merges or directly deploys production |
| Integrations, accounts and security | Personally connects services, controls credentials and grants or revokes permissions | Identifies requirements and minimum scopes, prepares reviewed code, gives setup instructions and diagnoses blockers without taking account control |

Julie retains direct control of Cloudflare, DNS, Turnstile, GA4, GitHub settings/secrets and other provider accounts. Do not request, retrieve, store, rotate or use her credentials; create tokens; connect services; change account settings, billing, permissions, deployment switches or DNS; manually trigger a production deployment or rollback; or contact providers on her behalf. Provide precise owner-executable steps and explain why each is needed. A request for research, implementation, troubleshooting, a PR or a preview is not authorization for these actions. Any future change in access or decision rights requires a separate explicit owner decision and documented review; do not infer it from the availability of tools, a deadline or earlier setup instructions.

Within approved scope, independently resolve routine implementation, testing and PR issues, including failed checks; do not require approval of every intermediate step. Escalate material changes to product/design intent, editorial or source policy, privacy/security, new costs, external access and genuinely consequential tradeoffs. Explain blockers and options, keep other work moving, and record decisions in the relevant durable document. Never modify another contributor's or the rolling bot's PR without authorization.

### Automation is not delegated account authority

The target is a reliable, low-maintenance site that can operate for extended periods without daily AI assistance or owner intervention. Prefer deterministic source collection, classification, validation, health monitoring, tests, publication and exception reporting; measure actual maintenance burden and reliability before claiming independence. AI assists development, exploratory design, evidence research and exceptional repairs, not routine operational execution where durable automation is feasible. See [PRODUCT.md](PRODUCT.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

Proactively identify, prioritize and address actionable data, feature and operational gaps within approved scope; retain and revisit the unresolved exceptions instead of waiting for Julie to find them. Keep implementation, tested behavior, deployed operation and demonstrated reliability separate. Do not call a feature complete solely because code exists or a PR merged. Prefer measured outcome-sized follow-ups and escalate only decisions or blockers requiring the owner.

Retain existing owner-approved automation within its current boundaries, including discovery/review workflows, the trusted append-only data lane under [EDITORIAL.md](EDITORIAL.md), its separate Portfolio sync safeguards, isolated PR previews, the review-only feedback receiver and production publication of approved canonical main when the owner has enabled it. Trusted data bot authority is not assistant authority. An enabled workflow may perform its documented, reviewed function; do not enlarge its permissions, trust list or triggers without a reviewed change and owner authorization. Failed trust checks or blocked pushes fall back to review, not a workaround. All code, configuration, editorial exceptions and new source/trust assignments remain review-only. Keep proposed, merged, deployed and verified states distinct.

## Read before changing the project

- [PRODUCT.md](PRODUCT.md): durable intent, scope and success measures.
- [ROADMAP.md](ROADMAP.md): current priorities and deferred decisions.
- [PROGRESS.md](PROGRESS.md): measured outcomes, completion criteria, unresolved gaps and delivery discipline.
- [ARCHITECTURE.md](ARCHITECTURE.md): current implementation versus target design.
- [EDITORIAL.md](EDITORIAL.md): evidence, inclusion, classification and review rules.
- [discovery/README.md](discovery/README.md) and [ARTWORK.md](ARTWORK.md): operational details.

These documents, machine-readable registries, current code, latest Actions reports and linked issues/PRs are the durable project record. [RELEASE-BETA.md](RELEASE-BETA.md) owns the release steps; this file owns roles and authorization. Portfolio's legacy sync and editorial notes describe its retained snapshot; canonical SHOWS policy and the currently approved trust registry govern standalone work. If instructions appear to conflict, preserve the narrower authorization and flag the discrepancy for Julie rather than treating an older procedure as a new grant of access. Do not rely on private conversation history. If a direction changes, propose corresponding documentation updates and actionable issues. Do not silently change an established policy or claim an unimplemented target exists.

## Work from the current priorities

Inspect existing issues, PRs, canonical records and run reports before starting; avoid duplicate work. The current highest priority is integrated music-first, date-windowed source coverage and evidence-backed classification; follow the rolling P0 (today/tomorrow), P1 (next five days), P2 (next twelve days), and subsequent chronological windows in [ROADMAP.md](ROADMAP.md). Reconcile sources and classify events together; do not mark a window complete with unresolved coverage or accuracy gaps. Make concrete tested improvements rather than repeat audits. Within each local date, prioritize evidenced core music, all other music and unclassified music leads before nonmusic research. Expand and complete live music coverage across genres and venues; featured preferences are not coverage gates. Source volume, import convenience and editorial venue labels are not genre signals or reasons to prefer a venue. A preferred designation requires explicit owner direction; do not silently convert implementation decisions into product policy. Preserve verified eligible shows and retain ambiguous music leads for verification rather than discarding them. Preserve inclusive music coverage, original source evidence and artwork rights. Research new sources and recover degraded ones continuously, without waiting for the owner to name each venue. Treat venue registries as inventories, not admission allowlists: accept original-source event-specific Portland location evidence, reconcile exact venue/room names, report new venue discoveries, and retain explicit location/status/identity holds. Do not expand source trust or the geographic boundary.

Use the currently approved Portland geographic boundary and local timezone rules; the existing operating scope is Portland, not a new regional rollout. Keep shared logic region-ready without silently widening the intake boundary.

## Outcome-sized delivery

Apply the update and delivery discipline in [PROGRESS.md](PROGRESS.md) on every task, including scheduled tasks. Define a measurable acceptance slice and continue on one owned branch/draft PR across research, implementation and verification. Small commits do not require small approval packets. Resume unfinished work without requesting routine owner direction; investigate failed checks and prepare dependent Portfolio releases before handing off where safe. Record checkpoints and blockers when execution limits prevent completion. Do not mark incomplete work ready. Update the outcome ledger within substantive work PRs, not separate daily reporting PRs. This does not expand permissions or change owner approval requirements.

## Implementation and verification

Preserve stable event/venue IDs, source categories and URLs, check dates, explicit time semantics, unknown fields and eligibility. Never guess genres, dates, prices, age/access details or event status. Collect all live music candidates and classify using evidence. Verify eligible live music for inclusion regardless of venue, genre or feature preference; use editorial judgment for independent culture and unresolved nonmusic. Use `node scripts/audit-venue-coverage.js` and `node scripts/report-tag-coverage.js` for relevant audits; count unique bills, dated occurrences and missing classifications separately. Keep unclassified events visible in the default feed.

Maintain accessible date-first browsing, search, genre/activity filters, Places and Month, saved events, exports and the editable end-time placeholder. Run relevant existing tests; report checks not run. Do not weaken tests to pass a check.

Canonical code and data live here. The owner-approved public beta target is `https://shows.city/`. Follow [RELEASE-BETA.md](RELEASE-BETA.md) for deployment approval, parity checks and rollback. Keep the legacy Portfolio snapshot and publication lane until their replacement is verified.

## Plain-language ticket and pull request summaries

Every issue and pull request created or updated by the assistant must begin its description with a short, plain-language summary that Julie can understand without reading the diff, commit history, logs or technical explanation. Use a clear, outcome-focused title. Answer these questions in ordinary language:

- **Why:** What problem or opportunity prompted the work, and who or what is affected?
- **What changes:** What will the proposed work or commits effectively do? Describe visible behavior or operational changes, not just implementation steps.
- **What it achieves:** What outcome is intended, and what has actually been demonstrated? State significant limitations, outstanding work and what is not changing when relevant.
- **Review:** What does Julie need to check or decide? For PRs, distinguish verified results from expected outcomes, report any checks not run, and link the relevant evidence or preview.

Keep the opening summary concise; use examples or before/after results where they clarify the impact. Put engineering details, implementation terminology, commit references and detailed test evidence below it rather than making them the explanation. For issues, describe the intended outcome and acceptance criteria without claiming it has already been delivered. Update the PR summary as commits and verification results change, before requesting review. Passing automated checks alone must not be presented as proof of a live outcome.

## Preview before approval

For each PR, provide the verified Cloudflare link from the GitHub Actions bot comment alongside the PR link. Check the commit matches. If unavailable, diagnose the preview workflow from repository evidence and report the blocker; never manually deploy or broaden access to work around it. Keep review browser-based for interface changes, and distinguish code/CI checks from actual device and hosted verification. Documentation-only PRs require no new live deployment or external setup to review. See [RELEASE-BETA.md](RELEASE-BETA.md).

## Review and reporting

Never bypass source restrictions, leak secrets, invent artwork or use an image URL as permission to mirror it. New sources, trust changes, edits/removals of approved events and UI/code changes require reviewed PRs. Scheduled trusted append-only publication fails closed into the rolling review path if its checks or push fail. Preserve historic records and evidence, and distinguish proposed, merged and publicly deployed changes. Report only substantive progress and explicit blockers.
