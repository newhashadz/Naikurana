#!/usr/bin/env bash
# Naikurana: one-time install on an Ubuntu 22.04/24.04 VPS (Hostinger KVM or similar).
#
#   (see deploy/vps/README.md for the 3 commands that clone the private repo with a deploy key)
#   cd /opt/naikurana && sudo bash deploy/vps/install.sh
#
# It asks for: your domain, your email, and the Supabase connection string (typed hidden, never shown).
# It installs Node 22, Nginx and HTTPS, builds the site, sets up the Supabase database (tables, content,
# security lock-down), creates the owner admin login, and starts everything as services.
# Safe to run again: it keeps your existing settings file and never deletes data.
set -euo pipefail

APP="$(cd "$(dirname "$0")/../.." && pwd)"
ENV_DIR=/etc/naikurana
ENV_FILE=$ENV_DIR/naikurana.env
say() { printf '\n\033[1;32m==> %s\033[0m\n' "$*"; }
die() { printf '\n\033[1;31mError: %s\033[0m\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || die "Run with sudo: sudo bash deploy/vps/install.sh"
[ -f "$APP/package.json" ] || die "Run this from inside the Naikurana folder."
. /etc/os-release; [ "${ID:-}" = ubuntu ] || echo "Note: tested on Ubuntu; continuing on ${PRETTY_NAME:-unknown}."

# ---------- questions (only the first time) ----------
if [ -f "$ENV_FILE" ]; then
  say "Using existing settings in $ENV_FILE"
  set -a; . "$ENV_FILE"; set +a
  DOMAIN="$(printf '%s' "$SITE_URL" | sed -E 's#^https?://##; s#/.*##; s#^www\.##')"
  OWNER_EMAIL="${OWNER_EMAIL:-}"
else
  read -rp "Domain without www (e.g. naikurana.com): " DOMAIN
  DOMAIN="$(printf '%s' "$DOMAIN" | tr 'A-Z' 'a-z' | sed -E 's#^https?://##; s#/.*##; s#^www\.##')"
  [[ "$DOMAIN" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]] || die "That does not look like a domain."
  read -rp "Your email (owner admin login and HTTPS certificate notices): " OWNER_EMAIL
  [[ "$OWNER_EMAIL" =~ ^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$ ]] || die "That does not look like an email."
  echo "Paste the Supabase Session pooler connection string (it will not be shown):"
  read -rs DATABASE_URL; echo
  [[ "$DATABASE_URL" =~ ^postgres(ql)?:// ]] || die "The connection string should start with postgresql://"
  [[ "$DATABASE_URL" != *"[YOUR-PASSWORD]"* ]] || die "Replace [YOUR-PASSWORD] with your database password first."
  CRON_SECRET="$(head -c 48 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 40)"
  install -d -m 750 "$ENV_DIR"
  umask 077
  cat > "$ENV_FILE" <<ENV
# Naikurana settings. Edit with: sudo nano $ENV_FILE   then: sudo systemctl restart naikurana
NK_ENV=production
HOST=127.0.0.1
PORT=4321
SITE_URL=https://$DOMAIN
ALLOW_INDEXING=1
DATABASE_URL=$DATABASE_URL
CRON_SECRET=$CRON_SECRET
OWNER_EMAIL=$OWNER_EMAIL
# Payments: add your live keys from the Razorpay dashboard, then restart
RAZORPAY_MODE=live
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
# Optional: turns on the AI blog writer (drafts only)
ANTHROPIC_API_KEY=
ENV
  umask 022
  set -a; . "$ENV_FILE"; set +a
fi

# ---------- system packages ----------
say "Installing Node 22, Nginx, HTTPS tools"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq ca-certificates curl gnupg git nginx certbot python3-certbot-nginx ufw >/dev/null
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null
  apt-get install -y -qq nodejs >/dev/null
fi
node -v

# ---------- app user and build ----------
id naikurana >/dev/null 2>&1 || useradd --system --home "$APP" --shell /usr/sbin/nologin naikurana
chown -R naikurana:naikurana "$APP"
chgrp naikurana "$ENV_FILE"; chmod 640 "$ENV_FILE"; chgrp naikurana "$ENV_DIR"
git config --system --get-all safe.directory | grep -qx "$APP" || git config --system --add safe.directory "$APP"
# Read-only GitHub deploy key, so the server can pull updates from the private repo
if [ -f /root/.ssh/naikurana_github ] && [ ! -f "$ENV_DIR/github_key" ]; then
  install -m 600 /root/.ssh/naikurana_github "$ENV_DIR/github_key"
fi
if [ -f "$ENV_DIR/github_key" ]; then
  git -C "$APP" config core.sshCommand "ssh -i $ENV_DIR/github_key -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"
fi

say "Installing packages and building the site (a few minutes)"
cd "$APP"
sudo -u naikurana -H npm ci --no-audit --no-fund --loglevel=error
sudo -u naikurana -H env NK_ADAPTER=node SITE_URL="$SITE_URL" npm run build --silent

# ---------- database (Supabase) ----------
say "Setting up the database: tables, security lock-down, content"
sudo -u naikurana -H env DATABASE_URL="$DATABASE_URL" node scripts/migrate.mjs
sudo -u naikurana -H env DATABASE_URL="$DATABASE_URL" node scripts/seed.mjs   # adds missing pages only; never overwrites your edits

if [ ! -f "$ENV_DIR/.owner-created" ] && [ -n "${OWNER_EMAIL:-}" ]; then
  say "Creating the owner admin login"
  sudo -u naikurana -H env DATABASE_URL="$DATABASE_URL" node scripts/create-admin.mjs "$OWNER_EMAIL" "Owner"
  touch "$ENV_DIR/.owner-created"
  echo "Write the password above down now. It is shown only once. You must change it at first sign-in."
fi

# ---------- services ----------
say "Starting the website service and the 15-minute scheduler"
sed "s#__APP__#$APP#g" deploy/vps/naikurana.service > /etc/systemd/system/naikurana.service
sed "s#__APP__#$APP#g" deploy/vps/naikurana-update.service > /etc/systemd/system/naikurana-update.service
cp deploy/vps/naikurana-cron.service deploy/vps/naikurana-cron.timer deploy/vps/naikurana-update.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now naikurana.service naikurana-cron.timer naikurana-update.timer
systemctl restart naikurana.service

# ---------- Nginx + HTTPS ----------
say "Configuring Nginx"
install -d /var/cache/nginx/naikurana
cp deploy/vps/proxy.conf /etc/nginx/snippets/naikurana-proxy.conf
if [ ! -f /etc/nginx/sites-available/naikurana ] || ! grep -q 'managed-by-certbot\|ssl_certificate' /etc/nginx/sites-available/naikurana; then
  sed "s#__DOMAIN__#$DOMAIN#g; s#__APP__#$APP#g" deploy/vps/nginx.conf.template > /etc/nginx/sites-available/naikurana
fi
[ -s /proc/net/if_inet6 ] || sed -i 's/^  listen \[::\]:80;/  # no IPv6 on this server: listen [::]:80;/' /etc/nginx/sites-available/naikurana
ln -sf /etc/nginx/sites-available/naikurana /etc/nginx/sites-enabled/naikurana
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
# Nginx (www-data) must read the built files
chmod o+rx "$APP" "$APP/dist" 2>/dev/null || true; chmod -R o+rX "$APP/dist/client"

ufw allow OpenSSH >/dev/null; ufw allow 'Nginx Full' >/dev/null; ufw --force enable >/dev/null || true

for i in $(seq 1 20); do curl -fsS -o /dev/null http://127.0.0.1:4321/ && break; sleep 1; done
curl -fsS -o /dev/null http://127.0.0.1:4321/ || die "The site did not start. See: sudo journalctl -u naikurana -n 50"

say "Getting the HTTPS certificate"
IP="$(curl -fsS -4 https://api.ipify.org || true)"
if getent ahostsv4 "$DOMAIN" | grep -q "${IP:-x}"; then
  certbot --nginx -n --agree-tos -m "$OWNER_EMAIL" -d "$DOMAIN" $(getent ahostsv4 "www.$DOMAIN" | grep -q "$IP" && echo "-d www.$DOMAIN") --redirect || echo "Certificate step failed; run it again later: sudo certbot --nginx -d $DOMAIN -d www.$DOMAIN --redirect"
else
  echo "Your domain does not point to this server ($IP) yet."
  echo "In your DNS, add an A record for $DOMAIN (and www) pointing to $IP, wait a few minutes, then run:"
  echo "  sudo certbot --nginx -d $DOMAIN -d www.$DOMAIN --redirect"
fi

say "Done. Your site: https://$DOMAIN   Admin: https://$DOMAIN/admin"
echo "Settings file: $ENV_FILE (add Razorpay keys there, then: sudo systemctl restart naikurana)"
echo "Logs: sudo journalctl -u naikurana -f"
echo "Auto-update: every push to GitHub main goes live within ~2 minutes (log: sudo journalctl -u naikurana-update)."
