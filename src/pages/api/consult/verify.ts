import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, fail, body, str } from '../../../lib/http';
import { verifyCheckoutSignature, fetchPayment, sha256 } from '../../../lib/razorpay';
import { confirmConsult } from '../../../lib/consult';
import { rateLimit, clientIp } from '../../../lib/ratelimit';

export const POST: APIRoute = async ({ request }) => {
  const sql = db(); if (!sql) return fail('Unavailable', 503);
  if (!(await rateLimit('cverify:' + clientIp(request), 20, 600))) return fail('Too many attempts.', 429);
  const b = await body(request, 2048);
  const no = str(b?.booking_no, 20), pid = str(b?.razorpay_payment_id, 60), sig = str(b?.razorpay_signature, 128), token = str(b?.token, 64);
  const [c] = await sql<any[]>`select id, booking_no, status, fee_paise, razorpay_order_id, access_token_hash from consultations where booking_no = ${no}`;
  if (!c || c.access_token_hash !== sha256(token)) return fail('Booking not found.', 404);
  const next = `/consult/booking/${c.booking_no}?t=${encodeURIComponent(token)}`;
  if (c.status === 'confirmed') return json({ ok: true, redirect: next });
  if (!verifyCheckoutSignature(c.razorpay_order_id, pid, sig)) return fail('We could not confirm this payment.');
  const p = await fetchPayment(pid);
  if (p.order_id !== c.razorpay_order_id || p.amount !== c.fee_paise) return fail('Payment details did not match.');
  if (p.status === 'captured') await confirmConsult(sql, c, p);
  return json({ ok: true, redirect: next });
};
