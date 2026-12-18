# Go live on a Hostinger VPS with Supabase

The website (Node server) runs on your VPS behind Nginx with free HTTPS. All data lives in your
Supabase Postgres database. Every push to `main` on GitHub goes live on its own within about 2 minutes.

You need: the VPS (Ubuntu 24.04 or 22.04), your domain, your Supabase project, and this GitHub repo.
About 20 minutes.

## 1. Point the domain at the server

In your domain's DNS (Hostinger hPanel > Domains > DNS, or wherever the domain is):

| Type | Name | Value |
|------|------|-------|
| A | @ | your VPS IP |
| A | www | your VPS IP |

Remove any other A/AAAA records for `@` and `www`. DNS can take 5 to 30 minutes.

## 2. Copy the Supabase connection string

Supabase dashboard > your project > **Connect** (top bar) > **Session pooler** > copy the URI.
It looks like `postgresql://postgres.abcd:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:5432/postgres`.
Replace `[YOUR-PASSWORD]` with your database password (Project Settings > Database to reset it).
Keep it private: you paste it only into the server in step 4, never into chat or email.

Use the **Session pooler** string, not "Direct connection": the direct one only works over IPv6.

## 3. Let the server read the private GitHub repo

Open the VPS terminal (hPanel > VPS > **Browser terminal**, or `ssh root@YOUR-IP`) and run:

```bash
ssh-keygen -t ed25519 -N "" -C naikurana-vps -f /root/.ssh/naikurana_github
cat /root/.ssh/naikurana_github.pub
```

Copy the line it prints (starts with `ssh-ed25519`). On GitHub open the repo > **Settings > Deploy keys >
Add deploy key**, paste it, title "VPS", leave "Allow write access" **off**, save.
(This public line is safe to share, so you can also send it to Claude to add for you.)

## 4. Install

```bash
apt-get update && apt-get install -y git
GIT_SSH_COMMAND="ssh -i /root/.ssh/naikurana_github -o StrictHostKeyChecking=accept-new" \
  git clone git@github.com:newhashadz/Naikurana.git /opt/naikurana
cd /opt/naikurana && bash deploy/vps/install.sh
```

It asks three things: your domain, your email (this becomes the owner admin login), and the Supabase
string (typing is hidden). Then it installs Node 22 and Nginx, builds the site, creates every table in
Supabase and locks the database so only your website can use it, loads the site content, starts the
services, and gets the HTTPS certificate.

**Write down the admin password it prints.** It appears once, only on your screen. Sign in at
`https://your-domain/admin`, then you must pick a new password and turn on two-step sign-in
(any authenticator app).

If DNS was not ready yet, the installer tells you; wait a few minutes and run the `certbot` line it prints.

## Every day

- **Updates:** push to `main` (or let Claude push approved changes). The server checks GitHub every
  2 minutes and rebuilds by itself. Log: `journalctl -u naikurana-update -n 50`.
  Update right now: `bash /opt/naikurana/deploy/vps/update.sh`.
- **Settings and keys:** `nano /etc/naikurana/naikurana.env`, then `systemctl restart naikurana`.
  Add the Razorpay live keys there (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`) and
  in Razorpay set the webhook URL to `https://your-domain/api/webhooks/razorpay`.
- **Site log:** `journalctl -u naikurana -f`. **Restart:** `systemctl restart naikurana`.
- **Backups:** your data is in Supabase (daily backups on paid plans; on the free plan use
  Database > Backups or `pg_dump`). Uploaded photos are stored in the database too.

## What runs where

| Piece | Where |
|-------|-------|
| Website + admin (Node, port 4321, local only) | systemd `naikurana.service` |
| Nginx (HTTPS, static files, 60-second page cache, never caches admin/cart/checkout) | `/etc/nginx/sites-available/naikurana` |
| Scheduled jobs every 15 min (scheduled posts, AI drafts) | `naikurana-cron.timer` |
| Auto-update from GitHub every 2 min | `naikurana-update.timer` |
| Settings and secrets | `/etc/naikurana/naikurana.env` (root and the app only) |
| Database | Supabase (row level security on every table, no public API access) |
