# SHOWS original event artwork

SHOWS uses event-specific flyers and artist photographs from original organizer and venue event pages when available. See [EDITORIAL.md](EDITORIAL.md) for eligibility, evidence and review policy, and [discovery/README.md](discovery/README.md) for the refresh and publication process.

## Evidence, rights and presentation

- Importers may read Event JSON-LD images, event-page `og:image` / `twitter:image` metadata and source-specific image fields. Use the image for the particular event, not a generic venue logo, favicon or placeholder.
- Preserve `artwork.url`, `artwork.sourceUrl`, `artwork.origin` and attribution. Do not invent imagery, strip credits, watermarks or branding, or crop original proportions.
- An accessible source URL does not establish permission to download, mirror, cache or redistribute the image. Confirm usage rights and maintain an opt-out for source owners. Pending-rights artwork is excluded from the trusted append-only publication lane.
- The title and event details remain readable without the flyer; images are decorative when the equivalent information is already in the card text. Preserve a neutral fallback for missing or broken images, source attribution and WCAG 2.1 AA testing.
- Missing images remain missing until an evidence-backed proposal is reviewed. A venue-wide calendar or blocked source is not sufficient evidence to attach an image to a particular event.

## Daily refresh

The [combined discovery workflow](.github/workflows/discover.yml) runs discovery and artwork backfill on the same working dataset. It proposes artwork changes through the rolling canonical review PR; subsequent refreshes can update that bot-owned PR under the safeguards described in [discovery operations](discovery/README.md).

The current [artwork collector](scripts/backfill-artwork.js) prioritizes **all eligible today/tomorrow original event pages**, including events that already have artwork and events of unconfirmed or non-music type. These freshness checks are not capped by the older-artwork backlog budget. Beyond tomorrow, the collector rotates bounded missing-music-artwork batches across the coming week and longer horizon. It does not backfill past events. A matching source title alone does not establish that the date, time or event status is correct.

### Black Water flyer matching

The combined refresh reuses the bounded PDX//SUBVERT public roster collector for original Black Water flyers. Its decoded Flight chunks are joined before parsing records. A failed/ambiguous payload is a source-health warning and explicit failed-source report, not a clean zero-result scan. A unique approved occurrence must match the original local date and Black Water room plus either its exact already-reviewed flyer link or at least two distinct whole artist names. Held or cancelled source records, pending status/identity changes, competing matches and existing artwork (including denied rights) are excluded. Proposals add original image URL and attribution with rights pending to the rolling review PR; no images are mirrored, no clock or other approved facts are changed, and the trusted lane cannot publish these edits. The artwork backfill report still separately measures supported individual HTML event pages; this additional roster path is documented in the PDX//SUBVERT report.

## Manual backfills and troubleshooting

The separate **Propose existing event flyers** GitHub Action remains available for focused manual batches. Use zero-based batch inputs and inspect the current workflow and collector for applicable limits. The combined refresh also supports a manual older-artwork batch override while retaining eligible near-term checks.

Inspect the Actions summary and retained report for attempted pages, proposals, source failures and missing-image reasons. No new image proposals may be a valid result. Distinguish blocked or unsupported sources from an actual absence of artwork; never bypass access restrictions. Improve event-specific original-source connections before repeating fruitless backfills.

Approved artwork changes reach the deployed calendar through the portfolio review/sync process. Do not assume a proposed or canonical-only change is live.
