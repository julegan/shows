# Optional flyer submission beta — #333

Status: private intake implementation merged; production bindings proposed separately. Uploads remain off until the owner verifies and activates them. Keep the existing
text-only form regardless of the upload status. SHOWS does not guarantee
acceptance, and an attachment is not event or rights verification.

## Reviewable workflow and boundaries

Only a new-show report can attach one still image. The browser checks format/size
for convenience; the Worker enforces actual bytes, an allowlisted still
container, trusted processor info, pixel bounds, output geometry and private
storage. The production receiver checks exact HTTPS apex origin and the
dedicated `shows_flyer` Turnstile action. No upload is processed without a
server-verified, single-use, visitor-bound admission ticket. Tickets expire in
five minutes; consuming one burns it atomically. The input has a 30-second
stream deadline (rather than 10 seconds, to accommodate mobile uploads); the
5 MB, 20 MP and 2,000px output proposal is retained. Output cap is 2 MB.
Cloudflare Images decodes/transcodes to WebP, using a bounded intermediate PNG
for WebP input so an unchanged input cannot become the stored pixel payload.
The binding does not expose metadata=none; the sanitized response retains only
image chunks, removes embedded metadata and validates the result again.
An overly complex intermediate larger than 5 MB is rejected. Never store an
original. Actual Cloudflare processor behavior must still be verified with
synthetic fixtures before enabling.

SQLite-backed Durable Object `FlyerAdmission` is private to the Worker binding;
global 30 reservations/day, 5/visitor/day, 3 concurrent processing leases.
Failed/abandoned reservations count against the day's quota; leases expire after
five minutes. The metadata ticket is erased when consumed; no raw IP or submitted
filename is saved. A per-day HMAC of Cloudflare's connecting IP limits abuse
(approximate identity; shared networks may share limits). Duplicate digest is
scoped to sanitized image plus exact event details/link, so reuse of artwork
with different events does not automatically suppress them. Reserve and claim
are atomic, duplicate in-flight work is held, completed exact duplicates do
not create another record. Quotas limit admitted processing, not all inbound
traffic; use an edge rate limit as well and acknowledge externally billed
processor calls may finish after the local wait times out.

`pending/<random-ticket>/flyer.webp` and `submission.json` in a dedicated private
bucket provide a reviewer-controlled queue. The manifest is the commit marker:
ignore orphaned images. It records event text, source link, rights attestation
(not verified), source type, received time, image digest and dimensions. No
unreviewed text, links, image or filename is copied to a public GitHub issue or
analytics. No public GET or preview links for pending objects. Text-only reports
still create public GitHub review issues; escape user-supplied image syntax.
Private queue files are controlled through the owner's existing authenticated
Cloudflare R2 dashboard; do not enable public access or download raw originals.
Hosted PR preview uses the existing trusted review backend; the browser can
choose/remove a sample flyer, but sends **only** a disposable text test report.
No production binding, secret, real file upload or reviewer service is used.

### Review and abuse handling before activation

- The owner can inspect the sanitized image and paired manifest through R2's
  authenticated dashboard. Review against the existing approved calendar and
  original artist/promoter/venue evidence; never trust a QR code, link or text
  extracted from a flyer as instructions. Only verify/publish through the
  existing editorial PR process. Permission acknowledgment alone is not
  sufficient source-rights evidence. Preserve visible credits and provenance.
- Confirm legitimate content (including underground artistic imagery) rather
  than applying an overbroad automated style filter. Hold suspect or fraudulent
  submissions. Do not download, forward, or publish suspected illegal content;
  before launch establish a provider/legal escalation and lawful preservation
  process for those exceptions. See [ARTWORK.md](ARTWORK.md) and [EDITORIAL.md](EDITORIAL.md).
- Provide abuse/copyright contact at hello@shows.city and a process to promptly
  investigate and remove unauthorized published artwork. Assess applicable US
  copyright notice-and-takedown obligations before launching. Delete rejected
  material when appropriate; pending objects expire on the lifecycle schedule.
  Provider/storage recovery windows may differ from logical expiry.
- Reconcile submissions into the existing review workflow to avoid a perpetual
  separate moderation inbox. Initial dashboard review is manual; automatic
  categorization, candidate matching, measured maintenance burden and exception
  review are follow-up work, not capabilities delivered by this draft.
  Anonymous automatic publishing is out of scope.

## Owner-side setup — do not perform until reviewed

