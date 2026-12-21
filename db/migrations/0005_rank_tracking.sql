-- Dec 2026: ranking history from Google Search Console and Bing Webmaster Tools (filled daily by the scheduler),
-- plus the local (Kerala), Malayalam and spelling-variant keywords found missing in the 21 Dec ranking review.

create table if not exists seo_rank_history (
  id          bigserial primary key,
  day         date not null,
  source      text not null check (source in ('google','bing')),
  query       text not null,
  page        text not null default '',
  position    numeric,
  clicks      integer not null default 0,
  impressions integer not null default 0,
  unique (day, source, query, page)
);
create index if not exists seo_rank_history_q on seo_rank_history (lower(query), day);

insert into seo_keywords (keyword, cluster, intent, target_url, priority, compliance, notes)
select v.* from (values
 ('naikuruna','Brand','navigational','/','P1','low','Common spelling. Home page lists every spelling (WebSite alternateName).'),
 ('naykurana','Brand','navigational','/','P2','low','Spelling variant.'),
 ('naikurana kerala','Brand','commercial','/','P1','low','Local: Kannur farm story.'),
 ('naikurana powder online','Brand','transactional','/shop/naikurana','P1','low','Marketplace pages (1mg, Flipkart) hold page 1 today.'),
 ('naikurana powder price','Brand','transactional','/shop/compare-packs','P1','low',null),
 ('naikurana benefits','Botanical','informational',null,'P1','medium','Traditional use and nutrition only; no treatment claims.'),
 ('naikurana seed','Farm','informational',null,'P2','low',null),
 ('നായ്ക്കുരണ','Malayalam','navigational','/','P1','low','Malayalam brand term. Almost no Malayalam pages compete.'),
 ('നായ്ക്കുരണ പൊടി','Malayalam','transactional','/shop/naikurana','P1','low','Malayalam: naikurana powder.'),
 ('നായ്ക്കുരണ ഗുണങ്ങൾ','Malayalam','informational',null,'P1','medium','Malayalam: naikurana benefits. Traditional use only.'),
 ('kapikachu powder','Botanical','transactional','/shop/naikurana','P1','low','Sanskrit/Ayurveda name used across India.'),
 ('kapikachu benefits','Botanical','informational',null,'P2','medium',null),
 ('kaunch beej benefits','Botanical','informational',null,'P2','medium','Hindi name, North India.'),
 ('velvet bean powder','Botanical','transactional','/shop/naikurana','P1','low','Global English name.'),
 ('buy mucuna pruriens powder','Botanical','transactional','/shop/naikurana','P1','low',null),
 ('organic mucuna pruriens powder','Botanical','transactional','/shop/naikurana','P2','low','Only say organic if certified.'),
 ('mucuna pruriens powder price','Botanical','transactional','/shop/compare-packs','P2','low',null),
 ('mucuna pruriens kerala','Botanical','commercial','/','P2','low',null),
 ('mucuna pruriens dosage','Use','informational',null,'P1','medium','Use the product dosage card; tell readers to ask their doctor.'),
 ('ayurvedic health drink','Energy','commercial','/shop/naikurana','P2','low',null),
 ('herbal health drink kerala','Energy','commercial','/shop/naikurana','P2','low',null)
) as v(keyword, cluster, intent, target_url, priority, compliance, notes)
where not exists (select 1 from seo_keywords k where lower(k.keyword) = lower(v.keyword));

insert into backlinks (site, url, kind, authority, dofollow, cost, status, anchor, owner, notes)
select v.* from (values
 ('pinterest.com (RSS auto-publish)','https://www.pinterest.com/settings/bulk-create-pins','profile',95,false,'free','todo','article titles','Ewin once, then automatic',
  'Connect https://naikurana.com/learn/rss.xml to a board once (Settings → Bulk create Pins → Auto-publish). Every new article then becomes a pin automatically.'),
 ('wikidata.org','https://www.wikidata.org/wiki/Special:NewItem','citation',95,false,'free','todo','Naikurana','Claude (after Google Business Profile is live)',
  'Brand entity for Google Knowledge Panel and AI answers. Needs one outside source (GBP, news or marketplace) first, or it gets deleted.'),
 ('1mg.com','https://www.1mg.com/','marketplace',90,false,'commission','todo','Naikurana','Ewin (seller documents)','1mg, Flipkart and Amazon product pages hold page 1 for powder searches today.')
) as v(site, url, kind, authority, dofollow, cost, status, anchor, owner, notes)
where not exists (select 1 from backlinks b where b.site = v.site);
