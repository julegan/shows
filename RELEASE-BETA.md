# Release SHOWS on shows.city

The reviewed SHOWS `main` branch is the deployment source. Until the owner approves cutover, julieowens.me/projects/shows/ remains the calendar for existing visitors. Portland serves from `/` on the independent domain. Production releases require Julie’s approval through the normal merge and cutover process.

## Roles and authorization

Follow [AGENTS.md](AGENTS.md) for decision rights. This checklist describes the release process, not a delegation of access. Julie personally performs account setup, credential creation and binding, permissions, external service connections, manual hosted deployments, production workflow dispatches, live feedback test submissions, analytics dashboard verification, cutover/rollback switches and release/tag approval. Keep secrets in the designated service's secret store; do not share them with the assistant or put them in chat, code, logs or artifacts.

The assistant prepares and tests review branches, provides exact owner-executable instructions, checks public preview or production behavior and repository evidence, diagnoses failures, and records verification limits. It does not operate external accounts or bypass review when a preview or deployment is blocked. Existing owner-approved workflows may continue to create isolated previews and publish approved main within their reviewed permissions; the trusted-original append-only bot exception remains governed by [EDITORIAL.md](EDITORIAL.md). Nothing here authorizes new permissions, a broader trust lane, an unattended assistant merge or a change to the active deployment.

## Review a pull request on Cloudflare

Open the **Preview SHOWS on Cloudflare** link in the GitHub Actions bot comment. Check that the displayed commit matches the latest PR commit. Test reports are discarded and analytics is disabled. The URL is public and marked noindex. Keep private material out of the frontend.

A [read-only PR signal](.github/workflows/request-preview.yml) starts the deployment workflow on main. It passes only a PR number, with no code checkout or artifacts. The [PR preview workflow](.github/workflows/pr-preview.yml) creates a native Preview under the existing `shows-city` Worker for each same-repository PR targeting main, including drafts. It refreshes the comment after a push, checks the served HTML, revision and feedback mode, and removes only the named Preview on close. Successful main publication and bot workflows also pick up missing previews. Reserve `pr-<number>` on `shows-city` for this automation.

- Set the Actions variable `CLOUDFLARE_ACCOUNT_ID` and secret `CLOUDFLARE_API_TOKEN` as described below. The token needs access to manage Previews on the existing Worker. Enable workers.dev and publish main with `preview_urls: true` for Cloudflare to serve public preview URLs. This also enables public version URLs. Subsequent PR updates use `wrangler preview` with the isolated review entry point and ignore the remote base configuration.
- To retry, run **SHOWS Cloudflare PR preview** on main with the PR number. For a fork, review the proposed public assets first and supply the exact approved head SHA. Each new fork revision needs approval.
- Only the allowlisted frontend files come from the PR. The build script, Worker logic, configuration and feedback test mode come from main. Review changes to backend code separately. If the workflow reports a cleanup error, check the run before removing the named preview in Cloudflare.
- This workflow requires no branch settings in Workers Builds. Keep the production domain and the shared manual review Worker separate.

## Establish the Worker and validate a manual preview

Local build and isolated tests may be prepared by the assistant; hosted setup and any manual deployment in steps 2–3 are owner-operated.

