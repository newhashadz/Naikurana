import { CORE_PAGES } from '../data/pages-core.js';
import { INFO_PAGES, POLICY_PAGES, LANDING_PAGES } from '../data/pages-info.js';
import { ARTICLES } from '../data/articles.js';
import { safeRead } from './db';

export interface Block { type: string; [k: string]: unknown }
export interface Page {
  id?: string; slug: string; template: string; title: string; status: string; page_code: string;
  seo: { title?: string; description?: string; canonical?: string; robots?: string; og_image?: string; keywords?: string };
  blocks: Block[]; rail?: Record<string, string> | null; requires_legal_review?: boolean; updated_at?: string; published_at?: string;
}
export interface Article {
  id?: string; slug: string; title: string; excerpt: string; category: string; tags?: string[]; author: string; reviewed_by?: string | null;
  cover_media_id?: string | null; cover?: string; body_md: string; faqs: { q: string; a: string }[]; sources: { label: string; url: string }[];
  related_page?: string | null; target_keyword?: string | null; seo: Page['seo']; status: string; published_at?: string; updated_at?: string; origin?: string;
  lang?: string; alt_slug?: string | null; // lang 'ml' = Malayalam; alt_slug = the same guide in English
}

const SEED_PAGES = [...CORE_PAGES, ...INFO_PAGES, ...POLICY_PAGES, ...LANDING_PAGES] as unknown as Page[];
const seedPage = (slug: string) => SEED_PAGES.find((p) => p.slug === slug) || null;

export async function getPage(slug: string, opts: { preview?: boolean } = {}): Promise<Page | null> {
  const fallback = seedPage(slug);
  const row = await safeRead(async (sql) => {
    const [p] = await sql<Page[]>`select * from pages where slug = ${slug} limit 1`;
    return p ?? null;
  }, undefined as Page | null | undefined);
  if (row === undefined) return fallback; // no database: built-in content
  if (!row) return null;
  if (row.status !== 'published' && !opts.preview) return null;
  const d = (row as any).draft;
  if (opts.preview && d) return { ...row, ...d } as Page; // preview shows unpublished edits
  return row;
}

export async function listPublishedPages() {
  return safeRead(
    (sql) => sql<{ slug: string; template: string; seo: Page['seo']; updated_at: string; blocks: Block[] }[]>`select slug, template, seo, updated_at, blocks from pages where status = 'published' order by slug`,
    SEED_PAGES.map((p) => ({ slug: p.slug, template: p.template, seo: p.seo, updated_at: new Date().toISOString(), blocks: p.blocks })),
  );
}

const seedArticle = (a: Article): Article => ({ ...a, status: 'published', seo: a.seo || {}, sources: a.sources || [], author: 'Naikurana team' });

export async function getArticles(opts: { limit?: number; category?: string; lang?: 'en' | 'ml' | 'all'; light?: boolean } = {}) {
  const limit = opts.limit ?? 50, lang = opts.lang ?? 'en';
  return safeRead(
    (sql) => sql<Article[]>`select ${opts.light ? sql`slug, title, excerpt, category, tags, target_keyword, related_page, cover_media_id, published_at, updated_at, lang, alt_slug` : sql`*`} from articles where status = 'published' and (published_at is null or published_at <= now())
      ${opts.category ? sql`and category = ${opts.category}` : sql``} ${lang === 'all' ? sql`` : sql`and lang = ${lang}`} order by published_at desc nulls last limit ${limit}`,
    (ARTICLES as unknown as Article[]).filter((a) => (a as any).publish_in_days == null && (!opts.category || a.category === opts.category) && (lang === 'all' || (a.lang || 'en') === lang)).slice(0, limit).map(seedArticle),
  );
}

export async function getArticle(slug: string, opts: { preview?: boolean } = {}) {
  const fallback = (ARTICLES as unknown as Article[]).find((a) => a.slug === slug && (a as any).publish_in_days == null);
  const row = await safeRead(async (sql) => {
    const [a] = await sql<Article[]>`select * from articles where slug = ${slug} limit 1`;
    return a ?? null;
  }, undefined as Article | null | undefined);
  if (row === undefined) return fallback ? seedArticle(fallback) : null;
  if (!row) return null;
  if ((row.status !== 'published' || (row.published_at && new Date(row.published_at) > new Date())) && !opts.preview) return null;
  const d = (row as any).draft;
  if (opts.preview && d) return { ...row, ...d } as Article;
  return row;
}

