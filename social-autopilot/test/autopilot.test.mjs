import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { cpSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { openStore } from '../src/store.mjs';
import { createEngine, captionFor } from '../src/engine.mjs';
import { createPostiz } from '../src/postiz.mjs';
import { createTelegram } from '../src/telegram.mjs';
import { createBuffer } from '../src/buffer.mjs';
import { createHttp } from '../src/server.mjs';
import { loadClients, normaliseClient } from '../src/config.mjs';
import { checkItem, hasWord } from '../src/rules.mjs';

const body = async (req) => { const c = []; for await (const b of req) c.push(b); return Buffer.concat(c); };
const listen = (fn) => new Promise((ok) => { const s = createServer(fn); s.unref().listen(0, () => ok([s, `http://127.0.0.1:${s.address().port}`])); });
const ist = (s) => Date.parse(s + '+05:30');
const base = normaliseClient({ ...loadClients().naikurana, start_date: '2026-12-28', voiced_only: false, week: undefined, platforms: {
  youtube: { time: '18:00', mode: 'manual', why: 'not approved' }, instagram: { time: '19:30', mode: 'postiz' }, facebook: { time: '20:00', mode: 'postiz' }, pinterest: { time: '20:30', mode: 'postiz', board: 'b1' }, linkedin: { time: '21:00', mode: 'postiz' } } });
const vid = (key, more = {}) => ({ key, kind: 'video', lane: 'brand', title: `Title ${key}`, captions: { default: `Caption ${key}` }, hashtags: '#kerala', media: ['a.mp4'], cover: 'a.jpg', evergreen: true, ...more });

/** Real HTTP servers standing in for Telegram and Postiz, so the wire format is exercised too. */
async function world({ client = base, start = '2026-12-28T10:01:00', pair = true, website, buffers } = {}) {
  const w = { t: ist(start), tg: [], posts: new Map(), site: [], failPlatform: null, down: false, uploads: 0 };
  const dir = mkdtempSync(join(tmpdir(), 'ap-')); writeFileSync(join(dir, 'a.mp4'), 'video'); writeFileSync(join(dir, 'a.jpg'), 'pic');
  let n = 0;
  const [tgS, tgUrl] = await listen(async (req, res) => { const raw = (await body(req)).toString(); const method = req.url.split('/').pop(); let j = null; try { j = JSON.parse(raw); } catch { /* form */ } w.tg.push({ method, j, raw }); res.end(JSON.stringify({ ok: true, result: { message_id: ++n } })); });
  const [pzS, pzUrl] = await listen(async (req, res) => {
    const say = (code, o) => { res.statusCode = code; res.end(JSON.stringify(o)); };
    if (w.down) return say(503, { msg: 'down' });
    if (req.headers.authorization !== 'KEY') return say(401, { msg: 'Invalid API key' });
    const raw = await body(req), u = new URL(req.url, 'http://x');
    if (u.pathname === '/integrations') return say(200, ['instagram', 'facebook', 'pinterest'].map((id) => ({ id: 'i-' + id, identifier: id, disabled: false, customer: { name: 'Naikurana' } })).concat({ id: 'other', identifier: 'linkedin', disabled: false, customer: { name: 'Another Client' } }));
    if (u.pathname === '/upload') { w.uploads++; return say(201, { id: 'm' + w.uploads, path: `https://s/${w.uploads}.${/filename="[^"]+\.mp4"/.test(raw.toString()) ? 'mp4' : 'jpg'}` }); }
    if (u.pathname === '/posts' && req.method === 'POST') { const b = JSON.parse(raw); if (b.posts[0].settings.__type === w.failPlatform) return say(400, { msg: 'token expired' }); const id = 'p' + (w.posts.size + 1); w.posts.set(id, { id, b, state: 'QUEUE' }); return say(201, [{ postId: id, integration: b.posts[0].integration.id }]); }
    if (u.pathname === '/posts') return say(200, { posts: [...w.posts.values()].map(({ id, state, releaseURL, error }) => ({ id, state, releaseURL, error })) });
    if (u.pathname.startsWith('/posts/') && req.method === 'DELETE') { w.posts.delete(u.pathname.split('/').pop()); return say(200, {}); }
    if (u.pathname.startsWith('/analytics/post/')) return say(200, [{ label: 'Views', data: [{ total: '120', date: 'x' }] }]);
    say(404, {});
  });
  w.store = openStore();
  w.engine = createEngine({ store: w.store, telegram: createTelegram({ token: 'T', base: tgUrl }), postiz: createPostiz({ url: pzUrl, key: 'KEY' }), buffers, clients: { naikurana: client }, mediaDir: dir, now: () => w.t, pairCode: 'secret', website: website || (async (_c, v) => { w.site.push(v); }) });
  w.dir = dir; w.close = () => { tgS.close(); pzS.close(); };
  w.say = (text, id = 7) => w.engine.onUpdate({ message: { from: { id, first_name: 'E' }, chat: { id: id * 10, type: 'private' }, text } });
  w.tap = (act, id = 7) => { const m = w.tg.findLast((x) => x.j?.reply_markup?.inline_keyboard?.length); const d = m.j.reply_markup.inline_keyboard.flat().find((b) => b.callback_data.startsWith(act + ':')).callback_data; return w.engine.onUpdate({ callback_query: { id: 'q', from: { id, first_name: 'E' }, data: d, message: { chat: { id: 70 }, message_id: 1 } } }); };
  w.texts = () => w.tg.filter((x) => x.method === 'sendMessage').map((x) => x.j.text);
  if (pair) await w.say('/pair naikurana secret');
  return w;
}
const one = { ...base, ask_days_ahead: 0 };

test('whole path: ask, approve, schedule at the right times, verify, website, live message', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); await w.engine.tick();
  assert.equal(w.posts.size, 0, 'nothing is posted before approval');
  assert.ok(w.tg.some((x) => x.method === 'sendVideo'));
  await w.tap('ok');
  const p = [...w.posts.values()].map((x) => x.b);
  assert.deepEqual(p.map((b) => [b.posts[0].settings.__type, b.date]), [['instagram', '2026-12-28T14:00:00.000Z'], ['facebook', '2026-12-28T14:30:00.000Z'], ['pinterest', '2026-12-28T15:00:00.000Z']]);
  assert.equal(p[2].posts[0].value[0].image.length, 2, 'Pinterest gets the cover picture');
  assert.equal(p[0].posts[0].value[0].content, '<p>Caption v1</p><p></p><p>#kerala</p>');
  assert.equal(w.uploads, 2, 'the video is uploaded once');
  const manual = w.texts().filter((t) => t.includes('by hand')); assert.equal(manual.length, 2, 'YouTube by setting, LinkedIn because only another client has it');
  w.t = ist('2026-12-28T22:00:00'); for (const x of w.posts.values()) { x.state = 'PUBLISHED'; x.releaseURL = 'https://site/' + x.id; }
  await w.engine.tick();
  assert.equal(w.store.get('naikurana', 'v1').status, 'published');
  assert.equal(w.site.length, 2); assert.ok(w.texts().at(-1).startsWith('🎉 Live')); w.close();
});
test('no answer: nothing is posted, one reminder, the post returns to the queue', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); await w.engine.tick();
  w.t = ist('2026-12-28T16:30:00'); await w.engine.tick(); await w.engine.tick(); assert.equal(w.texts().filter((t) => t.startsWith('⏰')).length, 1);
  w.t = ist('2026-12-28T21:30:00'); await w.engine.tick(); assert.equal(w.posts.size, 0); assert.equal(w.store.get('naikurana', 'v1').status, 'queued'); w.close();
});
test('late approval still posts, a few minutes apart', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); await w.engine.tick(); w.t = ist('2026-12-28T20:15:00'); await w.tap('ok');
  assert.deepEqual([...w.posts.values()].map((x) => x.b.date.slice(11, 16)), ['14:55', '15:00', '15:00']); w.close();
});
test('strangers cannot approve, pair without the code, or read the queue', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); await w.engine.tick();
  await w.tap('ok', 99); assert.equal(w.posts.size, 0);
  for (let i = 0; i < 6; i++) await w.say('/pair naikurana nope', 99); await w.say('/pair naikurana secret', 99); assert.equal(w.store.people('naikurana').length, 1, 'locked after 5 wrong codes');
  await w.say('/queue', 99); assert.match(w.texts().at(-1), /private approval bot/); w.close();
});
test('tapping approve twice posts once', async () => { const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); await w.engine.tick(); await Promise.all([w.tap('ok'), w.tap('ok'), w.engine.tick()]); await w.engine.tick(); assert.equal(w.posts.size, 3); w.close(); });
test('Postiz down: retried without double posting, then reported', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); await w.engine.tick(); w.down = true; await w.tap('ok'); assert.equal(w.store.get('naikurana', 'v1').status, 'approved');
  w.down = false; await w.engine.tick(); assert.equal(w.posts.size, 3); assert.equal(w.store.get('naikurana', 'v1').status, 'scheduled');
  const x = await world({ client: one }); x.failPlatform = 'instagram'; x.engine.intake('naikurana', vid('v1')); await x.engine.tick(); await x.tap('ok'); for (let i = 0; i < 4; i++) await x.engine.tick();
  assert.equal(x.posts.size, 2); assert.equal(x.texts().filter((t) => t.includes('token expired')).length, 1); w.close(); x.close();
});
test('a post that fails on the platform is reported', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); await w.engine.tick(); await w.tap('ok'); w.t = ist('2026-12-28T22:00:00');
  for (const x of w.posts.values()) Object.assign(x, x.b.posts[0].settings.__type === 'facebook' ? { state: 'ERROR', error: 'expired login' } : { state: 'PUBLISHED', releaseURL: 'https://s/1' });
  await w.engine.tick(); assert.ok(w.texts().some((t) => t.includes('Facebook did not publish') && t.includes('expired login'))); w.close();
});
test('held posts are skipped until released', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('doc', { holds: ['Doctor consent'] })); w.engine.intake('naikurana', vid('free')); await w.engine.tick();
  assert.equal(w.store.get('naikurana', 'free').status, 'asked'); assert.equal(w.store.get('naikurana', 'doc').status, 'queued');
  await w.say('/release doc'); await w.tap('no'); await w.engine.tick(); assert.equal(w.store.get('naikurana', 'doc').status, 'asked'); w.close();
});
test('special-day poster comes on top of the daily post and never on another day', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); w.engine.intake('naikurana', vid('day', { kind: 'image', media: ['a.jpg'], date: '2026-12-28', extra: true, only_on_date: true, time: '08:00' })); w.t = ist('2026-12-28T10:01:00');
  await w.engine.tick(); assert.equal(w.store.list('naikurana', 'asked').length, 2); w.t = ist('2026-12-28T21:30:00'); await w.engine.tick(); assert.equal(w.store.get('naikurana', 'day').status, 'rejected'); assert.equal(w.store.get('naikurana', 'v1').status, 'queued'); w.close();
});
test('caption edit is checked, then used', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); await w.engine.tick(); await w.tap('ed'); await w.say('A miracle seed'); assert.match(w.texts().at(-1), /miracle/); await w.say('A better line'); await w.tap('ok');
  assert.match([...w.posts.values()][0].b.posts[0].value[0].content, /A better line/); w.close();
});
test('repeats: only old, evergreen posts, once each', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); await w.engine.tick(); await w.tap('ok'); w.t = ist('2026-12-28T22:00:00'); for (const x of w.posts.values()) Object.assign(x, { state: 'PUBLISHED', releaseURL: 'https://s/1' }); await w.engine.tick();
  w.t = ist('2027-01-10T10:01:00'); await w.engine.tick(); assert.equal(w.store.get('naikurana', 'v1.again'), undefined);
  w.t = ist('2027-02-20T10:01:00'); await w.engine.tick(); assert.equal(w.store.get('naikurana', 'v1.again').status, 'asked'); w.close();
});
test('wording rules', () => {
  const r = base.rules, c = (o) => checkItem({ lane: 'brand', title: 'x', captions: { default: 'ok' }, ...o }, r);
  assert.equal(c({}).length, 0); assert.equal(c({ captions: { default: 'Boosts' } }).length, 0); assert.ok(c({ captions: { default: 'an energy boost' } }).length);
  assert.ok(c({ title: 'Sperm count' }).length); assert.equal(c({ lane: 'education', title: 'Sperm count, explained by a doctor' }).length, 0);
  assert.ok(c({ lane: 'education', hashtags: '#naikurana' }).length); assert.ok(c({ lane: 'product' }).length, 'safety line'); assert.ok(c({ captions: { default: 'വന്ധ്യതയ്ക്ക്' } }).length); assert.ok(c({ link: 'https://naikurana.com/benefits/x' }).length);
  assert.ok(hasWord('100% pure', '100%'));
});
test('captions fit each platform', () => { assert.ok(captionFor(vid('a', { captions: { default: 'word '.repeat(200) } }), 'x').length <= 280); });
test('upload API: token, file names, unknown media, compliance answer', async () => {
  const w = await world(); const s = createHttp({ engine: w.engine, store: w.store, clients: { naikurana: base }, mediaDir: w.dir, token: 'TK' }); s.unref(); await new Promise((r) => s.listen(0, r)); const u = `http://127.0.0.1:${s.address().port}/autopilot`, a = { authorization: 'Bearer TK' };
  assert.equal((await fetch(u + '/items/naikurana')).status, 403); assert.equal((await fetch(u + '/health')).status, 200);
  assert.equal((await fetch(u + '/media/new.mp4', { method: 'PUT', headers: a, body: 'x' })).status, 200); assert.equal((await fetch(u + '/media/..%2Fx.mp4', { method: 'PUT', headers: a, body: 'x' })).status, 404);
  const post = (i) => fetch(u + '/items/naikurana', { method: 'POST', headers: a, body: JSON.stringify(i) });
  assert.equal((await post(vid('n1', { media: ['missing.mp4'] }))).status, 400); assert.equal((await post(vid('n1', { media: ['new.mp4'] }))).status, 200); assert.equal((await post(vid('n2', { title: 'miracle' }))).status, 422); s.close(); w.close();
});

