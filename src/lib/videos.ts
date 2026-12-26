// Videos from YouTube (videos and Shorts), Instagram Reels and Facebook videos/Reels.
// Only the link is stored: the video plays from the platform, so it costs no space on our server.
// New uploads on the brand's YouTube channel can be pulled in automatically from its public feed (no API key).
import { db, safeRead } from './db';
import { createHash, timingSafeEqual } from 'node:crypto';
import { getSettings } from './settings';
import { check } from './compliance';

export type Platform = 'youtube' | 'instagram' | 'facebook';
export interface Video {
  id: string; platform: Platform; kind: 'video' | 'short' | 'reel'; url: string; video_id: string; title: string; description: string | null;
  thumbnail: string | null; collection: string; published_on: string | null; sort: number; active: boolean; source: string; created_at: string;
}
export const VIDEO_COLLECTIONS = ['gallery', 'farm', 'doctors', 'recipes', 'reviews', 'how-to', 'events', 'other'];

/** Reads a pasted link. Returns null when it is not a supported video link. */
export function parseVideoUrl(raw: string): { platform: Platform; kind: 'video' | 'short' | 'reel'; video_id: string; url: string } | null {
  let u: URL;
  try { u = new URL(String(raw || '').trim()); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.replace(/^(www\.|m\.|mobile\.)/, '');
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
    let id = '', kind: 'video' | 'short' = 'video';
    if (host === 'youtu.be') id = u.pathname.slice(1, 12);
    else if (u.pathname.startsWith('/shorts/')) { id = u.pathname.split('/')[2] || ''; kind = 'short'; }
    else if (u.pathname.startsWith('/embed/') || u.pathname.startsWith('/live/')) id = u.pathname.split('/')[2] || '';
    else id = u.searchParams.get('v') || '';
    if (!/^[\w-]{11}$/.test(id)) return null;
    return { platform: 'youtube', kind, video_id: id, url: kind === 'short' ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}` };
  }
  if (host === 'instagram.com') {
    const m = u.pathname.match(/^\/(?:[\w.]+\/)?(reel|reels|p|tv)\/([\w-]{5,40})/);
    if (!m) return null;
    return { platform: 'instagram', kind: m[1] === 'p' ? 'video' : 'reel', video_id: m[2], url: `https://www.instagram.com/${m[1] === 'p' ? 'p' : 'reel'}/${m[2]}/` };
  }
  if (host === 'facebook.com' || host === 'fb.watch') {
    const reel = u.pathname.match(/^\/reel\/(\d{5,25})/);
    const vid = u.pathname.match(/\/videos\/(?:[\w.-]+\/)?(\d{5,25})/) || (u.searchParams.get('v') ? [null, u.searchParams.get('v')] : null);
    const id = reel?.[1] || vid?.[1] || (host === 'fb.watch' ? u.pathname.slice(1).replace(/\/$/, '') : '');
    if (!id || !/^[\w-]{4,25}$/.test(id)) return null;
    const url = reel ? `https://www.facebook.com/reel/${id}` : host === 'fb.watch' ? `https://fb.watch/${id}/` : `https://www.facebook.com/watch/?v=${id}`;
    return { platform: 'facebook', kind: reel ? 'reel' : 'video', video_id: id, url };
  }
  return null;
}

/** Where the player loads from. */
export function embedUrl(v: Pick<Video, 'platform' | 'kind' | 'video_id' | 'url'>) {
  if (v.platform === 'youtube') return `https://www.youtube-nocookie.com/embed/${v.video_id}?autoplay=1&rel=0&modestbranding=1`;
  if (v.platform === 'instagram') return `https://www.instagram.com/${v.kind === 'reel' ? 'reel' : 'p'}/${v.video_id}/embed/`;
  return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(v.url)}&show_text=false&autoplay=true`;
}
export const youtubeThumb = (id: string, size: 'hq' | 'max' = 'hq') => `https://i.ytimg.com/vi/${id}/${size === 'max' ? 'maxresdefault' : 'hqdefault'}.jpg`;