export interface Variant {
  id?: string; sku: string; label: string; short: string; days: number; servings: number | null; price_paise: number; compare_at_paise?: number | null;
  badge: string | null; best_for: string | null; gst_rate_bp: number; stock: number; low_stock_threshold: number; track_stock: boolean; active: boolean; sort: number;
}
export const DETAIL_KEYS: [string, string][] = [['ingredients', 'Ingredients'], ['serving', 'Serving size'], ['net_qty', 'Net quantity'], ['shelf_life', 'Shelf life'], ['storage', 'Storage'], ['ldopa_per_serving', 'Natural L-DOPA per serving']];
export interface Product { id?: string; slug: string; name: string; subtitle: string; category_line: string; description: string; details: Record<string, unknown>; images: string[] }

const SEED_VARIANTS: Variant[] = [
  ['NKR-030', '1 Month Pack', '1 month', 30, 130000, null, 'One person, one month', 2],
  ['NKR-090', '3 Month Pack', '3 months', 90, 360000, 'Best value', 'A family, or the full 3-month course', 4],
].map(([sku, label, short, days, price, badge, best, sort]) => ({
  sku, label, short, days, servings: (days as number) * 2, price_paise: price, badge, best_for: best, gst_rate_bp: 1200, stock: 100, low_stock_threshold: 20, track_stock: false, active: true, sort,
} as Variant));

export async function getCatalog() {
  return safeRead(async (sql) => {
    const [product] = await sql<Product[]>`select * from products where slug = 'naikurana' limit 1`;
    const variants = await sql<Variant[]>`select v.* from product_variants v join products p on p.id = v.product_id where p.slug = 'naikurana' and v.active order by v.sort`;
    if (!product || !variants.length) throw new Error('catalogue not seeded');
    return { product, variants };
  }, {
    product: { slug: 'naikurana', name: 'Naikurana', subtitle: 'Naikurana by JJ Herbals · Herbal food supplement · Health drink for the whole family', category_line: 'Herbal food supplement', description: '', details: {}, images: [] } as Product,
    variants: SEED_VARIANTS,
  });
}

export async function getAnnouncements() {
  return safeRead(
    (sql) => sql<{ text: string; link: string | null }[]>`select text, link from announcements where active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now()) order by sort limit 5`,
    [
      { text: 'Herbal food supplement from our own farm in Kannur. Free delivery in Kerala, ₹100 for the rest of India.', link: '/shop/naikurana' },
      { text: 'For the whole family: men, women, elders and children (one-fourth serving).', link: '/benefits' },
      { text: 'Pay easily with UPI.', link: '/shop/naikurana' },
    ],
  );
}

/** The same guide in the other language, when it is live. */
export async function getTranslation(a: Article): Promise<{ slug: string; title: string; lang: string } | null> {
  const all = await getArticles({ limit: 1000, lang: 'all', light: true });
  const t = a.lang === 'ml' ? all.find((x) => x.slug === a.alt_slug) : all.find((x) => x.lang === 'ml' && x.alt_slug === a.slug);
  return t ? { slug: t.slug, title: t.title, lang: t.lang || 'en' } : null;
}

/** Articles most related to `a`: same tags, same category, overlapping keyword words. Newest wins ties. */
export async function getRelatedArticles(a: Article, n = 3) {
  const all = (await getArticles({ limit: 80, light: true, lang: a.lang === 'ml' ? 'ml' : 'en' })).filter((x) => x.slug !== a.slug);
  const words = (s?: string | null) => new Set(String(s || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3));
  const mine = words(`${a.target_keyword || ''} ${a.title}`);
  const tags = new Set((a.tags || []).map((t) => t.toLowerCase()));
  const score = (x: Article) => {
    let s = x.category === a.category ? 2 : 0;
    for (const t of x.tags || []) if (tags.has(t.toLowerCase())) s += 3;
    for (const w of words(`${x.target_keyword || ''} ${x.title}`)) if (mine.has(w)) s += 1;
    return s;
  };
  return all.map((x, i) => ({ x, s: score(x) - i * 0.01 })).sort((p, q) => q.s - p.s).slice(0, n).map((p) => p.x);
}
