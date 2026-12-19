// Clean the analytics settings. Admins often paste a whole <meta> tag or <script> snippet,
// so we pull out just the ID/code and reject anything that does not match the expected shape.
const content = (v: string) => (/content\s*=\s*["']([^"']+)["']/i.exec(v)?.[1] ?? v).trim();

export function trackingIds(a: Record<string, any>) {
  const raw = (k: string) => String(a?.[k] ?? '').trim();
  const pick = (k: string, re: RegExp, from = raw(k)) => re.exec(from)?.[1] ?? '';
  const code = (k: string) => { const c = content(raw(k)); return /^[A-Za-z0-9_\-]{6,120}$/.test(c) ? c : ''; };
  const clarityRaw = raw('clarity_id');
  return {
    ga4: pick('ga4_id', /\b(G-[A-Z0-9]{4,20})\b/i).toUpperCase(),
    gtm: pick('gtm_id', /\b(GTM-[A-Z0-9]{4,12})\b/i).toUpperCase(),
    // Snippet form: ...clarity.ms/tag/"+i ... (window, document, "clarity", "script", "abc123xyz0")
    clarity: (/"script"\s*,\s*"([a-z0-9]{6,20})"/i.exec(clarityRaw)?.[1] ?? /^([a-z0-9]{6,20})$/i.exec(clarityRaw)?.[1] ?? '').toLowerCase(),
    pixel: pick('meta_pixel_id', /fbq\(\s*['"]init['"]\s*,\s*['"](\d{10,20})/) || pick('meta_pixel_id', /\b(\d{10,20})\b/),
    gsc: code('gsc_verification'),
    bing: code('bing_verification'),
    fb: code('facebook_domain_verification'),
    pin: code('pinterest_verification'),
  };
}
