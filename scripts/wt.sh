#!/usr/bin/env bash
# =============================================================
# wt.sh — WSL-native git worktree helper for component-marketplace
#
# Usage:
#   bash scripts/wt.sh new <branch> [base]   # default base: origin/main
#   bash scripts/wt.sh rm <dir-name>         # removes ../worktrees/<dir-name>
#
# Keeps worktrees POSIX-native (symlinks, core.filemode, lefthook hooks).
# =============================================================
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WT_BASE="${WORKTREE_BASE:-$(dirname "$REPO_ROOT")/worktrees}"

cmd="${1:-}"
shift || true

case "$cmd" in
  new)
    branch="${1:-}"
    base="${2:-origin/main}"
    if [[ -z "$branch" ]]; then
      echo "Usage: bash scripts/wt.sh new <branch> [base]" >&2
      exit 1
    fi
    dir_name="${branch//\//-}"
    target="${WT_BASE}/${dir_name}"
    mkdir -p "$WT_BASE"
    git -C "$REPO_ROOT" fetch origin main
    git -C "$REPO_ROOT" worktree add -b "$branch" "$target" "$base"
    echo "Installing dependencies in ${target}..."
    (cd "$target" && bun install --frozen-lockfile)
    echo "Ready: ${target} (branch: ${branch})"
    ;;
  rm)
    dir_name="${1:-}"
    if [[ -z "$dir_name" ]]; then
      echo "Usage: bash scripts/wt.sh rm <dir-name>" >&2
      exit 1
    fi
    target="${WT_BASE}/${dir_name}"
    git -C "$REPO_ROOT" worktree remove "$target"
    git -C "$REPO_ROOT" worktree prune
    echo "Removed worktree: ${target}"
    ;;
  *)
    echo "Usage: bash scripts/wt.sh {new <branch> [base] | rm <dir-name>}" >&2
    exit 1
    ;;
esac
