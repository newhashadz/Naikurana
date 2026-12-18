#!/usr/bin/env bash
# Naikurana: pull the latest code from GitHub, rebuild, update the database and restart.
#   sudo bash /opt/naikurana/deploy/vps/update.sh          update now
#   sudo bash /opt/naikurana/deploy/vps/update.sh --auto   only if GitHub has something new
# The naikurana-update timer runs the --auto form every 2 minutes, so every push to main goes live by itself.
set -euo pipefail
APP="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_FILE=/etc/naikurana/naikurana.env
[ "$(id -u)" = 0 ] || { echo "Run with sudo"; exit 1; }
exec 9>/run/naikurana-update.lock; flock -n 9 || { echo "Another update is running"; exit 0; }
set -a; . "$ENV_FILE"; set +a
cd "$APP"
git fetch --quiet origin main
OLD="$(git rev-parse HEAD)"; NEW="$(git rev-parse origin/main)"
if [ "${1:-}" = --auto ] && [ "$OLD" = "$NEW" ]; then exit 0; fi
echo "==> Updating $OLD -> $NEW"
git reset --quiet --hard origin/main
chown -R naikurana:naikurana "$APP"
export PATH="/opt/naikurana-node/bin:$PATH"
as_app() { sudo -u naikurana -H env PATH="$PATH" "$@"; }
if git diff --quiet "$OLD" "$NEW" -- package-lock.json package.json && [ -d node_modules ]; then
  echo "==> Packages unchanged"
else
  echo "==> Installing packages"; as_app npm ci --no-audit --no-fund --loglevel=error
fi
echo "==> Building"
as_app NK_ADAPTER=node SITE_URL="$SITE_URL" npm run build --silent
chmod o+rx "$APP" "$APP/dist"; chmod -R o+rX "$APP/dist/client"
echo "==> Updating database"
as_app DATABASE_URL="$DATABASE_URL" node scripts/migrate.mjs
as_app DATABASE_URL="$DATABASE_URL" node scripts/seed.mjs
echo "==> Restarting"
systemctl restart naikurana
rm -rf /var/cache/nginx/naikurana/* 2>/dev/null || true
systemctl reload nginx
for i in $(seq 1 30); do curl -fsS -o /dev/null http://127.0.0.1:$PORT/ && { echo "==> Live: $NEW"; exit 0; }; sleep 1; done
echo "Site did not come back. Logs: sudo journalctl -u naikurana -n 80"; exit 1
