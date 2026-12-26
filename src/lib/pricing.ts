// Server-side pricing: the ONLY place totals are computed. The browser's numbers are never trusted.
import type { Sql } from './db';
import { shippingFor } from './shipping';

export interface CartItem { sku: string; qty: number }
export interface Quote {
  ok: boolean; error?: string; field?: string; gone?: string; // gone = a SKU we no longer sell, so the browser can drop it
  lines: { variant_id: string; sku: string; name: string; unit: number; qty: number; gst_rate_bp: number; total: number }[];
  subtotal: number; discount: number; coupon: null | { id: string; code: string; description: string | null }; couponError?: string;
  shipping: number; zone?: string; total: number;
}

export async function quote(sql: Sql, items: CartItem[], opts: { state?: string; pincode?: string; coupon?: string; phone?: string; rates: { kerala_paise: number; india_paise: number; free_over_paise?: number } }): Promise<Quote> {
  const q: Quote = { ok: false, lines: [], subtotal: 0, discount: 0, coupon: null, shipping: 0, total: 0 };
  const skus = [...new Set(items.map((i) => i.sku))];
  const vs = await sql<{ id: string; sku: string; label: string; price_paise: number; gst_rate_bp: number; active: boolean; stock: number; track_stock: boolean }[]>`
    select id, sku, label, price_paise, gst_rate_bp, active, stock, track_stock from product_variants where sku in ${sql(skus)}`;
  for (const it of items) {
    const v = vs.find((x) => x.sku === it.sku && x.active);
    if (!v) return { ...q, error: 'That pack is no longer sold. Please choose another pack.', gone: it.sku };
    if (v.track_stock && v.stock < it.qty) return { ...q, error: `Sorry, only ${Math.max(0, v.stock)} of the ${v.label} left.` };
    q.lines.push({ variant_id: v.id, sku: v.sku, name: `Naikurana ${v.label}`, unit: v.price_paise, qty: it.qty, gst_rate_bp: v.gst_rate_bp, total: v.price_paise * it.qty });
  }
  q.subtotal = q.lines.reduce((s, l) => s + l.total, 0);

  let freeShipping = false;
  if (opts.coupon) {
    const code = opts.coupon.trim().toUpperCase();
    const [c] = await sql<{ id: string; code: string; description: string | null; kind: string; value: number; min_order_paise: number; max_discount_paise: number | null; skus: string[];
      starts_at: Date | null; ends_at: Date | null; usage_limit: number | null; per_phone_limit: number | null; used_count: number; active: boolean }[]>`
      select * from coupons where code = ${code} limit 1`;
    const now = new Date();
    let err: string | undefined;
    if (!c || !c.active) err = 'That coupon code is not valid.';
    else if ((c.starts_at && c.starts_at > now) || (c.ends_at && c.ends_at < now)) err = 'That coupon has expired.';
    else if (c.usage_limit != null && c.used_count >= c.usage_limit) err = 'That coupon has been fully used.';
    else if (q.subtotal < c.min_order_paise) err = `This coupon needs an order of at least ₹${c.min_order_paise / 100}.`;
    else if (c.skus.length && !q.lines.some((l) => c.skus.includes(l.sku))) err = 'This coupon works on other packs.';
    else if (c.per_phone_limit != null && opts.phone) {
      const [{ n }] = await sql<{ n: number }[]>`select count(*)::int n from coupon_redemptions where coupon_id = ${c.id} and phone = ${opts.phone}`;
      if (n >= c.per_phone_limit) err = 'You have already used this coupon.';
    }
    if (err) q.couponError = err;
    else if (c) {
      const base = c.skus.length ? q.lines.filter((l) => c.skus.includes(l.sku)).reduce((s, l) => s + l.total, 0) : q.subtotal;
      let d = c.kind === 'percent' ? Math.floor((base * Math.min(90, c.value)) / 100) : c.kind === 'fixed' ? c.value : 0;
      if (c.max_discount_paise) d = Math.min(d, c.max_discount_paise);
      q.discount = Math.min(d, q.subtotal - 100); // never below ₹1
      freeShipping = c.kind === 'free_shipping';
      q.coupon = { id: c.id, code: c.code, description: c.description };
    }
  }
  if (opts.state) {
    const s = shippingFor(opts.state, opts.pincode || '', opts.rates, q.subtotal - q.discount);
    if (!s.ok) return { ...q, error: s.error, field: 'state' };
    q.shipping = freeShipping ? 0 : s.paise;
    q.zone = s.zone;
  }
  q.total = q.subtotal - q.discount + q.shipping;
  q.ok = true;
  return q;
}
