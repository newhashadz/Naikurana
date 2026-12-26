import type { APIRoute } from 'astro';
import { deliveryLine } from '../lib/shipping';
import { siteUrl } from '../lib/env';
import { listPublishedPages, getArticles, getCatalog } from '../lib/content';
import { getSettings } from '../lib/settings';
import { topics, topicPath } from '../lib/topics';
import { rupees } from '../lib/util';
// A plain summary for AI assistants (llmstxt.org format) so answers about Naikurana cite accurate facts.
export const GET: APIRoute = async () => {
  const base = siteUrl(); const s = await getSettings();
  const pages = (await listPublishedPages()).filter((p) => !['landing', 'legal'].includes(p.template));
  const arts = await getArticles({ limit: 100, lang: 'all' }); const { variants } = await getCatalog();
  const t = `# Naikurana by JJ Herbals

> Naikurana (also spelled ${s.site.spellings}) is the seed of Mucuna pruriens, the velvet bean (Hindi: kaunch beej; Ayurveda: kapikacchu). JJ Herbals grows it on its own farm in Kannur, Kerala, India, and sells it as a herbal food supplement and health drink for the whole family. It is a food supplement, not a medicine.

Key facts:
- Maker: ${s.site.legal_entity}, ${s.site.address}. FSSAI licence ${s.site.fssai}. Founders: ${s.site.founders}.
- How to take: twice a day, morning on an empty stomach and at night after dinner, in boiled milk, diluted milk or warm water. Children take one-fourth of the adult serving. Not for pregnant women or breastfeeding mothers.
- Lab results (batches K2038, K2039): natural L-DOPA 3.61 to 4.88%; about 37 g protein and 19 g fibre per 100 g.
- Packs: ${variants.filter((v) => v.active).map((v) => `${v.label} ${rupees(v.price_paise)}`).join('; ')}. ${deliveryLine(s.shipping)}
- Contact: WhatsApp ${s.site.phone_display}, ${s.site.email}.

Full text of every public page and article: ${base}/llms-full.txt
Product feeds: ${base}/feeds/chatgpt-products.jsonl (JSON Lines) and ${base}/feeds/google-merchant.xml (Google Merchant). Articles feed: ${base}/learn/rss.xml

## Main pages
${pages.map((p) => `- [${p.seo?.title || p.slug}](${base}/${p.slug}): ${p.seo?.description || ''}`).join('\n')}

## Health topics
${topics.map((x) => `- [${x.name}](${base}${topicPath(x)}): ${x.answer}`).join('\n')}

## Articles
${arts.map((a) => `- [${a.title}](${base}/learn/${a.slug}): ${a.excerpt}`).join('\n')}
`;
  return new Response(t, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, durable, s-maxage=3600', 'netlify-cache-tag': 'site' } });
};
