// Per-request helpers shared by layouts and blocks.
import type { AstroGlobal } from 'astro';
import { getSettings, type Settings } from './settings';
import { resolveHref } from './util';

export async function prepare(Astro: AstroGlobal): Promise<Settings> {
  if (Astro.locals.settings) return Astro.locals.settings;
  const s = await getSettings();
  Astro.locals.settings = s;
  Astro.locals.linkCtx = (h: string) => resolveHref(h, { whatsapp: s.site.whatsapp, social: s.social as never });
  return s;
}
export const href = (Astro: AstroGlobal, h?: string) => (Astro.locals.linkCtx ? Astro.locals.linkCtx(h || '#') : h || '#');

export const NAV = {
  products: [['All products', '/shop'], ['Naikurana herbal drink', '/shop/naikurana'], ['Compare packs and prices', '/shop/compare-packs'], ['Gift a pack', '/gift'], ['Order from abroad', '/international']],
  benefits: {
    men: [["Men's health and vitality", '/benefits/mens-health'], ['Testosterone', '/benefits/testosterone'], ['Male fertility', '/benefits/male-fertility'], ['Sports and gym', '/benefits/sports-and-gym']],
    all: [["Women's health", '/benefits/womens-health'], ['Diabetes and sugar', '/benefits/diabetes-and-sugar'], ['Office workers', '/benefits/office-workers'], ['Memory and family', '/benefits/memory-and-family'], ['The science (L-DOPA)', '/science/l-dopa-and-dopamine']],
  },
  story: [['Our story', '/about'], ['Gallery', '/gallery'], ['Quality and lab reports', '/quality'], ['Real vs fake', '/real-naikurana'], ['Reviews', '/reviews']],
  learn: [['Articles', '/learn'], ['FAQ', '/faq'], ['How to grow Naikurana', '/how-to-grow-naikurana']],
} as const;
