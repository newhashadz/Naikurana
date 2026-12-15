import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { verifyWebhookSignature } from '../../../lib/razorpay';
import { markPaid, markFailed, upsertPayment } from '../../../lib/orders';
import { confirmConsult } from '../../../lib/consult';

// Razorpay webhook: raw-body HMAC check, de-duplicated by event id, idempotent handlers.
// Subscribe to: payment.captured, payment.failed, order.paid, refund.processed, refund.failed, payment.dispute.created
export const POST: APIRoute = async ({ request }) => {
  const sql = db();
  if (!sql) return new Response('no db', { status: 503 });
  const raw = await request.text();
  if (raw.length > 200_000 || !verifyWebhookSignature(raw, request.headers.get('x-razorpay-signature'))) return new Response('bad signature', { status: 400 });
  const evt = JSON.parse(raw);
  const eventId = request.headers.get('x-razorpay-event-id') || `${evt.event}:${evt.payload?.payment?.entity?.id || evt.payload?.refund?.entity?.id || evt.created_at}`;
  const ins = await sql`insert into webhook_events (provider, event_id, event_type, payload) values ('razorpay', ${eventId}, ${evt.event}, ${sql.json(evt)})
    on conflict (provider, event_id) do update set attempts = webhook_events.attempts + 1 returning processed_at`;
  if (ins[0]?.processed_at) return new Response('duplicate', { status: 200 });
  try {
    const pay = evt.payload?.payment?.entity;
    if (pay && ['payment.captured', 'order.paid', 'payment.failed', 'payment.authorized'].includes(evt.event)) {
      const [o] = await sql<any[]>`select id, status, total_paise from orders where razorpay_order_id = ${pay.order_id}`;
      if (o) {
        await upsertPayment(sql, { orderId: o.id }, pay);
        if (pay.status === 'captured' && pay.amount === o.total_paise) await markPaid(sql, o, pay, 'webhook');
        else if (evt.event === 'payment.failed') await markFailed(sql, o, 'webhook', pay.error_description || 'failed');
      } else {
        const [c] = await sql<any[]>`select id, status, fee_paise from consultations where razorpay_order_id = ${pay.order_id}`;
        if (c && pay.status === 'captured' && pay.amount === c.fee_paise) await confirmConsult(sql, c, pay);
        else if (c && evt.event === 'payment.failed') await sql`update consultations set status = 'payment_failed' where id = ${c.id} and status = 'pending_payment'`;
      }
    }
    const rf = evt.payload?.refund?.entity;
    if (rf && evt.event.startsWith('refund.')) await sql`update refunds set status = ${rf.status} where provider_refund_id = ${rf.id}`;
    if (evt.event === 'payment.dispute.created' && pay) {
      const [o] = await sql<any[]>`select id, status from orders where razorpay_order_id = ${pay.order_id}`;
      if (o) await sql`update orders set status = 'disputed', updated_at = now() where id = ${o.id}`;
    }
    await sql`update webhook_events set processed_at = now(), last_error = null where provider = 'razorpay' and event_id = ${eventId}`;
    return new Response('ok', { status: 200 });
  } catch (e) {
    await sql`update webhook_events set last_error = ${(e as Error).message.slice(0, 500)} where provider = 'razorpay' and event_id = ${eventId}`;
    return new Response('retry', { status: 500 });
  }
};
