// Keeps unfinished notes off the public site. Editors leave notes such as [CLIENT TO CONFIRM] or [SERVING] in page
// text until the facts arrive. Visitors and Google must never see them, so before a page is shown:
//   - a sentence that depends on a missing fact is left out; if nothing useful is left, the whole item or section goes;
//   - a side note added after a finished sentence (KEEP) is removed and the sentence stays.
// Preview in the admin still shows every note. Fill in the fact in the admin and the text appears by itself.
const NOTE = /\[[^\[\]\n]{1,300}\](?!\()/g;
const KEEP = /^\[(verify against|BAMS reviewer|age floor and doctor|confirm renewed|CONFIRM test list|AGE\+)/i;
const HOLE = '\u0001';
const HAS = (s: string) => { NOTE.lastIndex = 0; return NOTE.test(s); };

export function scrubText(src: string): string {
  if (!HAS(src)) return src;
  const text = src
    .replace(/near \[EXACT PLACE\], /g, 'in ').replace(/ in \[MONTHS\]/g, '')
    .replace(/One-fourth of \[SERVING\]/gi, 'One-fourth of an adult serving').replace(/\| \[SERVING\] \|/g, '| One serving |')
    .replace(/Grievance officer: \[[^\]]+\],\s*/gi, 'Grievance officer: ').replace(/\[GRIEVANCE OFFICER NAME\] · /g, 'Grievance officer · ')
    .replace(NOTE, (m) => (KEEP.test(m) ? '' : HOLE));
  return text.split('\n').map((line) => {
    if (!line.includes(HOLE)) return line.replace(/[ \t]+([.,;])/g, '$1').replace(/(\S) {2,}/g, '$1 ').replace(/\s+$/, '');
    if (line.includes('|')) return ''; // table row with a missing value
    const lead = /^(\s*(?:[-*]|\d+\.)\s+)?/.exec(line)?.[0] || '';
    const kept = line.slice(lead.length).split(/(?<=[.!?])\s+/).map((s) => {
      if (!s.includes(HOLE)) return s;
      const parts = s.split(/;\s*/); // a list of clauses keeps the finished ones
      const good = parts.filter((c) => !c.includes(HOLE) && c.replace(/[^\p{L}\p{N}]/gu, '').length > 2);
      return parts.length > 1 && good.length ? good.join('; ').replace(/[.,;:\s]*$/, '.') : '';
    }).filter((s) => s.trim() && !/^[*\s]*[^*]*:[*\s]*$/.test(s));
    return kept.length ? lead + kept.join(' ') : '';
  }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const LINKY = /^(url|image|video|file|icon|type|anchor|id|src|source_url)$/;
/** Cleans one item (card, FAQ, table row). Returns null when its text depended on a missing fact. */
function scrubItem(it: any): any | null {
  if (typeof it === 'string') return scrubText(it) || null;
  if (!it || typeof it !== 'object') return it;
  const out: any = { ...it };
  for (const [k, v] of Object.entries(it)) {
    if (typeof v !== 'string' || LINKY.test(k) || !HAS(v)) continue;
    out[k] = scrubText(v);
    if (!out[k]) return null;
  }
  return out;
}
const BODY = ['text', 'body']; // a block is nothing without these

export function scrubBlocks<T extends { type: string }>(blocks: T[]): T[] {
  const out: T[] = [];
  for (const b of blocks || []) {
    if (!HAS(JSON.stringify(b).replace(/\\n/g, '\n').replace(/\[(?=[{"\]])/g, ''))) { out.push(b); continue; }
    const c: any = { ...b };
    let drop = false;
    for (const [k, v] of Object.entries(b)) {
      if (typeof v === 'string' && !LINKY.test(k) && HAS(v)) { c[k] = scrubText(v); if (!c[k] && BODY.includes(k)) drop = true; }
      else if (Array.isArray(v)) { c[k] = v.map(scrubItem).filter((x) => x != null); if (v.length && !c[k].length) drop = true; }
    }
    if (!drop) out.push(c);
  }
  return out;
}
/** Every note left in a page, for the admin and the SEO report. */
export const openNotes = (blocks: unknown): string[] => [...new Set(JSON.stringify(blocks ?? '').match(/\[[A-Za-z0-9][^\[\]"{}]{0,300}\](?!\()/g) || [])];
