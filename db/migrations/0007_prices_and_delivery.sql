-- Ewin, 2026-12-21: 3 months is now ₹3,600. Delivery is free in Kerala and ₹100 per order elsewhere in India.
-- The delivery amounts themselves live in src/data/settings.js (no override is saved in the settings table).
update product_variants set price_paise = 360000, updated_at = now() where sku = 'NKR-090' and price_paise = 366000;
update announcements set text = replace(text, 'Delivery ₹100 in Kerala, ₹200 across India.', 'Free delivery in Kerala, ₹100 for the rest of India.');

-- Exact-text swaps, so wording edited in the admin is left alone.
do $$
declare r record;
begin
  for r in select * from (values
    (0, '₹100 in Kerala and ₹200 anywhere else in India, one charge per order.', 'Free in Kerala. ₹100 per order anywhere else in India.'),
    (1, '**Delivery:** ₹100 in Kerala, ₹200 across India.', '**Delivery:** free in Kerala, ₹100 for the rest of India.'),
    (2, '₹100 in Kerala, ₹200 anywhere else in India.', 'Free in Kerala, ₹100 per order anywhere else in India.'),
    (3, '- **₹100** for addresses in Kerala', '- **Free** for addresses in Kerala'),
    (4, '- **₹200** for addresses anywhere else in India', '- **₹100** for addresses anywhere else in India'),
    (5, '₹100 in Kerala, ₹200 across India.', 'Free in Kerala, ₹100 for the rest of India.')
  ) as t(n, a, b) order by n loop
    update pages set blocks = replace(blocks::text, r.a, r.b)::jsonb, draft = replace(draft::text, r.a, r.b)::jsonb
      where strpos(blocks::text, r.a) > 0 or strpos(draft::text, r.a) > 0;
  end loop;
end $$;

-- Pack guide (scheduled article, not yet public).
update articles set body_md = '**Quick answer:** If you are new to Naikurana, start with the **1-month pack (₹1,300)**. The **3-month pack (₹3,600)** is the best value per day and suits a couple, a family, or anyone following the full 3-month course. Delivery is free in Kerala and ₹100 for the rest of India.

| Pack | Price | Best for |
|---|---|---|
| 1 Month Pack | ₹1,300 | One person, one month |
| 3 Month Pack | ₹3,600 | A family, or the full 3-month course (best value) |

## What does Naikurana cost per day?
Naikurana is taken twice a day, morning and night. Looking at the price per day for one person:

- 1-month pack: about **₹43 a day**
- 3-month pack: about **₹40 a day**

So the bigger the pack, the lower the daily cost, and outside Kerala you also pay delivery fewer times. See the full table on [compare packs](/shop/compare-packs).

## Which pack should a first-time buyer choose?
The **1-month pack** gives one person a full month to settle into the routine: a warm cup in the morning on an empty stomach and another at night. If you already know you want to follow the full course, go straight to the 3-month pack and pay less per day.

## Which pack is right for a couple or a family?
Naikurana is a health drink for the whole family, except pregnant women and breastfeeding mothers. Younger family members take one-fourth of the adult serving.

- **A couple:** the 3-month pack, which lasts two people about 45 days.
- **Parents and elders at home:** the 3-month pack works out cheapest per cup.
- **Sending it to family in another state:** any pack. Delivery outside Kerala is ₹100 per order.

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

If you take prescribed tablets, have a long-term health condition, or are pregnant or breastfeeding, speak with your doctor before adding any herbal food supplement.', faqs = '[{"q": "What is the price of Naikurana?", "a": "The 1-month pack is ₹1,300 and the 3-month pack is ₹3,600. Delivery is free in Kerala and ₹100 for the rest of India."}, {"q": "Which Naikurana pack should I buy first?", "a": "Start with the 1-month pack to settle into the routine, or choose the 3-month pack for the full course at the lowest price per day."}, {"q": "Which pack is best value?", "a": "The 3-month pack has the lowest price per day, about ₹40 for one person."}, {"q": "Can I pay by UPI?", "a": "Yes. You can pay by UPI, card or net banking at checkout."}]'::jsonb, updated_at = now()
  where slug = 'which-naikurana-pack-to-choose' and updated_by = 'seed' and draft is null;
