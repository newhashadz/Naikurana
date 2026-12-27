// Wording check. Runs when content arrives, when a caption is edited in Telegram, and again just before posting.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** English words match whole words; Malayalam and other scripts match anywhere, because endings are joined to the word. */
export function hasWord(text, word) {
  const t = String(text || '').toLowerCase(), w = word.toLowerCase();
  if (!/^[\x00-\x7f]+$/.test(w)) return t.includes(w);
  return new RegExp(`(^|[^a-z0-9])${esc(w)}(?=$|[^a-z0-9])`).test(t);
}
const find = (text, words) => words.filter((w) => hasWord(text, w));

export function itemText(item) {
  return [item.title, ...Object.values(item.captions || {}), item.hashtags, item.on_screen, item.link].filter(Boolean).join('\n');
}

/** Returns a list of plain-English problems. Empty list = allowed. */
export function checkItem(item, rules) {
  const out = [], text = itemText(item), edu = item.lane === 'education';
  const blocked = find(text, rules.blocked);
  if (blocked.length) out.push(`Words not allowed: ${blocked.join(', ')}`);
  if (edu) {
    const prod = find(text, rules.product_words);
    if (prod.length) out.push(`Education posts must not mention the product: ${prod.join(', ')}`);
  } else {
    const only = find(text, rules.education_only);
    if (only.length) out.push(`Only a doctor education post may use: ${only.join(', ')}`);
  }
  if (item.lane === 'product' && rules.safety_line_any.length) {
    for (const [k, c] of Object.entries(item.captions || {})) if (!['x', 'pinterest'].includes(k) && !rules.safety_line_any.some((s) => c.includes(s))) out.push(`The safety line is missing (${k})`);
  }
  for (const l of rules.never_link) if (text.includes(l)) out.push(`Never link ${l} from social media`);
  return out;
}

/** Things a person must settle first. Education posts always wait for a written sign-off. */
export function holdsFor(item) {
  const h = [...(item.holds || [])];
  if (item.lane === 'education' && !item.signoff) h.push('Doctor and lawyer sign-off needed for an education post');
  return [...new Set(h)];
}
