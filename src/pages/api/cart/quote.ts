import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, fail, body, str } from '../../../lib/http';
import { quote } from '../../../lib/pricing';
import { getSettings } from '../../../lib/settings';
import { getCatalog } from '../../../lib/content';
import { rateLimit, clientIp } from '../../../lib/ratelimit';
import { normPhone } from '../../../lib/util';
import { parseItems } from '../../../lib/cart';

// Server-side cart pricing. The browser only sends SKUs and quantities.
export const POST: APIRoute = async ({ request }) => {
  if (!(await rateLimit('quote:' + clientIp(request), 60, 60))) return fail('Too many requests.', 429);
  const b = await body(request, 4096);
  const items = parseItems(b?.items);
  if (!items.length) return json({ ok: true, empty: true, lines: [], subtotal: 0, total: 0 });
  const s = await getSettings();
  const sql = db();
  if (!sql) {
    const { variants } = await getCatalog();
    const lines = items.map((i) => { const v = variants.find((x) => x.sku === i.sku); return v && { sku: v.sku, name: `Naikurana ${v.label}`, unit: v.price_paise, qty: i.qty, total: v.price_paise * i.qty }; }).filter(Boolean);
    const subtotal = lines.reduce((a: number, l: any) => a + l.total, 0);
    return json({ ok: true, lines, subtotal, discount: 0, shipping: 0, total: subtotal, offline: true });
  }
  const q = await quote(sql, items, { state: str(b?.state, 60) || undefined, pincode: str(b?.pincode, 6) || undefined, coupon: str(b?.coupon, 30) || undefined, phone: b?.phone ? normPhone(str(b.phone, 20)) : undefined, rates: s.shipping });
  return json({ ...q, lines: q.lines.map(({ variant_id, ...l }) => l) }, q.ok ? 200 : 422);
};
