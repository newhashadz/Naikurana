import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, fail, body, str } from '../../../lib/http';
import { verifyCheckoutSignature, fetchPayment, sha256 } from '../../../lib/razorpay';
import { markPaid, upsertPayment, recordStatus } from '../../../lib/orders';
import { rateLimit, clientIp } from '../../../lib/ratelimit';

// Called by the browser after Razorpay Checkout succeeds. The webhook is the backstop if this never arrives.
export const POST: APIRoute = async ({ request }) => {
  const sql = db();
  if (!sql) return fail('Unavailable', 503);
  if (!(await rateLimit('verify:' + clientIp(request), 20, 600))) return fail('Too many attempts.', 429);
  const b = await body(request, 2048);
  const orderNo = str(b?.order_no, 20), payId = str(b?.razorpay_payment_id, 60), sig = str(b?.razorpay_signature, 128), token = str(b?.token, 64);
  if (!orderNo || !payId || !sig || !token) return fail('Missing payment details.');
  const [o] = await sql<any[]>`select id, order_no, status, total_paise, razorpay_order_id, access_token_hash from orders where order_no = ${orderNo}`;
  if (!o || o.access_token_hash !== sha256(token)) return fail('Order not found.', 404);
  const next = `/order/${o.order_no}?t=${encodeURIComponent(token)}`;
  if (o.status === 'paid' || ['packed', 'shipped', 'delivered'].includes(o.status)) return json({ ok: true, redirect: next });
  if (!o.razorpay_order_id || !verifyCheckoutSignature(o.razorpay_order_id, payId, sig)) return fail('We could not confirm this payment. If money was taken, it will be refunded automatically or we will confirm your order shortly.', 400);
  const p = await fetchPayment(payId);
  if (p.order_id !== o.razorpay_order_id || p.amount !== o.total_paise || p.currency !== 'INR') return fail('Payment details did not match the order. Our team has been notified.', 400);
  await upsertPayment(sql, { orderId: o.id }, p);
  if (p.status === 'captured') await markPaid(sql, o, p, 'checkout');
  else if (p.status === 'authorized') {
    const upd = await sql`update orders set status = 'payment_processing', updated_at = now() where id = ${o.id} and status = 'pending_payment' returning id`;
    if (upd.length) await recordStatus(sql, o.id, o.status, 'payment_processing', 'checkout', p.id);
  }
  return json({ ok: true, redirect: next });
};
