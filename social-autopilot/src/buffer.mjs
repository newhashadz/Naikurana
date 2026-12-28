// Buffer API: Instagram, Facebook and LinkedIn for a brand that has no app of its own on those networks.
// Free plan: 3 channels, 10 waiting posts each, 250 requests a day. One key per brand, from the environment.
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';

const STATE = { sent: 'PUBLISHED', error: 'ERROR' };

export function metadataFor(platform, item) {
  if (platform === 'instagram') return { instagram: { type: item.kind === 'video' ? 'reel' : 'post', shouldShareToFeed: true, ...(item.made_with_ai ? { isAiGenerated: true } : {}) } };
  if (platform === 'facebook') return { facebook: { type: 'post' } };
  return undefined;
}

export function createBuffer({ key, api = 'https://api.buffer.com', uploads = 'https://uploads.buffer.com/uploads', fetch: f = fetch }) {
  let org;
  async function read(r) {
    const text = await r.text(); let j; try { j = JSON.parse(text); } catch { j = null; }
    if (!r.ok || j?.errors?.length) throw new Error(`Buffer ${r.status}: ${String(j?.errors?.[0]?.message || j?.message || text).slice(0, 200)}`);
    return j;
  }
  const call = async (query, variables) => (await read(await f(api, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(60_000) }))).data;
  async function organization() {
    if (!org) org = (await call('query { account { organizations { id } } }')).account.organizations[0]?.id;
    if (!org) throw new Error('Buffer has no organization for this key');
    return org;
  }
  async function connected() {
    const d = await call('query C($input: ChannelsInput!) { channels(input: $input) { id name service isDisconnected isLocked } }', { input: { organizationId: await organization() } });
    return d.channels.filter((c) => !c.isDisconnected && !c.isLocked);
  }
  return {
    /** { instagram: {id, name}, ... } */
    async channels() {
      const out = {};
      for (const c of await connected()) if (['instagram', 'facebook', 'linkedin'].includes(c.service)) out[c.service] ||= { id: c.id, name: c.name };
      return out;
    },
    async upload(path) {
      const bytes = await readFile(path), b64 = (s) => Buffer.from(s).toString('base64');
      const j = await read(await f(uploads, { method: 'POST', body: bytes, signal: AbortSignal.timeout(180_000), headers: { Authorization: `Bearer ${key}`, 'Tus-Resumable': '1.0.0', 'Content-Type': 'application/offset+octet-stream', 'Upload-Length': String(bytes.length), 'Upload-Metadata': `filename ${b64(basename(path))},organizationId ${b64(await organization())}` } }));
      if (!j?.id) throw new Error('Buffer did not return a file id');
      return { id: j.id, type: /\.mp4$/i.test(path) ? 'video' : 'image' };
    },
    async schedule({ integration, platform, item, content, media, when }) {
      const input = { channelId: integration.id, text: content, schedulingType: 'automatic', mode: 'customScheduled', dueAt: new Date(when).toISOString(), assets: media.map((m) => ({ [m.type]: { id: m.id } })) };
      const metadata = metadataFor(platform, item); if (metadata) input.metadata = metadata;
      const r = (await call('mutation P($input: CreatePostInput!) { createPost(input: $input) { ... on PostActionSuccess { post { id } } ... on MutationError { message } } }', { input })).createPost;
      if (!r?.post?.id) throw new Error(`Buffer: ${String(r?.message || 'no post id came back').slice(0, 200)}`);
      return r.post.id;
    },
    /** The newest posts, in the same shape as Postiz gives them. */
    async posts() {
      const ids = (await connected()).map((c) => c.id); if (!ids.length) throw new Error('Buffer has no connected channels');
      const d = await call('query L($input: PostsInput!) { posts(first: 50, input: $input) { edges { node { id status externalLink error { message } } } } }', { input: { organizationId: await organization(), sort: [{ field: 'dueAt', direction: 'desc' }], filter: { channelIds: ids } } });
      return (d.posts.edges || []).map(({ node: n }) => ({ id: n.id, state: STATE[n.status] || 'QUEUE', releaseURL: n.externalLink, error: n.error?.message }));
    },
  };
}
