#!/usr/bin/env bash
# =============================================================
# preflight.sh — fast local pre-PR check suite for devs & AI agents
#
# Usage:
#   bun run preflight
#
# Runs all host gates without Docker and loudly calls out when
# TEST_DATABASE_URL or TEST_REDIS_URL is unset so skipped integration
# tests are never mistaken for full CI coverage.
# =============================================================
set -euo pipefail

cd "$(dirname "$0")/.."
FAILED=0

run_gate() {
  local name="$1"
  shift
  echo "──────────────────────────────────────────"
  echo "▶ $name"
  if "$@"; then
    echo "PASS: $name"
  else
    echo "FAIL: $name"
    FAILED=1
  fi
}

run_gate "Repository rules + verification tests" bun run verify:rules
run_gate "Dependency advisory policy" bun run audit:policy
run_gate "Lint (Biome)" bun run lint
run_gate "Workspace import boundaries" bun run boundary
run_gate "Duplication check (jscpd)" bun run duplication
run_gate "Typecheck (all workspaces + API tests)" bun run typecheck
run_gate "Build (shared -> db -> cli -> api)" bash -c "bun run build:shared && bun run build:db && bun run build:cli && bun run build:api"
run_gate "Test (bun test)" bun test

echo "══════════════════════════════════════════"
if [[ -z "${TEST_DATABASE_URL:-}" ]]; then
  echo "WARN: TEST_DATABASE_URL unset — Postgres integration tests were SKIPPED (run via CI or bun run test:integration)."
fi
if [[ -z "${TEST_REDIS_URL:-}" ]]; then
  echo "WARN: TEST_REDIS_URL unset — Redis integration tests were SKIPPED (run via CI with redis:7.4-alpine)."
fi

if [[ "$FAILED" -eq 0 ]]; then
  echo "PREFLIGHT PASS"
else
  echo "PREFLIGHT FAIL"
fi
exit "$FAILED"
