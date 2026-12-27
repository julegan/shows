# Wilfs original jazz and blues calendar — 2026-12-03

## Coverage gap

The approved `events.js` snapshot inspected on December 3 contains 1,767 historical and future records and zero venue-name matches for Wilfs/Wilf's. The venue and source registries and curated scout seeds did not include Wilfs. Open PRs #227 (listing refresh) and #228 (source research) do not touch the seed configuration or scout tests. No importer is activated by this PR.

The [official entertainment calendar](https://wilfsrestaurant.com/events/) displays individually dated December 2026 performances at 800 NW 6th Avenue, Portland, Oregon 97209 (Union Station). It also lists private closures and holiday notices, so calendar presence is not sufficient to identify a music performance.

## Original detail evidence — review only, not canonical records

| Date (Pacific) | Original bill and source | Source-listed performance clock / caveat |
| --- | --- | --- |
| 2026-12-17 | [Linda Lee Michelet & John Gilmore big band](https://wilfsrestaurant.com/event/big-band-holiday-third-thursday-concert-series-featuring-linda-lee-michelet-john-gilmore-and-a-8-piece-band/) | 7–8:30 PM; doors 5 PM; $35 cover plus $40 minimum food purchase; reservations required. |
| 2026-12-18 | [Swing in the Holidays with Linda Lee Michelet & John Gilmore](https://wilfsrestaurant.com/event/swing-in-the-holidays-with-linda-lee-michelet-john-gilmore-2/) | 7–8:30 PM; doors 5 PM; same cover and minimum. Separate date and permalink, not a duplicate. |
| 2026-12-19 | [Norman Sylvester Band w/ Lenanne Miller](https://wilfsrestaurant.com/event/norman-sylvester-band-w-lenanne-miller/) | 7–9:30 PM; $12 cover plus $20 minimum purchase; reservation necessary. Original description explicitly references blues. |
| 2026-12-31 | [Tony Pacini Trio with Tim Rapp and Ed Bennett](https://wilfsrestaurant.com/event/start-your-new-years-eve-with-tony-pacini-trio/) | Hold for time-semantics reconciliation: generic event metadata begins 5 PM; text explicitly distinguishes dinner 5–9 PM from music 7–10 PM. $20 cover and reservation/deposit conditions. |

Do not equate a cover charge with total required spend. Do not use the dinner clock as the show clock, invent future weekly appearances, copy images, or treat an operational closure as a performance. Each future event should be independently checked for status, exact identity and duplicate records before an editorial proposal. No events are published here.

## Implementation

Add the verified public calendar to the existing bounded source scout as an original-venue seed. The scout visits only the selected seed pages and retains links for human review; it never fetches discovered links automatically or writes events.js. A focused fixture tests distinct bill permalinks, known URL suppression and review-only behavior. Future work: validate live runner access and evaluate the calendar's public event export or event-detail pages for a review-only adapter. Do not bypass access controls.

Other source triage on the same date: The Thesis official homepage still lists November as its newest dated event; Late Lyrics explicitly states its 2026 season ended October 29. The Old Church's homepage has original genre-diverse bills, but linked Afton details returned a robot-verification page during this research. These are not evidence of missing future dates and do not justify generating recurrence records or bypassing protections.

## December 26 follow-up — original export connection (proposed)

PR #398 added eleven independently checked dated live shows. Both the [December original calendar](https://wilfsrestaurant.com/events/) and its [January month view](https://wilfsrestaurant.com/events/2027-01/) publish the same [Export Events link](https://wilfsrestaurant.com/events/?ical=1). The web retrieval tool cannot retrieve the iCalendar response; do not claim it is healthy or covers both months. The runner probe requests exactly that venue-published URL, with no alternate endpoint, credential, redirect or access bypass. It bounds download size, rejects non-calendar bodies, malformed identity and timestamp, holds recurrence/changed status/closure/location conflict, and reports exported dates/clocks only. December 31 is a known dinner-versus-performance clock trap; every lead requires exact original detail confirmation before any review proposal. The scout's existing schedule retains the diagnostic summary; no new publication lane or active importer yet. Activate a review-only importer only after a successful live response and validated date/venue/time reconciliation; if the feed returns incomplete/blocked, preserve the source hold. January 14 detail date mismatch remains held.

**Live runner observation:** [calendar check 52039462728](https://github.com/julegan/shows/actions/runs/52039462728) returned 18 original VEVENT records, all held by the strict parser (15 timed entries had unrecognized DTSTART representations; three all-day/closure listings). The December 26 Billie Eidson, December 30 Ron Steen and December 31 Tony Pacini links match previously reviewed original pages. The export currently represents December only. The next diagnostic retains raw DTSTART parameters and calendar timezone to establish actual semantics rather than guessing from UID epoch fields; do not activate until dated detail confirmation is implemented and tested.
