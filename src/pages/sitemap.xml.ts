import type { APIRoute } from 'astro';
import { siteUrl } from '../lib/env';
import { xmlHeaders } from '../lib/sitemap';
export const GET: APIRoute = async () => {
  const base = siteUrl(); const now = new Date().toISOString();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<sitemap><loc>${base}/sitemap-pages.xml</loc><lastmod>${now}</lastmod></sitemap>\n<sitemap><loc>${base}/sitemap-articles.xml</loc><lastmod>${now}</lastmod></sitemap>\n</sitemapindex>`;
  return new Response(xml, { headers: xmlHeaders() });
};
