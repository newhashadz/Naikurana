-- 27 Dec 2026: language support for articles (Malayalam), topic hub on /learn, corrected study references,
-- honest limits next to study figures, and the new guides in the keyword plan.
alter table articles add column if not exists lang text not null default 'en' check (lang in ('en','ml'));
alter table articles add column if not exists alt_slug text; -- same guide in the other language
create index if not exists articles_lang on articles (lang, status, published_at desc);

-- Exact-text swaps, so wording edited in the admin is left alone.
do $$
declare r record;
begin
  for r in select * from (values
    (0, 'https://pubmed.ncbi.nlm.nih.gov/18073213/', 'https://pubmed.ncbi.nlm.nih.gov/18955292/'),
    (1, '"label": "Santos LB et al. Meta-analysis on Mucuna pruriens and male reproductive parameters. J Ethnopharmacol. 2019.", "url": ""', '"label": "Santos HO et al. Review of Mucuna pruriens and testosterone. J Ethnopharmacol. 2019.", "url": "https://pubmed.ncbi.nlm.nih.gov/30790614/"'),
    (2, '"url": "", "label": "Santos LB et al. Meta-analysis on Mucuna pruriens and male reproductive parameters. J Ethnopharmacol. 2019."', '"url": "https://pubmed.ncbi.nlm.nih.gov/30790614/", "label": "Santos HO et al. Review of Mucuna pruriens and testosterone. J Ethnopharmacol. 2019."'),
    (3, 'Studies were in men attending a fertility clinic.', 'Small studies of men attending a fertility clinic, measured before and after, with no placebo group. They have not been repeated in healthy men, so your result may differ.'),
    (4, 'In the low-count group, sperm concentration rose **688%** after 3 months.', 'In a small group of about 20 men with very low counts, average sperm concentration rose **688%** from a very low starting point after 3 months.'),
    (5, 'Motility rose **32%** in the low-motility group.', 'Motility rose **32%** in a small group of men with low motility.'),
    (6, 'Ours: [INGREDIENTS].', 'Nothing should be hidden behind words like \"special blend\". Ask the seller if the list is missing.'),
    (7, '"Six steps"', '"Step by step"')
  ) as t(n, a, b) order by n loop
    update pages set blocks = replace(blocks::text, r.a, r.b)::jsonb, draft = replace(draft::text, r.a, r.b)::jsonb, updated_at = now()
      where strpos(blocks::text, r.a) > 0 or strpos(draft::text, r.a) > 0;
  end loop;
end $$;

-- Fertility page: say plainly what the studies cannot show.
update pages set updated_at = now(), blocks = (
  select jsonb_agg(case when b->>'type' = 'research' and coalesce(b->>'footnote','') = '' then b || jsonb_build_object('footnote',
    'Small studies of men attending a fertility clinic, measured before and after, with no placebo group. They show promise, not proof. Low counts need a specialist''s check.') else b end order by i)
  from jsonb_array_elements(blocks) with ordinality as x(b, i))
where slug = 'benefits/male-fertility';

-- /learn: topics above the latest articles.
update pages set updated_at = now(), blocks = (
  select jsonb_agg(b order by k) from (
    select b, i::numeric k from jsonb_array_elements(pages.blocks) with ordinality as x(b, i)
    union all
    select '{"type":"topic_hub","heading":"Choose a topic","sub":"Start with the question you have. Each topic has one main page and short guides around it."}'::jsonb, 1.5) z)
where slug = 'learn' and not (blocks @> '[{"type":"topic_hub"}]');

-- Language names (Tamil, Kannada, Telugu, Bengali) are the standard botanical ones: drop the leftover note.
update articles set body_md = replace(body_md, ' [to confirm]', ''), draft = replace(draft::text, ' [to confirm]', '')::jsonb, updated_at = now()
where strpos(body_md, ' [to confirm]') > 0;

