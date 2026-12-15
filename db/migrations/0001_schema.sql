-- Naikurana website: full schema (PostgreSQL 15+; works on Netlify DB / Neon, Supabase, RDS, local Postgres).
-- Consolidates the earlier plans: phase4-5/12_schema.sql, update5/52_cms_schema.sql and update5/54_consult_schema.sql.
-- Money is always integer paise. Every table is written only by the server (no client-side DB access).

create extension if not exists pgcrypto;

-- ───────────────────────── Staff, sessions, audit ─────────────────────────
create table staff_users (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique check (email = lower(email)),
  name          text not null,
  role          text not null check (role in ('owner','admin','editor','ops','finance','support','viewer','doctor')),
  password_hash text not null,
  mfa_secret    text,
  mfa_enabled   boolean not null default false,
  active        boolean not null default true,
  doctor_id     uuid,
  failed_logins int not null default 0,
  locked_until  timestamptz,
  must_change_password boolean not null default false,
  last_login_at timestamptz,
  created_at    timestamptz not null default now()
);

create table staff_sessions (
  id          text primary key,              -- sha256 of the cookie token; the raw token is never stored
  user_id     uuid not null references staff_users(id) on delete cascade,
  csrf        text not null,
  mfa_ok      boolean not null default false,
  ip          text,
  user_agent  text,
  created_at  timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at  timestamptz not null
);
create index on staff_sessions(user_id);

create table audit_logs (
  id          bigserial primary key,
  actor_id    uuid,
  actor_label text not null,
  action      text not null,
  entity      text,
  entity_id   text,
  before      jsonb,
  after       jsonb,
  ip          text,
  at          timestamptz not null default now()
);
create index on audit_logs(at desc);
create index on audit_logs(entity, entity_id);

create table rate_limits (
  key          text primary key,
  window_start timestamptz not null,
  count        int not null
);

-- ───────────────────────── Settings & shared copy ─────────────────────────
create table settings (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by text
);

create table banned_terms (
  term  text primary key,
  kind  text not null check (kind in ('block','review')),
  note  text
);

-- ───────────────────────── Media library ─────────────────────────
create table media (
  id            uuid primary key default gen_random_uuid(),
  storage       text not null check (storage in ('static','db')),
  path          text,                       -- static: /img/x.webp (base, largest); db: served from /media/<id>/<variant>.webp
  variants      jsonb not null default '[]', -- [{w:480,src:'/img/x-480.webp'}]
  filename      text not null,
  mime          text not null,
  width         int,
  height        int,
  bytes         int,
  alt           text not null default '',
  caption       text,
  collection    text not null default 'other' check (collection in ('farm','founders','product-box','usage','process','lab','team','doctors','benefits','blog','other')),
  location      text,
  taken_on      date,
  people_consent boolean,
  default_slot  text unique check (default_slot in ('farm','founders','box')),
  created_by    text,
  created_at    timestamptz not null default now()
);
create index on media(collection);

create table media_blobs (
  media_id uuid not null references media(id) on delete cascade,
  variant  text not null,
  mime     text not null,
  data     bytea not null,
  primary key (media_id, variant)
);

-- ───────────────────────── CMS: pages, articles, FAQ, reviews ─────────────────────────
create table pages (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,            -- '' = home, 'benefits/mens-health', 'policies/privacy'
  template   text not null check (template in ('home','benefit','info','legal','landing','hub','product')),
  title      text not null,
  status     text not null default 'draft' check (status in ('draft','in_review','published','archived')),
  requires_legal_review boolean not null default false,
  legal_ok_note text,
  legal_ok_by   text,
  page_code  text not null default 'WEB',
  seo        jsonb not null default '{}',
  blocks     jsonb not null default '[]',
  rail       jsonb,                            -- photo-rail override: {farm,founders,box} media ids
  system     boolean not null default false,   -- system pages can't be deleted or renamed
  publish_at timestamptz,
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by text,
  created_at timestamptz not null default now()
);

create table page_revisions (
  id         bigserial primary key,
  page_id    uuid not null references pages(id) on delete cascade,
  data       jsonb not null,
  note       text,
  created_by text,
  created_at timestamptz not null default now()
);
create index on page_revisions(page_id, created_at desc);

