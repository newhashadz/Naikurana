import type { APIRoute } from 'astro';
import { getCatalog } from '../../lib/content';
import { getSettings } from '../../lib/settings';
import { siteUrl } from '../../lib/env';
import { escapeHtml } from '../../lib/util';
// Google Merchant Center product feed (free listings). Add this URL in Merchant Center → Feeds → Scheduled fetch.
export const GET: APIRoute = async () => {
  const base = siteUrl(); const s = await getSettings(); const { variants } = await getCatalog();
  const items = variants.filter((v) => v.active).map((v) => `<item><g:id>${v.sku}</g:id><g:item_group_id>NKR</g:item_group_id><g:title>${escapeHtml(`Naikurana ${v.label} – Herbal Food Supplement (Mucuna Pruriens, Velvet Bean)`)}</g:title>
<g:description>${escapeHtml('Naikurana (velvet bean, kaunch beej) herbal food supplement and health drink from our own farm in Kannur, Kerala. Take twice a day in warm milk or water. Lab-tested every batch. FSSAI licensed.')}</g:description>
<g:link>${base}/shop/naikurana?pack=${v.sku}</g:link><g:image_link>${base}/img/box-800.webp</g:image_link><g:additional_image_link>${base}/img/seeds-800.webp</g:additional_image_link>
<g:availability>${v.track_stock && v.stock <= 0 ? 'out_of_stock' : 'in_stock'}</g:availability><g:price>${(v.price_paise / 100).toFixed(2)} INR</g:price><g:condition>new</g:condition>
<g:brand>${escapeHtml(s.merchant.brand)}</g:brand><g:identifier_exists>no</g:identifier_exists><g:google_product_category>${escapeHtml(s.merchant.google_category)}</g:google_product_category><g:size>${escapeHtml(v.short)}</g:size>
<g:shipping><g:country>IN</g:country><g:region>KL</g:region><g:price>${(s.shipping.kerala_paise / 100).toFixed(2)} INR</g:price></g:shipping><g:shipping><g:country>IN</g:country><g:price>${(s.shipping.india_paise / 100).toFixed(2)} INR</g:price></g:shipping></item>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>Naikurana</title><link>${base}</link><description>Naikurana products</description>\n${items}\n</channel></rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'netlify-cdn-cache-control': 'public, durable, s-maxage=3600', 'netlify-cache-tag': 'site,product' } });
};
