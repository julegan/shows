#!/usr/bin/env bash
set -euo pipefail
: "${GITHUB_REPOSITORY:?}" "${RUN_ID:?}" "${GH_TOKEN:?}"
[[ "$RUN_ID" =~ ^[0-9]+$ ]] || { echo "RUN_ID must be numeric" >&2; exit 1; }

run_json="$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$RUN_ID")"
echo "$run_json" | jq -e '
  .name == "SHOWS browser regression" and
  .event == "workflow_dispatch" and
  .conclusion == "success" and
  .head_branch == "main" and
  .repository.full_name == env.GITHUB_REPOSITORY
' >/dev/null || { echo "Run is not a successful manual main-branch browser regression" >&2; exit 1; }

source_sha="$(echo "$run_json" | jq -r '.head_sha')"
compare_status="$(gh api "repos/$GITHUB_REPOSITORY/compare/$source_sha...$GITHUB_SHA" --jq '.status')"
case "$compare_status" in identical|ahead) ;; *) echo "Source SHA not an ancestor of main: $compare_status" >&2; exit 1 ;; esac

branch="qa/visual-baselines-$RUN_ID"
if git ls-remote --exit-code --heads origin "$branch" >/dev/null 2>&1; then
  echo "Candidate branch already exists: $branch; refusing to overwrite."
  exit 0
fi
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
gh run download "$RUN_ID" --repo "$GITHUB_REPOSITORY" --name shows-visual-reference-candidates --dir "$tmp"
python3 - "$tmp" <<'PY'
import pathlib, struct, sys
root = pathlib.Path(sys.argv[1])
widths = {320:(320,568),390:(390,844),430:(430,932),768:(768,1024),1280:(1280,800),1440:(1440,900)}
views = ('dates','filters','event','places','month')
engines = ('chromium','webkit')
expected = {f'{w}-{v}-{e}-linux.png' for w in widths for v in views for e in engines}
actual = {p.name for p in root.iterdir() if p.is_file()}
assert actual == expected, f'Expected 60 exact reference files; missing={expected-actual}, extra={actual-expected}'
for path in root.iterdir():
    assert path.is_file() and not path.is_symlink()
    with path.open('rb') as f: header = f.read(24)
    assert header[:8] == b'\x89PNG\r\n\x1a\n', path
    assert header[12:16] == b'IHDR', path
    dims = struct.unpack('>II', header[16:24])
    assert dims == widths[int(path.name.split('-')[0])], (path, dims)
print('Verified 60 exact PNG names and dimensions')
PY

git switch -c "$branch"
destination="tests/browser/visual-review.spec.js-snapshots"
mkdir -p "$destination"
cp "$tmp"/*.png "$destination"/
git add "$destination"
git diff --cached --quiet && { echo "No new reference images"; exit 1; }
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git commit -m "Add reviewed visual references from run $RUN_ID"
git push origin "HEAD:refs/heads/$branch"
gh pr create --repo "$GITHUB_REPOSITORY" --base main --head "$branch" \
  --title "Approve 60 SHOWS visual regression references from run $RUN_ID" \
  --body "Candidate screenshots from successful [workflow run $RUN_ID](https://github.com/$GITHUB_REPOSITORY/actions/runs/$RUN_ID), inspected before promotion. Six viewports × five views × Chromium/WebKit. This PR adds the exact 60 reference PNGs only; merging activates screenshot comparisons (initial tolerance 0.1%). Requires review; no automatic merge. Source SHA: $source_sha."
# Bot-generated PRs may not trigger pull_request workflows; dispatch an explicit comparison run.
gh workflow run browser-regression.yml --repo "$GITHUB_REPOSITORY" --ref "$branch"
echo "Candidate PR created and browser comparison workflow dispatched."
