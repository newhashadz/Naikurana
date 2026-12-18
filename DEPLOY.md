# Deploying Naikurana

**Recommended (current): your own VPS + Supabase.** Follow [deploy/vps/README.md](deploy/vps/README.md):
one installer sets up Node, Nginx, HTTPS, the Supabase database and auto-updates from GitHub.

The Netlify route below still works if you ever want it.

# Alternative: Netlify

About 30 minutes. You need: a GitHub account, a Netlify account, a Razorpay account (KYC done), and a Postgres database.
Nothing here deploys by itself: you push the code and connect it.

## 1. Put the code on GitHub
1. Create an **empty private repository** on GitHub (no README), for example `naikurana-website`.
2. On your computer, unpack the bundle and push it:
   ```bash
   git clone naikurana-website.bundle naikurana-website
   cd naikurana-website
   git remote set-url origin https://github.com/YOUR-ACCOUNT/naikurana-website.git
   git push -u origin main
   ```
   (Or unzip `naikurana-website.zip`, then `git init`, `git add .`, `git commit -m "Naikurana website"` and push.)

## 2. Create the database
Pick one:
- **Netlify DB** (simplest): in Netlify, after step 3, open **Extensions → Netlify DB** (Neon) and create a database. Netlify then sets `NETLIFY_DATABASE_URL` for you.
- **Neon or Supabase**: create a Postgres 15+ database and copy its connection string (pooled, with `sslmode=require`) into `DATABASE_URL`.

## 3. Connect the site in Netlify
1. **Add new site → Import an existing project → GitHub →** choose the repository. Netlify reads `netlify.toml`; leave the build settings as they are.
2. **Site configuration → Environment variables**, add:

| Variable | Value |
|---|---|
| `DATABASE_URL` | your Postgres URL (skip if you used Netlify DB) |
| `SITE_URL` | `https://naikurana.com` |
| `CRON_SECRET` | a long random string (at least 24 characters) |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | from Razorpay → Account & Settings → API keys (use **test** keys first) |
| `RAZORPAY_WEBHOOK_SECRET` | the secret you type when creating the webhook (step 6) |
| `RAZORPAY_MODE` | `live` once you switch to live keys |
| `ANTHROPIC_API_KEY` | optional: turns on the AI blog writer (drafts only) |

3. **Deploy.** The build runs the database migrations automatically, then builds the site.

## 4. Load the content and create the owner login (once)
On your computer, inside the project folder (Node 22 installed):
```bash
npm install
DATABASE_URL="your-postgres-url" npm run db:seed          # loads all pages, articles, photos, packs
DATABASE_URL="your-postgres-url" npm run admin:create -- you@naikurana.com "Your Name"
```
The second command prints a one-time password. Sign in at `https://YOUR-SITE.netlify.app/admin`, set a new password and scan the QR code for two-step sign-in (Google Authenticator or similar). Add other staff under **Staff and roles**.

## 5. Connect the domain
**Domain management → Add a domain →** `naikurana.com`. Follow Netlify's DNS steps; HTTPS is automatic.
Search engines are blocked on preview URLs and allowed only on the production site.

## 6. Razorpay
1. Razorpay → **Webhooks → Add**: URL `https://naikurana.com/api/webhooks/razorpay`, events `payment.authorized`, `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`, `refund.failed`. Use the same secret as `RAZORPAY_WEBHOOK_SECRET`.
2. Razorpay asks for your website's policy pages during activation. They are at `/policies/terms`, `/policies/privacy`, `/policies/refunds`, `/policies/shipping` and `/contact`.
3. Place one real order with test keys, check it in **Admin → Orders**, refund it, then switch to live keys and set `RAZORPAY_MODE=live`.

## 7. After launch (first day)
- Admin → **Settings**: fill every value still in [SQUARE BRACKETS] (GSTIN, grievance officer, serving size, courier).
- Admin → **Settings → Analytics**: add the Google Search Console and Bing verification codes and an IndexNow key, then submit `https://naikurana.com/sitemap.xml` in both tools.
- Admin → **SEO health**: work through the list (see the SEO plan).
- Scheduled jobs (publishing, clean-up, AI drafts) run every 15 minutes by themselves (`netlify/functions/cron.mts`).

## Upgrading an existing install to v3
Run `npm run db:seed` once against the live database: it adds the new Products page (`/shop`) and leaves your edited pages alone. To get the scroll story on an already-edited homepage, open Pages → Home in the admin, add the section "Home: scroll story", and publish. Check the Pinterest and LinkedIn links in Settings → Social media links (they are placeholders until the real pages are confirmed).

## Updating the site later
Edit content in the admin: changes go live within seconds, no deploy needed. Code changes: push to GitHub and Netlify deploys automatically.
To check a deploy: `BASE=https://naikurana.com npm run test:security` and `BASE=https://naikurana.com npm run check:images`.
