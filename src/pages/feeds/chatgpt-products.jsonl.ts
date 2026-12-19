import type { APIRoute } from 'astro';
import { getCatalog } from '../../lib/content';
import { getSettings } from '../../lib/settings';
import { siteUrl } from '../../lib/env';
// Product feed for ChatGPT shopping (OpenAI Agentic Commerce product feed spec, JSON Lines).
// Discovery only: checkout stays on naikurana.com (is_eligible_checkout false). Submit this URL through
// OpenAI's merchant programme (chatgpt.com/merchants) once it is accepted.
export const GET: APIRoute = async () => {
  const base = siteUrl(); const s = await getSettings(); const { product, variants } = await getCatalog();
  const desc = (product.description || 'Herbal food supplement and health drink made from Naikurana (Mucuna pruriens, velvet bean, kapikachu, kaunch beej) seed grown on our own farm in Kannur, Kerala. Take twice a day in warm milk or water. Every batch lab-tested. FSSAI licensed food supplement, not a medicine.').replace(/\s+/g, ' ').trim();
  const lines = variants.filter((v) => v.active).map((v) => JSON.stringify({
    item_id: v.sku, group_id: 'NKR', listing_has_variations: true, variant_dict: { size: v.short },
    title: `Naikurana ${v.label} – Herbal Food Supplement (Mucuna Pruriens, Velvet Bean)`,
    description: desc,
    url: `${base}/shop/naikurana?pack=${v.sku}`,
    brand: s.merchant.brand, seller_name: 'Naikurana by JJ Herbals', seller_url: base,
    image_url: `${base}/img/box-800.jpg`, additional_image_urls: [`${base}/img/seeds-800.jpg`],
    availability: v.track_stock && v.stock <= 0 ? 'out_of_stock' : 'in_stock',
    price: `${(v.price_paise / 100).toFixed(2)} INR`, condition: 'new',
    product_category: 'Health & Beauty > Health Care > Fitness & Nutrition > Vitamins & Supplements',
    target_countries: ['IN'], store_country: 'IN',
    shipping_price: `${(s.shipping.india_paise / 100).toFixed(2)} INR`,
    accepts_returns: true, return_deadline_in_days: 2, return_policy: `${base}/policies/refunds`,
    seller_privacy_policy: `${base}/policies/privacy`, seller_tos: `${base}/policies/terms`,
    is_eligible_search: true, is_eligible_checkout: false,
  }));
  return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'application/jsonl; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate' } });
};
