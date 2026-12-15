import { safeRead } from './db';

export interface MediaRow {
  id: string; storage: 'static' | 'db'; path: string | null; variants: { w: number; h: number; src: string }[];
  filename: string; mime: string; width: number | null; height: number | null; alt: string; caption: string | null;
  collection: string; default_slot: string | null; location: string | null; taken_on: string | null; created_at: string; bytes: number | null;
}
export interface Img { src: string; srcset: string; width: number; height: number; alt: string; caption?: string | null; id?: string }

let cache: { at: number; byId: Map<string, MediaRow>; byName: Map<string, MediaRow>; all: MediaRow[] } | null = null;

// Built-in fallback (used only when no database is configured): name → widths.
const STATIC: Record<string, [number, number, number[]]> = {
  hero: [1600, 1067, [960, 1600]], box: [800, 1038, [360, 560, 800]], farm: [900, 675, [600, 900]], founders: [900, 675, [600, 900]],
  seeds: [800, 800, [500, 800]], pod: [800, 800, [500, 800]], cta: [960, 540, [960]], 'pods-sway-poster': [540, 960, []],
  'b-men': [800, 600, [480, 800]], 'b-testo': [800, 600, [480, 800]], 'b-fert': [800, 600, [480, 800]], 'b-gym': [800, 600, [480, 800]],
  'b-women': [800, 600, [480, 800]], 'b-sugar': [480, 360, [480]], 'b-office': [480, 360, [480]], 'b-family': [800, 600, [480, 800]],
};

export async function loadMedia() {
  if (cache && Date.now() - cache.at < 60_000) return cache;
  const all = await safeRead((sql) => sql<MediaRow[]>`select * from media order by created_at desc`, [] as MediaRow[]);
  const byId = new Map(all.map((m) => [m.id, m]));
  const byName = new Map<string, MediaRow>();
  for (const m of [...all].reverse()) byName.set(m.filename, m);
  cache = { at: Date.now(), byId, byName, all };
  return cache;
}
export const clearMediaCache = () => { cache = null; };

export function toImg(m: MediaRow): Img {
  const v = [...(m.variants || [])].sort((a, b) => a.w - b.w);
  const big = v[v.length - 1];
  const small = v.find((x) => x.w >= 480) || v[0] || big;
  return {
    id: m.id,
    src: small?.src || m.path || '',
    srcset: v.map((x) => `${x.src} ${x.w}w`).join(', '),
    width: big?.w || m.width || 800,
    height: big?.h || m.height || 600,
    alt: m.alt || '',
    caption: m.caption,
  };
}

/** Resolves an image reference (media UUID or media filename key) to an <img>-ready object. */
export async function img(ref: string | undefined | null): Promise<Img | null> {
  if (!ref) return null;
  const c = await loadMedia();
  const m = c.byId.get(ref) || c.byName.get(ref);
  if (m) return toImg(m);
  const s = STATIC[ref];
  if (s) {
    const [w, h, ws] = s;
    const list = ws.length ? ws : [w];
    const name = (x: number) => (ws.length ? `/img/${ref}-${x}.webp` : `/img/${ref}.webp`);
    return { src: name(list.find((x) => x >= 480) || list[0]), srcset: list.map((x) => `${name(x)} ${x}w`).join(', '), width: w, height: Math.round((h / w) * w), alt: '' };
  }
  if (ref.startsWith('/')) return { src: ref, srcset: '', width: 800, height: 600, alt: '' };
  return null;
}

export async function defaultSlot(slot: 'farm' | 'founders' | 'box') {
  const c = await loadMedia();
  const m = c.all.find((x) => x.default_slot === slot);
  return m ? toImg(m) : img(slot);
}
