import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, fail, body, str, isPhone, isEmail } from '../../../lib/http';
import { rateLimit, clientIp } from '../../../lib/ratelimit';
import { normPhone } from '../../../lib/util';
import { freePeriods, periodsOf } from '../../../lib/consult';
import { getSettings } from '../../../lib/settings';
import { createRazorpayOrder, newToken, sha256 } from '../../../lib/razorpay';
import { razorpayKeys } from '../../../lib/env';

export const POST: APIRoute = async ({ request }) => {
  const sql = db(); const keys = (() => { try { return razorpayKeys(); } catch { return null; } })();
  if (!sql || !keys) return fail('Online booking is not switched on yet. Please book on WhatsApp.', 503);
  if (!(await rateLimit('consult:' + clientIp(request), 6, 600))) return fail('Too many tries. Please wait a few minutes.', 429);
  const s = await getSettings();
  const b = await body(request, 4096);
  const name = str(b?.name, 80), phone = str(b?.phone, 20), email = str(b?.email, 120), topic = str(b?.topic, 600), mode = str(b?.mode, 10), day = str(b?.day, 10), period = str(b?.period, 12);
  if (name.length < 2) return fail('Please enter your name.');
  if (!isPhone(phone)) return fail('Please enter a valid mobile number.');
  if (email && !isEmail(email)) return fail('Please check your email.');
  if (topic.length < 3) return fail('Please tell the doctor briefly what you want to ask.');
  if (!['phone', 'whatsapp', 'video'].includes(mode)) return fail('Please choose how the doctor should call.');
  if (b?.consent !== true) return fail('Please tick the box to continue.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !['morning', 'afternoon', 'evening'].includes(period)) return fail('Please choose a day and morning, afternoon or evening.');
  const days = await freePeriods(sql, s.consult.days_ahead, s.consult.min_notice_hours, periodsOf(s.consult as any));
  const pick = (days.get(day) || []).find((x) => x.key === period);
  if (!pick) return fail('That part of the day just filled up. Please choose another.', 409);
  const token = newToken();
  let row: { id: string; booking_no: string };
  try {
    [row] = await sql<any[]>`insert into consultations (booking_no, doctor_id, slot_start, period, mode, name, phone, email, topic, status, fee_paise, access_token_hash)
      values ('DC' || nextval('consult_no_seq'), ${pick.doctor_id}, ${pick.start}, ${pick.key}, ${mode}, ${name}, ${normPhone(phone)}, ${email || null}, ${topic}, 'pending_payment', ${s.consult.fee_paise}, ${sha256(token)}) returning id, booking_no`;
  } catch { return fail('That part of the day just filled up. Please try again or choose another.', 409); }
  const r = await createRazorpayOrder(s.consult.fee_paise, row.booking_no, { booking_no: row.booking_no, kind: 'consult' });
  await sql`update consultations set razorpay_order_id = ${r.id} where id = ${row.id}`;
  return json({ ok: true, booking_no: row.booking_no, rzp_order_id: r.id, amount: s.consult.fee_paise, key: keys.keyId, token, prefill: { name, email, contact: normPhone(phone) } });
};
