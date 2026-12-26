export const INDIAN_STATES = [
  'Kerala', 'Karnataka', 'Tamil Nadu', 'Andhra Pradesh', 'Telangana', 'Maharashtra', 'Goa', 'Gujarat', 'Delhi', 'Uttar Pradesh', 'West Bengal', 'Rajasthan',
  'Madhya Pradesh', 'Punjab', 'Haryana', 'Bihar', 'Odisha', 'Assam', 'Jharkhand', 'Chhattisgarh', 'Uttarakhand', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Puducherry', 'Chandigarh', 'Tripura', 'Meghalaya', 'Manipur', 'Mizoram', 'Nagaland', 'Arunachal Pradesh', 'Sikkim', 'Ladakh',
  'Andaman and Nicobar Islands', 'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep',
] as const;
// Kerala PIN codes start with 67, 68 or 69 (Lakshadweep and Mahe share the prefixes).
const KERALA_PIN = /^6[789]\d{4}$/;
const SHARES = ['Kerala', 'Lakshadweep', 'Puducherry'];

export type ShippingQuote = { ok: true; zone: 'kerala' | 'india'; paise: number } | { ok: false; error: string };
export function shippingFor(state: string, pincode: string, rates: { kerala_paise: number; india_paise: number; free_over_paise?: number }, subtotal = 0): ShippingQuote {
  if (!(INDIAN_STATES as readonly string[]).includes(state)) return { ok: false, error: 'Please choose your state.' };
  const pin = String(pincode || '').trim();
  const free = rates.free_over_paise && subtotal >= rates.free_over_paise;
  if (state === 'Kerala') {
    if (pin && !KERALA_PIN.test(pin)) return { ok: false, error: "That PIN code isn't in Kerala. Please check the state or PIN code." };
    return { ok: true, zone: 'kerala', paise: free ? 0 : rates.kerala_paise };
  }
  if (KERALA_PIN.test(pin) && !SHARES.includes(state)) return { ok: false, error: 'That PIN code is in Kerala. Please choose Kerala as the state.' };
  return { ok: true, zone: 'india', paise: free ? 0 : rates.india_paise };
}

/** One sentence for the current rates, e.g. "Free delivery in Kerala, ₹100 for the rest of India." */
export const deliveryLine = (r: { kerala_paise: number; india_paise: number }) =>
  `${r.kerala_paise ? `Delivery ₹${r.kerala_paise / 100}` : 'Free delivery'} in Kerala, ${r.india_paise ? `₹${r.india_paise / 100}` : 'free'} for the rest of India.`;
