import type { Sql } from './db';
import type { RzpPayment } from './razorpay';
import { purge } from './cache';

export const ORDER_FLOW: Record<string, string[]> = {
  pending_payment: ['payment_processing', 'paid', 'payment_failed', 'cancelled'],
  payment_processing: ['paid', 'payment_failed'],
  payment_failed: ['paid', 'pending_payment'],
  paid: ['packed', 'cancelled', 'refunded', 'partially_refunded', 'disputed'],
  packed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: ['refunded', 'partially_refunded'],
  partially_refunded: ['refunded'],
  cancelled: ['refunded'],
  refunded: [], disputed: ['paid', 'refunded'],
};
export const STATUS_LABEL: Record<string, string> = {
  pending_payment: 'Awaiting payment', payment_processing: 'Payment processing', paid: 'Paid · to pack', payment_failed: 'Payment failed', packed: 'Packed',
  shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', refunded: 'Refunded', partially_refunded: 'Partly refunded', disputed: 'Disputed',
};

export async function recordStatus(sql: Sql, orderId: string, from: string | null, to: string, actor: string, note?: string) {
  await sql`insert into order_status_history (order_id, from_status, to_status, actor, note) values (${orderId}, ${from}, ${to}, ${actor}, ${note ?? null})`;
}

export async function upsertPayment(sql: Sql, ids: { orderId?: string; consultationId?: string }, p: RzpPayment) {
  await sql`insert into payments (order_id, consultation_id, provider_payment_id, amount_paise, status, method, fee_paise, tax_paise, error)
    values (${ids.orderId ?? null}, ${ids.consultationId ?? null}, ${p.id}, ${p.amount}, ${p.status}, ${p.method ?? null}, ${p.fee ?? null}, ${p.tax ?? null}, ${p.error_description ?? null})
    on conflict (provider_payment_id) do update set status = excluded.status, fee_paise = coalesce(excluded.fee_paise, payments.fee_paise),
      tax_paise = coalesce(excluded.tax_paise, payments.tax_paise), error = excluded.error, updated_at = now()`;
}

/** Marks an order paid exactly once (status guard in the UPDATE), then commits stock and coupon use. */
export async function markPaid(sql: Sql, order: { id: string; status: string }, p: RzpPayment, actor: string) {
  const done = await sql.begin(async (tx) => {
    const upd = await tx`update orders set status = 'paid', paid_at = now(), updated_at = now()
      where id = ${order.id} and status in ('pending_payment','payment_processing','payment_failed') returning id, coupon_code, contact_phone, discount_paise`;
    if (!upd.length) return false;
    await tx`insert into order_status_history (order_id, from_status, to_status, actor, note) values (${order.id}, ${order.status}, 'paid', ${actor}, ${p.id})`;
    const items = await tx<{ variant_id: string; qty: number }[]>`select variant_id, qty from order_items where order_id = ${order.id}`;
    for (const it of items) {
      await tx`update product_variants set stock = stock - ${it.qty}, updated_at = now() where id = ${it.variant_id}`;
      await tx`insert into stock_moves (variant_id, delta, reason, order_id, by_label) values (${it.variant_id}, ${-it.qty}, 'sale', ${order.id}, ${actor})`;
    }
    const o = upd[0];
    if (o.coupon_code) {
      const [c] = await tx<{ id: string }[]>`update coupons set used_count = used_count + 1 where code = ${o.coupon_code} returning id`;
      if (c) await tx`insert into coupon_redemptions (coupon_id, order_id, phone, amount_paise) values (${c.id}, ${order.id}, ${o.contact_phone}, ${o.discount_paise}) on conflict do nothing`;
    }
    return true;
  });
  if (!done) {
    // already paid: a second captured payment on a paid order is flagged for staff
    const [cur] = await sql<{ status: string }[]>`select status from orders where id = ${order.id}`;
    if (cur?.status === 'paid') {
      const [{ n }] = await sql<{ n: number }[]>`select count(*)::int n from payments where order_id = ${order.id} and status = 'captured'`;
      if (n > 1) await sql`insert into audit_logs (actor_label, action, entity, entity_id, after) values (${actor}, 'duplicate_payment', 'order', ${order.id}, ${sql.json({ payment: p.id })})`;
    }
  } else {
    purge(['product']).catch(() => {}); // stock line on the product page
  }
  return done;
}

export async function markFailed(sql: Sql, order: { id: string; status: string }, actor: string, note?: string) {
  const upd = await sql`update orders set status = 'payment_failed', updated_at = now() where id = ${order.id} and status in ('pending_payment','payment_processing') returning id`;
  if (upd.length) await recordStatus(sql, order.id, order.status, 'payment_failed', actor, note);
}
