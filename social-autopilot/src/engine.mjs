// The daily routine: pick → ask on Telegram → post after approval → check → report.
// Nothing is ever posted without a tap on Approve by a paired person.
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { checkItem, holdsFor } from './rules.mjs';
import { DAYS } from './config.mjs';
import { dayOf, localDate, localTime, localWeekday, slotMs, addDays, niceDate } from './time.mjs';

const NAMES = { youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook', linkedin: 'LinkedIn', x: 'X', pinterest: 'Pinterest' };
const LIMIT = { x: 280, pinterest: 800, instagram: 2200, youtube: 5000, linkedin: 3000, facebook: 5000 };
const GAP = 5 * 60_000;
const short = (key) => createHash('sha256').update(key).digest('hex').slice(0, 16); // Telegram allows 64 bytes per button

export function captionFor(item, platform) {
  const c = item.captions?.[platform] ?? item.captions?.default ?? '';
  const tags = ['pinterest', 'x', 'facebook', 'linkedin'].includes(platform) ? '' : item.hashtags || '';
  const link = item.link && ['facebook', 'linkedin', 'youtube'].includes(platform) ? item.link : '';
  const full = [c, link, tags].filter(Boolean).join('\n\n');
  return full.length <= LIMIT[platform] ? full : full.slice(0, LIMIT[platform] - 1).replace(/\s+\S*$/, '') + '…';
}

export function createEngine({ store, telegram, postiz, buffers = {}, clients, mediaDir, now = Date.now, website = async () => {}, pairCode = '' }) {
  const media = (item) => (item.media || []).map((m) => join(mediaDir, m));
  // Where a brand's messages go: its Telegram group (or one topic in it) if set, otherwise each approver's own chat.
  // Each platform posts through Postiz, or through the brand's own Buffer account when its mode is "buffer".
  const toolFor = (c, mode) => (mode === 'buffer' ? buffers[c.id] : postiz);
  const places = (client) => { const g = store.kv(`room:${client}`); return g ? [g] : store.people(client).map((p) => p.chat_id); };
  const tell = async (client, text, rows) => { let last; for (const p of places(client)) last = await telegram.send(p, text, rows); return last; };
  const fits = (item, p) => !(p === 'youtube' && item.kind !== 'video');
  const timeOf = (c, item, p) => item.time || c.platforms[p].time;
  const wanted = (c, item) => Object.keys(c.platforms).filter((p) => c.platforms[p].mode !== 'off' && fits(item, p) && (!item.platforms || item.platforms.includes(p)));

  // ── content arriving ──
  function intake(clientId, item) {
    const c = clients[clientId]; if (!c) throw new Error('Unknown client');
    if (!/^[\w.-]{2,80}$/.test(item.key || '')) throw new Error('key: 2-80 letters, digits, dot, dash or underscore');
    if (!['video', 'image', 'carousel'].includes(item.kind)) throw new Error('kind must be video, image or carousel');
    if (!['product', 'brand', 'education'].includes(item.lane)) throw new Error('lane must be product, brand or education');
    if (!item.title || !item.captions?.default) throw new Error('title and captions.default are required');
    if (!item.media?.length || item.media.some((m) => !/^[\w.-]+\.(mp4|jpe?g|png|webp)$/i.test(m))) throw new Error('media must list uploaded file names');
    if (item.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(item.time)) throw new Error('time must be HH:MM');
    if ((item.extra || item.only_on_date) && !item.date) throw new Error('extra and only_on_date posts need a date');
    if (item.date && !/^\d{4}-\d\d-\d\d$/.test(item.date)) throw new Error('date must be YYYY-MM-DD');
    if (item.type && !/^[a-z0-9-]{2,20}$/.test(item.type)) throw new Error('type must be a short lowercase word');
    const problems = checkItem(item, c.rules);
    if (c.voiced_only && item.kind === 'video' && item.voice !== true) problems.push('Only videos with a voice are posted for this brand');
    if (problems.length) return { ok: false, problems };
    // Sending a post again must not bring back a hold that an approver has already settled.
    const old = store.get(clientId, item.key), settled = old && !old.holds.length && JSON.stringify(old.data.holds || []) === JSON.stringify(item.holds || []);
    const holds = settled ? [] : holdsFor(item);
    store.add(clientId, item, holds); store.log(clientId, item.key, 'studio', 'added');
    return { ok: true, key: item.key, holds };
  }

  /** Takes a post out of the line (its file left the posting folder). It can be sent again later. */
  function park(clientId, key) {
    const r = store.get(clientId, key); if (!r) return { ok: false, error: 'No such post' };
    if (r.status !== 'parked' && !['queued', 'asked'].includes(r.status)) return { ok: false, error: `Already ${r.status}` };
    store.set(clientId, key, { status: 'parked', asked_msg: null, reminded: 0 }); store.log(clientId, key, 'studio', 'taken out of the line');
    return { ok: true, key };
  }

  // ── choosing what goes out on a day ──
  function pick(c, date) {
    const there = store.onDate(c.id, date);
    if (there && !there.holds.length) return there;
    if (there?.holds.length && there.status === 'queued' && !there.data.only_on_date) store.set(c.id, there.key, { date: null, pinned: 0 }); // still held: use something else today
    const n = store.kv(`picked:${c.id}`) || 0;
    if (c.repost_every && (n + 1) % c.repost_every === 0) { const r = repost(c, date); if (r) { store.setKv(`picked:${c.id}`, n + 1); return r; } }
    // The weekly plan decides the kind of post for the day. If none of that kind is ready, the next video in line is used.
    const ready = store.list(c.id, 'queued').filter((i) => !i.date && !i.holds.length), kinds = c.week?.[DAYS[dayOf(date)]];
    const next = (kinds && ready.find((i) => kinds.includes(i.data.type))) || ready.find((i) => !kinds || i.data.kind === 'video') || repost(c, date);
    if (!next) return null;
    store.setKv(`picked:${c.id}`, n + 1);
    return store.set(c.id, next.key, { date });
  }
  /** Best earlier post that is old enough and has not been repeated yet, as a fresh native upload. */
  function repost(c, date) {
    const old = store.list(c.id, 'published').filter((i) => i.data.evergreen && !i.data.repost_of && (!c.voiced_only || i.data.kind !== 'video' || i.data.voice) && i.posted_at && Date.parse(i.posted_at) < slotMs(date, '00:00', c.utc_offset_minutes) - c.repost_after_days * 86400_000 && !store.get(c.id, i.key + '.again'));
    if (!old.length) return null;
    old.sort((a, b) => (b.posts._score || 0) - (a.posts._score || 0));
    store.add(c.id, { ...old[0].data, key: old[0].key + '.again', repost_of: old[0].key, date: undefined }, []);
    return store.set(c.id, old[0].key + '.again', { date });
  }

  // ── asking ──
  async function ask(c, row) {
    const it = row.data, chatRows = [[['✅ Approve and post', `ok:${c.id}:${short(row.key)}`]], [['✏️ Edit caption', `ed:${c.id}:${short(row.key)}`], ['🕒 Another day', `lt:${c.id}:${short(row.key)}`]], [['❌ Do not use', `no:${c.id}:${short(row.key)}`]]];
    const times = wanted(c, it).map((p) => `${NAMES[p]} ${timeOf(c, it, p)}`).join(' · ');
    const text = `${c.name} · ${niceDate(row.date)}${it.repost_of ? ' · repeat of an earlier post' : ''}\n${it.title}\n\n${captionFor(it, 'instagram')}\n\nGoes to: ${times}`;
    let msg;
    for (const p of places(c.id)) {
      for (const m of media(it)) await telegram.sendMedia(p, m);
      msg = await telegram.send(p, text, chatRows);
    }
    if (msg) { store.set(c.id, row.key, { status: 'asked', asked_msg: msg.message_id }); store.log(c.id, row.key, 'autopilot', 'asked for approval'); }
  }

  // ── posting ──
  async function approve(c, row, who) {
    const it = row.data;
    const problems = checkItem(it, c.rules);
    if (problems.length || row.holds.length) return tell(c.id, `Not posted: ${[...problems, ...row.holds].join('; ')}`);
    store.set(c.id, row.key, { status: 'approved', approved_by: who }); store.log(c.id, row.key, who, 'approved');
    return schedule(c, store.get(c.id, row.key));
  }
  const working = new Set(); // one run per post at a time, or the minute check could post it twice
  async function schedule(c, row, rush = false) {
    const id = `${c.id}/${row.key}`; if (working.has(id)) return; working.add(id);
    try { await scheduleOnce(c, store.get(c.id, row.key), rush); } finally { working.delete(id); }
  }
  async function scheduleOnce(c, row, rush) {
    const it = row.data, posts = { ...row.posts }, hubs = {}; let coverUp;
    const off = c.utc_offset_minutes; let late = now() + GAP;
    const hubFor = async (mode) => {
      const h = { tool: toolFor(c, mode), channels: {}, problem: '' };
      if (h.tool) try { h.channels = await h.tool.channels(c.postiz_group); } catch (e) { h.problem = e.message; }
      return h;
    };
    for (const p of wanted(c, it)) {
      if (posts[p]?.id || posts[p]?.manual) continue; // already done: safe to run again after a crash
      const cfg = c.platforms[p]; let when = slotMs(row.date, timeOf(c, it, p), off);
      if (rush || when < now() + GAP) { when = late; late += GAP; }
      const manual = async (why) => { posts[p] = { manual: true, why, when }; await tell(c.id, `📋 ${NAMES[p]}: please post this one by hand (${why}).\nUse the file above. Caption to copy:`); await tell(c.id, captionFor(it, p)); };
      const via = cfg.mode === 'buffer' ? 'Buffer' : 'Postiz', hub = cfg.mode === 'manual' ? null : (hubs[via] ||= await hubFor(cfg.mode));
      if (!hub) await manual(cfg.why || 'automatic posting is not approved there yet');
      else if (!hub.tool) await manual(`${via} is not connected yet`);
      else if (hub.problem) posts[p] = { error: hub.problem, when, tries: (posts[p]?.tries || 0) + 1 };
      else if (!hub.channels[p]) await manual(`this account is not connected in ${via} yet`);
      else if (p === 'pinterest' && !cfg.board) await manual('no Pinterest board is chosen yet');
      else if (p === 'pinterest' && it.kind === 'video' && !it.cover) await manual('a Pinterest video needs a cover picture');
      else {
        try {
          if (!hub.uploaded) { const done = []; for (const m of media(it)) done.push(await hub.tool.upload(m)); hub.uploaded = done; }
          let files = hub.uploaded;
          if (p === 'pinterest' && it.kind === 'video') { coverUp ||= await hub.tool.upload(join(mediaDir, it.cover)); files = [hub.uploaded[0], coverUp]; }
          posts[p] = { id: await hub.tool.schedule({ integration: hub.channels[p], platform: p, item: it, cfg, content: captionFor(it, p), media: files, when }), when, ...(via === 'Buffer' ? { via: 'buffer' } : {}) };
        } catch (e) { posts[p] = { error: e.message, when, tries: (posts[p]?.tries || 0) + 1 }; }
      }
      store.set(c.id, row.key, { posts });
    }
    const vals = Object.entries(posts).filter(([p]) => !p.startsWith('_'));
    const ok = vals.filter(([, v]) => v.id), bad = vals.filter(([, v]) => v.error);
    store.set(c.id, row.key, { posts, status: bad.some(([, v]) => v.tries < 3) ? 'approved' : 'scheduled' });
    const lines = ok.map(([p, v]) => `• ${NAMES[p]} at ${localTime(v.when, off)}`);
    if (ok.length) await tell(c.id, `✅ Scheduled for ${niceDate(row.date)}: ${it.title}\n${lines.join('\n')}`);
    const final = bad.filter(([, v]) => v.tries >= 3);
    if (final.length) await tell(c.id, `⚠️ Could not schedule ${it.title}\n${final.map(([p, v]) => `• ${NAMES[p]}: ${v.error}`).join('\n')}`);
  }

  /** Sends an approved post out within minutes: brings it forward, or fills in accounts that were missing or failed before. */
  async function postNow(clientId, key, only) {
    const c = clients[clientId], r = store.get(clientId, key); if (!c || !r) return { ok: false, error: 'No such post' };
    if (!r.approved_by || !['scheduled', 'published', 'failed'].includes(r.status)) return { ok: false, error: 'Only an approved post can go out' };
    const id = `${c.id}/${key}`; if (working.has(id)) return { ok: false, error: 'Busy with this post, try again' }; working.add(id);
    const sending = [], skipped = {};
    try {
      const posts = { ...r.posts };
      for (const p of wanted(c, r.data).filter((x) => !only || only.includes(x))) {
        const v = posts[p];
        if (v?.url) { skipped[p] = 'already live'; continue; }
        if (v?.id && !v.failed) {
          // Never risk a double post: only a post that is still waiting, with time to spare, is taken back.
          if (v.via) { skipped[p] = 'already waiting in Buffer'; continue; }
          if (v.when < now() + 2 * 60_000) { skipped[p] = 'going out right now'; continue; }
          await postiz.remove(v.id);
        }
        delete posts[p]; sending.push(p); store.set(c.id, key, { posts });
      }
      if (sending.length) { store.set(c.id, key, { posts, status: 'approved', date: localDate(now(), c.utc_offset_minutes) }); store.log(c.id, key, 'studio', `post now: ${sending.join(', ')}`); }
    } finally { working.delete(id); }
    if (sending.length) await schedule(c, store.get(c.id, key), true);
    return { ok: true, sending, skipped, posts: store.get(c.id, key).posts };
  }

  // ── checking what really went out ──
  async function verify(c) {
    const rows = store.list(c.id, 'scheduled'); if (!rows.length) return;
    const due = (v) => v.id && !v.url && !v.failed && v.when < now() - 15 * 60_000;
    const open = rows.filter((r) => Object.values(r.posts).some(due));
    const live = {}; // answers per tool; a tool that cannot be reached is simply asked again later
    for (const mode of ['postiz', 'buffer']) {
      const w = open.flatMap((r) => Object.values(r.posts).filter((v) => due(v) && (v.via || 'postiz') === mode).map((v) => v.when)), tool = toolFor(c, mode);
      if (!w.length || !tool) continue;
      if (mode === 'buffer') { const last = store.kv(`buffer:${c.id}`) || 0; if (now() - last < 15 * 60_000) continue; store.setKv(`buffer:${c.id}`, now()); } // 250 requests a day
      try { live[mode] = await tool.posts(Math.min(...w) - 86400_000, Math.max(...w) + 86400_000); } catch (e) { console.error(`${c.id}: ${e.message}`); }
    }
    for (const r of rows) {
      const posts = { ...r.posts }; let changed = false;
      for (const [p, v] of Object.entries(posts)) {
        const seen = live[v?.via || 'postiz'];
        if (!v || !due(v) || !seen) continue;
        const m = seen.find((x) => x.id === v.id);
        if (m?.state === 'PUBLISHED') { v.url = m.releaseURL || 'published'; changed = true; if (/^https:/.test(v.url) && ['youtube', 'instagram', 'facebook'].includes(p)) await website(c, { url: v.url, title: r.data.title, description: r.data.captions.english || '' }).catch((e) => store.log(c.id, r.key, 'website', e.message)); }
        else if (m?.state === 'ERROR' || !m || v.when < now() - 6 * 3600_000) { v.failed = m?.error ? String(m.error).slice(0, 160) : m ? 'still waiting after 6 hours' : `the post is no longer in ${v.via === 'buffer' ? 'Buffer' : 'Postiz'}`; changed = true; await tell(c.id, `⚠️ ${NAMES[p]} did not publish “${r.data.title}”: ${v.failed}`); }
      }
      const real = Object.entries(posts).filter(([p, v]) => !p.startsWith('_') && v);
      const done = real.every(([, v]) => v.url || v.failed || v.manual || v.error);
      if (changed || done) store.set(c.id, r.key, { posts, ...(done ? { status: real.some(([, v]) => v.url || v.manual) ? 'published' : 'failed', posted_at: new Date(now()).toISOString() } : {}) });
      const links = real.filter(([, v]) => /^https:/.test(v.url || ''));
      if (done && links.length) await tell(c.id, `🎉 Live: ${r.data.title}\n${links.map(([p, v]) => `${NAMES[p]}: ${v.url}`).join('\n')}`);
    }
  }

  // ── weekly numbers (also used to choose which posts deserve a repeat) ──
  async function report(c) {
    const since = now() - 8 * 86400_000, rows = store.list(c.id, 'published').filter((r) => r.posted_at && Date.parse(r.posted_at) > since);
    const out = [];
    for (const r of rows) {
      let score = 0;
      for (const [p, v] of Object.entries(r.posts)) { if (!v?.id || !v.url || v.via) continue; try { const a = await postiz.analytics(v.id); for (const m of a || []) if (/view|impression|reach/i.test(m.label)) { score += Number(m.data?.at(-1)?.total) || 0; break; } } catch { /* not every platform has numbers */ } }
      store.set(c.id, r.key, { posts: { ...r.posts, _score: score } }); out.push([score, r.data.title]);
    }
    out.sort((a, b) => b[0] - a[0]);
    const ready = store.list(c.id, 'queued').filter((i) => !i.holds.length).length, held = store.list(c.id, 'queued').filter((i) => i.holds.length).length;
    await tell(c.id, `📊 ${c.name}, last 7 days\n${out.length} posts went out.\n${out.slice(0, 5).map(([s, t], i) => `${i + 1}. ${t}: ${s.toLocaleString('en-IN')} views`).join('\n') || 'No posts yet.'}\n\nReady to use: ${ready}. Waiting on you: ${held} (send /holds).`);
  }

  // ── every minute ──
  async function tickClient(c) {
    const off = c.utc_offset_minutes, today = localDate(now(), off), clock = localTime(now(), off);
    for (const r of store.list(c.id, 'approved')) await schedule(c, r); // finishes anything interrupted
    await verify(c);
    // Asked but never answered: the day passes, the post goes back to the queue, nothing is published.
    for (const r of store.list(c.id, 'asked')) {
      const slots = wanted(c, r.data).map((p) => slotMs(r.date, timeOf(c, r.data, p), off)); if (!slots.length) continue;
      if (now() > Math.max(...slots) && r.data.only_on_date) { store.set(c.id, r.key, { status: 'rejected' }); await tell(c.id, `“${r.data.title}” was only for ${niceDate(r.date)} and was not approved in time, so it was not posted.`); }
      else if (now() > Math.max(...slots)) { store.set(c.id, r.key, { status: 'queued', date: null, pinned: 0, asked_msg: null, reminded: 0 }); await tell(c.id, `“${r.data.title}” was not approved in time, so it was not posted. It will come back on another day.`); }
      else if (!r.reminded && now() > Math.min(...slots) - 2 * 3600_000) { store.set(c.id, r.key, { reminded: 1 }); await tell(c.id, `⏰ “${r.data.title}” is still waiting for your approval. First posting time today is in under 2 hours.`); }
    }
    for (const r of store.list(c.id, 'queued')) if (r.data.only_on_date && r.date < today) store.set(c.id, r.key, { status: 'rejected' }); // its day has passed
    if (!store.people(c.id).length || clock < c.ask_time) return;
    for (let d = 0; d <= c.ask_days_ahead; d++) {
      const date = addDays(today, d);
      if (d === 0 && Object.values(c.platforms).every((p) => slotMs(date, p.time, off) < now())) continue;
      if (c.start_date && date < c.start_date) continue;
      const r = pick(c, date); if (r?.status === 'queued') await ask(c, r);
      for (const x of store.list(c.id, 'queued')) if (x.data.extra && x.date === date && !x.holds.length) await ask(c, x); // special-day posters, on top of the daily post
    }
    if (store.kv(`stock:${c.id}`) !== today) {
      store.setKv(`stock:${c.id}`, today);
      const left = store.list(c.id, 'queued').filter((i) => !i.holds.length).length;
      if (left < c.low_stock_below) await tell(c.id, `📦 Only ${left} finished post${left === 1 ? '' : 's'} left for ${c.name}. New videos are needed.`);
    }
    if (localWeekday(now(), off) === c.report_weekday && clock >= c.report_time && store.kv(`report:${c.id}`) !== today) { store.setKv(`report:${c.id}`, today); if (postiz) await report(c); }
  }
  let busy = false;
  async function tick() {
    if (busy) return; busy = true;
    try { for (const c of Object.values(clients)) { try { await tickClient(c); } catch (e) { console.error(`${c.id}: ${e.message}`); } } } finally { busy = false; }
  }

  // ── Telegram buttons and messages ──
  const byShort = (cid, s) => store.list(cid).find((r) => short(r.key) === s);
  async function onUpdate(u) {
    const q = u.callback_query, m = u.message, from = (q || m)?.from; if (!from) return;
    const chat = (q ? q.message?.chat : m.chat) || {}, group = !!chat.type && chat.type !== 'private', topic = (q ? q.message : m)?.message_thread_id;
    // A group that grows gets a new number from Telegram.
    if (m?.migrate_to_chat_id) { for (const cid of Object.keys(clients)) { const g = store.kv(`room:${cid}`); if (g?.chat === chat.id) store.setKv(`room:${cid}`, { ...g, chat: m.migrate_to_chat_id }); } return; }
    const here = group ? { chat: chat.id, ...(topic ? { thread: topic } : {}) } : chat.id, say = (t) => telegram.send(here, t);
    const all = store.clientsOf(from.id), isRoom = (cid) => { const g = store.kv(`room:${cid}`); return g?.chat === chat.id && (g.thread || 0) === (topic || 0); };
    const mine = q || !group ? all : all.filter(isRoom); // in a group, only talk about the brand that lives there
    if (q) {
      const [act, cid, s] = String(q.data).split(':');
      if (!mine.includes(cid) || !clients[cid]) return telegram.answer(q.id, 'You are not an approver for this brand.');
      const r = byShort(cid, s), c = clients[cid];
      if (!r || r.status !== 'asked') return telegram.answer(q.id, 'This one is already settled.');
      if (act === 'ed') { store.setKv(`edit:${from.id}`, { cid, key: r.key }); await telegram.answer(q.id); return telegram.askReply(here, 'Reply to this message with the new caption. It replaces the caption on every platform. Send /cancel to keep the old one.', group ? q.message.message_id : null); }
      const who = from.username || from.first_name || String(from.id);
      const settle = async (t) => { await telegram.answer(q.id, t); await telegram.clearButtons(q.message.chat.id, q.message.message_id); };
      // The new status is saved before anything is awaited, so a second tap finds the post already settled.
      if (act === 'ok') { const work = approve(c, r, who); await settle('Approved').catch(() => {}); return work; }
      if (act === 'no') { store.set(cid, r.key, { status: 'rejected' }); store.log(cid, r.key, who, 'rejected'); await settle('Removed'); return tell(cid, `Removed: ${r.data.title}. I will offer another one.`); }
      if (act === 'lt' && r.data.only_on_date) { store.set(cid, r.key, { status: 'rejected' }); await settle('Removed'); return tell(cid, `“${r.data.title}” only fits ${niceDate(r.date)}, so I removed it.`); }
      if (act === 'lt') { store.set(cid, r.key, { status: 'queued', date: null, pinned: 0, asked_msg: null, pos: store.list(cid).reduce((a, x) => Math.max(a, x.pos), 0) + 1 }); await settle('Moved'); return tell(cid, `Moved to the end of the list: ${r.data.title}. I will offer another one.`); }
      return;
    }
    const text = (m.text || '').trim().replace(/^(\/\w+)@\w+/, '$1'); if (!text) return;
    const pair = text.match(/^\/pair\s+([a-z0-9-]+)\s+(\S+)/);
    if (pair) {
      if (group) return say('Please send the code to me in a private chat, not in a group.');
      const tries = store.kv(`tries:${from.id}`) || 0;
      if (tries >= 5) return;
      if (!pairCode || pair[2] !== pairCode || !clients[pair[1]]) { store.setKv(`tries:${from.id}`, tries + 1); return say('That code or brand is not right.'); }
      store.addPerson(pair[1], from.id, m.chat.id, from.first_name || ''); store.log(pair[1], null, String(from.id), 'paired');
      return say(`Paired with ${clients[pair[1]].name}. You will get each post here for approval.`);
    }
    // Group set-up: an approver names the brand once, in the group or in one topic of it.
    const use = text.match(/^\/usehere(?:\s+([a-z0-9-]+))?$/);
    if (use) {
      if (!group) return say('Add me to your Telegram group and send /usehere there.');
      const cid = use[1] || (all.length === 1 ? all[0] : ''); if (!all.length) return;
      if (!all.includes(cid)) return say(`Which brand? Send /usehere with one of: ${all.join(', ')}`);
      store.setKv(`room:${cid}`, here); store.log(cid, null, String(from.id), 'group set');
      return say(`${clients[cid].name} posts and updates will come here from now on. Only approvers can use the buttons. To add an approver, reply to one of their messages with /approver.`);
    }
    if (text === '/approver' && group) {
      const who = m.reply_to_message?.from; if (!mine.length) return;
      if (!who || who.is_bot || who.id === from.id) return say('Reply to a message from the person you want to add, and send /approver.');
      for (const cid of mine) { store.addPerson(cid, who.id, who.id, who.first_name || ''); store.log(cid, null, String(from.id), `added approver ${who.id}`); }
      return say(`${who.first_name || 'They'} can now approve posts here.`);
    }
    if (text === '/leavegroup') { const l = group ? mine : all; for (const cid of l) store.setKv(`room:${cid}`, null); return l.length ? say('Done. Posts will go to each approver\'s own chat again.') : undefined; }
    if (group && !mine.length) return; // stay quiet in other people's conversations
    if (!mine.length) return say('This is a private approval bot. Send /pair <brand> <code> to connect.');
    const ed = store.kv(`edit:${from.id}`);
    if (ed && text === '/cancel') { store.setKv(`edit:${from.id}`, null); return say('Caption kept as it was.'); }
    if (ed && !text.startsWith('/')) {
      const r = store.get(ed.cid, ed.key); store.setKv(`edit:${from.id}`, null);
      if (!r || r.status !== 'asked' || !mine.includes(ed.cid)) return say('That post is already settled.');
      const data = { ...r.data, edited: true, captions: { default: text }, hashtags: /#/.test(text) ? '' : r.data.hashtags };
      const bad = checkItem(data, clients[ed.cid].rules);
      if (bad.length) { store.setKv(`edit:${from.id}`, ed); return say(`Please change it: ${bad.join('; ')}\nSend it again, or /cancel.`); }
      store.log(ed.cid, ed.key, String(from.id), 'caption edited');
      return ask(clients[ed.cid], store.set(ed.cid, ed.key, { data }));
    }
    if (text === '/holds') {
      const l = mine.flatMap((cid) => store.list(cid, 'queued').filter((r) => r.holds.length).map((r) => `• ${r.key}\n   ${r.holds.join('; ')}`));
      return say(l.length ? `Waiting for you:\n${l.join('\n')}\n\nWhen it is settled, send: /release <name>` : 'Nothing is waiting on you.');
    }
    const rel = text.match(/^\/release\s+(\S+)/);
    if (rel) {
      for (const cid of mine) { const r = store.get(cid, rel[1]); if (r?.holds.length) { store.set(cid, r.key, { holds: [] }); store.log(cid, r.key, String(from.id), 'released: ' + r.holds.join('; ')); return say(`Released: ${r.data.title}. You confirmed: ${r.holds.join('; ')}. It will be offered for approval on its turn.`); } }
      return say('No waiting post has that name.');
    }
    if (text === '/queue') {
      const l = mine.flatMap((cid) => store.list(cid, 'queued', 'asked', 'approved', 'scheduled').filter((r) => !r.holds.length).slice(0, 15).map((r) => `• ${r.date ? niceDate(r.date) : 'next in line'}: ${r.data.title} (${r.status})`));
      return say(l.length ? l.join('\n') : 'The list is empty.');
    }
    if (text === '/stats' && postiz) { for (const cid of mine) await report(clients[cid]); return; }
    return say('Commands: /queue (what is coming), /holds (waiting on you), /release <name>, /stats (last 7 days), /usehere (in a group: send posts there).');
  }
  return { intake, park, postNow, tick, onUpdate, pick };
}
