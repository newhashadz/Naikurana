import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { json, fail, body, str, isPhone, isEmail } from '../../lib/http';
import { rateLimit, clientIp } from '../../lib/ratelimit';
import { normPhone } from '../../lib/util';

export const POST: APIRoute = async ({ request }) => {
  const b = await body(request, 8192);
  if (!b) return fail('Please fill in the form.');
  if (str(b.website)) return json({ ok: true, message: 'Thank you. We will reply soon.' });
  if (!(await rateLimit('contact:' + clientIp(request), 5, 600))) return fail('Too many messages. Please wait a few minutes or WhatsApp us.', 429);
  const name = str(b.name, 80), phone = str(b.phone, 20), email = str(b.email, 120), message = str(b.message, 2000);
  if (name.length < 2) return fail('Please enter your name.');
  if (!isPhone(phone)) return fail('Please enter a valid phone number.');
  if (email && !isEmail(email)) return fail('Please check your email address.');
  if (message.length < 5) return fail('Please write a short message.');
  if (!b.consent) return fail('Please tick the consent box.');
  if ((message.match(/https?:\/\//g) || []).length > 2) return fail('Please remove the links and try again.');
  const sql = db();
  if (!sql) return fail('We could not send this right now. Please WhatsApp us.', 503);
  await sql`insert into leads (kind, name, phone, email, topic, message, page) values ('contact', ${name}, ${normPhone(phone)}, ${email || null}, ${str(b.topic, 60)}, ${message}, ${str(b.path, 200) || null})`;
  return json({ ok: true, message: `Thank you, ${name.split(' ')[0]}. We usually reply within one working day.` });
};
