import type { APIRoute } from 'astro';
import { pageEntries, urlset, xmlHeaders } from '../lib/sitemap';
export const GET: APIRoute = async () => new Response(urlset(await pageEntries()), { headers: xmlHeaders() });
