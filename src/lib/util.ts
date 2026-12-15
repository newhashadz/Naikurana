export const rupees = (paise: number) =>
  '₹' + (paise / 100).toLocaleString('en-IN', { minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2 });

export const escapeHtml = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function waLink(number: string, code: string) {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi NKR-${code}`)}`;
}

/** Resolves editor link shorthands: wa:CODE → WhatsApp, social:youtube → social URL, everything else as-is (only safe schemes). */
export function resolveHref(url: string | undefined, ctx: { whatsapp: string; social?: Record<string, { url?: string }> }) {
  if (!url) return '#';
  if (url.startsWith('wa:')) return waLink(ctx.whatsapp, url.slice(3) || 'WEB');
  if (url.startsWith('social:')) return ctx.social?.[url.slice(7)]?.url || '/contact';
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(url)) return url;
  return '#';
}
export const isExternal = (href: string) => /^https?:/i.test(href);

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

export const fmtDate = (d: Date | string | null | undefined, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  d ? new Date(d).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', ...opts }) : '';
export const fmtDateTime = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';

export const normPhone = (p: string) => {
  const d = p.replace(/[^\d+]/g, '');
  if (/^[6-9]\d{9}$/.test(d)) return '+91' + d;
  if (/^91[6-9]\d{9}$/.test(d)) return '+' + d;
  return d.startsWith('+') ? d : '+' + d;
};
export const maskPhone = (p: string) => (p && p.length > 6 ? p.slice(0, 4) + '•••••' + p.slice(-3) : p);
export const clamp = (s: unknown, n: number) => String(s ?? '').trim().slice(0, n);
