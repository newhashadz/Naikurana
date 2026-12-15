import type { APIRoute } from 'astro';
import { articleEntries, urlset, xmlHeaders } from '../lib/sitemap';
export const GET: APIRoute = async () => new Response(urlset(await articleEntries()), { headers: xmlHeaders('articles') });
