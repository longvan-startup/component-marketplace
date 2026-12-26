#!/usr/bin/env bash
# SessionStart: dựng môi trường cho phiên Claude Code trên cloud, để `bun run preflight`
# và `bun test` chạy đủ, kể cả integration test cần Postgres và Redis.
# Máy cá nhân không bị ảnh hưởng: script thoát ngay khi CLAUDE_CODE_REMOTE khác "true".
# Chạy lại nhiều lần an toàn. Chạy tay: CLAUDE_CODE_REMOTE=true bash .claude/hooks/session-start.sh
set -euo pipefail

[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
cd "$(dirname "$0")/../.."

STATE_DIR=/var/tmp/component-marketplace
PG_PORT=55432
REDIS_PORT=56379
mkdir -p "$STATE_DIR"

# stdout của hook đi vào context của agent, nên chỉ in phần tóm tắt.
say() { echo "[cloud-setup] $*"; }
persist() {
  export "$1=$2"
  if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
    printf 'export %s=%q\n' "$1" "$2" >>"$CLAUDE_ENV_FILE"
  else
    say "chạy trong shell của bạn: export $1=$2"
  fi
}

# 1. Bun đúng phiên bản ghim trong .bun-version.
BUN_VERSION="$(tr -d '[:space:]' <.bun-version)"
if [ "$(bun --version 2>/dev/null || true)" != "$BUN_VERSION" ]; then
  bun_prefix="$STATE_DIR/bun-$BUN_VERSION"
  if [ "$("$bun_prefix/bin/bun" --version 2>/dev/null || true)" != "$BUN_VERSION" ]; then
    npm install --global --silent --prefix "$bun_prefix" "bun@$BUN_VERSION" >&2
  fi
  export PATH="$bun_prefix/bin:$PATH"
  # Giữ nguyên $PATH trong file env để không đóng băng PATH của lúc khởi động.
  path_line="export PATH=\"$bun_prefix/bin:\$PATH\""
  if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
    echo "$path_line" >>"$CLAUDE_ENV_FILE"
  else
    say "chạy trong shell của bạn: $path_line"
  fi
fi
say "Bun $(bun --version)"

# 2. Thư viện và git hook. Chỉ cài lại khi lockfile, manifest hoặc script này đổi.
hashes=node_modules/.session-start.sha256
if ! sha256sum --check --status "$hashes" 2>/dev/null; then
  rm -f "$hashes"
  bun install --frozen-lockfile >&2
  sha256sum .claude/hooks/session-start.sh .bun-version bun.lock package.json \
    apps/*/package.json packages/*/package.json >"$hashes"
fi
if [ ! -f "$(git rev-parse --git-path hooks/pre-commit)" ]; then
  bun x lefthook install >&2
fi
say "Đã cài thư viện và git hook"

# 3. Postgres và Redis riêng cho test, chỉ nghe 127.0.0.1. Lỗi ở đây không chặn phiên:
# biến TEST_* không được đặt, và preflight sẽ cảnh báo phần test bị bỏ qua.
start_postgres() {
  local bin data="$STATE_DIR/pg" run=()
  bin="$(find /usr/lib/postgresql -mindepth 2 -maxdepth 2 -name bin 2>/dev/null | sort -V | tail -1)"
  [ -n "$bin" ] || return 1
  # Postgres từ chối chạy bằng root.
  if [ "$(id -u)" = 0 ]; then run=(runuser -u postgres --); fi
  if ! "$bin/pg_isready" -q -h 127.0.0.1 -p "$PG_PORT"; then
    if [ ! -f "$data/PG_VERSION" ]; then
      mkdir -p "$data" || return 1
      if [ "$(id -u)" = 0 ]; then chown postgres "$data" || return 1; fi
      "${run[@]}" "$bin/initdb" -D "$data" -U postgres -A trust >&2 || return 1
    fi
    "${run[@]}" "$bin/pg_ctl" -D "$data" -l "$data/server.log" -w \
      -o "-p $PG_PORT -c listen_addresses=127.0.0.1 -c unix_socket_directories=" start >&2 || return 1
  fi
  local psql=("$bin/psql" -h 127.0.0.1 -p "$PG_PORT" -U postgres -tAc)
  if [ "$("${psql[@]}" "SELECT 1 FROM pg_database WHERE datname = 'marketplace_test'")" != 1 ]; then
    "${psql[@]}" 'CREATE DATABASE marketplace_test' >&2 || return 1
  fi
}

start_redis() {
  command -v redis-server >/dev/null || return 1
  redis-cli -p "$REDIS_PORT" ping >/dev/null 2>&1 && return 0
  redis-server --port "$REDIS_PORT" --bind 127.0.0.1 --save '' --dir "$STATE_DIR" --daemonize yes >&2 || return 1
  for _ in $(seq 1 20); do
    redis-cli -p "$REDIS_PORT" ping >/dev/null 2>&1 && return 0
    sleep 0.1
  done
  return 1
}

if start_postgres; then
  persist TEST_DATABASE_URL "postgresql://postgres@127.0.0.1:$PG_PORT/marketplace_test"
  say "Postgres test sẵn sàng (TEST_DATABASE_URL)"
else
  say "CẢNH BÁO: không bật được Postgres, integration test sẽ bị bỏ qua"
fi
if start_redis; then
  persist TEST_REDIS_URL "redis://127.0.0.1:$REDIS_PORT"
  say "Redis test sẵn sàng (TEST_REDIS_URL)"
else
  say "CẢNH BÁO: không bật được Redis, test Redis sẽ bị bỏ qua"
fi
