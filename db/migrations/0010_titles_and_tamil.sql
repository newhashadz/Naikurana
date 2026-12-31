-- 31 Dec 2026: clearer Google titles for the home and product pages (many views, few clicks), and Tamil articles.
-- Titles edited in the admin since 28 Dec are left alone.
update pages p set seo = p.seo || jsonb_build_object('title', v.t, 'description', v.d), updated_at = now()
from (values
 ('', 'Naikurana (നായ്ക്കുരണ) Powder: What It Is, Uses, Price', 'Naikurana Powder From Our Own Kannur Farm | Uses, Price', 'Naikurana (നായ്ക്കുരണ, velvet bean), grown by one family in Kannur and lab-tested. What it is, how to take it in milk, and packs from ₹1,300. We ship worldwide.'),
 ('shop/naikurana', 'Buy Naikurana Powder Online | From Our Farm, from ₹1,300', 'Buy Naikurana Powder: ₹1,300 a Month, Free Kerala Delivery', 'Lab-tested Naikurana powder from our own farm in Kannur. 1 month ₹1,300, 3 months ₹3,600. Free delivery in Kerala, ₹100 elsewhere in India. Order online today.')
) as v(slug, old_t, t, d) where p.slug = v.slug and p.seo->>'title' = v.old_t;

alter table articles drop constraint if exists articles_lang_check;
alter table articles add constraint articles_lang_check check (lang in ('en','ml','ta'));

-- The names guide links to the Tamil page (the page itself comes from the seed).
update articles set body_md = replace(body_md, 'So Naikurana podi is the powder of poonaikkali seed.', 'So Naikurana podi is the powder of poonaikkali seed. Read more in Tamil: [நாய்க்குரணா: பயன்கள், உபயோகம், விலை](/learn/naikurana-in-tamil).'), updated_at = now()
where slug = 'naikurana-in-english-hindi-tamil' and position('So Naikurana podi is the powder of poonaikkali seed.' in body_md) > 0 and position('/learn/naikurana-in-tamil' in body_md) = 0;

insert into seo_keywords (keyword, cluster, intent, target_url, priority, compliance, status, notes)
select v.k, 'Tamil', 'informational', '/learn/naikurana-in-tamil', 'P1', 'low', 'written', 'Real Google search, Dec 2026.' from (values
 ('naikurana powder benefits in tamil'), ('naikurana podi in tamil'), ('naikurana powder in tamil'), ('naikurana in tamil')
) as v(k)
on conflict (keyword) do update set target_url = excluded.target_url, cluster = excluded.cluster, status = 'written', priority = 'P1', updated_at = now();

update ai_blog_topics set status = 'done', done_at = now() where status = 'queued' and lower(keyword) in ('naikurana powder benefits in tamil', 'naikurana podi in tamil', 'naikurana powder in tamil');