1. On the review branch, run `node scripts/build-standalone.mjs`. Start the isolated development Worker with `npx --yes wrangler@4.173.1 dev --config wrangler.preview.jsonc`. Open `http://localhost:8787`. The build allowlists the public assets. Repository sources, tests, documentation, and credentials stay out of the asset bundle.
2. Deploy the same configuration into the existing Cloudflare account with `npx --yes wrangler@4.173.1 deploy --config wrangler.preview.jsonc`. Open the `shows-city-preview.<account-subdomain>.workers.dev` URL printed by Wrangler. Leave its custom domains empty. The development site is excluded from indexing, skips live analytics, and uses Cloudflare’s public Turnstile test widget. Test submissions exercise validation and are discarded before any call to Siteverify or GitHub. No GA4, Turnstile, or GitHub credentials are needed for preview. Test the calendar, shared event URLs including aliases, responsive masthead, keyboard navigation, policy pages, and report and correction flows. To rebuild the review Worker through Workers Builds, use the SHOWS branch under review, build command `node scripts/build-standalone.mjs`, and deploy command `npx --yes wrangler@4.173.1 deploy --config wrangler.preview.jsonc`.
3. Confirm Cloudflare shows `shows.city` active and DNSSEC validates externally. Leave the Porkbun mail MX, SPF, DKIM and DMARC entries as they are. Use **Workers & Pages → shows-city → Settings → Domains & Routes → Add → Custom domain** when ready to attach `shows.city`. The Worker needs only the `shows.city` apex. Keep the portfolio Worker and its DNS independent.

## Configure isolated production services

Owner-operated setup; the assistant may explain and troubleshoot without handling credentials or changing settings. Use only the minimum required scopes and keep preview and production isolated.

| Where | Name | Value |
|---|---|---|
| SHOWS Worker, plain text | `SHOWS_FEEDBACK_TURNSTILE_SITEKEY` | Public sitekey for the widget that permits `shows.city` |
| SHOWS Worker, secret | `SHOWS_FEEDBACK_TURNSTILE_SECRET` | Matching private Turnstile secret |
| SHOWS Worker, secret | `SHOWS_FEEDBACK_GITHUB_TOKEN` | Fine-grained GitHub token restricted to `julegan/shows`, **Issues: Read and write** |
| SHOWS GitHub Actions variable | `CLOUDFLARE_ACCOUNT_ID` | Account ID of the Cloudflare account containing `shows.city` |
| SHOWS GitHub Actions secret | `CLOUDFLARE_API_TOKEN` | API token scoped to that account with **Workers Scripts: Edit**. Add account read only if Wrangler requires account discovery. Domain configuration stays in the dashboard. |
| SHOWS GitHub Actions variable | `SHOWS_DEPLOY_URL` | Initially `https://shows-city.<account-subdomain>.workers.dev`. After apex verification, `https://shows.city`. Use the origin without a trailing slash. |
| SHOWS GitHub Actions variable | `SHOWS_DEPLOY_ENABLED` | `true` only when authorizing standalone publishing from merged SHOWS `main` |
| SHOWS GitHub Actions variable | `SHOWS_GA4_MEASUREMENT_ID` | `G-…` from the independent SHOWS web stream, site URL `https://shows.city` |
| SHOWS GitHub Actions variable | `SHOWS_LIVE_URL` | Optional explicit public HTTPS target. If absent or blank, the monitor uses `https://shows.city/`. Do not point at the legacy portfolio redirect: the same-origin smoke test intentionally blocks cross-origin requests. |

In **Cloudflare → Turnstile**, prefer the existing portfolio widget if it can include `shows.city` without removing its current hostnames or changing its mode and clearance settings. Add the apex hostname and copy the same public sitekey and matching secret into the independent Worker. If reusing that widget is unavailable, use a dedicated managed widget for `shows.city`. The receiver verifies the request origin, token, action `shows_feedback` and the exact host. It fails closed if configuration is missing. Keep preview service credentials separate from production. Use the standalone apex to verify the real challenge before redirecting alpha traffic.

For GA4, use a SHOWS web property with reporting timezone **America/Los_Angeles**, web stream **SHOWS PDX**, URL `https://shows.city`, and USD if prompted. The existing portfolio data remains the historical baseline. Disable unnecessary enhanced measurement (especially site search and form interactions) and advertising features. Use [ANALYTICS.md](ANALYTICS.md) for comparable scorecards. Confirm real Page view and `shows_visit` in Realtime, then use a second browser with a privacy signal to verify the analytics script stays unloaded. Never put private tokens in repository code or chat.

