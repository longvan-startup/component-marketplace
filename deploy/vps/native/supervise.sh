#!/usr/bin/env bash
# Keeps the API, web and tunnel running: whichever is not running gets started,
# every INTERVAL seconds. Processes already running are left alone, so starting
# this causes no downtime. One copy at a time (flock).
#   bash supervise.sh          run for ever
#   bash supervise.sh --once   one pass, for tests
set -u
trap '' HUP

HERE="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=common.sh
. "$HERE/common.sh"

INTERVAL="${INTERVAL:-15}"

mkdir -p "$LOGS"
exec 9>"$OPS/supervise.lock"
flock -n 9 || die "Script canh chung da chay roi"

pass() {
  local service
  for service in $SERVICES; do
    # deploy.sh holds this file while it restarts services itself
    [ -f "$OPS/pause" ] && return 0
    running "$service" && continue
    printf '%s start %s\n' "$(date '+%F %T')" "$service"
    start_service "$service"
  done
}

if [ "${1:-}" = --once ]; then
  pass
  exit 0
fi

while :; do
  pass
  sleep "$INTERVAL" 9>&-
done
