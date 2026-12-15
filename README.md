# Naikurana website

The complete website and admin for **naikurana.com** (JJ Herbals, Kannur): public site, shop with Razorpay checkout,
doctor booking, blog with an AI draft writer, and an admin panel with staff roles.

- **Stack:** Astro 7 (server rendering) on Netlify · PostgreSQL · Razorpay · Claude (optional, AI blog drafts)
- **Speed:** no front-end framework. Each page ships inline CSS and one small script (`/js/site.js`, about 4 KB gzipped). Pages are cached at Netlify's edge and refreshed the moment you publish.
- **Deploy:** see [DEPLOY.md](DEPLOY.md).

## What is in it
| Area | Where |
|---|---|
| 36 pages (home, 8 benefit pages, science, how to use, shop, compare packs, quality, about, FAQ, contact, consult, real-Naikurana checks, gallery, reviews, gift, international, growing guide, 6 ad landing pages, 4 policy pages) | built from content blocks stored in the database; starter content in `src/data/` |
| Shop: pack picker, cart, checkout, coupons, GST lines, shipping by state, order page, order tracking | `src/pages/cart.astro`, `checkout.astro`, `src/lib/pricing.ts`, `src/lib/orders.ts` |
| Payments: Razorpay order + signature check + webhook (idempotent), refunds from the admin | `src/lib/razorpay.ts`, `src/pages/api/checkout/*`, `src/pages/api/webhooks/razorpay.ts` |
| Doctor consultations: ₹100 paid slots, fee returned as a coupon | `src/pages/consult/*`, `src/lib/consult.ts` |
| Blog with categories, FAQs, sources, RSS | `src/pages/learn/*` |
| On-site popups ("nudges"): toast, slide-in, popup, bar; triggers on time, scroll, exit, idle, cart; audience and frequency rules | `public/js/nudges.js`, Admin → Popups and nudges |
| SEO: one canonical URL per page, JSON-LD (Organization, Product with offers, FAQPage, HowTo, Article, Breadcrumbs), image sitemaps, RSS, `llms.txt`, Google Merchant feed, IndexNow on publish, robots blocked on previews | `src/lib/seo.ts`, `src/lib/sitemap.ts`, `src/pages/*.xml.ts` |
| Cookieless first-party analytics (page views, add to cart, checkout, WhatsApp clicks, search sources) | `src/pages/api/events.ts`, Admin → Dashboard |
| Animations: scroll reveals, curtain photo reveal, sprouting icons, family dial, slow drifting pod shapes on the home page; all off for "reduce motion" and Save-Data | `src/styles/home.css`, `public/js/site.js` |

## Admin (`/admin`)
| Screen | What it does | Who |
|---|---|---|
| Dashboard | sales, visitors, conversion, things needing attention | everyone except doctors |
| Orders | search, status (packed, shipped with tracking), cancel with restock, Razorpay refund, CSV export, notes | ops, finance, support, admin |
| Products and stock | pack names, badges, stock in/out with batch, low-stock alerts; **price changes need a second person to approve** | admin, owner (stock: ops) |
| Coupons, Customers, Leads | discount codes with limits; customer list with repeat rate; messages and guide sign-ups | finance, support, admin |
| Pages | visual section editor (add, reorder, duplicate, hide), photo picker, SEO fields with length counters, preview, versions with restore, schedule. Edits to a live page stay as a draft until published. | editor (save, send for review), admin (publish) |
| Wording check | every save is checked against the banned-words list from the compliance docs; blocked words stop publishing. Benefit and policy pages also need the **owner's legal OK** on each change. | automatic; owner gives legal OK |
| Articles | Markdown editor, FAQs, sources, cover photo, schedule | editor, admin |
| AI blog writer | topic queue, "suggest topics", "write now"; Claude writes drafts only, checked for banned words, a named human reviewer is required before publishing | editor, admin |
| Media library | upload JPG/PNG/WebP (resized to 3 WebP sizes, location data removed), alt text required, site-wide photo slots (farm, founders, box) | editor, admin |
| Popups, announcement bar, reviews, redirects, doctors, lab batches, banned words | simple list editors | by role |
| SEO health | score, set-up checklist, page-by-page fixes, keyword map, search and AI-assistant visits | editor, admin |
| Settings | business details, social links, shipping rates, checkout text, dosage card, chat button, analytics IDs, consultations | admin |
| Staff and roles, Audit log | 8 roles; two-step sign-in required for owner, admin and finance; every change, export, refund and data reveal is logged | owner |

Roles: **owner** (everything + legal OK), **admin**, **editor** (content), **ops** (orders and stock), **finance** (refunds, coupons, exports), **support** (orders, customers, leads, consultations), **viewer** (dashboard), **doctor** (own consultations only).

## Security
Passwords hashed with scrypt; sessions in the database, HttpOnly + SameSite=Strict cookies, 12-hour expiry; TOTP two-step sign-in;
login rate limits and lockout; CSRF token on every admin form plus same-origin checks on every POST; strict security headers and CSP;
server-side pricing (the browser never sets a price); Razorpay signatures verified and payments re-fetched from Razorpay; webhook replay-safe;
uploads decoded and re-encoded (no SVG or scripts); customer phone numbers masked unless a role may reveal them (and the reveal is logged);
CSV export protected against spreadsheet formula injection. Run `npm run test:security` against any deploy.

## Local development
```bash
npm install
cp .env.example .env            # fill DATABASE_URL at least
npm run db:migrate && npm run db:seed
ADMIN_PASSWORD='choose-a-strong-one' npm run admin:create -- you@example.com "Your Name"
npm run dev                      # http://localhost:4321
```
Without `DATABASE_URL` the public site still runs on the built-in starter content (admin and checkout need the database).

## Testing
```bash
npm run build:node
RAZORPAY_MOCK=1 ADMIN_REQUIRE_MFA=false CRON_SECRET=local-test-secret-0123456789 DATABASE_URL=... npm start   # local test server (fake payments)
BASE=http://localhost:4321 npm run test:security     # 95 checks: headers, auth, CSRF, injection probes, payment tampering, roles
BASE=http://localhost:4321 npm run check:images      # crawls every page: broken images, links, files, missing alt
BASE=http://localhost:4321 npm run test:e2e          # Playwright, desktop + mobile: every page, checkout, admin editor
npm run check                                        # TypeScript
```
`RAZORPAY_MOCK=1` is ignored on the live site.

## Folder map
```
src/pages/          public pages, API routes (api/), admin screens (admin/)
src/components/     Block.astro renders every content block; PageView, ProductTop, PackForm, Head, Img, Md, Icon
src/lib/            database, auth, pricing, orders, Razorpay, SEO, compliance, AI writer, scheduler
src/data/           starter content (pages, articles, settings, block library, banned words)
db/migrations/      SQL schema (run automatically on Netlify builds)
netlify/functions/  scheduler (every 15 min) and AI writer background job
public/             images, fonts, icons sprite, site.js, nudges.js, checkout.js, consult.js, admin/admin.js
scripts/            migrate, seed, create-admin, security self-test, image checker
tests/e2e/          Playwright tests
```

## Still needed from JJ Herbals
See the "Open items" section in the hand-over note: real product box photo, SVG logo, values in [SQUARE BRACKETS], lawyer review of policies and benefit pages, Razorpay live keys.
