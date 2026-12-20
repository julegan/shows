# SHOWS audience measurement

Owner direction, December 10, 2026: Portland first. A small dedicated audience is a success if people repeatedly find SHOWS useful. Do not optimize for traffic volume, session length, popularity or compulsive engagement. Maintain a free, account-free calendar, no new visitor IDs or audience profiling.


## Standalone stream and baseline

Configure an independent SHOWS GA4 property with a `shows.city` web stream as described in [RELEASE-BETA.md](RELEASE-BETA.md). Keep the same custom event names and reporting definitions, the Portland timezone and Monday–Sunday weeks. Compare historical portfolio figures filtered to `/projects/shows/` with new figures scoped to the standalone calendar root `/`. Archive complete pre-cutover weeks and annotate the launch week. Browser cookies and identities reset across domains, so cross-launch cohort retention is unavailable. Analytics honors GPC, DNT and the local browser choice, excludes previews, suppresses ad storage and omits URL query strings and fragments. Verify configuration and collection in the real property before release.

## Minimal public disclosure and opt-out

Use the same understated sentence as the Portfolio footer: “This site uses Google Analytics. Google Analytics opt-out”. On SHOWS, the link opens the Analytics section of its privacy page, where the existing first-party browser-level opt-out works without installing a browser extension. Confirm the off state for visitors already opted out or using browser privacy signals; previews make clear analytics is inactive. A saved refusal suppresses subsequent tracking in that browser; it does not erase prior analytics data or change settings on other devices. No banner, new tracking, change to the default behavior, or assertion of legal compliance is implied.

## Weekly scorecard

Use completed Monday–Sunday weeks in the GA4 property's configured timezone; verify it is America/Los_Angeles before comparing with Portland event dates. Always display counts with ratios. Use the standalone root path after cutover and SHOWS-only portfolio page paths (`/projects/shows/` and the path without a trailing slash) for historical data. Use consistent identity, device, date and filter settings. Exclude test/preview traffic; separately review owner/internal traffic filters before changing property configuration. For a small audience, avoid identifying or publishing individual users, locations or behavior.

| Measure | Definition | Collection/reporting |
| --- | --- | --- |
| Weekly measured visitors | Distinct GA4 total users with a SHOWS page_view during the completed week | Existing page_view; filter path |
| Primary: average distinct visit-days per weekly visitor | Sum of seven daily SHOWS total-user counts divided by the distinct SHOWS total-user count for the same week | Existing page_view; same event/path/date scope. Sum daily counts, not average DAU/WAU. GA4 counts are estimates and identity can differ by device/browser/privacy settings. |
| Sessions per weekly visitor | Sessions with a SHOWS page_view / total users with a SHOWS page_view in the same week | GA4 sessions and total users; consistent SHOWS filter, not all portfolio sessions |
| DAU/WAU | GA4's active-user stickiness ratio, distinct from all-visitor visit-day frequency | Built-in metric; use only when SHOWS scope is supported and clearly label active users |
| Week-to-week retention | Previous-week measured SHOWS visitors who also visit in the following week / previous-week visitors | SHOWS-specific user-segment/cohort comparison; do not substitute whole-portfolio retention or aggregate returning-user count |
| Session duration | Median SHOWS-session elapsed time (first to last measured SHOWS event; single-event sessions may be zero/unknown) and GA4 average engagement time per session as a separate proxy | Median requires event-level export or an equivalent supported distribution; don't label averages as medians. Short visits are not failures. |
| Today entry | Distinct sessions with `shows_visit` and view=today, divided by sessions with any `shows_visit` | New initial-render event; a default view exposure is not deliberate use |
| Explicit Today use | Sessions or count of `shows_today_view` | New jump-to-today event; do not confuse with exposure or all date navigation |
| Details and next steps | Sessions with `shows_event_open`, `shows_outbound_click`, `shows_calendar_export` or share; counts separately | Existing interactions plus ICS export request; no claim of actual attendance, download completion, calendar save or ticket purchase |

A zero denominator means unavailable, not zero retention. Keep a few complete weeks of baselines before choosing targets; report changes in data availability, opt-outs or instrumentation. GA4 engaged/active users may omit brief visits; all-visitor page views are preferred for the primary measure. Median duration and retention are not yet verified as directly available in the current property. If aggregate GA4 reports suffice, do not enable paid infrastructure. If necessary, review cost/privacy of BigQuery export and obtain owner approval before linking it; do not export individual behavior to public artifacts.

## Instrumentation and review

- The independent loader preserves the bounded event schema and privacy behavior of the Portfolio loader. Configure only the standalone tag on shows.city. The app safely no-ops if the measurement ID is absent. Initial `shows_visit` waits for the deferred loader, fires once per full rendered page load, and must never be counted as a unique session. View values are today, dates, places, month or event_detail. Existing GA4 session semantics remain authoritative.
- `shows_today_view` marks an explicit Today button action. `shows_calendar_export` marks a nonempty ICS download request, with component ics_single, ics_series or ics_visible. No exported event IDs, list contents, saved counts, filenames or personal data in the new events.
- Existing filters/search/details/outbound tracking remain unchanged. Review the production loader's existing privacy disclosures and consent settings separately; this PR does not change consent behavior or claim legal compliance.
- In GA4, verify property access, reporting timezone, reporting identity, retention and enhanced measurement. In Explore, use the existing page_view event and Page path + query string filtered to the SHOWS path (page_location already sanitized by shared loader), date as rows, Total users and Sessions as values, and a separate same-week total-users report with identical filters. For new event-level dimensions, register event-scoped custom dimensions for view and component if not already present; check cardinality and avoid duplicates. Compare only completed weeks. GA4's built-in session/active-user metrics may have different scope or denominators. Verify actual collection in Realtime after release; tests intercept vendor requests, not live GA4 ingestion. Use the standalone stream and historical reporting scopes above.
- No GA4 property access is implied by repo access. Report configuration, historical counts and live validation remain pending until verified in the property.

References: [GA4 sessions](https://support.google.com/analytics/answer/9191807/), [user stickiness](https://support.google.com/analytics/answer/12993725), [dimensions and metrics](https://support.google.com/analytics/table/13948007), [BigQuery example queries](https://developers.google.com/analytics/bigquery/basic-queries).

## Featured lineup pilot

A listening offer is one `shows_music_impression` per playable artist rendered in an opened event sheet (featured and ordinary listings). The `shows_music_request` event records an intentional player load. Direct artist links generate `shows_artist_outbound`, and the existing `shows_outbound_click` captures the official listing action. An iframe error reported to SHOWS generates `shows_music_error`; this count is a lower bound because the browser may hide third-party failures. Bandcamp has no verified playback signal available to the site, so start, engaged listening and completion are unknown. Review counts and denominators over two to four weekly cycles; compare featured=true/false separately before setting targets or registering high-cardinality dimensions.
