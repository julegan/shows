# Coffin Club and High Limit Room — provider-source readiness

Reviewed October 21, 2026. These are **priority music venues**, not optional calendar fillers. Their official pages were inspected from a GitHub Actions runner. Neither has been enabled for automated discovery in this change.

## The Coffin Club — VenuePilot

- Official page: https://thecoffinclubpdx.com/
- Official website embeds the VenuePilot event widget for public account **3434**; its initial HTML is not a static dated event feed.
- Provider documents a **read-only GraphQL API** at https://public.api.venuepilot.com/graphql for publicly announced events. It requires a **provider-issued 64-character application ID**, sent in `x-vp-app-id`; the public website widget configuration is **not** an API credential.
- Vendor's official documentation: https://docs.venuepilot.com/public/reference and https://docs.venuepilot.com/public/types
- The integration in `scripts/coffin-venuepilot.js` supports pagination and maps only explicitly dated and allowed **The Coffin, 421 SE Grand Ave, Portland** listings into review candidates, while holding canceled or venue-mismatched records. Official image URLs retain source attribution and `usageApproved: null`.
- No extra artist, ticket or showtime details are inferred. No event is published automatically. No credential is written to source files or logs.

**Activation sequence, requiring explicit source permission:**

1. Request a VenuePilot **public API application ID**, scoped to The Coffin account 3434, with permission to use announced event metadata for a community calendar. Do not substitute the public widget's numeric account ID or any embedded site configuration as an application ID.
2. Store the separately issued ID as the SHOWS repository Actions secret `COFFIN_VENUEPILOT_APP_ID`. Never paste it into a PR, code file or discussion.
3. Manually run **Actions → Probe official Coffin Club event API (review-only)**. The check verifies access, venue identity, dates and page coverage but does not save or publish events.
4. After a successful real probe, open a PR to change `discovery/sources.json` entry `coffin-club` from `adapter-needed` to `pilot-enabled`; continue using normal editorial PR review and separate Portfolio sync. Do not activate before this live proof.

Until then, keep looking at original artist/promoter event pages and venue ticket links as supplemental leads, but do not infer missing showtimes from cards, search snippets or venue reputation.

## High Limit Room — Afton Tickets

