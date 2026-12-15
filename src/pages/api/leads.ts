import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { json, fail, body, str, isPhone } from '../../lib/http';
import { rateLimit, clientIp } from '../../lib/ratelimit';
import { normPhone } from '../../lib/util';

const KINDS = new Set(['lead_magnet', 'popup', 'international', 'notify_stock']);
export const POST: APIRoute = async ({ request }) => {
  const b = await body(request, 4096);
  if (!b) return fail('Please try again.');
  if (str(b.website)) return json({ ok: true, message: 'Thank you.' }); // honeypot
  if (!(await rateLimit('lead:' + clientIp(request), 8, 600))) return fail('Too many tries. Please wait a few minutes.', 429);
  const kind = KINDS.has(str(b.kind, 20)) ? str(b.kind, 20) : 'lead_magnet';
  const phone = str(b.phone, 20);
  if (!isPhone(phone)) return fail('Please enter a valid WhatsApp number with 10 digits.');
  if (!b.consent) return fail('Please tick the box so we can send it.');
  const sql = db();
  if (!sql) return fail('We could not save this right now. Please message us on WhatsApp.', 503);
  await sql`insert into leads (kind, name, phone, email, topic, page, code, consent_marketing, source)
    values (${kind}, ${str(b.name, 80) || null}, ${normPhone(phone)}, ${str(b.email, 120) || null}, ${str(b.topic, 80) || null}, ${str(b.path, 200) || null}, ${str(b.nudge_id, 40) || null}, true, ${str(b.src, 60) || null})`;
  return json({ ok: true, message: kind === 'lead_magnet' || kind === 'popup' ? 'Thank you. We will send the guide on WhatsApp shortly.' : 'Thank you. We will be in touch soon.' });
};
