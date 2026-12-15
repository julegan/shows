# SHOWS — local music and independent culture

**Canonical source repository** for [SHOWS](https://julieowens.me/projects/shows/), a music-first, genre-inclusive event calendar. Portland is the first operating region. SHOWS combines automated discovery with evidence-backed classification, reviewed changes and a narrowly authorized trusted-original publication lane.

Browse by date (the default), Places or Month; search and filter events; save listings locally and export to a personal calendar. No account is required. Source-listed events are not endorsements or guarantees of availability.

## Objective progress

[**Current objectives, completion criteria and measured progress**](PROGRESS.md) · [Latest automated scorecard](https://github.com/julegan/shows/actions/workflows/operational-scorecard.yml).

## Documentation

| Document | Owns |
| --- | --- |
| [PRODUCT.md](PRODUCT.md) | Vision, scope, principles, non-goals and success measures |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Current system, source lifecycle and regional scalability direction |
| [ROADMAP.md](ROADMAP.md) | Current priorities, future work and deferred decisions |
| [PROGRESS.md](PROGRESS.md) | Outcome ledger, acceptance criteria, baseline and current status |
| [EDITORIAL.md](EDITORIAL.md) | Inclusion, classification, evidence, corrections and publication policy |
| [discovery/README.md](discovery/README.md) | Current discovery operations, registries, reports and troubleshooting |
| [ARTWORK.md](ARTWORK.md) | Image provenance, permissions and backfills |
| [AGENTS.md](AGENTS.md) | Contributor and AI-assisted workflow instructions |
| [discovery/HISTORY.md](discovery/HISTORY.md) | Historical probes, source research and superseded procedures |
| [Issues](https://github.com/julegan/shows/issues) / [PRs](https://github.com/julegan/shows/pulls) | Actionable work and reviewed changes |

Earlier source reviews ([EVENT-SOURCES.md](EVENT-SOURCES.md), [MUSIC-SOURCES.md](MUSIC-SOURCES.md), [VENUE-COVERAGE.md](VENUE-COVERAGE.md)) preserve dated evidence, not current coverage. For actual status, use the machine-readable registries and latest Actions reports.

## Repository and release model

The public beta is prepared for [shows.city](https://shows.city/). The [live alpha](https://julieowens.me/projects/shows/) remains the production fallback before and during cutover. See the [release checklist](RELEASE-BETA.md) and [release notes](CHANGELOG.md).


- This repository owns canonical app code, approved data, source adapters and editorial decisions.
- [julegan/portfolio](https://github.com/julegan/portfolio) hosts the reviewed public copy in `dist/projects/shows/`. Retain the snapshot as a migration fallback until standalone verification and owner-approved cutover are complete.
- `events.js` is the canonical event snapshot. `program.js` and `listing-tags.js` prepare editorial and classification evidence; `app.js`, `index.html` and CSS render the experience. `preview.css` is production CSS despite its name.
- `discovery/venues.json`, `discovery/sources.json` and `scripts/` define venue identities, source connections and importers.
- The [daily discovery workflow](.github/workflows/discover.yml) collects records, artwork and reports. The reviewed [trusted-source policy](discovery/trusted-sources.json) permits only qualifying append-only originals; all other event changes and new code/configuration remain review-only.
- [Portfolio sync](https://github.com/julegan/portfolio/blob/main/.github/workflows/sync-shows.yml) independently validates the narrow trusted-additive lane or opens/refreshes a rolling publication PR. UI and classification code require a coordinated release separately from the event dataset. See [discovery operations](discovery/README.md).

## Running and testing

SHOWS uses static HTML, CSS and browser JavaScript, with no required application backend or bundler. Serve locally:

```sh
python3 -m http.server 8000
```

Open http://localhost:8000. Run focused checks before PRs:

```sh
node --check app.js
node --check events.js
node tests/validate.js
node tests/music-filters.js
node tests/discovery.js
```

See [CI](.github/workflows/check.yml) for more extensive checks. Automated WCAG checks do not replace keyboard, screen-reader and real-device QA.

## Feedback and contributions

The feedback form accepts missing shows, corrections, cancellations and general feedback. It creates public GitHub review issues when configured. Leave personal information out of reports. See the [release guide](RELEASE-BETA.md) for the independent receiver.

Start with [AGENTS.md](AGENTS.md). Keep docs and issues current when decisions change. Preserve source evidence and diagnostic workflows that remain necessary. Do not restore the retired `preview-a/` or `preview-b/` routes or legacy renderer.
