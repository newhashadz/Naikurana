import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, fail, body, str } from '../../../lib/http';
import { rateLimit, clientIp } from '../../../lib/ratelimit';
import { normPhone, fmtDateTime } from '../../../lib/util';
import { STATUS_LABEL } from '../../../lib/orders';

// Order tracking by order number + phone. Returns status only, no address or personal data.
export const POST: APIRoute = async ({ request }) => {
  if (!(await rateLimit('track:' + clientIp(request), 10, 600))) return fail('Too many tries. Please wait a few minutes.', 429);
  const b = await body(request, 1024);
  const no = str(b?.order_no, 20).toUpperCase().replace(/^#/, ''), phone = normPhone(str(b?.phone, 20));
  const sql = db();
  if (!sql) return fail('Tracking is unavailable right now. Please WhatsApp us.', 503);
  const [o] = await sql<any[]>`select id, order_no, status, courier, tracking_no, created_at, shipped_at, delivered_at from orders where order_no = ${no.startsWith('NK') ? no : 'NK' + no} and contact_phone = ${phone}`;
  if (!o) return fail('We could not find that order. Check the order number and the phone number you used.', 404);
  const hist = await sql<any[]>`select to_status, at from order_status_history where order_id = ${o.id} order by at`;
  const steps = hist.map((h) => `${STATUS_LABEL[h.to_status] || h.to_status} · ${fmtDateTime(h.at)}`);
  const msg = `Order ${o.order_no}: ${STATUS_LABEL[o.status] || o.status}.` + (o.tracking_no ? ` Courier ${o.courier || ''} tracking number ${o.tracking_no}.` : '') + (steps.length ? ' History: ' + steps.join('; ') + '.' : '');
  return json({ ok: true, message: msg });
};
