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
  DOMAIN="${NK_DOMAIN:-}"; OWNER_EMAIL="${NK_EMAIL:-}"; DATABASE_URL="${NK_DATABASE_URL:-}"
  [ -n "$DOMAIN" ] || read -rp "Domain without www (e.g. naikurana.com): " DOMAIN
  DOMAIN="$(printf '%s' "$DOMAIN" | tr 'A-Z' 'a-z' | sed -E 's#^https?://##; s#/.*##; s#^www\.##')"
  [[ "$DOMAIN" =~ ^[a-z0-9.-]+\.[a-z]{2,}$ ]] || die "That does not look like a domain."
  [ -n "$OWNER_EMAIL" ] || read -rp "Your email (owner admin login and HTTPS certificate notices): " OWNER_EMAIL
  [[ "$OWNER_EMAIL" =~ ^[^@[:space:]]+@[^@[:space:]]+\.[a-z]{2,}$ ]] || die "That does not look like an email."
  if [ -z "$DATABASE_URL" ]; then echo "Paste the Supabase Session pooler connection string (it will not be shown):"; read -rs DATABASE_URL; echo; fi
  [[ "$DATABASE_URL" =~ ^postgres(ql)?:// ]] || die "The connection string should start with postgresql://"
  [[ "$DATABASE_URL" != *"[YOUR-PASSWORD]"* ]] || die "Replace [YOUR-PASSWORD] with your database password first."
  # Use a free local port so nothing already running on the server is disturbed
  port_busy() { ss -Hltn "sport = :$1" 2>/dev/null | grep -q . ; }
  PORT="${NK_PORT:-4321}"; while port_busy "$PORT"; do PORT=$((PORT+1)); done
  echo "Website will listen on 127.0.0.1:$PORT (local only, not reachable from the internet)"
  CRON_SECRET="$(head -c 48 /dev/urandom | base64 | tr -dc 'A-Za-z0-9' | head -c 40)"
  install -d -m 750 "$ENV_DIR"
  umask 077
  cat > "$ENV_FILE" <<ENV
# Naikurana settings. Edit with: sudo nano $ENV_FILE   then: sudo systemctl restart naikurana
NK_ENV=production
HOST=127.0.0.1
PORT=$PORT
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
# Port 80/443 must be usable by the host's Nginx. If something else (e.g. a Docker proxy) owns them, stop here.
for p80 in 80 443; do
  owner="$(ss -Hltnp "sport = :$p80" 2>/dev/null | grep -o 'users:(("[^"]*' | head -1 | sed 's/users:(("//')"
  if [ -n "$owner" ] && [ "$owner" != nginx ]; then
    die "Port $p80 is used by '$owner', not Nginx. Nothing was changed. Put this site behind that proxy instead (point it at 127.0.0.1 and the port this installer would choose)."
  fi
done
say "Installing Nginx, HTTPS tools and a private copy of Node 22"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y -qq ca-certificates curl git nginx certbot python3-certbot-nginx xz-utils >/dev/null
# Node lives in /opt/naikurana-node so any Node your other apps use is left alone
NODE_DIR=/opt/naikurana-node
if [ ! -x "$NODE_DIR/bin/node" ] || [ "$("$NODE_DIR/bin/node" -p 'process.versions.node.split(".")[0]')" != 22 ]; then
  case "$(uname -m)" in x86_64) NARCH=x64;; aarch64|arm64) NARCH=arm64;; *) die "Unsupported CPU $(uname -m)";; esac
  NFILE="$(curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt | awk "/linux-$NARCH.tar.xz/{print \$2}")"
  curl -fsSL "https://nodejs.org/dist/latest-v22.x/$NFILE" -o /tmp/node.tar.xz
  (cd /tmp && curl -fsSL https://nodejs.org/dist/latest-v22.x/SHASUMS256.txt | grep " $NFILE\$" | sed "s# $NFILE# node.tar.xz#" | sha256sum -c -) || die "Node download check failed"
  rm -rf "$NODE_DIR" && mkdir -p "$NODE_DIR" && tar -xJf /tmp/node.tar.xz -C "$NODE_DIR" --strip-components=1 && rm /tmp/node.tar.xz
fi
export PATH="$NODE_DIR/bin:$PATH"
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
sudo -u naikurana -H env PATH="$PATH" npm ci --no-audit --no-fund --loglevel=error
sudo -u naikurana -H env PATH="$PATH" NK_ADAPTER=node SITE_URL="$SITE_URL" npm run build --silent

# ---------- database (Supabase) ----------
say "Setting up the database: tables, security lock-down, content"
sudo -u naikurana -H env PATH="$PATH" DATABASE_URL="$DATABASE_URL" node scripts/migrate.mjs
sudo -u naikurana -H env PATH="$PATH" DATABASE_URL="$DATABASE_URL" node scripts/seed.mjs   # adds missing pages only; never overwrites your edits

if [ ! -f "$ENV_DIR/.owner-created" ] && [ -n "${OWNER_EMAIL:-}" ]; then
  say "Creating the owner admin login"
  sudo -u naikurana -H env PATH="$PATH" DATABASE_URL="$DATABASE_URL" node scripts/create-admin.mjs "$OWNER_EMAIL" "Owner"
  touch "$ENV_DIR/.owner-created"
  echo "Write the password above down now. It is shown only once. You must change it at first sign-in."
fi

if [ -n "${NK_ADMIN_EMAIL:-}" ] && ! grep -qx "$NK_ADMIN_EMAIL" "$ENV_DIR/.admins-created" 2>/dev/null; then
  say "Creating the admin login $NK_ADMIN_EMAIL"
  sudo -u naikurana -H env PATH="$PATH" DATABASE_URL="$DATABASE_URL" node scripts/create-admin.mjs "$NK_ADMIN_EMAIL" "Admin" admin
  echo "$NK_ADMIN_EMAIL" >> "$ENV_DIR/.admins-created"
  echo "Write this password down now. It is shown only once."
fi

# ---------- services ----------
say "Starting the website service and the 15-minute scheduler"
sed "s#__APP__#$APP#g; s#__NODE__#$NODE_DIR/bin/node#g" deploy/vps/naikurana.service > /etc/systemd/system/naikurana.service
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
  sed "s#__DOMAIN__#$DOMAIN#g; s#__APP__#$APP#g; s#__PORT__#$PORT#g" deploy/vps/nginx.conf.template > /etc/nginx/sites-available/naikurana
fi
[ -s /proc/net/if_inet6 ] || sed -i 's/^  listen \[::\]:80;/  # no IPv6 on this server: listen [::]:80;/' /etc/nginx/sites-available/naikurana
ln -sf /etc/nginx/sites-available/naikurana /etc/nginx/sites-enabled/naikurana
# Other sites on this server are left exactly as they are; this only adds a site for $DOMAIN.
if ! nginx -t 2>/tmp/nk-nginx-test; then
  rm -f /etc/nginx/sites-enabled/naikurana; cat /tmp/nk-nginx-test
  die "Nginx rejected the new site, so it was removed again and your other sites are untouched."
fi
systemctl enable --now nginx >/dev/null 2>&1 || true
systemctl reload nginx
# Nginx (www-data) must read the built files
chmod o+rx "$APP" "$APP/dist" 2>/dev/null || true; chmod -R o+rX "$APP/dist/client"

# Firewall: only add rules. If ufw is already on, open web ports; never switch it on here (that could cut off your other apps).
if command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then ufw allow 'Nginx Full' >/dev/null || true; fi

for i in $(seq 1 20); do curl -fsS -o /dev/null http://127.0.0.1:$PORT/ && break; sleep 1; done
curl -fsS -o /dev/null http://127.0.0.1:$PORT/ || die "The site did not start. See: sudo journalctl -u naikurana -n 50"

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
