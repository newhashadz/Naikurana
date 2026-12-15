// Razorpay Standard Checkout (Doc 11 golden rules): prices from the DB only, order ids stored server-side,
// HMAC signatures verified with timing-safe compares, payments fetched from Razorpay before marking paid.
import crypto from 'node:crypto';
import { env, razorpayKeys, razorpayMock } from './env';

const API = 'https://api.razorpay.com/v1';
function auth() {
  const k = razorpayKeys();
  if (!k) throw new Error('Razorpay keys are not configured');
  return { k, header: 'Basic ' + Buffer.from(`${k.keyId}:${k.keySecret}`).toString('base64') };
}
export interface RzpOrder { id: string; amount: number; currency: string; receipt: string; status: string }
export interface RzpPayment {
  id: string; order_id: string; amount: number; currency: string; status: 'created' | 'authorized' | 'captured' | 'refunded' | 'failed';
  method?: string; fee?: number; tax?: number; error_code?: string | null; error_description?: string | null;
}
// Mock (local tests only): orders are 'order_mock_<random>', payments 'pay_mock_<orderId>_<amount>'.
function mock<T>(path: string, init: RequestInit): T {
  const rnd = crypto.randomBytes(6).toString('hex');
  if (path === '/orders') { const b = JSON.parse(String(init.body)); return { id: `order_mock${rnd}`, amount: b.amount, currency: 'INR', receipt: b.receipt, status: 'created' } as T; }
  const pm = path.match(/^\/payments\/pay_mock_(order_mock[a-f0-9]+)_(\d+)$/);
  if (pm) return { id: decodeURIComponent(path.split('/')[2]), order_id: pm[1], amount: +pm[2], currency: 'INR', status: 'captured', method: 'upi', fee: Math.round(+pm[2] * 0.02), tax: 0 } as T;
  if (path.endsWith('/refund')) return { id: 'rfnd_mock' + rnd, status: 'processed', amount: JSON.parse(String(init.body)).amount } as T;
  if (path === '/payment_links') return { id: 'plink_mock' + rnd, short_url: 'https://rzp.io/mock' } as T;
  throw new Error('mock: unsupported ' + path);
}
async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (razorpayMock()) return mock<T>(path, init);
  const { header } = auth();
  const res = await fetch(API + path, { ...init, headers: { Authorization: header, 'Content-Type': 'application/json', ...(init.headers || {}) } });
  if (!res.ok) throw new Error(`Razorpay ${path} failed: ${res.status} ${(await res.text()).slice(0, 300)}`);
  return res.json() as Promise<T>;
}
export const createRazorpayOrder = (amountPaise: number, receipt: string, notes: Record<string, string>) =>
  call<RzpOrder>('/orders', { method: 'POST', body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt, notes }) });
export const fetchPayment = (id: string) => call<RzpPayment>(`/payments/${encodeURIComponent(id)}`);
export const refundPayment = (paymentId: string, amountPaise: number, notes: Record<string, string>) =>
  call<{ id: string; status: string; amount: number }>(`/payments/${encodeURIComponent(paymentId)}/refund`, { method: 'POST', body: JSON.stringify({ amount: amountPaise, speed: 'normal', notes }) });
export const createPaymentLink = (amountPaise: number, ref: string, customer: { name: string; contact: string; email?: string }, description: string) =>
  call<{ id: string; short_url: string }>('/payment_links', { method: 'POST', body: JSON.stringify({ amount: amountPaise, currency: 'INR', reference_id: ref, description, customer, notify: { sms: true, email: !!customer.email }, reminder_enable: true }) });

const safeEq = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && crypto.timingSafeEqual(x, y); };
/** Checkout handler signature: HMAC_SHA256(order_id|payment_id, key_secret) using OUR stored order id. */
export function verifyCheckoutSignature(storedOrderId: string, paymentId: string, signature: string) {
  const { k } = auth();
  return safeEq(crypto.createHmac('sha256', k.keySecret).update(`${storedOrderId}|${paymentId}`).digest('hex'), String(signature));
}
/** Webhook signature: HMAC_SHA256(raw body, webhook secret). */
export function verifyWebhookSignature(raw: string, sig: string | null) {
  const secret = env('RAZORPAY_WEBHOOK_SECRET') || (razorpayMock() ? 'mock_webhook_secret' : undefined);
  if (!secret || !sig) return false;
  return safeEq(crypto.createHmac('sha256', secret).update(raw).digest('hex'), sig);
}
export const newToken = () => crypto.randomBytes(24).toString('base64url');
export const sha256 = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
