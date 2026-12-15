// Compliance guard (Doc 50 §6). `block` terms stop publishing; `review` terms flag the page for legal review.
// Admin → Settings → Compliance can add or remove terms (stored in the banned_terms table).
export const BANNED_TERMS = [
  ['medicine', 'block'], ['medicines', 'block'], ['medicinal', 'block'], ['medication', 'block'], ['drug', 'block'], ['drugs', 'block'],
  ['remedy', 'block'], ['remedies', 'block'], ['cure', 'block'], ['cures', 'block'], ['cured', 'block'], ['treat', 'block'], ['treats', 'block'],
  ['treatment for', 'block'], ['heal', 'block'], ['heals', 'block'], ['side effect', 'block'], ['side effects', 'block'], ['uric acid', 'block'],
  ['guaranteed', 'block'], ['guarantee', 'block'], ['100%', 'block'], ['miracle', 'block'], ['permanent', 'block'], ['instant results', 'block'],
  ['clinically proven', 'block'], ['no side effects', 'block'], ['doctor recommended', 'block'], ['impotence', 'block'], ['sterility', 'block'],
  ['4x', 'block'], ['4 times', 'block'],
  ['pcod', 'review'], ['diabetes', 'review'], ['sugar', 'review'], ['testosterone', 'review'], ['sperm', 'review'], ['fertility', 'review'],
  ['erection', 'review'], ['libido', 'review'], ['periods', 'review'], ['children', 'review'], ['oxygen', 'review'],
];

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Returns { blocked: [{term, sample}], review: [term] } for any text (pages, articles, nudges, reviews, SEO fields). */
export function checkText(text, terms = BANNED_TERMS, allow = []) {
  const t = String(text || '').toLowerCase();
  const blocked = [], review = new Set();
  for (const [term, kind] of terms) {
    const re = new RegExp(`(^|[^a-z0-9])${esc(term.toLowerCase())}(?=$|[^a-z0-9])`, 'g');
    let m;
    while ((m = re.exec(t))) {
      if (kind === 'review') { review.add(term); break; }
      const at = m.index;
      const sample = t.slice(Math.max(0, at - 30), at + term.length + 30);
      if (allow.some((a) => sample.includes(a.toLowerCase()))) continue;
      blocked.push({ term, sample });
      break;
    }
  }
  return { blocked, review: [...review] };
}

/** Flattens any JSON (blocks, SEO) into one string for checking. */
export function flatten(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v !== 'object') return String(v);
  if (Array.isArray(v)) return v.map(flatten).join('\n');
  return Object.entries(v).filter(([k]) => !['type', 'image', 'url', 'icon', 'anchor', 'style', 'link'].includes(k)).map(([, x]) => flatten(x)).join('\n');
}
