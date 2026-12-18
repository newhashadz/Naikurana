// On-site SEO health checks used by Admin → SEO health (and the weekly SEO routine in the ranking plan).
import { requireDb } from './db';
import { flatten } from '../data/compliance.js';

export interface Issue { level: 'bad' | 'warn'; path: string; title: string; msg: string; edit: string }

const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
const linksIn = (t: string) => (t.match(/\]\((\/[^)\s]*)\)/g) || []).map((m) => m.slice(2, -1));

export async function seoAudit() {
  const sql = requireDb();
  const pages = await sql<any[]>`select id, slug, title, template, seo, blocks from pages where status = 'published'`;
  const arts = await sql<any[]>`select id, slug, title, excerpt, seo, body_md, target_keyword, cover_media_id, related_page, faqs, updated_at, published_at from articles where status = 'published'`;
  const media = await sql<any[]>`select id, filename, alt from media`;
  const issues: Issue[] = [];
  const titles = new Map<string, string[]>(); const descs = new Map<string, string[]>();
  const inbound = new Map<string, number>();
  const add = (i: Issue) => issues.push(i);
  for (const p of pages) {
    const path = '/' + p.slug; const edit = `/admin/pages/${p.id}`;
    const t = p.seo?.title || `${p.title} | Naikurana`; const d = p.seo?.description || '';
    titles.set(t, [...(titles.get(t) || []), path]); if (d) descs.set(d, [...(descs.get(d) || []), path]);
    if (p.seo?.robots) continue; // hidden pages (ads landing pages) are not checked
    if (t.length > 62) add({ level: 'warn', path, title: p.title, msg: `Search title is ${t.length} characters; Google shows about 60.`, edit });
    if (!d) add({ level: 'bad', path, title: p.title, msg: 'No search description. Write one (120-155 characters) that answers why someone should click.', edit });
    else if (d.length < 90 || d.length > 165) add({ level: 'warn', path, title: p.title, msg: `Search description is ${d.length} characters (best 120-155).`, edit });
    const dynamic = p.template === 'product' || (p.blocks || []).some((b: any) => ['articles', 'gallery', 'video_gallery', 'contact_form', 'contact_details', 'compare', 'reviews', 'doctors', 'batches'].includes(b.type));
    const h1 = p.template === 'product' ? 'product' : (p.blocks || []).find((b: any) => b.type === 'page_hero' || b.type === 'home_hero')?.h1;
    if (!h1) add({ level: 'bad', path, title: p.title, msg: 'No main heading (H1). Add a hero section with a heading.', edit });
    const text = flatten(p.blocks);
    const n = words(text);
    if (!dynamic && p.template !== 'legal' && p.template !== 'landing' && n < 300) add({ level: 'warn', path, title: p.title, msg: `Only ${n} words. Pages under 300 words rarely rank; add useful detail or FAQs.`, edit });
    if (!dynamic && !['legal', 'landing', 'home'].includes(p.template) && !(p.blocks || []).some((b: any) => b.type === 'faq')) add({ level: 'warn', path, title: p.title, msg: 'No FAQ section. FAQs help with Google “People also ask” and AI answers.', edit });
    const hay = `${t} ${d} ${text}`.toLowerCase();
    const missing = String(p.seo?.keyword || '').toLowerCase().split(/\s+/).filter((w) => w.length > 2 && !['for', 'and', 'the', 'with', 'how', 'buy'].includes(w) && !hay.includes(w.replace(/s$/, '')));
    if (p.seo?.keyword && missing.length) add({ level: 'warn', path, title: p.title, msg: `The main keyword “${p.seo.keyword}” is not covered by the page (missing: ${missing.join(', ')}).`, edit });
    if (!p.seo?.keyword && !['legal', 'landing'].includes(p.template)) add({ level: 'warn', path, title: p.title, msg: 'No main keyword set. Choose one so the page has a clear focus.', edit });
    for (const l of linksIn(JSON.stringify(p.blocks)).concat(((p.blocks || []).flatMap((b: any) => [b.primary?.url, b.secondary?.url, ...(b.items || []).map((i: any) => i.url)]).filter((x: any) => typeof x === 'string' && x.startsWith('/'))))) inbound.set(l.split('#')[0], (inbound.get(l.split('#')[0]) || 0) + 1);
  }
  for (const a of arts) {
    const path = '/learn/' + a.slug; const edit = `/admin/articles/${a.id}`;
    const t = a.seo?.title || a.title; const d = a.seo?.description || a.excerpt;
    titles.set(t, [...(titles.get(t) || []), path]); if (d) descs.set(d, [...(descs.get(d) || []), path]);
    const n = words(a.body_md || '');
    if (n < 600) add({ level: 'warn', path, title: a.title, msg: `Article has ${n} words. 900+ words with clear headings usually ranks better.`, edit });
    if (!a.target_keyword) add({ level: 'warn', path, title: a.title, msg: 'No main keyword set.', edit });
    if (!a.cover_media_id) add({ level: 'warn', path, title: a.title, msg: 'No cover photo (used in Google Discover and when shared).', edit });
    const links = linksIn(a.body_md || '');
    if (links.length < 2) add({ level: 'warn', path, title: a.title, msg: 'Fewer than 2 links to other Naikurana pages. Link to the related benefit page and the shop.', edit });
    for (const l of links) inbound.set(l.split('#')[0], (inbound.get(l.split('#')[0]) || 0) + 1);
    if (!(a.faqs || []).length) add({ level: 'warn', path, title: a.title, msg: 'No FAQs.', edit });
    if (!/quick answer/i.test((a.body_md || '').slice(0, 400))) add({ level: 'warn', path, title: a.title, msg: 'No “Quick answer” at the top. A 40-60 word direct answer helps Google snippets and AI answers quote you.', edit });
    if (!links.some((l) => l.startsWith('/shop'))) add({ level: 'warn', path, title: a.title, msg: 'No link to the shop. Each article should lead readers to /shop/naikurana (sales funnel).', edit });
    const age = (Date.now() - new Date(a.updated_at || a.published_at || Date.now()).getTime()) / 864e5;
    if (age > 180) add({ level: 'warn', path, title: a.title, msg: `Not updated for ${Math.round(age / 30)} months. Refresh facts, add a new FAQ and re-publish (freshness helps rankings and AI answers).`, edit });
  }
  for (const [t, ps] of titles) if (ps.length > 1) add({ level: 'bad', path: ps.join(', '), title: t, msg: 'Same search title on more than one page. Each page needs its own.', edit: '/admin/pages' });
  for (const [d, ps] of descs) if (ps.length > 1) add({ level: 'warn', path: ps.join(', '), title: d.slice(0, 60), msg: 'Same search description on more than one page.', edit: '/admin/pages' });
  for (const p of pages) {
    if (p.seo?.robots || ['legal', 'home', 'landing'].includes(p.template)) continue;
    if (!inbound.get('/' + p.slug)) add({ level: 'warn', path: '/' + p.slug, title: p.title, msg: 'No other page links here (besides menus). Add a link from a related page or article.', edit: `/admin/pages/${p.id}` });
  }
  const noAlt = media.filter((m) => !m.alt || m.alt.length < 4);
  for (const m of noAlt) add({ level: 'warn', path: '/media', title: m.filename, msg: 'Photo has no description (alt text).', edit: '/admin/media?q=' + encodeURIComponent(m.filename) });
  const score = Math.max(0, 100 - issues.filter((i) => i.level === 'bad').length * 5 - issues.filter((i) => i.level === 'warn').length);
  return { issues, score, counts: { pages: pages.length, articles: arts.length, media: media.length } };
}