The daily SOS Booking source recovers Portland dates that the organizer publishes, including its own High Limit Room bills. Its [past SPY / FEBRUARY bill](https://www.sosbookingandproduction.com/booking/2026/10/28/spy-february) confirms the relationship. The December 14 live roster had zero upcoming Portland items. Complete room coverage still depends on the authorized calendar tracked in [#75](https://github.com/julegan/shows/issues/75).

- Official events: https://highlimitroompdx.com/shows/
- Venue's website publicly identifies **Afton** as its ticketing provider. The official shows page embeds Afton Tickets' checkout widget; public first-response HTML does not include a dated event list.
- No provider-documented, authorized read-only event listing API, ICS/RSS export, or stable venue-specific JSON source was verified. Its public widget configuration is not a general-purpose API credential.
- **Next step:** seek an authorized event-calendar feed or source-specific export from High Limit Room / Afton. Evaluate public original event pages and confirm date/year, showtime vs doors, venue address, changes and cancellation before any importer is enabled.
- Do not use resale site listings as a substitute for an official source and do not claim empty initial HTML means no shows.

## Guardrails

- Primary sources, source provenance, explicit Pacific date/offset and editorial review are required for each proposed event.
- Respect access controls and venue/vendor usage permissions. No credential guessing, private endpoint probing or bypassing authentication.
- Existing events remain untouched, and `No Fun` remains secondary and paused for daily intake.

## November 1, 2026 — provider source verification

### Coffin Club

VenuePilot's [official API reference](https://docs.venuepilot.com/public/reference) and [schema documentation](https://docs.venuepilot.com/public/types) still support the already-coded read-only GraphQL integration (announced events, IDs, UTC start and door times, canceled status, images and pagination). The public VenuePilot widget account identifier 3434 is not an API credential. VenuePilot instructs partners to request a separately provisioned app ID through the venue's account manager.

This branch wires the daily discovery workflow to the GitHub Actions secret `COFFIN_VENUEPILOT_APP_ID`. It does not create an app ID or activate the source. The `coffin-club` adapter remains `adapter-needed` until the credential has been authorized, stored as a secret, and confirmed by the [read-only Coffin probe](https://github.com/julegan/shows/actions/workflows/probe-coffin.yml). After that, inspect original events and duplicates before a separate activation PR.

### High Limit Room — official HTML findings

The [successful November 1 runner probe](https://github.com/julegan/shows/actions/runs/41347897664) fetched only the official `https://highlimitroompdx.com/shows/` page and reported **zero** static iframe references, original ticket links, JSON-LD Event blocks or dated time markers. The source HTML mentions **Afton**, and it loads two unrelated GoDaddy scripts. The page's initial HTML does not provide a reliable confirmed dated-event feed; this does **not** mean the venue has no upcoming shows. The probe did not access any Afton widget or private checkout API.

High Limit Room's [official general contact](https://highlimitroompdx.com/contact/) is **highlimitroompdx@gmail.com**. Ask for a permissioned read-only machine-readable calendar (JSON, RSS or iCalendar) or published provider integration, event-specific links, time zone and doors/show distinctions, and image reproduction terms. Keep the source `adapter-needed` until a real dated feed is validated. Do not manufacture event counts or event starts from marketing text.

### Review-only safeguards

Neither source was activated; no approved events, images or portfolio snapshot changed. The High Limit HTML diagnostic is manual-only after this check, with fixtures in regular CI. Source unavailability must never imply cancellation or zero upcoming events.

### December 10, 2026 — High Limit Room source recovery

The official venue /shows/ page still contains no readable dated roster in the static response. The official venue FAQ confirms Afton ticketing and explicitly notes that advance ticket links may be absent for incomplete lineups, door-only benefit shows and last-minute bookings. Seven original Afton event links recovered through public lead pages all returned a JavaScript robot-verification screen. No attempt to defeat that control was made; do not repeatedly request them automatically or treat them as cancellations. See #75.

| Priority (Dec 10 baseline) | Lead | Original Afton link (access challenged) | Disposition |
|---|---|---|---|
| P0 Dec 10 | Sunday Cruise / Friend | https://aftontickets.com/event/buyticket/p79pplp39k | Artist-confirmed date and venue: https://www.friendtheband.com/tour and https://linktr.ee/sundaycruiseband; staged date-only with independently sourced punk/indie/rock genres. Complete roster, showtime and status unverified. |
| P0 Dec 11 | Bleakhouse Winter Benefit for Palestine | https://aftontickets.com/event/buyticket/3rx7545291 | Multiple secondary leads; original organizer announcement still required. |
| P0 Dec 11 | Midnight Creature | https://aftontickets.com/event/buyticket/gl9e7zeqx5 | Feral Kickz public organizer account identified, pilot API live verification pending. |
| P1 Dec 12 | Nothing Less Than Angels | https://aftontickets.com/event/buyticket/1qjwwgnrj7 | First-party event verification outstanding. |
| P1 Dec 15 | Hardcore Hell | https://aftontickets.com/event/buyticket/27x033p8xd | First-party event verification outstanding. |
| P2 Dec 19 | Train Breaks Down | https://aftontickets.com/event/buyticket/z59rddvzjq | Original status inaccessible; do not infer sold out. |
| P2 Dec 26 | Carny Cumm / Zap Pack / Assistant Manager / Fopo | https://aftontickets.com/event/buyticket/57jml1yr9v | First-party event verification outstanding. |

Mammoth NW is already an enabled supplemental original-promoter source (Riley!, Caskets, Dying Fetus in the approved future inventory). It does not represent the venue's complete roster. The existing daily PDX//SUBVERT public scene-lead collector now emits a date-prioritized High Limit Room reconciliation queue without an extra request. In addition, a bounded read-only Feral Kickz organizer pilot uses the documented public Bluesky author feed (https://docs.bsky.app/docs/api/app-bsky-feed-get-author-feed), exact account DID confirmed on https://bsky.app/profile/feralkickz.bsky.social. It only reports relevant authored announcement leads, rejects reposts and unrelated posts, holds ambiguous dates and status language, and cannot publish events or fetch images. The live response was not accessible in the current research environment; PR-scoped GitHub runner probe and fixture tests are required before claiming reliable access. The existing discovery workflow retains source-hold or review evidence; no additional schedule. Do not enable high-limit as a full importer or alter trust policy on this evidence.

For completeness, seek the venue's permissioned JSON/ICS calendar or documented Afton feed, and coverage of door-only/last-minute announcements; use the official general contact highlimitroompdx@gmail.com. No request has been sent. Ask for stable event IDs, start/door semantics, local time zone, update/cancellation indications, and rights to link artwork. The technical source and confirmation requirements in #75 remain open.

**Live pilot outcome (December 10):** [48639300913](https://github.com/julegan/shows/actions/runs/48639300913) successfully read 30 public organizer feed entries and identified six venue-specific review leads. A second [48639647602](https://github.com/julegan/shows/actions/runs/48639647602) read 30 entries and reported five after excluding a historical event with an explicit numeric date. Downloaded report artifacts confirmed original posts for [Midnight Creature](https://bsky.app/profile/did:plc:q7zdy4nukgxl2hy3otgyh7wa/post/3n3x67g2ek22x) and [UnderRuneStuck](https://bsky.app/profile/did:plc:q7zdy4nukgxl2hy3otgyh7wa/post/3n44aetjqls2q); neither is counted as a verified upcoming event while the event date/year remains ambiguous. Remaining historical undated posts are leads/holds, not future occurrences. Follow-up change retains original authored flyer alt text separately and records post timestamp as provenance, never as event date. Fresh exact-head checks pending. This is demonstrated public organizer access, not proof of complete venue coverage or activation of the full adapter.

**777 Booking source relationship (owner-supplied Instagram bio links, December 10):** High Limit Room, Northwest Hardcore Fest via Friends of Noise, and Afton Tickets. The bio links are owner-observed; independent reporting corroborates the relationship: [July 28, 2026 organizer interview](https://www.wweek.com/music/2026/07/28/the-music-festival-at-the-center-of-portlands-new-hardcore-scene/) documents the 2026 festival at The Off Beat in partnership with Friends of Noise, and [No Echo organizer interview](https://noecho.net/features/northwest-hardcore-fest-2026-portaits) confirms 777 Booking hosted it. Treat venue, promoter, festival, and ticket provider as distinct entities. The existing Friends of Noise [calendar](https://calendar.friendsofnoise.org/) is already a live-tested Off Beat source (run 40973251804, nine dated detail records); do not create a redundant importer or claim it is High Limit Room's full roster. The existing calendar parser now preserves dated, event-specific other-venue cards as explicit review holds with original venue and URL instead of a generic rejection. Scope remains The Off Beat; no cross-venue automatic admission or venue-genre inference. Fixture added for High Limit Room. Direct current calendar access from web research was unavailable; actual cross-venue inventory remains unverified. Monitor any new first-party cross-venue cards, reconcile by actual venue/date/identity, and verify genre simultaneously. See #95 and #75.


### December 10 afternoon — original artist recovery and persistent organizer queue

- [Discovery run 48643858513](https://github.com/julegan/shows/actions/runs/48643858513) completed; bounded Feral Kickz feed examined 30 entries and retained five review leads. Sunday Cruise / Friend (Dec 10) was staged in [rolling review #293](https://github.com/julegan/shows/pull/293), not published. Its current mergeability is false; refresh the rolling bot review on main, do not overwrite it manually.
- Dec 11 P0: [Dancing Plague's artist-hosted Bandcamp tour](https://dancingplague.bandcamp.com/track/heart-so-close) lists High Limit Room on Dec 11, and the artist's own tags support Goth & darkwave, Industrial & EBM and Electronic & dance. [Dated press](https://post-punk.com/portlands-dancing-plague-shares-video-for-romantic-synthpop-single-heart-so-close-new-album-endlessness-announced/) corroborates the date. [GDP concert listing](https://www.bandsintown.com/e/109253160-gdp-at-high-limit-room?came_from=3110) supplies benefit bill details in indexed text but its time fields conflict; live page was unavailable. Stage one date-only event with explicit status/time/lineup uncertainty and no copied artwork. Same-day distinct Midnight Creature remains a separate unresolved lead, not a duplicate or cancellation. Other original ticket pages remain access-challenged; no repeated ticket-page probes.
- Additional secondary leads for Dec 29 (toy drive) and Jan 7 (Sailor Set Sail et al.) from https://hitpdx.com/venue/high-limit-room, and Feb 24 (Madball with Brick By Brick and Cutthroat, newly announced per https://www.theprp.com/2026/12/10/news/madball-announce-west-coast-north-american-tour-with-brick-by-brick-cutthroat/). Hold until original artist/promoter confirmation and reconciliation with existing inventory; not a verified roster.
- Proposed daily discovery now restores a bounded 500-row public organizer lead history artifact (90-day retention for artifact and undated leads, dated past leads expire from active queue). Preserve first/last observation, recompute local priority, distinguish unseen-in-window from source unavailable; neither implies cancellation. Stable original post IDs dedupe, and all records remain review-only. No extra request, new schedule, automatic publication or change to source trust. Live restore/upload across two main runs remains to be verified after merge.

Full venue coverage still unknown; #75 remains open. The source-owner request for an authorized calendar and flyer permissions has not been sent.

### December 27 — High Limit Room public provider-reference recovery

The official venue page and Afton checkout remain inaccessible in this pass; no documented public read-only Afton calendar API/export was established. Do not bypass the challenge or infer inventory from failed requests. The public [Indie DateBook room page](https://indiedatebook.com/portland/venue/high-limit-room-1hiab46) exposes original Afton ticket and provider-hosted event-image URLs. A bounded ordinary HTML read yielded eight visible cards and eight exact provider pairs; more records exist outside the visible page (inventory unknown). The research-only daily adapter pairs visible room cards to public page state by exact occurrence ID and provider ticket ID, whitelists original URLs, and reports candidate dates as unverified. No images downloaded by the job; no new publisher permissions, trusted sources, or schedules. Changes to the page or access failures are a source hold, not empty inventory.

Original artwork explicitly verifies January 5 (Small Town Sci-Fi, Star Eyes / House of Warmth / Uglyjug / Solution Honey) and January 13 (Feral Kickz UnderRuneStuck #3, artist-led DJ/drag night, not live bands). A separately circulated original No Leaders, Please! tour poster dated December 28 names High Limit Room and The MayAfter, despite the secondary page's mistaken "High Dive Room" transcription; paired with the exact Afton event reference and dated secondary corroboration, this supports the event/date only. The December 28 provider image is a collage, not a dated flyer. Clock, full support bill, price and admission remain unverified. Do not copy the redistributed artwork. December 29 Mile45, January 7 Sailor Set Sail, January 14 Destroy All! Humans and January 23 Death Parade are still leads: their ticket-provider images lack original event-specific date or room evidence; January 23 secondary bill naming also conflicts (Orc/Ogre). Existing January 2 Lane Amore retained. No ticket availability or cancellation claim.

Artist-owned release metadata establishes five reusable players on three approved/proposed bills: Star Eyes, House of Warmth, Solution Honey, SabuNari and Frums. The artist-owned It's You! It's Me! And There's Dancing! release (album 145152687, https://itsyouitsmeandtheresdancing.bandcamp.com/album/if-you-love-your-friends-tell-them) is a confirmed catalog lead; attachment to December 28 awaits independently confirmed support billing. Do not bind generic names globally or infer an artist has no Bandcamp because one search did not resolve it.

Next: request an authorized public calendar export/read-only feed from the venue or Afton (owner decision). Continue original organizer, public artist and promoter surfaces as complementary sources even when an authorized ticket feed exists. Keep Goodfoot/Get Down live music coverage as separate source-gap priorities. Review near-term held dates first.
