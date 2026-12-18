#!/bin/zsh
# Keeps the admin on mac13 on the latest main. launchd runs it every 5 minutes.
# - pushes any publish that failed to push earlier (pull --rebase, then push)
# - fast-forwards to origin/main
# - reinstalls packages when the lockfile changed
# - restarts the admin when its code changed
set -eu
APP_DIR="${APP_DIR:-/Users/admin/dev/personal-server/apps/ali-links-admin}"
BRANCH="${PUBLISH_BRANCH:-main}"
LABEL="${ADMIN_LABEL:-com.alialfredji.ali-links-admin}"
LOCK="/tmp/ali-links-admin-update.lock"

# One run at a time.
if ! mkdir "$LOCK" 2>/dev/null; then exit 0; fi
trap 'rmdir "$LOCK"' EXIT

cd "$APP_DIR"
log() { print -r -- "$(date '+%Y-%m-%d %H:%M:%S') $*"; }

current=$(git rev-parse --abbrev-ref HEAD)
if [[ "$current" != "$BRANCH" ]]; then
  log "on $current, not $BRANCH: not updating"
  exit 0
fi

before=$(git rev-parse HEAD)
git fetch --quiet origin "$BRANCH"
ahead=$(git rev-list --count "origin/$BRANCH..HEAD")
behind=$(git rev-list --count "HEAD..origin/$BRANCH")

if (( ahead > 0 )); then
  # A publish was committed here but never pushed. Try again.
  if git pull --quiet --rebase --autostash origin "$BRANCH" && git push --quiet origin "HEAD:$BRANCH"; then
    log "pushed $ahead waiting commit(s)"
  else
    git rebase --abort 2>/dev/null || true
    log "could not push $ahead waiting commit(s); will retry"
  fi
elif (( behind > 0 )); then
  git merge --quiet --ff-only --autostash "origin/$BRANCH"
fi

after=$(git rev-parse HEAD)
[[ "$before" == "$after" ]] && exit 0
log "updated ${before:0:7} -> ${after:0:7}"

changed=$(git diff --name-only "$before" "$after")
if print -r -- "$changed" | grep -qE '^(pnpm-lock\.yaml|package\.json)$'; then
  pnpm install --frozen-lockfile --silent
  log "packages installed"
fi
if print -r -- "$changed" | grep -qE '^(admin/|scripts/|package\.json|pnpm-lock\.yaml|src/styles/tokens\.css)'; then
  launchctl kickstart -k "gui/$(id -u)/$LABEL"
  log "admin restarted"
fi
