// Helpers for the article editor: FAQ and source lists as plain text, so editors never touch JSON.
export const faqsToText = (f: { q: string; a: string }[] = []) => f.map((x) => `Q: ${x.q}\nA: ${x.a}`).join('\n\n');
export function textToFaqs(t: string) {
  return t.split(/\n\s*\n/).map((chunk) => {
    const q = /^Q:\s*(.+)$/im.exec(chunk)?.[1]?.trim(); const a = /^A:\s*([\s\S]+)$/im.exec(chunk)?.[1]?.trim();
    return q && a ? { q: q.slice(0, 200), a: a.slice(0, 1200) } : null;
  }).filter(Boolean).slice(0, 12) as { q: string; a: string }[];
}
export const sourcesToText = (s: { label: string; url?: string }[] = []) => s.map((x) => (x.url ? `${x.label} | ${x.url}` : x.label)).join('\n');
export function textToSources(t: string) {
  return t.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 20).map((l) => {
    const [label, url] = l.split('|').map((x) => x.trim());
    return { label: label.slice(0, 300), url: url && /^https:\/\//.test(url) ? url.slice(0, 400) : undefined };
  });
}
export const CATEGORIES = ['Men', 'Women', 'Family', 'Fitness', 'Science', 'Farm', 'Recipes'];