create table articles (
  id         uuid primary key default gen_random_uuid(),
  slug       text not null unique,
  title      text not null,
  excerpt    text not null default '',
  category   text not null default 'Family' check (category in ('Men','Women','Family','Fitness','Science','Farm','Recipes')),
  tags       text[] not null default '{}',
  author     text not null default 'Naikurana team',
  reviewed_by text,
  cover_media_id uuid references media(id) on delete set null,
  body_md    text not null default '',
  faqs       jsonb not null default '[]',
  sources    jsonb not null default '[]',
  related_page text,
  target_keyword text,
  seo        jsonb not null default '{}',
  status     text not null default 'draft' check (status in ('draft','in_review','published','archived')),
  origin     text not null default 'human' check (origin in ('human','ai')),
  requires_legal_review boolean not null default false,
  publish_at timestamptz,
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  updated_by text,
  created_at timestamptz not null default now()
);
create index on articles(status, published_at desc);

create table article_revisions (
  id         bigserial primary key,
  article_id uuid not null references articles(id) on delete cascade,
  data       jsonb not null,
  created_by text,
  created_at timestamptz not null default now()
);

create table ai_blog_topics (
  id         uuid primary key default gen_random_uuid(),
  topic      text not null,
  keyword    text,
  category   text not null default 'Family',
  related_page text,
  status     text not null default 'queued' check (status in ('queued','generating','done','failed','skipped')),
  article_id uuid references articles(id) on delete set null,
  error      text,
  created_by text,
  created_at timestamptz not null default now(),
  done_at    timestamptz
);

-- ───────────────────────── Catalogue, stock, coupons ─────────────────────────
create table products (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  subtitle    text,
  category_line text not null default 'Herbal food supplement',
  description text,
  details     jsonb not null default '{}',    -- ingredients, serving, ldopa_per_serving, nutrition rows, shelf_life, storage
  images      jsonb not null default '[]',    -- media ids in order
  hsn         text,
  active      boolean not null default true,
  updated_at  timestamptz not null default now()
);

create table product_variants (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references products(id) on delete cascade,
  sku           text not null unique check (sku ~ '^NKR-[0-9]{3}$'),
  label         text not null,
  short         text not null,
  days          int not null check (days > 0),
  servings      int,
  price_paise   int not null check (price_paise > 0),
  compare_at_paise int,
  badge         text,
  best_for      text,
  gst_rate_bp   int not null default 1200,
  weight_g      int,
  sort          int not null default 0,
  active        boolean not null default true,
  stock         int not null default 0,
  low_stock_threshold int not null default 20,
  track_stock   boolean not null default true,
  updated_at    timestamptz not null default now()
);

create table price_changes (
  id           uuid primary key default gen_random_uuid(),
  variant_id   uuid not null references product_variants(id) on delete cascade,
  old_price_paise int not null,
  new_price_paise int not null check (new_price_paise > 0),
  reason       text,
  requested_by uuid not null references staff_users(id),
  decided_by   uuid references staff_users(id),
  status       text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at   timestamptz not null default now(),
  decided_at   timestamptz,
  check (decided_by is null or decided_by <> requested_by)
);

create table batches (
  batch_no   text primary key,
  sku        text,
  mfg_date   date,
  expiry     date,
  ldopa_pct  numeric(5,2),
  protein_g  numeric(6,2),
  report_media_id uuid references media(id) on delete set null,
  report_url text,
  qc_status  text not null default 'passed' check (qc_status in ('pending','passed','failed','recalled')),
  notes      text,
  created_at timestamptz not null default now()
);

create table stock_moves (
  id         bigserial primary key,
  variant_id uuid not null references product_variants(id) on delete cascade,
  delta      int not null,
  reason     text not null,
  batch_no   text,
  order_id   uuid,
  by_label   text not null,
  at         timestamptz not null default now()
);

create table coupons (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique check (code = upper(code) and code ~ '^[A-Z0-9-]{3,32}$'),
  description    text,
  kind           text not null check (kind in ('percent','fixed','free_shipping')),
  value          int not null default 0,       -- percent: 1..90, fixed: paise
  min_order_paise int not null default 0,
  max_discount_paise int,
  skus           text[] not null default '{}', -- empty = all packs
  starts_at      timestamptz,
  ends_at        timestamptz,
  usage_limit    int,
  per_phone_limit int,
  used_count     int not null default 0,
  active         boolean not null default true,
  created_at     timestamptz not null default now()
);