## Publish, verify and cut over

Julie approves and merges the reviewed PRs, performs manual activation and account actions below, and authorizes cutover and release. The assistant can prepare the changes and verify public behavior without making live submissions or changing settings. Once authorized, the existing publish workflow handles eligible approved-main changes automatically.

1. Review the beta PR, including updated visual fixtures, and merge it after checks and preview review. Create the `shows-city` Worker on its Workers domain from the approved revision with `node scripts/build-standalone.mjs && npx --yes wrangler@4.173.1 deploy --keep-vars`. This bootstrap exposes the approved assets without a publication date. Set the production variables and enable standalone deploys when ready.
2. From `main`, dispatch **Publish approved standalone SHOWS** with `bootstrap` enabled exactly once while `SHOWS_DEPLOY_URL` points at the production Workers URL. Verify the workflow’s byte comparison. Use the manual `rebuild` input after changing a production variable on the same commit. Later runs preserve freshness when the calendar bytes match the previous deployment. Each new timestamp travels in the same deploy as the calendar data. It records the publication attempt that produced the currently served version, at minute resolution in the UI. Failed deployments don't expose their timestamps. Coverage and per-event verification are separate.
3. Attach `shows.city`, then confirm HTTPS and the canonical homepage, `/about/`, `/privacy/`, `/accessibility/`, asset headers, noindex on the Workers URL, and representative `?event=`, `#event=`, `?date=` and `?view=places&venue=` links. Check native iOS Safari and Android Chrome. Verify dataset parity in the GitHub run, Days/Places/Month, search, filters, event details, saving, share/ICS, featured lineup and Bandcamp. Saving starts fresh on the new domain.
4. Check `https://shows.city/api/shows/feedback/config` for `enabled:true` and the expected **public** sitekey. Submit one clearly marked, non-personal release test from the browser and confirm exactly one public issue with the expected category and event ID. Close that issue. Confirm GA4 Realtime. Point `SHOWS_DEPLOY_URL` at the verified apex; the monitor defaults to that apex, or accepts an explicit `SHOWS_LIVE_URL` override.
5. Get Julie’s approval to cut over. Merge the companion Portfolio PR, then set `SHOWS_STANDALONE_REDIRECTS=1` on `julieowens-portfolio` and deploy the binding change. Verify uncached 307 responses for both legacy path spellings and `/index.html`, with query parameters intact. Open a legacy fragment link in a browser to verify it reaches the matching event. Check other portfolio projects and the sitemap. Verify both a reviewed merge and a qualifying trusted append reach standalone before retiring legacy sync.
6. Tag the verified deployed merge commit as `beta.1` and draft or publish the GitHub release with [CHANGELOG.md](CHANGELOG.md). Tagging a reviewed commit follows owner approval and production validation. Keep the prior portfolio snapshot and sync while observing the new publication path. Disable the obsolete Portfolio sync and revoke unused credentials through a subsequent reviewed change when rollback no longer relies on them.

## Roll back

Julie authorizes and applies the production rollback and any account/binding changes; the assistant prepares the rollback instructions, reviewed code corrections and verification steps. Do not initiate a rollback or change deployment switches in response to a failed check without her decision.

1. Set `SHOWS_STANDALONE_REDIRECTS=0` on the portfolio Worker and apply the binding change. The old calendar path serves the existing alpha snapshot again. Revert the companion PR if the portfolio’s direct project links also need to point back. Validate a legacy shared event link and the old feedback configuration.
2. If the standalone release is at fault, set `SHOWS_DEPLOY_ENABLED=false` before Cloudflare rollback so a scheduled run cannot redeploy it. Roll back only `shows-city` in **Workers & Pages → Deployments** to the last verified Worker version, or leave traffic on the portfolio alpha until the correction merges. Keep the domain registered and preserve all mail records. Resume standalone automation only after the corrected revision, calendar bytes, feedback and legacy links verify again.