test('works in a Telegram group topic: only approvers tap, others are ignored, editing works by reply', async () => {
  const w = await world(); const G = { id: -500, type: 'supergroup' };
  const msg = (text, id, extra = {}) => w.engine.onUpdate({ message: { from: { id, first_name: 'P' + id }, chat: G, message_thread_id: 9, text, ...extra } });
  const tap = (act, id) => { const m = w.tg.findLast((x) => x.j?.reply_markup?.inline_keyboard?.length); const d = m.j.reply_markup.inline_keyboard.flat().find((b) => b.callback_data.startsWith(act + ':')).callback_data; return w.engine.onUpdate({ callback_query: { id: 'q', from: { id, first_name: 'P' }, data: d, message: { chat: G, message_thread_id: 9, message_id: 1 } } }); };
  const n0 = w.tg.length; await msg('/usehere naikurana', 99); await msg('hello', 99); assert.equal(w.tg.length, n0, 'silent for strangers');
  await msg('/pair naikurana secret', 99); assert.match(w.texts().at(-1), /private chat/); assert.equal(w.store.people('naikurana').length, 1);
  await msg('/usehere@naiku_bot naikurana', 7); assert.deepEqual(w.store.kv('room:naikurana'), { chat: -500, thread: 9 });
  w.engine.intake('naikurana', vid('g1')); await w.engine.tick();
  const asked = w.tg.findLast((x) => x.j?.reply_markup?.inline_keyboard?.length).j; assert.equal(asked.chat_id, -500); assert.equal(asked.message_thread_id, 9);
  await tap('ok', 99); assert.equal(w.store.get('naikurana', 'g1').status, 'asked', 'a stranger cannot approve');
  await msg('/approver', 7, { reply_to_message: { from: { id: 99, first_name: 'New' } } });
  await tap('ed', 99); assert.ok(w.tg.at(-1).j.reply_markup.force_reply);
  await msg('A fresh caption. Contains natural L-DOPA.', 99); assert.match(w.store.get('naikurana', 'g1').data.captions.default, /fresh/);
  await tap('ok', 99); assert.notEqual(w.store.get('naikurana', 'g1').status, 'asked');
  await w.engine.onUpdate({ message: { from: { id: 7 }, chat: G, migrate_to_chat_id: -900 } }); assert.equal(w.store.kv('room:naikurana').chat, -900);
  w.close();
});