-- ───────────────────────── Customers & orders ─────────────────────────
create table customers (
  id         uuid primary key default gen_random_uuid(),
  phone      text not null unique,
  name       text,
  email      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table customer_consents (
  id          bigserial primary key,
  customer_id uuid not null references customers(id) on delete cascade,
  purpose     text not null,
  granted     boolean not null,
  notice_version text not null,
  source      text not null,
  user_agent  text,
  at          timestamptz not null default now()
);

create sequence order_no_seq start 1001;

create table orders (
  id               uuid primary key default gen_random_uuid(),
  order_no         text not null unique,
  customer_id      uuid references customers(id),
  status           text not null check (status in ('pending_payment','payment_processing','paid','payment_failed','packed','shipped','delivered','cancelled','refunded','partially_refunded','disputed')),
  subtotal_paise   int not null,
  discount_paise   int not null default 0,
  coupon_code      text,
  shipping_paise   int not null,
  total_paise      int not null check (total_paise > 0),
  contact_name     text not null,
  contact_phone    text not null,
  contact_email    text not null,
  ship_line1       text not null,
  ship_line2       text,
  ship_city        text not null,
  ship_state       text not null,
  ship_pincode     text not null,
  gstin            text,
  gift_note        text,
  source           text not null default 'direct',
  utm              jsonb not null default '{}',
  razorpay_order_id text unique,
  idempotency_key  text unique,
  access_token_hash text,
  courier          text,
  tracking_no      text,
  staff_notes      text,
  created_at       timestamptz not null default now(),
  paid_at          timestamptz,
  shipped_at       timestamptz,
  delivered_at     timestamptz,
  updated_at       timestamptz not null default now()
);
create index on orders(status, created_at desc);
create index on orders(contact_phone);

create table order_items (
  id          bigserial primary key,
  order_id    uuid not null references orders(id) on delete cascade,
  variant_id  uuid references product_variants(id),
  sku         text not null,
  name        text not null,
  unit_price_paise int not null,
  qty         int not null check (qty between 1 and 20),
  gst_rate_bp int not null,
  line_total_paise int not null
);

create table order_status_history (
  id         bigserial primary key,
  order_id   uuid not null references orders(id) on delete cascade,
  from_status text,
  to_status  text not null,
  actor      text not null,
  note       text,
  at         timestamptz not null default now()
);

create table payments (
  id                 uuid primary key default gen_random_uuid(),
  order_id           uuid references orders(id) on delete cascade,
  consultation_id    uuid,
  provider           text not null default 'razorpay',
  provider_payment_id text not null unique,
  amount_paise       int not null,
  status             text not null,
  method             text,
  fee_paise          int,
  tax_paise          int,
  error              text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table refunds (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references orders(id) on delete cascade,
  provider_refund_id text unique,
  amount_paise      int not null check (amount_paise > 0),
  status            text not null,
  reason            text,
  requested_by      text,
  created_at        timestamptz not null default now()
);

create table coupon_redemptions (
  id         bigserial primary key,
  coupon_id  uuid not null references coupons(id) on delete cascade,
  order_id   uuid not null references orders(id) on delete cascade,
  phone      text not null,
  amount_paise int not null,
  at         timestamptz not null default now(),
  unique (coupon_id, order_id)
);

create table webhook_events (
  id          bigserial primary key,
  provider    text not null,
  event_id    text not null,
  event_type  text not null,
  payload     jsonb not null,
  processed_at timestamptz,
  attempts    int not null default 0,
  last_error  text,
  received_at timestamptz not null default now(),
  unique (provider, event_id)
);

create table reviews (
  id        uuid primary key default gen_random_uuid(),
  order_id  uuid references orders(id) on delete set null,
  rating    int not null check (rating between 1 and 5),
  title     text,
  body      text not null,
  name      text not null,
  city      text,
  sku       text,
  verified  boolean not null default false,
  status    text not null default 'pending' check (status in ('pending','approved','hidden')),
  flags     jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- ───────────────────────── Leads, analytics, nudges ─────────────────────────
create table leads (
  id        uuid primary key default gen_random_uuid(),
  kind      text not null check (kind in ('contact','whatsapp_click','lead_magnet','popup','international','notify_stock','abandoned_checkout','consult')),
  name      text,
  phone     text,
  email     text,
  topic     text,
  message   text,
  page      text,
  code      text,
  source    text,
  utm       jsonb not null default '{}',
  consent_marketing boolean not null default false,
  status    text not null default 'new' check (status in ('new','contacted','converted','closed')),
  notes     text,
  created_at timestamptz not null default now()
);
create index on leads(created_at desc);

create table events (                     -- first-party, cookieless analytics (random per-tab id, no PII)
  id     bigserial primary key,
  at     timestamptz not null default now(),
  type   text not null,
  path   text not null,
  ref    text,
  source text,
  device text,
  sid    text,
  meta   jsonb not null default '{}'
);
create index on events(at desc);
create index on events(type, at desc);

create table nudges (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  kind        text not null check (kind in ('toast','popup','slidein','bar')),
  title       text not null,
  body        text not null default '',
  cta_label   text,
  cta_url     text,
  media_id    uuid references media(id) on delete set null,
  trigger     text not null default 'time' check (trigger in ('time','scroll','exit','idle','cart')),
  trigger_value int not null default 8,
  pages       text not null default '*',      -- comma list of path patterns, * wildcard
  exclude     text not null default '/checkout*,/cart*,/admin*,/order*',
  audience    text not null default 'all' check (audience in ('all','new','returning','utm')),
  utm_match   text,
  device      text not null default 'all' check (device in ('all','mobile','desktop')),
  frequency   text not null default 'session' check (frequency in ('session','day','week','always')),
  collect_lead boolean not null default false,
  starts_at   timestamptz,
  ends_at     timestamptz,
  priority    int not null default 0,
  active      boolean not null default false,
  views       int not null default 0,
  clicks      int not null default 0,
  leads       int not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table announcements (
  id       uuid primary key default gen_random_uuid(),
  text     text not null,
  link     text,
  sort     int not null default 0,
  active   boolean not null default true,
  starts_at timestamptz,
  ends_at   timestamptz
);

create table redirects (
  id        uuid primary key default gen_random_uuid(),
  from_path text not null unique check (from_path like '/%'),
  to_path   text not null,
  code      int not null default 301 check (code in (301,302,308)),
  hits      int not null default 0,
  active    boolean not null default true,
  created_at timestamptz not null default now()
);

-- ───────────────────────── Doctor consultations (Doc 54) ─────────────────────────
create table doctors (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  name        text not null,
  title       text,
  qualification text,
  reg_no      text,
  languages   text[] not null default '{English,Malayalam}',
  bio         text,
  photo       text,
  consent_on_file boolean not null default false,
  published   boolean not null default false,
  fee_paise   int not null default 10000,
  slot_minutes int not null default 15,
  weekly_hours jsonb not null default '{}',   -- {"mon":[["10:00","13:00"]],...}
  active      boolean not null default true,     -- accepts bookings (name/photo shown publicly only when published)
  sort        int not null default 0,
  check (not published or (consent_on_file and reg_no is not null and reg_no <> ''))
);
alter table staff_users add constraint staff_doctor_fk foreign key (doctor_id) references doctors(id) on delete set null;

create sequence consult_no_seq start 101;
create table consultations (
  id          uuid primary key default gen_random_uuid(),
  booking_no  text not null unique,
  doctor_id   uuid not null references doctors(id),
  slot_start  timestamptz not null,
  mode        text not null check (mode in ('phone','video','whatsapp')),
  name        text not null,
  phone       text not null,
  email       text,
  topic       text not null,
  status      text not null check (status in ('pending_payment','confirmed','completed','cancelled','no_show','payment_failed')),
  fee_paise   int not null,
  razorpay_order_id text unique,
  credit_coupon text,
  access_token_hash text,
  doctor_notes text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index consult_slot_once on consultations(doctor_id, slot_start) where status in ('pending_payment','confirmed','completed');

create table schema_info (k text primary key, v text);
