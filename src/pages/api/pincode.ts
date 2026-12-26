import type { APIRoute } from 'astro';
import { json, fail, body, str, isPin } from '../../lib/http';
import { getSettings } from '../../lib/settings';

// Delivery estimate by PIN code: Kerala PINs start with 67, 68 or 69.
export const POST: APIRoute = async ({ request }) => {
  const b = await body(request, 1024);
  const pin = str(b?.pin, 6);
  if (!isPin(pin)) return fail('Please enter a 6-digit PIN code.');
  const s = await getSettings();
  const kerala = /^6[789]/.test(pin);
  const fee = (kerala ? s.shipping.kerala_paise : s.shipping.india_paise) / 100;
  return json({ ok: true, message: `We deliver to ${pin}. ${fee ? `Delivery ₹${fee}` : 'Free delivery'}, usually in ${kerala ? '2 to 4' : s.shipping.delivery_days.replace(' working days', '')} working days after dispatch.` });
};
