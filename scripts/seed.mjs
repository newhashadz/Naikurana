// Seeds the database with v5 content, catalogue, media library entries and defaults.
// Safe to re-run: existing rows are kept (your admin edits are never overwritten).
// Use `npm run db:seed -- --force-pages` to reset page content to the seed copy.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import postgres from 'postgres';
import { CORE_PAGES } from '../src/data/pages-core.js';
import { INFO_PAGES, POLICY_PAGES, LANDING_PAGES } from '../src/data/pages-info.js';
import { ARTICLES } from '../src/data/articles.js';
import { TOPIC_PLAN } from '../src/data/topic-plan.js';
import { BANNED_TERMS } from '../src/data/compliance.js';

const url = process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL;
if (!url) { console.error('Set DATABASE_URL.'); process.exit(1); }
const sql = postgres(url, { max: 1, onnotice: () => {}, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : 'require' });
const force = process.argv.includes('--force-pages');
const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');

// ── Media library: register every image in public/img ──
const ALT = {
  hero: 'Rows of Naikurana vines on a trellis at our farm in Kannur, with ripe pods hanging from the canopy',
  box: 'Naikurana by JJ Herbals herbal food supplement box', farm: 'Young Naikurana vines growing on trellis lines at our farm in Kannur',
  founders: 'Jayesh and Teena at the Naikurana farm in Kannur', seeds: 'A heap of dried Naikurana seeds', pod: 'A curved Naikurana pod with golden-brown hairs',
  'b-men': 'A grower reaching up to pick ripe Naikurana pods from the canopy', 'b-testo': 'A grower sitting under Naikurana vines heavy with ripe pods', 'b-fert': 'Ripe golden-brown Naikurana pods hanging from the vine',
  'b-gym': 'Rows of Naikurana vines with ripe pods inside the farm shed', 'b-women': 'A woman holding up a bunch of Naikurana pods at the farm', 'b-sugar': 'Dried brown Naikurana seeds heaped on a white tile',
  'b-office': 'Misty morning over newly planted Naikurana land in Kannur', 'b-family': 'A Kerala family with their son under a canopy of Naikurana pods', cta: 'Wide view of the Naikurana farm on a misty morning',
  harvest: 'Harvesting ripe Naikurana pods by hand', grower: 'Jayesh checking the Naikurana vines', rows: 'Trellised rows of Naikurana vines on hilly land in Kannur',
  canopy: 'Naikurana canopy with pods hanging from the vines', pods: 'Bunches of Naikurana pods on the vine', family: 'A mother, father and son standing under Naikurana vines at the farm',
  'farm-in-bloom': 'Naikurana vines in bloom at the farm', 'hand-harvest': 'Hand-harvesting Naikurana pods wearing gloves', 'pods-closeup': 'Close-up of hairy Naikurana pods',
  'seeds-processing': 'Naikurana seeds being cleaned and processed', 'vines-farm-rows': 'Naikurana vines climbing trellis rows', 'vines-harvest-team': 'The harvest team among the Naikurana vines',
  'vines-inspecting-pods': 'Inspecting ripe pods on the Naikurana vines', 'pods-sway-poster': 'Naikurana pods swaying on the vine', 'farm-mist-poster': 'Morning mist over the Naikurana farm',
  'dr-hiba-ismail': 'Dr. Hiba Ismail, Ayurvedic physician', 'dr-abna-ali': 'Dr. Abna Ali, Ayurvedic physician', 'dr-satish-nambiar': 'Dr. Satish Nambiar, Ayurvedic physician',
};
const COLL = (k) => k.startsWith('dr-') ? 'doctors' : k === 'box' ? 'product-box' : k === 'founders' || k === 'grower' ? 'founders' : k.startsWith('b-') || k === 'cta' || k === 'family' ? 'benefits'
  : k === 'seeds-processing' ? 'process' : k === 'vines-harvest-team' ? 'team' : 'farm';
