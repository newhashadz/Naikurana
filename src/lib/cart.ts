import { str } from './http';
/** Normalises a cart from the browser: known SKU pattern only, 1–10 each, max 10 lines. */
export function parseItems(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  const map = new Map<string, number>();
  for (const it of raw.slice(0, 10)) {
    const sku = str((it as any)?.sku, 10); const qty = Math.floor(+(it as any)?.qty || 0);
    if (/^NKR-\d{3}$/.test(sku) && qty > 0) map.set(sku, Math.min(10, (map.get(sku) || 0) + qty));
  }
  return [...map].map(([sku, qty]) => ({ sku, qty }));
}
