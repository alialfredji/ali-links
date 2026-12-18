#!/bin/zsh
# Starts the notes admin on mac13. launchd runs this (KeepAlive).
# Settings come from a mode-600 env file outside git.
set -eu
APP_DIR="${APP_DIR:-/Users/admin/dev/personal-server/apps/ali-links-admin}"
ENV_FILE="${ENV_FILE:-/Users/admin/dev/personal-server/secrets/apps/ali-links-admin.env}"
if [[ -f "$ENV_FILE" ]]; then
  set -a
  source "$ENV_FILE"
  set +a
fi
cd "$APP_DIR"
exec node admin/server.mjs