test('weekly plan: the kind for the day first, then the next video; only voiced videos are accepted', async () => {
  const w = await world({ client: { ...one, voiced_only: true, week: { mon: ['doctor'], tue: ['animated'], wed: ['long'], sun: ['poster'] } } });
  assert.match(w.engine.intake('naikurana', vid('music')).problems[0], /voice/);
  for (const [k, type] of [['a1', 'animated'], ['f1', 'farm'], ['d1', 'doctor']]) w.engine.intake('naikurana', vid(k, { type, voice: true }));
  w.engine.intake('naikurana', vid('p1', { type: 'poster', kind: 'image', media: ['a.jpg'] }));
  const c = { ...one, week: { mon: ['doctor'], tue: ['animated'], wed: ['long'], sun: ['poster'] } }, on = (d) => w.engine.pick(c, d)?.key;
  assert.equal(on('2026-12-28'), 'd1'); assert.equal(on('2026-12-29'), 'a1'); assert.equal(on('2026-12-30'), 'f1', 'no long video: next video in line');
  assert.equal(on('2027-01-06'), undefined, 'a poster is not used on a video day'); assert.equal(on('2027-01-03'), 'p1'); w.close();
});
test('posting folder: only what is in it stays in line, a settled hold stays settled', async () => {
  const w = await world({ pair: false }), s = createHttp({ engine: w.engine, store: w.store, clients: { naikurana: base }, mediaDir: w.dir, token: 'TK' }); s.unref(); await new Promise((r) => s.listen(0, r));
  const root = mkdtempSync(join(tmpdir(), 'ap-root-')); cpSync(new URL('../src', import.meta.url), join(root, 'src'), { recursive: true }); mkdirSync(join(root, 'content/naikurana'), { recursive: true });
  const box = join(root, 'ready'), out = join(root, 'out.mp4'); for (const d of ['doctor', 'farm']) mkdirSync(join(box, d), { recursive: true });
  writeFileSync(join(box, 'doctor/ddd.mp4'), 'dddd'); writeFileSync(join(box, 'farm/fff.mp4'), 'ffff'); writeFileSync(join(box, 'farm/new.mp4'), 'n');
  writeFileSync(join(root, 'content/naikurana/queue.json'), JSON.stringify([vid('dd', { media: ['ddd.mp4'], cover: undefined, holds: ['Consent'] }), vid('ff', { media: ['fff.mp4'], cover: undefined }), vid('gone', { media: ['gone.mp4'], cover: undefined })]));
  w.engine.intake('naikurana', vid('old'));
  const run = () => new Promise((ok) => execFile(process.execPath, [join(root, 'src/import.mjs'), 'naikurana', box], { env: { ...process.env, AUTOPILOT_URL: `http://127.0.0.1:${s.address().port}/autopilot`, STUDIO_TOKEN: 'TK' } }, (_e, o, err) => ok(o + err)));
  const st = (k) => w.store.get('naikurana', k)?.status;
  let o = await run(); assert.match(o, /2 sent, 0 unchanged, 1 taken out, 0 failed/, o); assert.match(o, /new\.mp4 has no caption/); assert.equal(st('old'), 'parked'); assert.equal(st('gone'), undefined); assert.equal(w.store.get('naikurana', 'dd').data.type, 'doctor');
  w.store.set('naikurana', 'dd', { holds: [] }); o = await run(); assert.match(o, /0 sent, 2 unchanged, 0 taken out/, o);
  renameSync(join(box, 'farm/fff.mp4'), out); o = await run(); assert.match(o, /1 taken out/, o); assert.equal(st('ff'), 'parked');
  renameSync(out, join(box, 'doctor/fff.mp4')); renameSync(join(box, 'doctor/ddd.mp4'), join(box, 'farm/ddd.mp4')); o = await run(); assert.match(o, /2 sent/, o); assert.equal(st('ff'), 'queued'); assert.equal(w.store.get('naikurana', 'dd').data.type, 'farm'); assert.deepEqual(w.store.get('naikurana', 'dd').holds, []);
  rmSync(root, { recursive: true }); s.close(); w.close();
});
test('Buffer: one approval also posts to Instagram, Facebook and LinkedIn, and the results are checked', async () => {
  const b = { posts: [], uploads: 0, lists: 0, down: false };
  const [s, url] = await listen(async (req, res) => {
    const raw = await body(req), say = (o, code = 200) => { res.statusCode = code; res.end(JSON.stringify(o)); };
    if (req.headers.authorization !== 'Bearer BK') return say({ message: 'bad key' }, 401);
    if (b.down) return say({ message: 'down' }, 503);
    if (req.url === '/up') { b.uploads++; b.meta = req.headers['upload-metadata']; assert.equal(Number(req.headers['upload-length']), raw.length); return say({ id: 'as' + b.uploads, status: 'ready' }, 201); }
    const { query, variables: v } = JSON.parse(raw);
    if (query.includes('organizations')) return say({ data: { account: { organizations: [{ id: 'org' }] } } });
    if (query.includes('channels(')) return say({ data: { channels: ['instagram', 'facebook', 'linkedin'].map((x) => ({ id: 'c-' + x, name: x, service: x, isDisconnected: false, isLocked: false })) } });
    if (query.includes('createPost')) { if (v.input.channelId === b.refuse) return say({ data: { createPost: { message: 'limit reached' } } }); const id = 'b' + (b.posts.length + 1); b.posts.push({ id, input: v.input, status: 'scheduled' }); return say({ data: { createPost: { post: { id } } } }); }
    b.lists++; return say({ data: { posts: { edges: b.posts.map((p) => ({ node: { id: p.id, status: p.status, externalLink: p.link, error: p.error ? { message: p.error } : null } })) } } });
  });
  const client = { ...one, platforms: { x: { time: '18:30', mode: 'postiz' }, instagram: { time: '19:30', mode: 'buffer' }, facebook: { time: '20:00', mode: 'buffer' }, linkedin: { time: '21:00', mode: 'buffer' }, pinterest: { time: '20:30', mode: 'postiz', board: 'b1' } } };
  const w = await world({ client, buffers: { naikurana: createBuffer({ key: 'BK', api: url, uploads: url + '/up' }) } });
  w.engine.intake('naikurana', vid('v1')); await w.engine.tick(); assert.equal(b.posts.length, 0, 'nothing before approval');
  await w.tap('ok'); await w.engine.tick();
  assert.deepEqual(b.posts.map((p) => [p.input.channelId, p.input.dueAt]), [['c-instagram', '2026-12-28T14:00:00.000Z'], ['c-facebook', '2026-12-28T14:30:00.000Z'], ['c-linkedin', '2026-12-28T15:30:00.000Z']]);
  assert.deepEqual(b.posts[0].input.assets, [{ video: { id: 'as1' } }]); assert.equal(b.uploads, 1, 'one upload for all three');
  assert.deepEqual(b.posts[0].input.metadata, { instagram: { type: 'reel', shouldShareToFeed: true } }); assert.equal(b.posts[2].input.metadata, undefined);
  assert.equal(Buffer.from(b.meta.split(',')[1].split(' ')[1], 'base64').toString(), 'org');
  assert.equal(w.posts.size, 1, 'Pinterest still goes through Postiz');
  w.t = ist('2026-12-28T21:20:00'); for (const x of w.posts.values()) { x.state = 'PUBLISHED'; x.releaseURL = 'https://pin/1'; }
  b.down = true; await w.engine.tick(); assert.equal(w.store.get('naikurana', 'v1').status, 'scheduled', 'Buffer out of reach: wait, do not report a failure');
  b.down = false; await w.engine.tick(); assert.equal(b.lists, 0, 'asks Buffer at most every 15 minutes');
  b.posts[0].status = 'sent'; b.posts[0].link = 'https://ig/1'; b.posts[1].status = 'sent'; b.posts[1].link = 'https://fb/1'; b.posts[2].status = 'error'; b.posts[2].error = 'token expired';
  w.t = ist('2026-12-28T21:36:00'); await w.engine.tick();
  assert.equal(w.store.get('naikurana', 'v1').status, 'published'); assert.ok(w.texts().some((t) => t.includes('LinkedIn did not publish') && t.includes('token expired')));
  assert.match(w.texts().at(-1), /https:\/\/ig\/1/); assert.deepEqual(w.site.map((v) => v.url), ['https://ig/1', 'https://fb/1']); w.close();
  b.refuse = 'c-facebook'; const y = await world({ client, buffers: { naikurana: createBuffer({ key: 'BK', api: url, uploads: url + '/up' }) } });
  const before = b.posts.length; y.engine.intake('naikurana', vid('v2')); await y.engine.tick(); await y.tap('ok'); for (let i = 0; i < 4; i++) await y.engine.tick();
  assert.equal(b.posts.length - before, 2, 'the others are not posted again while one is retried'); assert.equal(y.texts().filter((t) => t.includes('limit reached')).length, 1); y.close();
  const n = await world({ client }); n.engine.intake('naikurana', vid('v3')); await n.engine.tick(); await n.tap('ok'); assert.equal(n.texts().filter((t) => t.includes('Buffer is not connected yet')).length, 3, 'without a key: post by hand'); n.close(); s.close();
});
test('post now: only approved posts, brought forward without a double post', async () => {
  const w = await world({ client: one }); w.engine.intake('naikurana', vid('v1')); await w.engine.tick();
  assert.equal((await w.engine.postNow('naikurana', 'v1')).ok, false, 'not approved yet'); assert.equal(w.posts.size, 0);
  await w.tap('ok'); assert.equal(w.posts.size, 3);
  let r = await w.engine.postNow('naikurana', 'v1', ['instagram']); assert.deepEqual(r.sending, ['instagram']);
  const ig = () => [...w.posts.values()].filter((x) => x.b.posts[0].settings.__type === 'instagram');
  assert.equal(ig().length, 1, 'the waiting one was taken back'); assert.equal(ig()[0].b.date, new Date(w.t + 5 * 60_000).toISOString()); assert.equal(w.store.get('naikurana', 'v1').status, 'scheduled');
  w.t += 4 * 60_000; r = await w.engine.postNow('naikurana', 'v1', ['instagram']); assert.equal(r.skipped.instagram, 'going out right now'); assert.equal(ig().length, 1);
  ig()[0].state = 'PUBLISHED'; ig()[0].releaseURL = 'https://ig/1'; w.t += 20 * 60_000; await w.engine.tick();
  r = await w.engine.postNow('naikurana', 'v1', ['instagram', 'youtube']); assert.equal(r.skipped.instagram, 'already live'); assert.deepEqual(r.sending, ['youtube']); assert.equal(ig().length, 1); w.close();
});