/** Title and thumbnail from YouTube's public oEmbed (no key). Other platforms need a title typed in. */
export async function fetchVideoMeta(url: string): Promise<{ title?: string; thumbnail?: string }> {
  const p = parseVideoUrl(url);
  if (!p || p.platform !== 'youtube') return {};
  try {
    const r = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(p.url)}`, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return {};
    const j = await r.json() as { title?: string };
    return { title: j.title?.slice(0, 200), thumbnail: youtubeThumb(p.video_id) };
  } catch { return {}; }
}

export async function listVideos(collections: string[] = [], limit = 24): Promise<Video[]> {
  return safeRead((sql) => sql<Video[]>`select * from videos where active and ${collections.length ? sql`collection in ${sql(collections)}` : sql`true`}
    order by sort desc, coalesce(published_on, created_at::date) desc, created_at desc limit ${limit}`, []);
}

/** True when a title and description pass the wording check with nothing blocked and nothing to review. */
async function clean(...text: (string | null)[]) { const c = await check(text.filter(Boolean).join('\n')); return !c.blocked.length && !c.review.length; }

// ───── The posting robot adds a Reel here once it is live ─────
/** This token can only add a video link. It is separate from the blog writer's token. */
export async function pushAuthorized(req: Request) {
  const want = String((await getSettings() as any).videos?.push_token_hash || '');
  const got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!/^[a-f0-9]{64}$/.test(want) || got.length < 32) return false;
  return timingSafeEqual(createHash('sha256').update(got).digest(), Buffer.from(want, 'hex'));
}
export async function pushVideo(b: { url?: unknown; title?: unknown; description?: unknown }) {
  const p = parseVideoUrl(String(b.url || '')), title = String(b.title || '').trim().slice(0, 200), desc = String(b.description || '').trim().slice(0, 600) || null;
  if (!p) throw new Error('That is not a YouTube, Instagram or Facebook video link');
  if (!title) throw new Error('A title is needed');
  const sql = db(); if (!sql) throw new Error('No database');
  const active = await clean(title, desc);
  const res = await sql`insert into videos (platform, kind, url, video_id, title, description, thumbnail, collection, published_on, source, active, created_by)
    values (${p.platform}, ${p.kind}, ${p.url}, ${p.video_id}, ${title}, ${desc}, ${p.platform === 'youtube' ? youtubeThumb(p.video_id) : null}, 'gallery', current_date, 'manual', ${active}, 'Posting robot')
    on conflict (url) do nothing returning id`;
  return { ok: true, added: res.length > 0, shown: res.length > 0 && active };
}

// ───── Automatic import from the YouTube channel feed ─────
let lastImport = 0;
const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");

export async function importYoutubeFeed({ force = false } = {}) {
  const st = (await getSettings() as any).videos || {};
  const channel = String(st.youtube_channel_id || '').trim();
  if (!force && (!st.auto_import || Date.now() - lastImport < 6 * 3600_000)) return { skipped: true };
  if (!/^UC[\w-]{20,24}$/.test(channel)) return { skipped: 'no channel id' };
  const sql = db(); if (!sql) return { skipped: 'no db' };
  lastImport = Date.now();
  const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel}`, { signal: AbortSignal.timeout(10_000) });
  if (!r.ok) return { error: `YouTube feed answered ${r.status}` };
  const xml = await r.text();
  const entries = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map((m) => m[1]).slice(0, 30);
  let added = 0;
  for (const e of entries) {
    const id = e.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
    const title = decode(e.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '').trim().slice(0, 200);
    const link = e.match(/<link rel="alternate" href="([^"]+)"/)?.[1] || '';
    const published = e.match(/<published>([^<]{10})/)?.[1] || null;
    const desc = decode(e.match(/<media:description>([\s\S]*?)<\/media:description>/)?.[1] || '').trim().slice(0, 600) || null;
    if (!id || !title) continue;
    const isShort = link.includes('/shorts/');
    const url = isShort ? `https://www.youtube.com/shorts/${id}` : `https://www.youtube.com/watch?v=${id}`;
    const res = await sql`insert into videos (platform, kind, url, video_id, title, description, thumbnail, collection, published_on, source, active, created_by)
      values ('youtube', ${isShort ? 'short' : 'video'}, ${url}, ${id}, ${title}, ${desc}, ${youtubeThumb(id)}, ${String(st.import_collection || 'gallery')}, ${published}, 'youtube_feed', ${!!st.auto_show && await clean(title, desc)}, 'YouTube feed')
      on conflict (url) do nothing returning id`;
    if (res.length) added++;
  }
  return { added, seen: entries.length };
}

/** schema.org VideoObject for search engines and AI answers (YouTube items only: they have a known thumbnail and date). */
export function videoLd(list: Video[], siteBase: string) {
  return list.filter((v) => v.platform === 'youtube').slice(0, 20).map((v) => ({
    '@type': 'VideoObject', name: v.title, description: v.description || v.title, thumbnailUrl: [v.thumbnail?.startsWith('http') ? v.thumbnail : youtubeThumb(v.video_id)],
    uploadDate: new Date(v.published_on || v.created_at).toISOString(), contentUrl: v.url, embedUrl: `https://www.youtube.com/embed/${v.video_id}`,
    publisher: { '@id': siteBase + '/#org' },
  }));
}

