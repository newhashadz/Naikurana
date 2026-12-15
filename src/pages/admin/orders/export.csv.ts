import type { APIRoute } from 'astro';
import { can } from '../../../lib/auth';
import { requireDb } from '../../../lib/db';
import { audit } from '../../../lib/audit';
// CSV export for accounts / courier booking. Needs the "export" permission; every export is logged.
export const GET: APIRoute = async ({ locals, url }) => {
  const s = locals.staff; if (!s || !can(s.user.role, 'export')) return new Response('Not allowed', { status: 403 });
  const sql = requireDb(); const st = url.searchParams.get('status') || '';
  const rows = await sql<any[]>`select o.order_no, o.created_at, o.paid_at, o.status, o.contact_name, o.contact_phone, o.contact_email, o.ship_line1, o.ship_line2, o.ship_city, o.ship_state, o.ship_pincode, o.gstin,
    o.subtotal_paise, o.discount_paise, o.coupon_code, o.shipping_paise, o.total_paise, o.courier, o.tracking_no, string_agg(i.sku || ' x' || i.qty, '; ') items
    from orders o left join order_items i on i.order_id = o.id where ${st ? sql`o.status = ${st}` : sql`true`} group by o.id order by o.created_at desc limit 5000`;
  const cell = (v: unknown) => { let t = v instanceof Date ? v.toISOString() : String(v ?? ''); if (/^[=+\-@]/.test(t)) t = "'" + t; return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
  const head = Object.keys(rows[0] || { order_no: '' });
  const csv = [head.join(','), ...rows.map((r) => head.map((h) => cell(h.endsWith('_paise') ? (r[h] ?? 0) / 100 : r[h])).join(','))].join('\n');
  await audit({ id: s.user.id, label: s.user.email }, 'export_orders', 'order', null, undefined, { status: st, rows: rows.length });
  return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="naikurana-orders-${new Date().toISOString().slice(0, 10)}.csv"`, 'cache-control': 'no-store' } });
};
