#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage:
  ./scripts/git_autopush.sh [options]

Watches the working tree and automatically commits + pushes changes once
they have settled (no further edits for DEBOUNCE seconds). Every save to a
changed file restarts that wait.

Options:
  -p, --path PATH        Watch only this path (repeatable). Default: whole repo
  -i, --interval SECS    How often to check for changes. Default: 5
  -d, --debounce SECS    Wait this long after the last change before committing.
                         Default: 20
  -m, --message PREFIX   Commit message prefix. Default: "auto". With -D or -A it
                         replaces the inferred type (feat, fix, docs, ...)
  -D, --describe         Build the message from the diff instead of the file
                         list: a Conventional-Commits subject plus a body with
                         per-file line counts and the Python definitions added,
                         removed or changed, and the description at the top of
                         each .py/.sh file. Uses scripts/git_message.sh.
  -A, --ai               Like -D, but Claude writes the subject and a summary of
                         what changed. Sends the diff to Anthropic and counts
                         against your usage. Falls back to -D if the call fails.
  -1, --once             Do one check-and-commit pass, then exit (for cron/hooks)
  -n, --dry-run          Show what would be committed; do not commit or push
      --no-push          Commit locally but never push
      --allow-main       Also commit and push on main/master. Where main is
                         deployed, every push goes live.
  -l, --log FILE         Also append output to FILE
  -h, --help             Show this help

Examples:
  # Watch everything, background it, log to a file
  nohup ./scripts/git_autopush.sh -l /tmp/autopush.log >/dev/null 2>&1 &

  # Only watch src/ and diagnostics/, commit 60s after edits stop
  ./scripts/git_autopush.sh -p src -p diagnostics -d 60

  # See what it would do without touching git
  ./scripts/git_autopush.sh --once --dry-run

Notes:
  * __pycache__ and *.pyc are always excluded.
  * Respects .gitignore (it uses `git status` as its change signal).
  * Only one instance can run per repo (lock directory in .git/).
  * Does not commit or push on main or master unless --allow-main is given.
  * Works with the stock macOS tools (Bash 3.2) and with GNU/Linux.
  * On a rejected push it tries `git pull --rebase --autostash` once, then
    retries. If that fails it logs and keeps waiting rather than forcing.
EOF
}

# ---------------------------------------------------------------- config -----

INTERVAL=5
DEBOUNCE=20
PREFIX="auto"
DESCRIBE=0
USE_AI=0
PREFIX_SET=0
DRY_RUN=0
ONCE=0
DO_PUSH=1
ALLOW_MAIN=0
LOG_FILE=""
WATCH_PATHS=()

# Never auto-commit Python bytecode, whatever .gitignore says.
EXCLUDES=(
  ':(exclude,glob)**/__pycache__/**'
  ':(exclude,glob)**/*.pyc'
)

# ------------------------------------------------------------------ utils ----

log() {
  local line
  line="[$(date '+%Y-%m-%d %H:%M:%S')] $*"
  echo "$line"
  [[ -n "$LOG_FILE" ]] && echo "$line" >>"$LOG_FILE"
  return 0
}

