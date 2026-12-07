# Visual reference review

The browser regression workflow uses fixed synthetic calendar data and captures five states at six viewport sizes across Chromium and WebKit. The event state deliberately opens a music listing, and Places and Month are captured after closing Filters so the intended content is visible. Review these semantics before approving any reference images. No reference images are approved merely by running a test.

## Establish or update references

1. On main, manually dispatch SHOWS browser regression with prepare_visual_references enabled.
2. Download the shows-visual-reference-candidates artifact from a run using the latest visual-review test. Review all sixty PNGs against the intended design, including mobile filters, event detail, Places and Month.
3. For the initial reviewed artifact (run 47773207949), merging the visual-promotion workflow PR automatically creates a **separate** baseline-image PR. For later runs, manually dispatch **Propose SHOWS visual baseline references** with the reviewed run ID. The importer validates the successful manual main-branch run, provenance, all 60 exact PNG names and dimensions, then opens a review-only PR. Never auto-merge baseline changes.
4. Review and merge the separately generated image PR once its explicitly dispatched browser comparison checks pass. Once sixty reference images are present, ordinary CI enables screenshot comparison and disallows snapshot updates. Missing or differing snapshots fail the test.
5. For intentional design changes, review candidate references from the proposed design (using a local run in the pinned environment) before replacing approved images in a reviewed PR. Do not approve reference changes merely to silence failures.

The initial tolerance is 0.1% differing pixels. Review observed noise before changing it. Reference images are generated using the same pinned Chromium/WebKit/Ubuntu environment as CI. Screenshot comparison supplements, not replaces, accessibility and functional checks.

Until the first approved reference set is committed, screenshot capture continues without a visual difference gate. The manual generation workflow never writes to the repository.

Native iOS Safari still requires real-device checks: date picker, share sheet, keyboard, sticky navigation, scrolling and rotation. WebKit emulation is not a substitute for those checks.

Firefox runs functional and breakpoint tests only. CSS breakpoints at 680 and 950 pixels are checked immediately below, at and above each boundary.

The promotion workflow's first main-branch push bootstraps from the inspected run 47773207949. Later invocations require a manually supplied, reviewed run ID. The promotion job cannot publish application data or modify production assets; it writes only a candidate branch and PR containing screenshots. GitHub-token-generated PRs may not trigger ordinary PR CI, so the importer explicitly dispatches browser regression on the candidate branch. Inspect that run before merging.
