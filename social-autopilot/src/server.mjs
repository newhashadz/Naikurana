import { createServer } from 'node:http';
import { createWriteStream, mkdirSync } from 'node:fs';
import { rename, rm, stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { Transform } from 'node:stream';
import { timingSafeEqual, createHash } from 'node:crypto';
import { join } from 'node:path';
import { loadClients } from './config.mjs';
import { openStore } from './store.mjs';
import { createTelegram } from './telegram.mjs';
import { createPostiz } from './postiz.mjs';
import { createBuffer } from './buffer.mjs';
import { createEngine } from './engine.mjs';

const MAX_FILE = 48 * 1024 * 1024; // Telegram bots can send 50 MB
const h = (s) => createHash('sha256').update(String(s)).digest();

export function createHttp({ engine, store, clients, mediaDir, token }) {
  const send = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store' }); res.end(JSON.stringify(body)); };
  return createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://x').pathname.replace(/^\/autopilot/, '');
      if (path === '/health') return send(res, 200, { ok: true });
      if (!token || !timingSafeEqual(h(token), h((req.headers.authorization || '').replace(/^Bearer /, '')))) return send(res, 403, { error: 'Forbidden' });
      const file = path.match(/^\/media\/([\w.-]{3,120}\.(?:mp4|jpe?g|png|webp))$/i);
      if (req.method === 'PUT' && file) {
        const tmp = join(mediaDir, '.' + file[1] + '.part'); let n = 0;
        const cap = new Transform({ transform(b, _e, cb) { n += b.length; cb(n > MAX_FILE ? new Error('too large') : null, b); } });
        try { await pipeline(req, cap, createWriteStream(tmp)); } catch { await rm(tmp, { force: true }); return send(res, 413, { error: 'Files can be up to 48 MB' }); }
        await rename(tmp, join(mediaDir, file[1])); return send(res, 200, { ok: true, name: file[1], bytes: n });
      }
      if (req.method === 'GET' && file) { const s = await stat(join(mediaDir, file[1])).catch(() => null); return s ? send(res, 200, { name: file[1], bytes: s.size }) : send(res, 404, { error: 'Not found' }); }
      const one = path.match(/^\/items\/([a-z0-9-]+)\/([\w.-]{2,80})$/);
      if (one && req.method === 'DELETE') { const r = clients[one[1]] ? engine.park(one[1], one[2]) : { ok: false, error: 'Unknown client' }; return send(res, r.ok ? 200 : 409, r); }
      const go = path.match(/^\/items\/([a-z0-9-]+)\/([\w.-]{2,80})\/now$/);
      if (go && req.method === 'POST') { const only = new URL(req.url, 'http://x').searchParams.get('platforms'); const r = await engine.postNow(go[1], go[2], only ? only.split(',') : undefined); return send(res, r.ok ? 200 : 409, r); }
      const it = path.match(/^\/items\/([a-z0-9-]+)$/);
      if (it && !clients[it[1]]) return send(res, 404, { error: 'Unknown client' });
      if (it && req.method === 'GET') return send(res, 200, store.list(it[1]).map((r) => ({ key: r.key, title: r.data.title, status: r.status, date: r.date, holds: r.holds, posts: r.posts, repost_of: r.data.repost_of, type: r.data.type, edited: !!r.data.edited, sig: h(JSON.stringify(r.data)).toString('hex') })));
      if (it && req.method === 'POST') {
        let s = ''; for await (const b of req) { s += b; if (s.length > 100_000) return send(res, 413, { error: 'Too large' }); }
        let item; try { item = JSON.parse(s); } catch { return send(res, 400, { error: 'Send JSON' }); }
        for (const m of [...(item.media || []), ...(item.cover ? [item.cover] : [])]) if (!/^[\w.-]+$/.test(m) || !(await stat(join(mediaDir, m)).catch(() => null))) return send(res, 400, { error: `Upload ${m} first` });
        try { const r = engine.intake(it[1], item); return send(res, r.ok ? 200 : 422, r); } catch (e) { return send(res, 400, { error: e.message }); }
      }
      send(res, 404, { error: 'Not found' });
    } catch (e) { console.error(e.message); if (!res.headersSent) send(res, 500, { error: 'Server error' }); }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const env = process.env, data = env.DATA_DIR || '/data', mediaDir = join(data, 'media');
  mkdirSync(mediaDir, { recursive: true });
  const clients = loadClients(env.CLIENTS_DIR || undefined), store = openStore(join(data, 'autopilot.db'));
  const telegram = env.TELEGRAM_BOT_TOKEN ? createTelegram({ token: env.TELEGRAM_BOT_TOKEN }) : null;
  const postiz = env.POSTIZ_API_KEY ? createPostiz({ url: env.POSTIZ_API_URL || 'http://postiz:5000/api/public/v1', key: env.POSTIZ_API_KEY }) : null;
  const buffers = Object.fromEntries(Object.keys(clients).map((id) => [id, env[`BUFFER_KEY_${id.toUpperCase().replace(/-/g, '_')}`]]).filter(([, key]) => key).map(([id, key]) => [id, createBuffer({ key })]));
  // A finished YouTube, Instagram or Facebook post is added to the client's own website gallery.
  const website = async (c, v) => {
    const token = env[`SITE_TOKEN_${c.id.toUpperCase().replace(/-/g, '_')}`]; if (!c.website_api || !token) return;
    const r = await fetch(c.website_api, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify(v), signal: AbortSignal.timeout(20_000) });
    if (!r.ok) throw new Error(`website answered ${r.status}`);
  };
  const engine = createEngine({ store, telegram, postiz, buffers, clients, mediaDir, website, pairCode: env.PAIR_CODE });
  createHttp({ engine, store, clients, mediaDir, token: env.STUDIO_TOKEN }).listen(Number(env.PORT) || 4400, () => console.log(`autopilot ready: ${Object.keys(clients).join(', ')} | telegram ${telegram ? 'on' : 'OFF'} | postiz ${postiz ? 'on' : 'OFF'} | buffer ${Object.keys(buffers).join(', ') || 'OFF'}`));
  if (telegram) {
    setInterval(() => engine.tick(), 60_000); engine.tick();
    (async () => {
      for (;;) {
        try { for (const u of await telegram.updates(store.kv('tg:offset') || 0)) { store.setKv('tg:offset', u.update_id + 1); await engine.onUpdate(u).catch((e) => console.error(e.message)); } }
        catch (e) { console.error(e.message); await new Promise((r) => setTimeout(r, 10_000)); }
      }
    })();
  }
}
