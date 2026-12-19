-- Dec 2026: SEO growth system. Keyword tracker (what we target, demand, where it ranks), backlink tracker
-- (every outside link we earn or ask for), and article keyword plan fields. Seeded with the first research pass.

create table seo_keywords (
  id            uuid primary key default gen_random_uuid(),
  keyword       text not null unique,
  cluster       text not null default 'General',
  intent        text not null default 'informational' check (intent in ('informational','commercial','transactional','navigational')),
  demand        integer,                       -- monthly searches (see demand_source)
  demand_source text,                          -- e.g. 'Bing Webmaster, India, Sep-Dec 2026'
  target_url    text,                          -- page or article that should rank for it
  priority      text not null default 'P2' check (priority in ('P1','P2','P3')),
  status        text not null default 'planned' check (status in ('planned','queued','written','ranking','parked')),
  position      numeric,                       -- latest Google position (Search Console), if known
  clicks_28d    integer,
  impressions_28d integer,
  compliance    text not null default 'low' check (compliance in ('low','medium','high')),
  notes         text,
  checked_at    timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index on seo_keywords(cluster);

create table backlinks (
  id          uuid primary key default gen_random_uuid(),
  site        text not null,                   -- e.g. justdial.com
  url         text,                            -- where to submit / the page to pitch
  kind        text not null default 'directory' check (kind in ('directory','citation','profile','guest_post','pr','forum','video','partner','marketplace','other')),
  authority   integer,                         -- rough domain strength 0-100 (estimate)
  dofollow    boolean,
  cost        text not null default 'free',
  status      text not null default 'todo' check (status in ('todo','in_progress','submitted','live','rejected','lost','skip')),
  our_url     text not null default 'https://naikurana.com/',
  anchor      text,
  live_url    text,                            -- the page on their site that links to us
  owner       text,                            -- who does it: Claude (automatic) or Ewin (needs login / phone / documents)
  notes       text,
  checked_at  timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index on backlinks(site, kind);

-- ───── Keyword plan, first pass (19 Dec 2026) ─────
-- Demand = Bing searches in India (Bing Webmaster Tools, 19 Sep-16 Dec 2026, about 3 months, shown per month).
-- Bing is roughly 3-5% of Indian search, so Google demand is far higher; use these to compare keywords, not as totals.
insert into seo_keywords (keyword, cluster, intent, demand, demand_source, target_url, priority, compliance, notes) values
 ('naikurana','Brand','navigational',null,null,'/','P1','low','Brand. Own every result on page 1 (site, YouTube, Instagram, Facebook, Google Business Profile).'),
 ('naikurana powder','Brand','transactional',null,null,'/shop/naikurana','P1','low',null),
 ('naikurana price','Brand','transactional',null,null,'/shop/compare-packs','P1','low',null),
 ('naikurana in english','Botanical','informational',null,null,'/learn/naikurana-in-english-hindi-tamil','P1','low',null),
 ('mucuna pruriens','Botanical','informational',52,'Bing IN, Sep-Dec 2026 (per month)','/learn/mucuna-pruriens-velvet-bean','P1','low',null),
 ('mucuna pruriens benefits','Botanical','informational',7,'Bing IN, Sep-Dec 2026 (per month)','/benefits','P1','medium','Benefits wording: supports / traditionally used only.'),
 ('velvet bean','Botanical','informational',30,'Bing IN, Sep-Dec 2026 (per month)','/learn/mucuna-pruriens-velvet-bean','P1','low',null),
 ('kapikachu','Botanical','informational',null,null,'/learn/naikurana-in-english-hindi-tamil','P1','low',null),
 ('kaunch beej','Botanical','informational',null,null,'/learn/naikurana-in-english-hindi-tamil','P1','low','Hindi name; North India searches.'),
 ('kaunch beej powder','Botanical','transactional',null,null,'/shop/naikurana','P2','low',null),
 ('mucuna pruriens powder','Botanical','transactional',null,null,'/learn/how-to-choose-mucuna-pruriens-powder','P1','low',null),
 ('mucuna pruriens side effects','Safety','informational',null,null,'/learn/mucuna-pruriens-side-effects','P1','low','Safety article builds trust; mention who should not take it.'),
 ('l-dopa','Science','informational',44,'Bing IN, Sep-Dec 2026 (per month)','/learn/what-is-l-dopa','P2','medium',null),
 ('levodopa','Science','informational',82,'Bing IN, Sep-Dec 2026 (per month)','/science/l-dopa-and-dopamine','P2','high','Medicine term. Explain only; never suggest replacing prescribed levodopa.'),
 ('what is dopamine','Science','informational',116,'Bing IN, Sep-Dec 2026 (per month)','/learn/what-is-dopamine','P2','low',null),
 ('how to increase dopamine naturally','Science','informational',14,'Bing IN, Sep-Dec 2026 (per month)','/learn/how-to-increase-dopamine-naturally','P2','low','Lifestyle list: sleep, sunlight, exercise, protein foods incl. velvet bean.'),
 ('dopamine detox','Lifestyle','informational',139,'Bing IN, Sep-Dec 2026 (per month)','/learn/dopamine-detox-for-busy-adults','P3','low',null),
 ('mucuna pruriens and parkinson''s','Safety','informational',null,null,'/learn/mucuna-pruriens-and-parkinsons-what-to-know','P2','high','Parkinson''s searches are large (1,500+/month on Bing alone). Safety angle only: do not self-medicate, talk to the neurologist, L-DOPA interaction.'),
 ('ashwagandha','Ashwagandha','informational',979,'Bing IN, Sep-Dec 2026 (per month)','/learn/ashwagandha-vs-mucuna-pruriens','P1','medium','Biggest herb keyword. We do not sell ashwagandha: compare honestly and link to Naikurana.'),
 ('ashwagandha benefits','Ashwagandha','informational',348,'Bing IN, Sep-Dec 2026 (per month)','/learn/ashwagandha-vs-mucuna-pruriens','P1','medium',null),
 ('ashwagandha benefits for men','Ashwagandha','informational',29,'Bing IN, Sep-Dec 2026 (per month)','/learn/ashwagandha-and-kapikachu-for-men','P1','medium',null),
 ('amukkuram','Ashwagandha','informational',null,null,'/learn/amukkuram-and-naikurana','P1','low','Malayalam/Tamil name of ashwagandha. Ewin asked to rank for it.'),
 ('ashwagandha side effects','Ashwagandha','informational',27,'Bing IN, Sep-Dec 2026 (per month)','/learn/ashwagandha-vs-mucuna-pruriens','P2','low',null),
 ('best time to take ashwagandha','Ashwagandha','informational',9,'Bing IN, Sep-Dec 2026 (per month)','/learn/best-time-to-take-herbal-supplements','P3','low',null),
 ('testosterone','Men','informational',785,'Bing IN, Sep-Dec 2026 (per month)','/benefits/testosterone','P1','high','Huge demand. Explain the hormone; no "boosts testosterone" claim.'),
 ('how to increase testosterone naturally','Men','informational',40,'Bing IN, Sep-Dec 2026 (per month)','/learn/how-to-support-testosterone-naturally','P1','medium','Food, sleep, weight, strength training, stress; Naikurana as part of routine.'),
 ('low testosterone symptoms','Men','informational',11,'Bing IN, Sep-Dec 2026 (per month)','/learn/low-testosterone-signs-men-over-40','P2','medium','Point to a doctor and blood test.'),
 ('testosterone booster','Men','commercial',41,'Bing IN, Sep-Dec 2026 (per month)','/benefits/testosterone','P2','high','Do not call Naikurana a booster. Article: what "boosters" really are.'),
 ('how to increase sperm count','Men','informational',28,'Bing IN, Sep-Dec 2026 (per month)','/benefits/male-fertility','P1','high','Ewin priority. Lifestyle + doctor first; never promise results.'),
 ('normal sperm count','Men','informational',5,'Bing IN, Sep-Dec 2026 (per month)','/learn/sperm-count-what-is-normal','P2','medium',null),
 ('foods for male fertility','Men','informational',null,null,'/learn/foods-for-male-fertility-kerala-diet','P1','medium',null),
 ('how to increase stamina','Energy','informational',44,'Bing IN, Sep-Dec 2026 (per month)','/learn/how-to-increase-stamina-after-40','P1','medium',null),
 ('how to improve fitness','Energy','informational',611,'Bing IN, Sep-Dec 2026 (per month)','/benefits/sports-and-gym','P2','low',null),
 ('how to improve stamina for running','Energy','informational',51,'Bing IN, Sep-Dec 2026 (per month)','/learn/how-to-increase-stamina-after-40','P3','low',null),
 ('natural energy drink','Energy','commercial',null,null,'/benefits/office-workers','P1','low','Energy-drink keywords are large (Red Bull, Sting). Natural alternative angle.'),
 ('energy drinks side effects','Energy','informational',null,null,'/learn/energy-drinks-vs-natural-health-drinks','P2','low',null),
 ('health drink for men','Energy','commercial',null,null,'/shop/naikurana','P1','low',null),
 ('health drink for adults','Energy','commercial',null,null,'/learn/best-health-drink-for-adults-over-40','P1','low','Horlicks/protein drink searches are big (Horlicks Protein ~300/month on Bing).'),
 ('protein powder for men','Fitness','commercial',138,'Bing IN, Sep-Dec 2026 (per month)','/learn/protein-powder-vs-herbal-health-drink','P2','low','Not a protein powder: compare honestly.'),
 ('homemade protein powder','Fitness','informational',35,'Bing IN, Sep-Dec 2026 (per month)','/learn/homemade-health-drink-powder','P3','low',null),
 ('herbal supplement for men over 40','Men','commercial',null,null,'/benefits/mens-health','P1','medium',null),
 ('ayurvedic health supplement','Brand','commercial',null,null,'/shop/naikurana','P2','medium','FSSAI food supplement, not an ayurvedic medicine: wording care.'),
 ('naikurana for women','Women','informational',null,null,'/benefits/womens-health','P2','medium',null),
 ('naikurana for diabetes','Safety','informational',null,null,'/benefits/diabetes-and-sugar','P2','high','Safety and doctor-first only.'),
 ('naikurana pods itching','Farm','informational',null,null,'/learn/why-naikurana-pods-itch','P2','low',null),
 ('how to grow naikurana','Farm','informational',null,null,'/how-to-grow-naikurana','P3','low',null),
 ('naikurana with milk','Use','informational',null,null,'/learn/naikurana-with-milk','P1','low',null),
 ('how to take mucuna pruriens','Use','informational',null,null,'/how-to-use','P1','low',null),
 ('healthy gift for parents','Gift','commercial',null,null,'/gift','P2','low','Gulf NRI angle: send from UAE to Kerala.')
on conflict (keyword) do nothing;

-- ───── Article topics for the writer, matched to the keyword plan ─────
insert into ai_blog_topics (topic, keyword, category, related_page, created_by)
select t.topic, t.keyword, t.category, t.related_page, 'SEO plan 19 Dec 2026' from (values
 ('Ashwagandha vs Mucuna pruriens (Naikurana): how the two herbs differ','ashwagandha vs mucuna pruriens','Science','/benefits'),
 ('Amukkuram and Naikurana: two Kerala herbs and how families use them','amukkuram','Family','/benefits/mens-health'),
 ('Ashwagandha and kapikachu for men over 40: what is known and what is not','ashwagandha benefits for men','Men','/benefits/mens-health'),
 ('How to support testosterone naturally after 40: food, sleep and habits','how to increase testosterone naturally','Men','/benefits/testosterone'),
 ('Signs of low testosterone in men over 40, and when to see a doctor','low testosterone symptoms','Men','/benefits/testosterone'),
 ('Sperm count: what is normal and which habits matter','normal sperm count','Men','/benefits/male-fertility'),
 ('Foods for male fertility in a Kerala diet','foods for male fertility','Men','/benefits/male-fertility'),
 ('How to increase stamina after 40: a simple daily plan','how to increase stamina','Fitness','/benefits/sports-and-gym'),
 ('Energy drinks vs natural health drinks: what you are really drinking','energy drinks side effects','Fitness','/benefits/office-workers'),
 ('The best health drink for adults over 40: what to look for on the label','health drink for adults','Family','/shop/naikurana'),
 ('Protein powder or herbal health drink: which one do you need?','protein powder for men','Fitness','/benefits/sports-and-gym'),
 ('What is dopamine? A plain-English guide','what is dopamine','Science','/science/l-dopa-and-dopamine'),
 ('How to support dopamine naturally: sleep, sunlight, food and movement','how to increase dopamine naturally','Science','/science/l-dopa-and-dopamine'),
 ('Mucuna pruriens and Parkinson''s: what patients and families should know','mucuna pruriens and parkinson''s','Science','/science/l-dopa-and-dopamine'),
 ('Mucuna pruriens side effects and who should not take it','mucuna pruriens side effects','Science','/how-to-use'),
 ('Testosterone boosters: what they are and what to check before buying','testosterone booster','Men','/benefits/testosterone'),
 ('Best time to take herbal supplements like ashwagandha and naikurana','best time to take ashwagandha','Family','/how-to-use'),
 ('Homemade health drink powder: a Kerala family recipe guide','homemade protein powder','Recipes','/shop/naikurana'),
 ('Dopamine detox for busy adults: what it means and a gentle 7-day plan','dopamine detox','Family','/benefits/office-workers'),
 ('Velvet bean (Mucuna pruriens) in Indian kitchens and farms','velvet bean','Farm','/how-to-grow-naikurana')
) as t(topic, keyword, category, related_page)
where not exists (select 1 from ai_blog_topics x where lower(x.keyword) = lower(t.keyword));

-- ───── Backlink plan, first pass ─────
-- Only real, earned or business-listing links. No paid link farms, PBNs or automated comment spam: Google
-- penalises those, and a health brand cannot afford a manual action.
insert into backlinks (site, url, kind, authority, dofollow, cost, owner, anchor, notes) values
 ('google.com/business','https://business.google.com','citation',100,false,'free','Ewin','Naikurana','Google Business Profile in the name of JJ Herbals at the Irikkur premises (see growth plan). Needs video/postcard verification.'),
 ('bingplaces.com','https://www.bingplaces.com','citation',95,false,'free','Claude + Ewin','Naikurana','Import from Google Business Profile once it is verified. Feeds Bing, which ChatGPT search uses.'),
 ('business.apple.com','https://businessconnect.apple.com','citation',95,false,'free','Ewin','Naikurana','Apple Maps listing. Needs the same address and phone as Google.'),
 ('justdial.com','https://www.justdial.com/Free-Listing','citation',80,false,'free','Ewin','Naikurana by JJ Herbals','Free listing; phone OTP. Category: Ayurvedic / Herbal products.'),
 ('indiamart.com','https://seller.indiamart.com','marketplace',85,false,'free','Ewin','Naikurana','Free seller listing; GSTIN helps. B2B leads too.'),
 ('tradeindia.com','https://www.tradeindia.com','marketplace',70,false,'free','Ewin','Naikurana',null),
 ('exportersindia.com','https://www.exportersindia.com','marketplace',60,false,'free','Ewin','Naikurana','Useful for Gulf/export enquiries.'),
 ('sulekha.com','https://www.sulekha.com','citation',70,false,'free','Ewin','Naikurana',null),
 ('amazon.in','https://sell.amazon.in','marketplace',95,false,'commission','Ewin','Naikurana','Brand Registry + listing. Strong for brand searches and ChatGPT/Gemini shopping answers. Needs FSSAI + GSTIN.'),
 ('flipkart.com','https://seller.flipkart.com','marketplace',90,false,'commission','Ewin','Naikurana',null),
 ('youtube.com','https://www.youtube.com/channel/UCk4gyfxPM4ncF0mDU_GTy9g','video',100,false,'free','Claude','naikurana.com','Every video description: first line link to the matching naikurana.com page. Channel About link.'),
 ('instagram.com','https://www.instagram.com/naikurana','profile',99,false,'free','Ewin','naikurana.com','Bio link to naikurana.com (or /learn hub).'),
 ('facebook.com','https://www.facebook.com/jj.Success.Plus','profile',99,false,'free','Ewin','naikurana.com','Page website field + posts linking articles.'),
 ('pinterest.com','https://www.pinterest.com','profile',95,false,'free','Claude + Ewin','Naikurana','Business account, claim website (meta tag slot is ready in Admin > Settings > Analytics), one pin per article. Pins send real traffic.'),
 ('linkedin.com','https://www.linkedin.com/company/','profile',98,false,'free','Ewin','naikurana.com','Company page for JJ Herbals / Naikurana; repost articles.'),
 ('x.com','https://x.com','profile',94,false,'free','Ewin','naikurana.com',null),
 ('quora.com','https://www.quora.com','forum',93,false,'free','Ewin','article link','Answer 2 real questions a week (velvet bean, kapikachu, ashwagandha vs mucuna) with a helpful answer and one link to the matching article. Never copy-paste the same answer.'),
 ('reddit.com','https://www.reddit.com/r/Kerala','forum',97,false,'free','Ewin','none','Join conversations as yourself and say you run Naikurana. No link drops. Reddit is heavily cited by AI answers.'),
 ('medium.com','https://medium.com','guest_post',95,false,'free','Claude + Ewin','canonical link','Republish selected articles with a canonical link back to naikurana.com.'),
 ('crunchbase.com','https://www.crunchbase.com','profile',91,false,'free','Ewin','naikurana.com','Company profile: helps AI models know the brand as an entity.'),
 ('trustpilot.com','https://business.trustpilot.com','profile',93,false,'free','Ewin','Naikurana','Collect reviews after the first orders.'),
 ('kerala agriculture and farm blogs','','guest_post',40,true,'free','Claude drafts, Ewin sends','farm story','Pitch the family farm story (how naikurana is grown in Kannur). Claude drafts the pitch and article.'),
 ('indian health and fitness blogs','','guest_post',45,true,'free','Claude drafts, Ewin sends','topic link','Guest articles on stamina after 40, desk-job energy. One link to the matching naikurana.com article.'),
 ('malayalam news portals (health/agri section)','','pr',70,true,'free / paid','Ewin','Naikurana','Story angle: Kannur family turns a forgotten Kerala crop into a lab-tested product. Press release drafted by Claude.'),
 ('local business associations (Kannur, Irikkur)','','partner',30,true,'free','Ewin','JJ Herbals','Member directories of local chambers / Kudumbashree / farmer producer groups.'),
 ('ayurveda and herb wiki-style sites','','citation',50,true,'free','Claude','mucuna pruriens','Suggest Naikurana''s cultivation page as a source where it genuinely adds information (no spam).')
on conflict (site, kind) do nothing;
