-- Dec 2026 upgrade: several authenticator apps per staff user, "trust this device", YouTube/Reels video gallery,
-- doctor profiles shown on the site, and Morning / Afternoon / Evening booking slots.

-- ───── Two-step sign-in: up to 5 authenticator apps per user ─────
create table staff_mfa_devices (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references staff_users(id) on delete cascade,
  label        text not null,
  secret       text not null,
  confirmed    boolean not null default false,
  created_at   timestamptz not null default now(),
  last_used_at timestamptz
);
create index on staff_mfa_devices(user_id);
-- Keep the authenticator that is already set up: it becomes the first device of each user.
insert into staff_mfa_devices (user_id, label, secret, confirmed)
  select id, 'Main authenticator', mfa_secret, true from staff_users where mfa_enabled and mfa_secret is not null;

-- ───── "Trust this device for 30 days": skips the 6-digit code on a known browser ─────
create table staff_trusted_devices (
  id           text primary key,                 -- SHA-256 of the random cookie value
  user_id      uuid not null references staff_users(id) on delete cascade,
  ip           text,
  user_agent   text,
  created_at   timestamptz not null default now(),
  last_used_at timestamptz not null default now(),
  expires_at   timestamptz not null
);
create index on staff_trusted_devices(user_id);

-- ───── Videos from YouTube, Shorts, Instagram Reels and Facebook (links only: nothing is stored on our server) ─────
create table videos (
  id           uuid primary key default gen_random_uuid(),
  platform     text not null check (platform in ('youtube','instagram','facebook')),
  kind         text not null default 'video' check (kind in ('video','short','reel')),
  url          text not null unique,
  video_id     text not null,
  title        text not null,
  description  text,
  thumbnail    text,                              -- remote thumbnail URL (YouTube) or a media-library photo name/id
  collection   text not null default 'gallery',   -- which video gallery shows it (gallery, farm, doctors, reviews, recipes…)
  published_on date,
  source       text not null default 'manual' check (source in ('manual','youtube_feed')),
  sort         int not null default 0,
  active       boolean not null default true,
  created_by   text,
  created_at   timestamptz not null default now()
);
create index on videos(collection, active);

-- Put a video gallery on the Gallery page, right under its heading (only if it is not there yet).
update pages set blocks = jsonb_build_array(blocks->0)
    || '[{"type":"video_gallery","heading":"Videos","sub":"From our YouTube channel, Reels and Shorts.","collections":"gallery,farm,doctors,recipes,reviews"}]'::jsonb
    || (blocks - 0)
  where slug = 'gallery' and jsonb_typeof(blocks) = 'array' and jsonb_array_length(blocks) > 0 and blocks::text not like '%video_gallery%';

-- ───── Doctors: show the panel on the site (registration numbers can be added later in Admin → Doctors) ─────
alter table doctors drop constraint if exists doctors_check;
alter table doctors add column if not exists focus text;
update doctors set published = true where slug in ('dr-satish-nambiar','dr-hiba-ismail','dr-abna-ali');
update doctors set focus = 'Men''s health, strength and daily routine' where slug = 'dr-satish-nambiar' and focus is null;
update doctors set focus = 'Women''s health, stress and sleep' where slug = 'dr-hiba-ismail' and focus is null;
update doctors set focus = 'Family wellness, diet and lifestyle' where slug = 'dr-abna-ali' and focus is null;
-- Doctors still on the first default hours (weekday evenings + Saturday morning) get all three daily slots.
update doctors set weekly_hours = '{"mon":[["10:00","12:00"],["14:00","16:00"],["18:00","20:00"]],"tue":[["10:00","12:00"],["14:00","16:00"],["18:00","20:00"]],"wed":[["10:00","12:00"],["14:00","16:00"],["18:00","20:00"]],"thu":[["10:00","12:00"],["14:00","16:00"],["18:00","20:00"]],"fri":[["10:00","12:00"],["14:00","16:00"],["18:00","20:00"]],"sat":[["10:00","12:00"],["14:00","16:00"],["18:00","20:00"]]}'::jsonb
  where weekly_hours = '{"mon":[["18:00","20:00"]],"tue":[["18:00","20:00"]],"wed":[["18:00","20:00"]],"thu":[["18:00","20:00"]],"fri":[["18:00","20:00"]],"sat":[["10:00","13:00"]]}'::jsonb;

-- ───── Booking: remember which part of the day the customer chose ─────
alter table consultations add column if not exists period text check (period in ('morning','afternoon','evening'));

-- ───── Media library: a folder for video thumbnails ─────
alter table media drop constraint if exists media_collection_check;
alter table media add constraint media_collection_check check (collection in ('farm','founders','product-box','usage','process','lab','team','doctors','benefits','blog','video','other'));

-- Doctors section wording on /consult
update pages set blocks = replace(blocks::text, 'Qualified BAMS doctors. Names and registration numbers are shown once each doctor has confirmed.', 'Qualified BAMS doctors from the JJ Herbals team. Choose a day and morning, afternoon or evening, and the doctor calls you.')::jsonb
  where slug = 'consult';
update pages set blocks = replace(blocks::text, '"Pick a doctor and a time that suits you."', '"Pick a day, then morning, afternoon or evening."')::jsonb
  where slug = 'consult';

-- ───── Blog automation: ready-to-post social captions made with each AI article ─────
alter table articles add column if not exists share_kit jsonb;
-- The focus line now has its own field, so keep the bio to what is left.
update doctors set bio = 'Ayurvedic physician with decades of practice, and the key formulator at JJ Herbals.' where slug = 'dr-satish-nambiar' and bio like 'Ayurvedic physician with decades of practice. Focus:%';
update doctors set bio = null where slug in ('dr-hiba-ismail','dr-abna-ali') and bio like 'Ayurvedic physician. Focus:%';
