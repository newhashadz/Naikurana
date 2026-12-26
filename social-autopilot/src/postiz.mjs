// Postiz public API (works with a self-hosted Postiz and with the hosted one).
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

const IDS = { instagram: ['instagram', 'instagram-standalone'], linkedin: ['linkedin-page', 'linkedin'], youtube: ['youtube'], facebook: ['facebook'], x: ['x'], pinterest: ['pinterest'] };
const html = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').split('\n').map((l) => `<p>${l}</p>`).join('');
const MIME = { mp4: 'video/mp4', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

export function settingsFor(platform, identifier, item, cfg) {
  const ai = item.made_with_ai ? { made_with_ai: true } : {};
  if (platform === 'instagram') return { __type: identifier, post_type: 'post', ...ai };
  if (platform === 'facebook') return { __type: 'facebook', ...ai };
  if (platform === 'youtube') return { __type: 'youtube', title: (item.youtube_title || item.title).slice(0, 100), type: cfg.visibility || 'public', selfDeclaredMadeForKids: 'no', tags: (item.tags || []).slice(0, 12).map((t) => ({ value: t, label: t })), ...ai };
  if (platform === 'x') return { __type: 'x', who_can_reply_post: 'everyone' };
  if (platform === 'pinterest') return { __type: 'pinterest', board: cfg.board, title: item.title.slice(0, 100), ...(item.link ? { link: item.link } : {}) };
  return { __type: identifier };
}

export function createPostiz({ url, key, fetch: f = fetch }) {
  const base = url.replace(/\/$/, '');
  async function call(method, path, body) {
    const form = body instanceof FormData;
    const r = await f(base + path, { method, headers: { Authorization: key, ...(body && !form ? { 'Content-Type': 'application/json' } : {}) }, body: body ? (form ? body : JSON.stringify(body)) : undefined, signal: AbortSignal.timeout(180_000) });
    const text = await r.text();
    let j; try { j = JSON.parse(text); } catch { j = null; }
    if (!r.ok) throw new Error(`Postiz ${r.status}: ${String(j?.msg || j?.message || j?.error || text).slice(0, 200)}`);
    return j;
  }
  return {
    /** { instagram: {id, identifier, name}, ... } for one client's group. */
    async channels(group) {
      const all = (await call('GET', '/integrations')).filter((i) => !i.disabled && i.customer?.name?.toLowerCase() === group.toLowerCase());
      const out = {};
      for (const [p, ids] of Object.entries(IDS)) for (const id of ids) { const m = all.find((i) => i.identifier === id); if (m && !out[p]) out[p] = m; }
      return out;
    },
    async upload(path) {
      const fd = new FormData(); const ext = path.split('.').pop().toLowerCase();
      fd.append('file', new Blob([await readFile(path)], { type: MIME[ext] || 'application/octet-stream' }), basename(path));
      const r = await call('POST', '/upload', fd);
      return { id: r.id, path: r.path };
    },
    async schedule({ integration, platform, item, cfg, content, media, when }) {
      const r = await call('POST', '/posts', { type: 'schedule', date: new Date(when).toISOString(), shortLink: false, tags: [],
        posts: [{ integration: { id: integration.id }, value: [{ content: html(content), image: media }], settings: settingsFor(platform, integration.identifier, item, cfg) }] });
      const id = r?.[0]?.postId; if (!id) throw new Error('Postiz did not return a post id');
      return id;
    },
    async posts(fromMs, toMs) {
      const r = await call('GET', `/posts?startDate=${encodeURIComponent(new Date(fromMs).toISOString())}&endDate=${encodeURIComponent(new Date(toMs).toISOString())}`);
      return r.posts || [];
    },
    remove: (id) => call('DELETE', '/posts/' + id),
    analytics: (postId, days = 7) => call('GET', `/analytics/post/${postId}?date=${days}`),
  };
}