const imgDir = path.join(root, 'public', 'img');
const groups = {};
for (const f of fs.readdirSync(imgDir)) {
  if (!f.endsWith('.webp') || f.startsWith('logo-')) continue;
  const m = f.match(/^(.*?)(?:-(?:m-)?(\d{3,4}))?\.webp$/);
  let key = m[1]; const w = m[2] ? +m[2] : null;
  if (f.startsWith('hero-m-')) key = 'hero-m';
  (groups[key] ||= []).push({ f, w });
}
delete groups['hero-m'];
for (const [key, files] of Object.entries(groups)) {
  const [exists] = await sql`select id from media where storage = 'static' and filename = ${key} limit 1`;
  const variants = [];
  for (const { f } of files.sort((a, b) => (a.w || 0) - (b.w || 0))) {
    const meta = await sharp(path.join(imgDir, f)).metadata();
    variants.push({ w: meta.width, h: meta.height, src: `/img/${f}` });
  }
  const big = variants[variants.length - 1];
  const bytes = fs.statSync(path.join(root, 'public', big.src)).size;
  // Built-in photos can be re-cropped or re-marked in the repo: keep their sizes in step.
  if (exists) { await sql`update media set variants = ${sql.json(variants)}, path = ${big.src}, width = ${big.w}, height = ${big.h}, bytes = ${bytes} where id = ${exists.id}`; continue; }
  const slot = key === 'farm' ? 'farm' : key === 'founders' ? 'founders' : key === 'box' ? 'box' : null;
  await sql`insert into media (storage, path, variants, filename, mime, width, height, bytes, alt, collection, location, people_consent, default_slot, created_by)
    values ('static', ${big.src}, ${sql.json(variants)}, ${key}, 'image/webp', ${big.w}, ${big.h}, ${bytes}, ${ALT[key] || ''}, ${COLL(key)}, 'Kannur, Kerala', ${key.startsWith('dr-') || key === 'founders' ? null : true}, ${slot}, 'seed')
`;
}

// ── Pages & articles ──
const pages = [...CORE_PAGES, ...INFO_PAGES, ...POLICY_PAGES, ...LANDING_PAGES];
for (const p of pages) {
  const row = { slug: p.slug, template: p.template, title: p.title, status: p.status || 'published', requires_legal_review: !!p.requires_legal_review,
    page_code: p.page_code || 'WEB', seo: p.seo || {}, blocks: p.blocks, system: !!p.system };
  if (force) {
    await sql`insert into pages (slug, template, title, status, requires_legal_review, page_code, seo, blocks, system, published_at, updated_by)
      values (${row.slug}, ${row.template}, ${row.title}, ${row.status}, ${row.requires_legal_review}, ${row.page_code}, ${sql.json(row.seo)}, ${sql.json(row.blocks)}, ${row.system}, now(), 'seed')
      on conflict (slug) do update set template=excluded.template, title=excluded.title, seo=excluded.seo, blocks=excluded.blocks, page_code=excluded.page_code, updated_at=now(), updated_by='seed'`;
  } else {
    await sql`insert into pages (slug, template, title, status, requires_legal_review, page_code, seo, blocks, system, published_at, updated_by)
      values (${row.slug}, ${row.template}, ${row.title}, ${row.status}, ${row.requires_legal_review}, ${row.page_code}, ${sql.json(row.seo)}, ${sql.json(row.blocks)}, ${row.system}, now(), 'seed')
      on conflict (slug) do nothing`;
  }
}
for (const a of ARTICLES) {
  const [cover] = await sql`select id from media where filename = ${a.cover} limit 1`;
  // New seed articles can be scheduled (publish_at) so they go live one by one through the cron, with an editor able to stop them.
  const at = a.publish_in_days != null ? new Date(Date.now() + a.publish_in_days * 864e5) : null;
  await sql`insert into articles (slug, title, excerpt, category, tags, body_md, faqs, sources, related_page, target_keyword, seo, status, cover_media_id, published_at, publish_at, author, reviewed_by, updated_by, lang, alt_slug)
    values (${a.slug}, ${a.title}, ${a.excerpt}, ${a.category}, ${a.tags || []}, ${a.body_md}, ${sql.json(a.faqs || [])}, ${sql.json(a.sources || [])}, ${a.related_page}, ${a.target_keyword}, ${sql.json(a.seo || {})},
      ${at ? 'in_review' : 'published'}, ${cover?.id || null}, ${at ? null : new Date()}, ${at}, 'Naikurana team', ${a.reviewed_by || null}, 'seed', ${a.lang || 'en'}, ${a.alt_slug || null})
    on conflict (slug) do nothing`;
}

