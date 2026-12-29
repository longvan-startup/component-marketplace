#!/usr/bin/env bash
# Calls the live API's /health/db until it answers 200 and "connected", at most
# three times. Without API_HEALTH_DB_URL it skips. See docs/DEPLOYMENT.md.
set -euo pipefail

url="${API_HEALTH_DB_URL:-}"
delay="${PROBE_DELAY_SECONDS:-10}"
if [[ -z "$url" ]]; then
  echo "::notice::API_HEALTH_DB_URL is not set; skipping the live database probe."
  exit 0
fi

body="$(mktemp)"
trap 'rm -f "$body"' EXIT
for attempt in 1 2 3; do
  : > "$body"
  code="$(curl --silent --max-time 20 --output "$body" --write-out '%{http_code}' "$url" || true)"
  state="$(jq -r '.database? // "unknown"' "$body" 2>/dev/null || true)"
  if [[ "$code" == "200" && "$state" == "connected" ]]; then
    echo "PASS: the live API reports a connected database"
    exit 0
  fi
  echo "Attempt $attempt of 3: HTTP $code, database: ${state:-unknown}"
  if [[ "$attempt" != "3" ]]; then sleep "$delay"; fi
done
echo "::error::The live API did not report a healthy database. Migrations are already applied and are not rolled back; see Verification and rollback notes in docs/DEPLOYMENT.md."
exit 1
