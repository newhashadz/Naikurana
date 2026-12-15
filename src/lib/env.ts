// Environment access. Works in Astro (import.meta.env) and on Netlify Functions (process.env).
export function env(name: string): string | undefined {
  const v = (typeof process !== 'undefined' ? process.env[name] : undefined) ?? ((import.meta as { env?: Record<string, string | undefined> }).env ?? {})[name];
  return v === '' ? undefined : v;
}
// Netlify sets CONTEXT=production on the live site; on other hosts set NK_ENV=production. (NODE_ENV is inlined at build time, so it is not used.)
export const isProd = () => env('CONTEXT') === 'production' || env('NK_ENV') === 'production';
export const siteUrl = () => (env('SITE_URL') || env('URL') || 'http://localhost:4321').replace(/\/$/, '');
export const databaseUrl = () => env('DATABASE_URL') || env('NETLIFY_DATABASE_URL');
/** Local test mode: simulates Razorpay so the full checkout can be tested without keys. Never active in production. */
export const razorpayMock = () => env('RAZORPAY_MOCK') === '1' && !isProd();
export function razorpayKeys() {
  if (razorpayMock()) return { keyId: 'rzp_test_mock', keySecret: 'mock_secret_for_local_tests' };
  const keyId = env('RAZORPAY_KEY_ID'), keySecret = env('RAZORPAY_KEY_SECRET');
  if (!keyId || !keySecret) return null;
  if (isProd() && env('RAZORPAY_MODE') === 'live' && !keyId.startsWith('rzp_live_')) throw new Error('RAZORPAY_MODE=live needs rzp_live_ keys');
  return { keyId, keySecret };
}