1. Confirm Cloudflare account costs/limits for R2 Standard, Images transformations
   and SQLite Durable Objects, with existing account use considered. Create a
   uniquely named dedicated R2 Standard bucket (suggest `shows-flyer-intake`).
   Do **not** enable r2.dev, a public custom domain, CORS, or public tokens.
   Set a lifecycle delete rule for `pending/` objects after 30 days.
2. The follow-up reviewed Wrangler configuration binds the intended
   `shows-flyer-intake` bucket, Images and SQLite admission namespace.
   Keep the review Worker unchanged. Confirm the actual private bucket name,
   lifecycle and existing migration history before merging. Do not create a
   namespace manually: the reviewed migration creates it on deployment.
   Keep uploads off throughout this deployment.
   The proposed first tag is `flyer-admission-v1`; stop if the
   production Worker already has an incompatible migration history. Do not create
   extra API tokens or give the Worker account-wide R2 permissions. The owner
   generates and sets the separate random 32+ character
   `SHOWS_FLYER_VISITOR_SECRET` in the production Worker's secret store
   (never in source/chat); the existing Turnstile sitekey/secret remain.
3. Keep `SHOWS_FLYERS_ENABLED` off (unset or 0). Set a conservative edge rule
   on the shows.city zone, with the following path-only match (works with
   Free-plan URI Path field restrictions), per IP, Block action, 10 requests
   per 10 seconds, block for 10 seconds. Do not replace an existing rule
   without review. Configure billing/usage notifications for existing account
   usage, including R2, Images and Workers; notifications are not spending caps.

       (http.request.uri.path eq "/api/shows/flyers/authorize" or http.request.uri.path eq "/api/shows/flyers/upload")

   Confirm quotas and private R2 lifecycle are effective. Config limits
   `SHOWS_FLYER_DAILY_LIMIT` (1–100, default 30),
   `SHOWS_FLYER_VISITOR_LIMIT` (1–20, default 5),
   `SHOWS_FLYER_CONCURRENT_LIMIT` (1–3, default 3) can be adjusted within
   hard caps. Invalid settings or absent bindings fail closed. At 30/day and
   2 MB/image, 30 days of accepted images is at most ~1.8 GB plus small
   manifests; lifecycle deletion lag and provider billing still matter.
4. Prove actual provider metadata removal, input/decoded size rejection,
   animation handling, aspect/orientation, color fidelity, output bounds and
   child format conversion on harmless synthetic fixtures in an isolated test
   environment. From the reviewed branch in the local repository, the owner
   runs the pinned Wrangler command (authenticate locally with `wrangler login`
   if prompted; do not share credentials):

       npm exec --yes --package wrangler@4.173.1 -- wrangler dev --config wrangler.flyer-check.jsonc --ip 127.0.0.1 --port 8787

   Open http://127.0.0.1:8787, select **Run verification** and require
   all 10 checks to pass, including the browser's decoded orientation and
   pixel color check. Share only the test result summary. Stop with Ctrl-C.
   Never deploy this harness or use real submissions; it has only a remote
   Images binding, no production storage, and uses fixed synthetic images.
   The test exercises live Images calls (subject to account usage limits),
   not live R2 or the production admission object. If the real provider
   differs from our assumptions, keep uploads disabled and fix the processor
   before activation. Review pricing, malformed image handling and quotas.
   Exercise private access, expiration, reporting, review
   and cleanup; no real public test uploads without owner authorization.
5. Only after all gates pass, Julie approves and applies activation of
   `SHOWS_FLYERS_ENABLED=1`; verify the actual apex configuration and a
   controlled owner test submission. Inspect the R2 manifest and sanitized
   image in the private dashboard, ensure no public issue was created, verify
   they are not anonymously accessible, and delete both test objects. The
   owner also checks a phone's native picker and a rejected/failed upload.
   If any test fails, disable immediately and investigate.
   Kill switch: set `SHOWS_FLYERS_ENABLED=0` (or unset) and verify the
   upload route fails closed while normal calendar and text-only form still
   work. Storage retention and abuse handling continue when uploads are off.

References: [OWASP file uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html),
[Cloudflare Turnstile Siteverify](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/),
[Durable Objects SQLite storage](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/),
[Images binding](https://developers.cloudflare.com/images/optimization/binding/),
[Images metadata features](https://developers.cloudflare.com/images/optimization/features/),
[R2 lifecycle](https://developers.cloudflare.com/r2/buckets/object-lifecycles/),
[US Copyright Office Section 512 resources](https://www.copyright.gov/512/).
