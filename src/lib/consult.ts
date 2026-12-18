// Doctor consultation booking (Doc 54): ₹100 paid call, fee credited back as a one-time coupon.
import type { Sql } from './db';
import crypto from 'node:crypto';
import { upsertPayment } from './orders';
import type { RzpPayment } from './razorpay';

const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const IST = 330; // minutes
export interface Slot { start: string; label: string; doctor_id: string }

/** Free slots for the next N days in IST, across active doctors. */
export async function freeSlots(sql: Sql, daysAhead = 14, minNoticeHours = 3) {
  await sql`update consultations set status = 'cancelled' where status = 'pending_payment' and created_at < now() - interval '20 minutes'`;
  const docs = await sql<{ id: string; weekly_hours: Record<string, [string, string][]>; slot_minutes: number }[]>`select id, weekly_hours, slot_minutes from doctors where active order by sort`;
  const taken = await sql<{ doctor_id: string; slot_start: Date }[]>`select doctor_id, slot_start from consultations where status in ('pending_payment','confirmed') and slot_start > now()`;
  const busy = new Set(taken.map((t) => `${t.doctor_id}|${t.slot_start.toISOString()}`));
  const earliest = Date.now() + minNoticeHours * 3600_000;
  const byDay = new Map<string, Slot[]>();
  const nowIst = new Date(Date.now() + IST * 60_000);
  for (let d = 0; d < daysAhead; d++) {
    const day = new Date(Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth(), nowIst.getUTCDate() + d));
    const key = day.toISOString().slice(0, 10);
    const seen = new Set<number>();
    const list: Slot[] = [];
    for (const doc of docs) {
      for (const [from, to] of doc.weekly_hours?.[DAYS[day.getUTCDay()]] || []) {
        const [fh, fm] = from.split(':').map(Number), [th, tm] = to.split(':').map(Number);
        for (let m = fh * 60 + fm; m + doc.slot_minutes <= th * 60 + tm; m += doc.slot_minutes) {
          const utc = day.getTime() + (m - IST) * 60_000;
          if (utc < earliest || seen.has(utc) || busy.has(`${doc.id}|${new Date(utc).toISOString()}`)) continue;
          seen.add(utc);
          list.push({ start: new Date(utc).toISOString(), label: `${String(Math.floor(m / 60) % 12 || 12)}:${String(m % 60).padStart(2, '0')} ${m >= 720 ? 'pm' : 'am'}`, doctor_id: doc.id });
        }
      }
    }
    if (list.length) byDay.set(key, list.sort((a, b) => a.start.localeCompare(b.start)));
  }
  return byDay;
}

// ───── Morning / Afternoon / Evening ─────
// Customers pick a day and a part of the day. Behind the scenes the booking takes the first free call slot of an
// available doctor in that part of the day, so two people never get the same doctor at the same time.
export type PeriodKey = 'morning' | 'afternoon' | 'evening';
export interface PeriodDef { key: PeriodKey; label: string; from: string; to: string }
export const DEFAULT_PERIODS: PeriodDef[] = [
  { key: 'morning', label: 'Morning', from: '09:00', to: '12:00' },
  { key: 'afternoon', label: 'Afternoon', from: '12:00', to: '16:00' },
  { key: 'evening', label: 'Evening', from: '16:00', to: '21:00' },
];
export interface PeriodSlot { key: PeriodKey; label: string; range: string; start: string; doctor_id: string; left: number }
const toMin = (hm: string) => { const [h, m] = hm.split(':').map(Number); return h * 60 + (m || 0); };
const hm12 = (hm: string) => { const m = toMin(hm); return `${Math.floor(m / 60) % 12 || 12}${m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''} ${m >= 720 ? 'pm' : 'am'}`; };
export const periodRange = (p: PeriodDef) => `${hm12(p.from)} – ${hm12(p.to)}`;
export const periodsOf = (st: { periods?: PeriodDef[] }) => (Array.isArray(st.periods) && st.periods.length ? st.periods : DEFAULT_PERIODS);
/** IST minutes after midnight for a UTC instant. */
const istMinutes = (iso: string) => { const d = new Date(new Date(iso).getTime() + IST * 60_000); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
export const periodOf = (iso: string | Date, periods: PeriodDef[] = DEFAULT_PERIODS) => {
  const m = istMinutes(new Date(iso).toISOString());
  return periods.find((p) => m >= toMin(p.from) && m < toMin(p.to)) || null;
};

/** For each day: which parts of the day still have a free call, with the slot that will be used. */
export async function freePeriods(sql: Sql, daysAhead = 14, minNoticeHours = 3, periods: PeriodDef[] = DEFAULT_PERIODS) {
  const days = await freeSlots(sql, daysAhead, minNoticeHours);
  const out = new Map<string, PeriodSlot[]>();
  for (const [day, slots] of days) {
    const list: PeriodSlot[] = [];
    for (const p of periods) {
      const inP = slots.filter((x) => { const m = istMinutes(x.start); return m >= toMin(p.from) && m < toMin(p.to); });
      if (inP.length) list.push({ key: p.key, label: p.label, range: periodRange(p), start: inP[0].start, doctor_id: inP[0].doctor_id, left: inP.length });
    }
    if (list.length) out.set(day, list);
  }
  return out;
}

export async function confirmConsult(sql: Sql, c: { id: string; status: string; fee_paise: number }, p: RzpPayment) {
  await upsertPayment(sql, { consultationId: c.id }, p);
  const code = 'DOC' + crypto.randomBytes(3).toString('hex').toUpperCase();
  const upd = await sql`update consultations set status = 'confirmed', credit_coupon = ${code} where id = ${c.id} and status in ('pending_payment','payment_failed') returning phone`;
  if (!upd.length) return false;
  await sql`insert into coupons (code, description, kind, value, min_order_paise, usage_limit, per_phone_limit, active)
    values (${code}, 'Doctor call fee credit', 'fixed', ${c.fee_paise}, 0, 1, 1, true)`;
  return true;
}
