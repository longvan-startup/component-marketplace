# Shared by supervise.sh, deploy.sh and install.sh. Source only.
# Runs the app straight from a checkout with Bun, for hosts without Docker or
# systemd. No secrets live here: the API reads $APP/.env (Bun loads it), the web
# reads $OPS/web.env, the tunnel needs nothing.

APP="${APP:-/opt/cmp}"
OPS="${OPS:-/opt/cmp-ops}"
BUN="${BUN:-/root/.bun/bin/bun}"
CLOUDFLARED="${CLOUDFLARED:-/usr/local/bin/cloudflared}"
LOGS="$OPS/logs"
NATIVE="$APP/deploy/vps/native"
export PATH="$(dirname "$BUN"):$PATH"

SERVICES="api web tunnel"

say() { printf '>>> %s\n' "$*"; }
die() { printf '!!! %s\n' "$*"; exit 1; }

# the command line text that identifies each running service
pattern() {
  case "$1" in
    api) echo 'apps/api/dist/index.js' ;;
    web) echo 'run --cwd apps/web start|next start --port 3000|next-server' ;;
    tunnel) echo 'cloudflared.* tunnel --url' ;;
    supervisor) echo 'native/supervise.sh' ;;
  esac
}

pids() { pgrep -f -- "$(pattern "$1")" | grep -vx "$$"; }
running() { [ -n "$(pids "$1")" ]; }

stop_service() {
  local list
  list="$(pids "$1")"
  [ -z "$list" ] && return 0
  kill $list 2>/dev/null
  for _ in 1 2 3 4 5 6 7 8; do
    running "$1" || return 0
    sleep 1
  done
  kill -9 $(pids "$1") 2>/dev/null
  return 0
}

# KEY=value lines are passed through literally, so URLs with & or ? survive
web_env() {
  WEB_ENV=()
  [ -f "$OPS/web.env" ] || return 1
  local line
  while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in [A-Za-z_]*=*) WEB_ENV+=("$line") ;; esac
  done <"$OPS/web.env"
}

# a clean environment, so one service never inherits another's secrets
clean() { env -i HOME="${HOME:-/root}" PATH="$PATH" "$@"; }

start_service() {
  mkdir -p "$LOGS"
  case "$1" in
    api)
      (cd "$APP" && clean setsid nohup "$BUN" apps/api/dist/index.js \
        >>"$LOGS/api.log" 2>&1 </dev/null 9>&- &)
      ;;
    web)
      web_env || { say "Thieu $OPS/web.env, khong bat web"; return 1; }
      (cd "$APP" && clean "${WEB_ENV[@]}" setsid nohup "$BUN" run --cwd apps/web start \
        >>"$LOGS/web.log" 2>&1 </dev/null 9>&- &)
      ;;
    tunnel)
      [ -x "$CLOUDFLARED" ] || return 1
      (clean setsid nohup "$CLOUDFLARED" tunnel --url http://127.0.0.1:3000 \
        >>"$LOGS/tunnel.log" 2>&1 </dev/null 9>&- &)
      ;;
  esac
}

api_port() {
  local port
  port="$(sed -n 's/^PORT=["'\'']\{0,1\}\([0-9]*\).*/\1/p' "$APP/.env" 2>/dev/null | head -1)"
  echo "${port:-4000}"
}

api_ok() { curl -fsS -o /dev/null --max-time 5 "http://127.0.0.1:$(api_port)/health"; }
db_ok() { curl -fsS -o /dev/null --max-time 5 "http://127.0.0.1:$(api_port)/health/db"; }
web_ok() {
  local code
  code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 http://127.0.0.1:3000/)"
  [ -n "$code" ] && [ "$code" -ge 200 ] && [ "$code" -lt 500 ]
}
healthy() { api_ok 2>/dev/null && db_ok 2>/dev/null && web_ok; }

tunnel_url() {
  grep -ho 'https://[a-z0-9-]*\.trycloudflare\.com' "$LOGS/tunnel.log" /tmp/cloudflared-web.log 2>/dev/null |
    tail -1
}

report() {
  api_ok 2>/dev/null && say "API: song" || say "API: KHONG tra loi"
  db_ok 2>/dev/null && say "Database: song" || say "Database: KHONG on"
  web_ok && say "Web: song" || say "Web: KHONG tra loi"
  running supervisor && say "Script canh chung: dang chay" || say "Script canh chung: CHUA chay"
  [ -n "$(tunnel_url)" ] && say "Dia chi cong khai: $(tunnel_url)"
  return 0
}

start_supervisor() {
  mkdir -p "$LOGS"
  running supervisor && return 0
  setsid nohup bash "$NATIVE/supervise.sh" >>"$LOGS/supervise.log" 2>&1 </dev/null 9>&- &
}