// ── Catalogue ──
const [prod] = await sql`insert into products (slug, name, subtitle, category_line, description, details, hsn)
  values ('naikurana', 'Naikurana', 'Naikurana by JJ Herbals · Herbal food supplement · Health drink for the whole family', 'Herbal food supplement',
    'Naikurana (Mucuna pruriens, velvet bean) seed from our own farm in Kannur, Kerala: de-haired, sun-dried, traditionally processed and lab-tested.',
    ${sql.json({ ingredients: '[INGREDIENTS]', serving: '[SERVING]', ldopa_per_serving: '[x mg]', servings_per_day: 2, shelf_life: '[SHELF_LIFE]', storage: 'Cool, dry place. Close the box after use.', net_qty: '[NET QTY]' })}, '[HSN]')
  on conflict (slug) do update set slug = excluded.slug returning id`;
const packs = [
  ['NKR-030', '1 Month Pack', '1 month', 30, 130000, null, 'One person, one month', 2],
  ['NKR-090', '3 Month Pack', '3 months', 90, 360000, 'Best value', 'A family, or the full 3-month course', 4],
];
for (const [sku, label, short, days, price, badge, best, sort] of packs) {
  await sql`insert into product_variants (product_id, sku, label, short, days, servings, price_paise, badge, best_for, sort, stock, gst_rate_bp)
    values (${prod.id}, ${sku}, ${label}, ${short}, ${days}, ${days * 2}, ${price}, ${badge}, ${best}, ${sort}, 200, 1200) on conflict (sku) do nothing`;
}
await sql`insert into batches (batch_no, sku, mfg_date, expiry, ldopa_pct, protein_g, qc_status, notes)
  values ('K2038', null, '2026-09-01', '2027-08-31', 4.88, 37.37, 'passed', 'Lab report K2038'),
         ('K2039', null, '2026-10-01', '2027-09-30', 3.61, null, 'passed', 'Lab report K2039')
  on conflict do nothing`;

// ── Offers (Doc 51 §2.3a) ──
await sql`insert into coupons (code, description, kind, value, min_order_paise, skus, per_phone_limit, active)
  values ('UPGRADE200', '₹200 off a 1-month or 3-month pack', 'fixed', 20000, 100000, ${['NKR-030', 'NKR-090']}, 1, true),
         ('WELCOME5', '5% off your first order', 'percent', 5, 0, '{}', 1, false)
  on conflict do nothing`;

// ── Site furniture ──
if ((await sql`select count(*)::int c from announcements`)[0].c === 0) {
  await sql`insert into announcements (text, link, sort) values
    ('Herbal food supplement from our own farm in Kannur. Free delivery in Kerala, ₹100 for the rest of India.', '/shop/naikurana', 1),
    ('For the whole family: men, women, elders and children (one-fourth serving).', '/benefits', 2),
    ('Pay easily with UPI.', '/shop/naikurana', 3)`;
}
const redirects = [
  ['/what-is-naikurana', '/'], ['/research', '/science/l-dopa-and-dopamine'], ['/safety', '/how-to-use#who-should-not-take'],
  ['/our-farm', '/about#our-farm'], ['/mucuna-pruriens', '/learn/mucuna-pruriens-velvet-bean'],
  ['/lp/sample', '/shop/naikurana'], ['/products', '/shop/naikurana'], ['/blog', '/learn'], ['/privacy-policy', '/policies/privacy'], ['/terms', '/policies/terms'],
  ['/refund-policy', '/policies/refunds'], ['/shipping-policy', '/policies/shipping'], ['/contact-us', '/contact'], ['/about-us', '/about'],
];
for (const [f, t] of redirects) await sql`insert into redirects (from_path, to_path, code) values (${f}, ${t}, 301) on conflict do nothing`;

for (const [term, kind] of BANNED_TERMS) await sql`insert into banned_terms (term, kind) values (${term}, ${kind}) on conflict do nothing`;

