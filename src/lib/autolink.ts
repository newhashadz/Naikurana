// Automatic internal links. The first mention of a planned keyword in an article becomes a link to the page
// that should rank for it (Admin → Keyword plan → "Page that should rank"), plus each article's own main keyword
// and each page's main keyword. Helps Google understand which page answers what, and moves readers toward the shop.
import { safeRead } from './db';

type Rule = { kw: string; re: RegExp; url: string };
let cache: { at: number; rules: Rule[] } | null = null;
const TTL = 5 * 60_000;
const SKIP = new Set(['naikurana', 'buy naikurana', 'naikurana products', 'naikurana faq', 'naikurana contact number']);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function linkRules(): Promise<Rule[]> {
  if (cache && Date.now() - cache.at < TTL) return cache.rules;
  const rows = await safeRead(async (sql) => {
    const k = await sql<{ kw: string; url: string }[]>`select keyword kw, target_url url from seo_keywords where target_url like '/%' and status <> 'parked'`.catch(() => []);
    const a = await sql<{ kw: string; url: string }[]>`select target_keyword kw, '/learn/' || slug url from articles where status = 'published' and target_keyword is not null and (published_at is null or published_at <= now())`;
    const p = await sql<{ kw: string; url: string }[]>`select seo->>'keyword' kw, '/' || slug url from pages where status = 'published' and template not in ('landing','legal') and seo->>'keyword' is not null and coalesce(seo->>'robots','') = ''`;
    // Keyword-plan targets only count once that page or article is live (no links to pages not yet written).
    const live = new Set((await sql<{ url: string }[]>`select '/' || slug url from pages where status = 'published' union all select '/learn/' || slug from articles where status = 'published' and (published_at is null or published_at <= now())`).map((x) => x.url));
    return [...a, ...p, ...k.filter((x) => live.has(x.url.split(/[?#]/)[0]))];
  }, [] as { kw: string; url: string }[]);
  const seen = new Set<string>();
  const rules: Rule[] = [];
  for (const r of rows) {
    const kw = String(r.kw || '').trim().toLowerCase();
    if (kw.length < 5 || SKIP.has(kw) || r.url === '/' || seen.has(kw)) continue;
    seen.add(kw);
    rules.push({ kw, url: r.url, re: new RegExp(`(^|[^\\w-])(${esc(kw).replace(/\\-|\s+/g, '[\\s-]')})(?=$|[^\\w-])`, 'i') });
  }
  rules.sort((x, y) => y.kw.length - x.kw.length);
  cache = { at: Date.now(), rules };
  return rules;
}

/** Adds up to `max` internal links to Markdown. Never links headings, tables, existing links or the page itself. */
export function autolink(mdSrc: string, rules: Rule[], selfPath: string, max = 6) {
  const existing = new Set((mdSrc.match(/\]\((\/[^)\s#?]*)/g) || []).map((m) => m.slice(2)));
  const used = new Set<string>([selfPath, ...existing]);
  let added = 0;
  const lines = mdSrc.split('\n');
  for (const rule of rules) {
    if (added >= max) break;
    if (used.has(rule.url)) continue;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim() || /^\s*(#|\||>)/.test(line) || /^\*\*Quick answer/i.test(line)) continue;
      // Only touch text outside existing [links](...) and **bold** labels.
      const parts = line.split(/(\[[^\]]*\]\([^)]*\)|\*\*[^*]+\*\*)/);
      let hit = false;
      for (let j = 0; j < parts.length && !hit; j += 2) {
        const m = parts[j].match(rule.re);
        if (!m || m.index === undefined) continue;
        const at = m.index + m[1].length;
        parts[j] = parts[j].slice(0, at) + `[${m[2]}](${rule.url})` + parts[j].slice(at + m[2].length);
        hit = true;
      }
      if (hit) { lines[i] = parts.join(''); used.add(rule.url); added++; break; }
    }
  }
  return { md: lines.join('\n'), added };
}
