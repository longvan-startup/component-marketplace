#!/usr/bin/env bash
# One-time setup on a host where the app was started by hand. Saves the web's
# settings, starts the supervisor and, with --boot-hook, makes the host start it
# at boot. Nothing running is stopped.
#   bash install.sh [--boot-hook]
set -u

HERE="$(cd "$(dirname "$0")" && pwd)"
# shellcheck source=common.sh
. "$HERE/common.sh"

BOOT_FILE="${BOOT_FILE:-/run.sh}"
BOOT_ANCHOR='exec /usr/local/bin/nodaroo-sshd'
PROC="${PROC:-/proc}"
MARK='# cmp-supervisor'

[ -f "$APP/.env" ] || die "Thieu $APP/.env cho API"
mkdir -p "$OPS" "$LOGS"
chmod 700 "$OPS"

# The web's settings exist only in the environment of the process started by hand.
if [ ! -f "$OPS/web.env" ]; then
  pid="$(pgrep -f -- 'run --cwd apps/web start' | head -1)"
  [ -n "$pid" ] || die "Web chua chay, khong lay duoc cau hinh. Bat web roi chay lai."
  (umask 077 && tr '\0' '\n' <"$PROC/$pid/environ" |
    grep -E '^(PORT|NEXT_PUBLIC_[A-Z0-9_]*|API_MODE|API_URL_INTERNAL)=' >"$OPS/web.env")
  [ -s "$OPS/web.env" ] || { rm -f "$OPS/web.env"; die "Khong doc duoc cau hinh web"; }
fi
say "Cau hinh web: $(cut -d= -f1 "$OPS/web.env" | tr '\n' ' ')"

# The API will be started from $APP/.env. A setting that an API started by hand
# has in its environment must be the same there, or a restart would change it
# without anyone noticing. An API started from .env carries none, so there is
# nothing to compare.
SETTINGS='^(PORT|NODE_ENV|DATABASE_URL|DB_|BETTER_AUTH_|CORS_|RESEND_|AUTH_|GOOGLE_|GITHUB_|MEMBERSHIP_)'
api_pid="$(pgrep -f -- "$(pattern api)" | head -1)"
if [ -n "$api_pid" ]; then
  differs=''
  compared=0
  while IFS= read -r -d '' pair; do
    name="${pair%%=*}"
    [[ "$name" =~ $SETTINGS ]] || continue
    compared=$((compared + 1))
    file_value="$(cd "$APP" && clean "$BUN" -e "process.stdout.write(process.env['$name'] ?? '')")"
    [ "${pair#*=}" = "$file_value" ] || differs="$differs $name"
  done <"$PROC/$api_pid/environ"
  [ -z "$differs" ] || die "API dang chay khac voi .env o:$differs. Sua .env roi chay lai."
  say "So voi API dang chay: $compared cau hinh, khong lech"
fi

if grep -qs 'trycloudflare\.com' "$APP/.env" "$OPS/web.env"; then
  say "CANH BAO: cau hinh co dia chi trycloudflare tam. May chu khoi dong lai thi dia chi doi,"
  say "          dang nhap va goi API se loi cho toi khi sua. Nen dung ten mien co dinh."
fi

start_supervisor
sleep 2
running supervisor && say "Da bat script canh chung" || die "Khong bat duoc, xem $LOGS/supervise.log"

if [ "${1:-}" = --boot-hook ]; then
  [ -f "$BOOT_FILE" ] || die "Khong thay $BOOT_FILE"
  if grep -q "$MARK" "$BOOT_FILE"; then
    say "Da cai tu khoi dong tu truoc"
  else
    grep -qx "$BOOT_ANCHOR" "$BOOT_FILE" || die "$BOOT_FILE khong nhu mong doi, khong sua"
    new="$(mktemp)"
    line="[ -f '$NATIVE/supervise.sh' ] && { mkdir -p '$LOGS'; setsid nohup bash '$NATIVE/supervise.sh' >>'$LOGS/supervise.log' 2>&1 </dev/null & } || true $MARK"
    awk -v anchor="$BOOT_ANCHOR" -v line="$line" '$0 == anchor { print line } { print }' "$BOOT_FILE" >"$new"
    # a broken boot file would also take SSH down, so check before replacing it
    sh -n "$new" || die "Ban sua bi loi cu phap, giu nguyen $BOOT_FILE"
    cp -p "$BOOT_FILE" "$OPS/boot-file.backup"
    cat "$new" >"$BOOT_FILE"
    rm -f "$new"
    say "Da cai tu khoi dong vao $BOOT_FILE (ban cu: $OPS/boot-file.backup)"
  fi
  say "CHUA kiem chung: can khoi dong lai may chu mot lan de chac chan."
fi

report