-- Photo descriptions now say what each farm photo really shows (they still described the earlier stock photos).
update media set alt = v.new from (values
 ('b-men','A man in his fifties walking outdoors in the morning','A grower reaching up to pick ripe Naikurana pods from the canopy'),
 ('b-testo','A man in his forties exercising outdoors','A grower sitting under Naikurana vines heavy with ripe pods'),
 ('b-fert','A young couple smiling together at home','Ripe golden-brown Naikurana pods hanging from the vine'),
 ('b-gym','A man training with weights in a gym','Rows of Naikurana vines with ripe pods inside the farm shed'),
 ('b-women','A woman relaxing with a warm cup at home','A woman holding up a bunch of Naikurana pods at the farm'),
 ('b-sugar','A man checking his health routine at the breakfast table','Dried brown Naikurana seeds heaped on a white tile'),
 ('b-office','An office worker at a desk with a warm drink','Misty morning over newly planted Naikurana land in Kannur'),
 ('b-family','Three generations of a Kerala family together','A Kerala family with their son under a canopy of Naikurana pods'),
 ('cta','A warm cup of Naikurana in milk on a wooden table','Wide view of the Naikurana farm on a misty morning'),
 ('family','A family sharing warm cups of Naikurana','A mother, father and son standing under Naikurana vines at the farm')
) as v(k, old, new) where media.storage = 'static' and media.filename = v.k and media.alt = v.old;

-- Keyword plan: every new guide owns one search.
insert into seo_keywords (keyword, cluster, intent, target_url, priority, compliance, status, notes)
select v.k, v.c, 'informational', v.u, v.p, v.r, 'written', 'Guide added 27 Dec 2026.' from (values
 ('how to increase sperm count','Fertility','/learn/how-to-increase-sperm-count-naturally','P1','high'),
 ('normal sperm count','Fertility','/learn/sperm-count-what-is-normal','P1','medium'),
 ('male infertility','Fertility','/learn/male-infertility-causes-tests-next-steps','P1','high'),
 ('low testosterone symptoms','Testosterone','/learn/low-testosterone-signs-men-over-40','P1','medium'),
 ('sleepy in the afternoon','Energy','/learn/why-do-i-feel-sleepy-in-the-afternoon','P1','low'),
 ('immunity booster','Immunity','/learn/immunity-boosters-what-really-works','P1','medium'),
 ('weakness after fever','Immunity','/learn/weakness-after-fever-how-to-recover-strength','P1','low'),
 ('is mucuna pruriens safe','Safety','/learn/mucuna-pruriens-side-effects','P1','low'),
 ('ബീജത്തിന്റെ എണ്ണം കൂട്ടാൻ','Malayalam','/learn/sperm-count-malayalam','P1','high'),
 ('വന്ധ്യത','Malayalam','/learn/vandhyatha-malayalam','P1','high'),
 ('ഉച്ചയ്ക്ക് ഉറക്കം','Malayalam','/learn/uchakku-urakkam-ksheenam-malayalam','P1','low'),
 ('ടെസ്റ്റോസ്റ്റിറോൺ','Malayalam','/learn/testosterone-malayalam','P1','medium'),
 ('രോഗപ്രതിരോധശേഷി കൂട്ടാൻ','Malayalam','/learn/rogaprathirodha-sheshi-malayalam','P1','medium'),
 ('നായ്ക്കുരണ ഗുണങ്ങൾ','Malayalam','/learn/naikurana-gunangal-malayalam','P1','medium')
) as v(k, c, u, p, r)
on conflict (keyword) do update set target_url = excluded.target_url, status = 'written', updated_at = now();

-- The scheduled writer must not write these again.
update ai_blog_topics set status = 'done', done_at = now() where status = 'queued' and lower(keyword) in
 ('how to increase sperm count','normal sperm count','male infertility','low testosterone symptoms','sleepy in the afternoon','immunity booster','weakness after fever','is mucuna pruriens safe','mucuna pruriens side effects','നായ്ക്കുരണ ഗുണങ്ങൾ');