die() {
  log "ERROR: $*"
  exit 1
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      -h|--help)     usage; exit 0 ;;
      -p|--path)     WATCH_PATHS+=("${2:?--path needs a value}"); shift 2 ;;
      -i|--interval) INTERVAL="${2:?--interval needs a value}"; shift 2 ;;
      -d|--debounce) DEBOUNCE="${2:?--debounce needs a value}"; shift 2 ;;
      -m|--message)  PREFIX="${2:?--message needs a value}"; PREFIX_SET=1; shift 2 ;;
      -D|--describe) DESCRIBE=1; shift ;;
    -A|--ai)       DESCRIBE=1; USE_AI=1; shift ;;
      -l|--log)      LOG_FILE="${2:?--log needs a value}"; shift 2 ;;
      -1|--once)     ONCE=1; shift ;;
      -n|--dry-run)  DRY_RUN=1; shift ;;
      --no-push)     DO_PUSH=0; shift ;;
      --allow-main)  ALLOW_MAIN=1; shift ;;
      *)             usage; die "unknown option: $1" ;;
    esac
  done

  [[ "$INTERVAL" =~ ^[0-9]+$ && "$INTERVAL" -ge 1 ]] || die "--interval must be a positive integer"
  [[ "$DEBOUNCE" =~ ^[0-9]+$ ]] || die "--debounce must be a non-negative integer"

  if [[ ${#WATCH_PATHS[@]} -eq 0 ]]; then
    WATCH_PATHS=('.')
  fi
  return 0
}

require_git_repo() {
  git rev-parse --is-inside-work-tree >/dev/null 2>&1 \
    || die "not inside a git repository."
  cd "$(git rev-parse --show-toplevel)"
}

# Don't commit mid-merge/mid-rebase: staging then would corrupt the operation.
repo_is_busy() {
  local gitdir
  gitdir="$(git rev-parse --git-dir)"
  [[ -e "$gitdir/MERGE_HEAD" ]] && { echo "merge in progress"; return 0; }
  [[ -d "$gitdir/rebase-merge" || -d "$gitdir/rebase-apply" ]] && { echo "rebase in progress"; return 0; }
  [[ -e "$gitdir/CHERRY_PICK_HEAD" ]] && { echo "cherry-pick in progress"; return 0; }
  [[ -e "$gitdir/BISECT_LOG" ]] && { echo "bisect in progress"; return 0; }
  return 1
}

current_branch() {
  git branch --show-current
}

# Porcelain status, scoped to the watched paths, minus the hard excludes.
# This is our change signal: empty output means nothing to do.
# -uall so untracked directories are listed file-by-file rather than collapsed
# to "dir/" — gives accurate commit messages and a finer change signal.
snapshot() {
  git status --porcelain -uall -- "${WATCH_PATHS[@]}" "${EXCLUDES[@]}"
}

is_protected() {
  [[ $ALLOW_MAIN -eq 0 ]] && [[ "$1" == "main" || "$1" == "master" ]]
}

# Size and modification time per file; GNU and BSD (macOS) stat differ.
file_stamps() {
  if stat --version >/dev/null 2>&1; then
    xargs -0 stat -c '%n %s %y' --
  else
    xargs -0 stat -f '%N %z %Fm' --
  fi
}

# One watcher per repo. mkdir is atomic everywhere; macOS has no flock.
# A lock left behind by a dead process is taken over.
acquire_lock() {
  LOCK_DIR="$(git rev-parse --git-dir)/autopush.lock.d"
  local pid=""
  if ! mkdir "$LOCK_DIR" 2>/dev/null; then
    pid="$(cat "$LOCK_DIR/pid" 2>/dev/null || true)"
    if [[ -z "$pid" ]] || kill -0 "$pid" 2>/dev/null; then
      die "another git_autopush.sh is already running (if not, delete $LOCK_DIR)."
    fi
  fi
  echo "$$" >"$LOCK_DIR/pid"
  trap 'rm -f "$LOCK_DIR/pid"; rmdir "$LOCK_DIR" 2>/dev/null || true' EXIT
}

# Status alone does not change when an already-modified file is edited again, so
# the quiet timer also compares each changed file's size and modification time.
fingerprint() {
  snapshot
  git ls-files -z --modified --others --exclude-standard \
      -- "${WATCH_PATHS[@]}" "${EXCLUDES[@]}" 2>/dev/null \
    | file_stamps 2>/dev/null || true
}

# Turn porcelain lines into a list of paths (handling `R old -> new` renames).
changed_files() {
  local line path
  while IFS= read -r line; do
    [[ -z "$line" ]] && continue
    path="${line:3}"
    if [[ "$path" == *" -> "* ]]; then
      path="${path##* -> }"
    fi
    path="${path%\"}"
    path="${path#\"}"
    echo "$path"
  done
}

build_message() {
  local files=("$@")
  local count=${#files[@]}
  local stamp
  stamp="$(date '+%Y-%m-%d %H:%M')"

  if [[ $count -eq 1 ]]; then
    echo "$PREFIX: update ${files[0]} [$stamp]"
  elif [[ $count -le 3 ]]; then
    local joined
    printf -v joined '%s, ' "${files[@]}"
    echo "$PREFIX: update ${joined%, } [$stamp]"
  else
    echo "$PREFIX: update ${files[0]}, ${files[1]} and $((count - 2)) more [$stamp]"
  fi
}

# Print the -D/-A message; pass --staged and/or watched paths. Warnings from the
# helper are logged to stderr, so the message on stdout stays clean.
describe_message() {
  local args=() errfile out status=0 l
  [[ $USE_AI -eq 1 ]] && args+=(--ai)
  [[ $PREFIX_SET -eq 1 ]] && args+=(--prefix "$PREFIX")
  errfile="$(mktemp)" || return 1
  out="$(bash "$SCRIPT_DIR/git_message.sh" ${args[@]+"${args[@]}"} "$@" 2>"$errfile")" || status=$?
  while IFS= read -r l; do
    [[ -n "$l" ]] && log "  $l" >&2
  done <"$errfile"
  rm -f "$errfile"
  [[ $status -eq 0 && -n "$out" ]] || return 1
  printf '%s\n' "$out"
}

# Run a git command, log each output line, and preserve its exit status.
run_logged() {
  local out status=0
  out="$("$@" 2>&1)" || status=$?
  while IFS= read -r l; do
    [[ -n "$l" ]] && log "  $l"
  done <<<"$out"
  return $status
}

push_current_branch() {
  local branch="$1"

  if git rev-parse --abbrev-ref --symbolic-full-name '@{upstream}' >/dev/null 2>&1; then
    run_logged git push origin "$branch" && return 0
  else
    log "  no upstream set; pushing with -u"
    run_logged git push -u origin "$branch" && return 0
  fi

  log "  push rejected; trying pull --rebase --autostash"
  if run_logged git pull --rebase --autostash; then
    run_logged git push origin "$branch" && return 0
  fi

  log "  WARNING: push still failing. Commit is saved locally; resolve by hand."
  return 1
}

commit_and_push() {
  local snap="$1"
  local files=() file
  # The branch can be switched while the watcher is running.
  if is_protected "$(current_branch)"; then
    log "On a protected branch; not committing."
    return 0
  fi
  while IFS= read -r file; do
    files+=("$file")
  done < <(printf '%s\n' "$snap" | changed_files)
  [[ ${#files[@]} -eq 0 ]] && return 0

  local message
  message="$(build_message "${files[@]}")"

  if [[ $DRY_RUN -eq 1 ]]; then
    # Nothing is staged in a dry run, so describe the working tree instead.
    if [[ $DESCRIBE -eq 1 ]]; then
      local preview
      if preview="$(describe_message -- "${WATCH_PATHS[@]}")"; then
        log "DRY RUN — would commit ${#files[@]} file(s) with this message:"
        printf '%s\n' "$preview" | sed 's/^/    | /'
        return 0
      fi
    fi
    log "DRY RUN — would commit ${#files[@]} file(s): $message"
    printf '%s\n' "${files[@]}" | sed 's/^/    /'
    return 0
  fi

  log "Staging ${#files[@]} change(s)"
  git add -A -- "${WATCH_PATHS[@]}" "${EXCLUDES[@]}"

  if git diff --cached --quiet; then
    log "Nothing staged after exclusions; skipping."
    return 0
  fi

  # With --describe, rebuild the message now that changes are staged, so it can
  # report the real diff. Falls back to the simple message if anything fails.
  if [[ $DESCRIBE -eq 1 ]]; then
    local described
    if described="$(describe_message --staged)"; then
      message="$described"
    else
      log "  --describe failed; using the simple message"
    fi
  fi

  log "Committing: ${message%%$'\n'*}"
  git commit -q -m "$message"

  if [[ $DO_PUSH -eq 0 ]]; then
    log "--no-push set; commit kept local."
    return 0
  fi

  local branch
  branch="$(current_branch)"
  log "Pushing to origin/$branch"
  push_current_branch "$branch" || true
}

# ------------------------------------------------------------------- main ----

main() {
  parse_args "$@"
  # Resolve before require_git_repo changes directory.
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  [[ -n "$LOG_FILE" && "$LOG_FILE" != /* ]] && LOG_FILE="$PWD/$LOG_FILE"
  require_git_repo

  [[ -n "$LOG_FILE" ]] && touch "$LOG_FILE"

  local branch
  branch="$(current_branch)"
  [[ -z "$branch" ]] && die "detached HEAD — refusing to auto-commit."

  is_protected "$branch" && die "on '$branch' — switch to a draft branch, or pass --allow-main."
  acquire_lock

  if [[ $ONCE -eq 1 ]]; then
    local busy
    if busy="$(repo_is_busy)"; then
      log "Skipping: $busy"
      exit 0
    fi
    local snap
    snap="$(snapshot)"
    if [[ -z "$snap" ]]; then
      log "No changes."
      exit 0
    fi
    commit_and_push "$snap"
    exit 0
  fi

  log "Watching ${WATCH_PATHS[*]} on branch '$branch'"
  log "  poll every ${INTERVAL}s, commit after ${DEBOUNCE}s of quiet$([[ $DRY_RUN -eq 1 ]] && echo ' (dry run)')"
  log "  Ctrl-C to stop."

  trap 'log "Stopped."; exit 0' INT TERM

  local last_snap="" stable=0
  while true; do
    local busy snap
    if busy="$(repo_is_busy)"; then
      log "Paused: $busy"
      sleep "$INTERVAL"
      continue
    fi

    snap="$(fingerprint)"

    if [[ -z "$snap" ]]; then
      last_snap=""
      stable=0
      sleep "$INTERVAL"
      continue
    fi

    if [[ "$snap" == "$last_snap" ]]; then
      stable=$((stable + INTERVAL))
    else
      local n
      n="$(snapshot | grep -c . || true)"
      log "Detected $n change(s); waiting for edits to settle"
      last_snap="$snap"
      stable=0
    fi

    if [[ $stable -ge $DEBOUNCE ]]; then
      commit_and_push "$(snapshot)"
      last_snap=""
      stable=0
    fi

    sleep "$INTERVAL"
  done
}

main "$@"
