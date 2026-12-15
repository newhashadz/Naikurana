import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, fail, body, str, isPhone, isEmail, isPin } from '../../../lib/http';
import { quote } from '../../../lib/pricing';
import { getSettings } from '../../../lib/settings';
import { rateLimit, clientIp } from '../../../lib/ratelimit';
import { normPhone } from '../../../lib/util';
import { parseItems } from '../../../lib/cart';
import { createRazorpayOrder, newToken, sha256 } from '../../../lib/razorpay';
import { razorpayKeys } from '../../../lib/env';
import { INDIAN_STATES } from '../../../lib/shipping';

export const POST: APIRoute = async ({ request }) => {
  const sql = db();
  const keys = (() => { try { return razorpayKeys(); } catch { return null; } })();
  if (!sql || !keys) return fail('Online payment is not switched on yet. Please order on WhatsApp and we will send you a UPI payment link.', 503, { whatsapp: true });
  const s = await getSettings();
  if (!s.checkout.enabled) return fail('Online orders are paused for a short while. Please order on WhatsApp.', 503, { whatsapp: true });
  if (!(await rateLimit('co:' + clientIp(request), 10, 600))) return fail('Too many attempts. Please wait a few minutes.', 429);
  const b = await body(request, 8192);
  if (!b) return fail('Please fill in the form.');
  const items = parseItems(b.items);
  if (!items.length) return fail('Your cart is empty.');
  const c = (b.contact || {}) as Record<string, unknown>, a = (b.ship || {}) as Record<string, unknown>;
  const name = str(c.name, 80), phoneRaw = str(c.phone, 20), email = str(c.email, 120).toLowerCase();
  const line1 = str(a.line1, 160), line2 = str(a.line2, 160), city = str(a.city, 80), state = str(a.state, 60), pincode = str(a.pincode, 6);
  const err = (m: string, field: string) => fail(m, 422, { field });
  if (name.length < 2) return err('Please enter your full name.', 'name');
  if (!isPhone(phoneRaw)) return err('Please enter a valid 10-digit mobile number.', 'phone');
  if (!isEmail(email)) return err('Please enter a valid email for your receipt.', 'email');
  if (line1.length < 4) return err('Please enter your house name or number and street.', 'line1');
  if (city.length < 2) return err('Please enter your city or town.', 'city');
  if (!(INDIAN_STATES as readonly string[]).includes(state)) return err('Please choose your state.', 'state');
  if (!isPin(pincode)) return err('Please enter a 6-digit PIN code.', 'pincode');
  if (b.consent !== true) return err('Please confirm the safety note before paying.', 'consent');
  const gstin = str(b.gstin, 15).toUpperCase();
  if (gstin && !/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) return err('Please check the GSTIN, or leave it empty.', 'gstin');
  const phone = normPhone(phoneRaw);
  const idem = str(b.idem, 64);
  if (idem && !/^[A-Za-z0-9_-]{16,64}$/.test(idem)) return fail('Please refresh the page and try again.');

  // Same submit twice (double tap / retry): hand back the existing unpaid order.
  if (idem) {
    const [ex] = await sql<any[]>`select id, order_no, status, total_paise, razorpay_order_id from orders where idempotency_key = ${idem}`;
    if (ex && ex.razorpay_order_id && ['pending_payment', 'payment_failed'].includes(ex.status)) {
      const token = newToken();
      await sql`update orders set access_token_hash = ${sha256(token)} where id = ${ex.id}`;
      return json({ ok: true, order_no: ex.order_no, rzp_order_id: ex.razorpay_order_id, amount: ex.total_paise, key: keys.keyId, token, prefill: { name, email, contact: phone } });
    }
    if (ex) return fail('This order was already placed. Please check your order status.', 409);
  }

  const q = await quote(sql, items, { state, pincode, coupon: str(b.coupon, 30) || undefined, phone, rates: s.shipping });
  if (!q.ok) return fail(q.error || 'Please check your cart.', 422, { field: q.field });
  if (q.couponError) return fail(q.couponError, 422, { field: 'coupon' });
  if (q.total < 100) return fail('Order total is too low.');

  const token = newToken();
  const utm = b.utm && typeof b.utm === 'object' ? Object.fromEntries(Object.entries(b.utm as Record<string, unknown>).slice(0, 6).map(([k, v]) => [k.slice(0, 20), str(v, 80)])) : {};
  const order = await sql.begin(async (tx) => {
    const [cust] = await tx<{ id: string }[]>`insert into customers (phone, name, email) values (${phone}, ${name}, ${email})
      on conflict (phone) do update set name = excluded.name, email = excluded.email, updated_at = now() returning id`;
    await tx`insert into customer_consents (customer_id, purpose, granted, notice_version, source, user_agent) values
      (${cust.id}, 'order_processing', true, ${s.checkout.notice_version}, 'checkout', ${str(request.headers.get('user-agent'), 200)}),
      (${cust.id}, 'whatsapp_updates', ${b.marketing === true}, ${s.checkout.notice_version}, 'checkout', ${str(request.headers.get('user-agent'), 200)})`;
    const [{ no }] = await tx<{ no: string }[]>`select 'NK' || nextval('order_no_seq') as no`;
    const [o] = await tx<{ id: string; order_no: string }[]>`insert into orders (order_no, customer_id, status, subtotal_paise, discount_paise, coupon_code, shipping_paise, total_paise,
        contact_name, contact_phone, contact_email, ship_line1, ship_line2, ship_city, ship_state, ship_pincode, gstin, gift_note, source, utm, idempotency_key, access_token_hash)
      values (${no}, ${cust.id}, 'pending_payment', ${q.subtotal}, ${q.discount}, ${q.coupon?.code ?? null}, ${q.shipping}, ${q.total},
        ${name}, ${phone}, ${email}, ${line1}, ${line2 || null}, ${city}, ${state}, ${pincode}, ${gstin || null}, ${str(b.gift_note, 300) || null}, ${str(b.src, 60) || 'direct'}, ${tx.json(utm)}, ${idem || null}, ${sha256(token)})
      returning id, order_no`;
    for (const l of q.lines) await tx`insert into order_items (order_id, variant_id, sku, name, unit_price_paise, qty, gst_rate_bp, line_total_paise) values (${o.id}, ${l.variant_id}, ${l.sku}, ${l.name}, ${l.unit}, ${l.qty}, ${l.gst_rate_bp}, ${l.total})`;
    await tx`insert into order_status_history (order_id, from_status, to_status, actor) values (${o.id}, null, 'pending_payment', 'customer')`;
    return o;
  });
  try {
    const r = await createRazorpayOrder(q.total, order.order_no, { order_no: order.order_no, kind: 'order' });
    await sql`update orders set razorpay_order_id = ${r.id} where id = ${order.id}`;
    return json({ ok: true, order_no: order.order_no, rzp_order_id: r.id, amount: q.total, key: keys.keyId, token, prefill: { name, email, contact: phone } });
  } catch (e) {
    console.error('[checkout] razorpay order failed', (e as Error).message);
    return fail('Payment could not start. Please try again in a minute, or order on WhatsApp.', 502, { whatsapp: true });
  }
};
