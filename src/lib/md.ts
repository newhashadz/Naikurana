// Small, safe Markdown renderer for editor content. HTML is always escaped first, so editors
// (and AI drafts) can never inject scripts. Supports: ## / ### headings, paragraphs, - and 1. lists,
// | tables |, **bold**, *italic*, [links](/path) with safe schemes only.
import { escapeHtml } from './util';

function inline(s: string, linkCtx?: (href: string) => string) {
  let out = escapeHtml(s);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, text, href) => {
    const h = linkCtx ? linkCtx(href.replace(/&amp;/g, '&')) : href;
    if (!/^(https?:\/\/|\/|#|mailto:|tel:)/i.test(h)) return text;
    const ext = /^https?:/i.test(h);
    return `<a href="${escapeHtml(h)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  return out;
}

export function mdInline(s: string | undefined, linkCtx?: (href: string) => string) {
  return inline(String(s ?? ''), linkCtx);
}

export function md(src: string | undefined, linkCtx?: (href: string) => string, idPrefix = '') {
  const lines = String(src ?? '').replace(/\r/g, '').split('\n');
  const html: string[] = [];
  let i = 0;
  const slug = (t: string) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    let m;
    if ((m = line.match(/^(#{2,4})\s+(.*)$/))) {
      const lvl = m[1].length; const t = inline(m[2], linkCtx);
      html.push(`<h${lvl} id="${idPrefix}${slug(m[2])}">${t}</h${lvl}>`); i++; continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) items.push(`<li>${inline(lines[i].replace(/^\s*[-*]\s+/, ''), linkCtx)}</li>`), i++;
      html.push(`<ul>${items.join('')}</ul>`); continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) items.push(`<li>${inline(lines[i].replace(/^\s*\d+\.\s+/, ''), linkCtx)}</li>`), i++;
      html.push(`<ol>${items.join('')}</ol>`); continue;
    }
    if (/^\s*\|/.test(line)) {
      const rows: string[][] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) {
        const cells = lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      const [head, ...body] = rows;
      html.push(`<div class="tbl"><table><thead><tr>${head.map((c) => `<th scope="col">${inline(c, linkCtx)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c, linkCtx)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{2,4}\s|\s*[-*]\s|\s*\d+\.\s|\s*\|)/.test(lines[i])) para.push(lines[i]), i++;
    html.push(`<p>${inline(para.join(' '), linkCtx)}</p>`);
  }
  return html.join('\n');
}

/** Plain text (for meta descriptions, schema answers). */
export const mdText = (s: string | undefined) =>
  String(s ?? '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*#|]/g, '').replace(/\s+/g, ' ').trim();
