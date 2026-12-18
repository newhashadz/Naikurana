import type { APIRoute } from 'astro';
import { getSettings } from '../../lib/settings';
import { siteUrl } from '../../lib/env';

// RFC 9116 security contact. Uses the site email from Admin > Settings.
export const GET: APIRoute = async () => {
  const st: any = await getSettings();
  const email = st?.site?.email || 'care@naikurana.com';
  const expires = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10) + 'T00:00:00.000Z';
  const body = `Contact: mailto:${email}\nExpires: ${expires}\nPreferred-Languages: en, ml\nCanonical: ${siteUrl()}/.well-known/security.txt\n`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
};