if ((await sql`select count(*)::int c from nudges`)[0].c === 0) {
  await sql`insert into nudges (name, kind, title, body, cta_label, cta_url, trigger, trigger_value, pages, audience, frequency, priority, active) values
   ('Doctor call on benefit pages', 'slidein', 'Have a private question?', 'Talk to our Ayurvedic doctor for ₹100. The fee comes back as a coupon on your first order.', 'Book a call', '/consult/book', 'scroll', 55, '/benefits/*', 'all', 'day', 5, true),
   ('First-visit guide', 'popup', 'Free: Kerala Health Food Guide', '20 foods and habits for energy, strength and family health. We send it on WhatsApp.', 'Send me the guide', '', 'exit', 0, '*', 'new', 'week', 3, true),
   ('Pack nudge on home', 'toast', 'New to Naikurana?', 'Start with the 1-month pack, or take the 3-month pack for the best price per day.', 'See the packs', '/shop/naikurana', 'time', 25, '/', 'new', 'session', 1, true),
   ('Cart reminder', 'bar', 'Your cart is waiting', 'Finish your order in under a minute. Pay by UPI.', 'Go to checkout', '/checkout', 'cart', 0, '*', 'all', 'session', 10, true)`;
  await sql`update nudges set collect_lead = true where name = 'First-visit guide'`;
}

if ((await sql`select count(*)::int c from doctors`)[0].c === 0) {
  const day = [['10:00', '12:00'], ['14:00', '16:00'], ['18:00', '20:00']];
  const hours = { mon: day, tue: day, wed: day, thu: day, fri: day, sat: day };
  await sql`insert into doctors (slug, name, title, qualification, focus, bio, photo, languages, weekly_hours, published, sort) values
    ('dr-satish-nambiar', 'Dr. Satish Nambiar', 'Ayurvedic physician', 'BSc, BAMS, DPH & PT', 'Men''s health, strength and daily routine', 'Ayurvedic physician with decades of practice, and the key formulator at JJ Herbals.', 'dr-satish-nambiar', ${['English', 'Malayalam']}, ${sql.json(hours)}, true, 1),
    ('dr-hiba-ismail', 'Dr. Hiba Ismail', 'Ayurvedic physician', 'BAMS, CCIM (NIMHANS)', 'Women''s health, stress and sleep', null, 'dr-hiba-ismail', ${['English', 'Malayalam']}, ${sql.json(hours)}, true, 2),
    ('dr-abna-ali', 'Dr. Abna Ali', 'Ayurvedic physician', 'BAMS, MBA, PGDAC, PGDABC', 'Family wellness, diet and lifestyle', null, 'dr-abna-ali', ${['English', 'Malayalam']}, ${sql.json(hours)}, true, 3)`;
}

if ((await sql`select count(*)::int c from ai_blog_topics`)[0].c === 0) {
  const queue = [
    ['Naikurana Benefits for Men Over 40', 'naikurana benefits for men', 'Men', '/benefits/mens-health'],
    ['Natural Ways to Support Testosterone After 30', 'natural testosterone', 'Men', '/benefits/testosterone'],
    ['Kaunch Beej Benefits for Women', 'kaunch beej benefits for female', 'Women', '/benefits/womens-health'],
    ['Natural Plant Protein for Gym: Naikurana vs Other Sources', 'natural protein supplement', 'Fitness', '/benefits/sports-and-gym'],
    ['Healthy Drinks for People With Diabetes', 'healthy drinks for diabetics', 'Family', '/benefits/diabetes-and-sugar'],
    ['Health Drink for Children: What Parents Should Know', 'health drink for children', 'Family', '/benefits/memory-and-family'],
  ];
  for (const [t, k, c, r] of queue) await sql`insert into ai_blog_topics (topic, keyword, category, related_page, created_by) values (${t}, ${k}, ${c}, ${r}, 'seed')`;
}

// SEO plan topics → AI writer suggestions (added once; ones already written or queued are skipped)
for (const [t, k, c, r] of TOPIC_PLAN) {
  await sql`insert into ai_blog_topics (topic, keyword, category, related_page, status, created_by)
    select ${t}, ${k}, ${c}, ${r}, 'skipped', 'SEO plan' where not exists (select 1 from ai_blog_topics where lower(topic) = lower(${t}) or lower(keyword) = lower(${k}))
      and not exists (select 1 from articles where lower(target_keyword) = lower(${k}))`;
}

console.log(`seeded: ${pages.length} pages, ${ARTICLES.length} articles, ${Object.keys(groups).length} media items`);
await sql.end();
