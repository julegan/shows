#!/usr/bin/env bash
set -euo pipefail
# Called only by the trusted scheduled/manual main-branch workflow.
title='[Automated QA] SHOWS live smoke test failure'
marker='<!-- shows-live-monitor:v1 -->'
run_url="${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}"
# Use the list endpoint rather than search indexing, and match our own marker.
number=$(gh api --paginate "repos/${GITHUB_REPOSITORY}/issues?state=open&per_page=100" --jq '.[] | select(.pull_request == null and .user.login == "github-actions[bot]" and ((.body // "") | contains("<!-- shows-live-monitor:v1 -->"))) | .number' | sed -n '1p')
case "${MONITOR_OUTCOME}" in
  failure)
    body=$(printf '%s\n\n%s\n%s\n%s' "$marker" 'The deployed SHOWS browser smoke test failed after retry. Inspect the linked run and diagnostic artifact; reproduce before proposing a fix.' "Run: $run_url" 'Scope: calendar load, mobile filters, event details and uncaught JavaScript errors.')
    if [[ -n "$number" ]]; then
      gh issue edit "$number" --body "$body"
    else
      gh issue create --title "$title" --body "$body"
    fi
    ;;
  success)
    if [[ -n "$number" ]]; then
      gh issue close "$number" --comment "Live smoke test recovered: $run_url. This closes the monitor incident, not any separate underlying bug."
    fi
    ;;
  *) echo 'No completed test outcome; incident unchanged.' ;;
esac
