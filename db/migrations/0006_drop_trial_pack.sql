-- Ewin, 2026-12-21: stop selling the 15-day trial pack (and the 45-day pack). Only monthly packs from now on.
-- Old rows stay (inactive) so any past order or stock record still resolves.
update product_variants set active = false, updated_at = now() where sku in ('NKR-015', 'NKR-045');

-- The trial landing page: archive it and send old ad links to the shop.
update pages set status = 'archived', updated_at = now(), updated_by = 'migration 0006' where slug = 'lp/sample';
insert into redirects (from_path, to_path, code) values ('/lp/sample', '/shop/naikurana', 301) on conflict do nothing;
update pages set blocks = replace(blocks::text, 'NKR-015', 'NKR-030')::jsonb, draft = replace(draft::text, 'NKR-015', 'NKR-030')::jsonb where slug in ('lp/not-the-pod', 'lp/ask-a-doctor');

-- Exact-text swaps, so wording edited in the admin is left alone.
do $$
declare r record;
begin
  for r in select * from (values
    ('Start with 15 days, or take the 3-month course', 'Start with 1 month, or take the 3-month course'),
    ('From Our Farm, from ₹700', 'From Our Farm, from ₹1,300'),
    ('15-day, 1-month, 45-day and 3-month packs. Pay by UPI', '1-month and 3-month packs. Pay by UPI'),
    ('herbal health drink in 15-day to 3-month packs', 'herbal health drink in 1-month to 3-month packs'),
    ('Compare Naikurana packs: 15 days, 1 month, 45 days and 3 months.', 'Compare Naikurana packs: 1 month and 3 months.'),
    ('[15-day pack and the 3-month course](', '[1-month pack and the 3-month course]('),
    ('[15-day pack](/shop/naikurana?pack=NKR-015)', '[1-month pack](/shop/naikurana?pack=NKR-030)'),
    ('[15-day pack](/shop/naikurana)', '[1-month pack](/shop/naikurana)')
  ) as t(a, b) loop
    update pages set seo = replace(seo::text, r.a, r.b)::jsonb, blocks = replace(blocks::text, r.a, r.b)::jsonb, draft = replace(draft::text, r.a, r.b)::jsonb
      where slug <> 'lp/sample' and (strpos(seo::text, r.a) > 0 or strpos(blocks::text, r.a) > 0 or strpos(draft::text, r.a) > 0);
    update articles set body_md = replace(body_md, r.a, r.b), draft = replace(draft::text, r.a, r.b)::jsonb
      where strpos(body_md, r.a) > 0 or strpos(draft::text, r.a) > 0;
  end loop;
end $$;

update nudges set name = 'Pack nudge on home', body = 'Start with the 1-month pack, or take the 3-month pack for the best price per day.', cta_label = 'See the packs', cta_url = '/shop/naikurana', updated_at = now() where cta_url like '%NKR-015%';
update coupons set description = replace(description, ' (sample buyers)', '') where code = 'UPGRADE200';

-- Pack guide (scheduled article, not yet public): rewritten without the dropped packs.
update articles set title = '1 Month or 3 Months: Which Naikurana Pack Should You Choose?', excerpt = 'A simple guide to the Naikurana packs, the price per day, and which one suits one person, a couple or the whole family.', seo = '{"title": "Naikurana Price and Packs: Which One to Choose?", "description": "Compare the 1-month and 3-month Naikurana packs, the price per day and delivery, and pick the right one for you or your family."}'::jsonb, faqs = '[{"q": "What is the price of Naikurana?", "a": "The 1-month pack is ₹1,300 and the 3-month pack is ₹3,660. Delivery is ₹100 in Kerala and ₹200 across India."}, {"q": "Which Naikurana pack should I buy first?", "a": "Start with the 1-month pack to settle into the routine, or choose the 3-month pack for the full course at the lowest price per day."}, {"q": "Which pack is best value?", "a": "The 3-month pack has the lowest price per day, about ₹41 for one person, and you pay delivery only once."}, {"q": "Can I pay by UPI?", "a": "Yes. You can pay by UPI, card or net banking at checkout."}]'::jsonb, body_md = '**Quick answer:** If you are new to Naikurana, start with the **1-month pack (₹1,300)**. The **3-month pack (₹3,660)** is the best value per day and suits a couple, a family, or anyone following the full 3-month course. Delivery is ₹100 in Kerala and ₹200 across India.

| Pack | Price | Best for |
|---|---|---|
| 1 Month Pack | ₹1,300 | One person, one month |
| 3 Month Pack | ₹3,660 | A family, or the full 3-month course (best value) |

## What does Naikurana cost per day?
Naikurana is taken twice a day, morning and night. Looking at the price per day for one person:

- 1-month pack: about **₹43 a day**
- 3-month pack: about **₹41 a day**

So the bigger the pack, the lower the daily cost, and you also pay delivery fewer times. See the full table on [compare packs](/shop/compare-packs).

## Which pack should a first-time buyer choose?
The **1-month pack** gives one person a full month to settle into the routine: a warm cup in the morning on an empty stomach and another at night. If you already know you want to follow the full course, go straight to the 3-month pack and pay less per day.

## Which pack is right for a couple or a family?
Naikurana is a health drink for the whole family, except pregnant women and breastfeeding mothers. Younger family members take one-fourth of the adult serving.

- **A couple:** the 3-month pack, which lasts two people about 45 days.
- **Parents and elders at home:** the 3-month pack works out cheapest per cup.
- **Sending it to family in another state:** any pack, delivered across India for ₹200.

Read [benefits for the family](/benefits/memory-and-family) and [how to take Naikurana](/how-to-use) for servings.

## Why is the 3-month course popular?
Herbal food supplements are part of a routine, not a one-off. Many people prefer to keep the same habit for about three months, alongside good food, regular exercise and enough sleep. The 3-month pack keeps you stocked for the whole period at the lowest daily price.

## How do I pay, and how fast is delivery?
You can pay by UPI, card or net banking at checkout. Orders are dispatched in 1 to 2 working days and usually arrive in 3 to 7 working days. You can [track your order](/track) any time.

## How do I make sure I am buying real Naikurana?
Buy from our own website or our listed sellers, and check the box for the batch number, FSSAI licence and JJ Herbals address. Our [real vs fake guide](/real-naikurana) lists 7 quick checks.

## What we don''t claim
Prices and pack sizes are shown as they are today. Naikurana is a herbal food supplement, and how people feel varies with food habits, exercise and lifestyle.

## Where Naikurana fits
Ready to start? Choose your pack on the [Naikurana shop page](/shop/naikurana). Not sure which pack suits you? Ask us on WhatsApp, or book a private [doctor call for ₹100](/consult), which is credited to your first order.

If you take prescribed tablets, have a long-term health condition, or are pregnant or breastfeeding, speak with your doctor before adding any herbal food supplement.', updated_at = now()
  where slug = 'which-naikurana-pack-to-choose' and updated_by = 'seed' and draft is null;
