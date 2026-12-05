#!/usr/bin/env bash
# Updates the checkout to origin/main, rebuilds and restarts the API and web.
# Falls back to the previous commit if the build or the health checks fail.
# The tunnel is not restarted, so the public address does not change.
#   bash deploy.sh check             read only
#   bash deploy.sh deploy            refuses when new migrations are pending
#   bash deploy.sh deploy-migrated   after the migrations have been applied
set -u
trap '' HUP

# Run from a copy, because updating the checkout replaces these files. `flock -o`
# holds the one-deploy-at-a-time lock itself, so the services this script starts
# cannot inherit it and keep it held.
if [ -z "${DEPLOY_COPY:-}" ]; then
  copy="$(mktemp -d)"
  cp "$(dirname "$0")/common.sh" "$(dirname "$0")/deploy.sh" "$copy/"
  ops="${OPS:-/opt/cmp-ops}"
  mkdir -p "$ops"
  DEPLOY_COPY="$copy" flock -n -o -E 75 "$ops/deploy.lock" bash "$copy/deploy.sh" "$@"
  code=$?
  [ "$code" = 75 ] && printf '!!! Dang co mot lan deploy khac\n'
  rm -rf "$copy"
  exit "$code"
fi
# shellcheck source=common.sh
. "$DEPLOY_COPY/common.sh"

MODE="${1:-check}"
case "$MODE" in check | deploy | deploy-migrated) ;; *) die "Che do khong hop le: $MODE" ;; esac
WAIT="${WAIT:-90}"

mkdir -p "$LOGS"
trap 'rm -f "$OPS/pause"' EXIT

cd "$APP" || die "Khong thay thu muc $APP"
[ -z "$(git status --porcelain --untracked-files=no)" ] || die "Code tren may chu co sua tay. Dung lai."
git fetch -q origin main || die "Khong tai duoc code tu GitHub"
OLD="$(git rev-parse HEAD)"
NEW="$(git rev-parse origin/main)"
MIGRATIONS="$(git diff --name-only "$OLD" "$NEW" -- packages/db/drizzle | grep '\.sql$' || true)"

say "Ban dang chay: $(git log -1 --format='%h %s' "$OLD" | cut -c1-90)"
say "Ban tren main: $(git log -1 --format='%h %s' "$NEW" | cut -c1-90)"
say "So commit chua len may chu: $(git rev-list --count "$OLD..$NEW")"
[ -n "$MIGRATIONS" ] && say "Co migration database moi: $(echo $MIGRATIONS)"

if [ "$MODE" = check ]; then
  report
  say "Chi kiem tra, khong doi gi."
  exit 0
fi

[ "$OLD" = "$NEW" ] && { say "May chu da la ban moi nhat. Khong can deploy."; exit 0; }
if [ -n "$MIGRATIONS" ] && [ "$MODE" != deploy-migrated ]; then
  die "Co migration moi. Chay migration truoc, roi dung che do deploy-migrated."
fi
web_env || die "Thieu $OPS/web.env. Chay install.sh truoc."

build() {
  say "Cai thu vien..."
  "$BUN" install --frozen-lockfile >"$LOGS/build.log" 2>&1 || return 1
  say "Build (vai phut)..."
  clean "${WEB_ENV[@]}" "$BUN" run build >>"$LOGS/build.log" 2>&1
}

restart() {
  say "Khoi dong lai API va web..."
  touch "$OPS/pause"
  stop_service supervisor
  stop_service web
  stop_service api
  start_service api
  start_service web
  rm -f "$OPS/pause"
  start_supervisor
  local waited=0
  while [ "$waited" -lt "$WAIT" ]; do
    sleep 3
    waited=$((waited + 3))
    healthy && return 0
  done
  return 1
}

rollback() {
  say "That bai. Quay ve ban cu..."
  git reset -q --hard "$OLD"
  build && restart && die "Deploy that bai, da quay ve ban cu. Xem log o $LOGS"
  die "Deploy that bai VA quay ve cung khong duoc. Bao nguoi phu trach ngay. Log o $LOGS"
}

git merge -q --ff-only origin/main || die "Khong cap nhat duoc code"
build || rollback
restart || rollback
report
say "XONG. May chu dang chay ban $(git rev-parse --short HEAD)."
