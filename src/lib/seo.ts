// Structured data builders (schema.org JSON-LD). Health pages use plain WebPage/Article types: no medical claims markup.
import { LANGS, langOf } from './langs';
import { siteUrl } from './env';
import { mdText } from './md';
import type { Page, Article, Product, Variant } from './content';

const abs = (u: string) => (u.startsWith('http') ? u : siteUrl() + u);

export const LABELS: Record<string, string> = {
  benefits: 'Benefits', science: 'Science', shop: 'Products', learn: 'Articles', policies: 'Policies', lp: 'Offers', quality: 'Quality', consult: 'Ask a doctor',
};
export function crumbsFor(slug: string, title: string): [string, string][] {
  const parts = slug.split('/').filter(Boolean);
  const out: [string, string][] = [['Home', '/']];
  let acc = '';
  // Intermediate crumbs only link to sections that have a real page.
  const HUB: Record<string, string | null> = { benefits: '/benefits', learn: '/learn', science: '/benefits', shop: '/shop', quality: '/quality', consult: '/consult', policies: null, lp: null, order: null };
  parts.forEach((p, i) => {
    acc += '/' + p;
    if (i === parts.length - 1) { out.push([title, acc]); return; }
    const to = p in HUB ? HUB[p] : acc;
    if (to && !out.some(([, u]) => u === to)) out.push([LABELS[p] || p, to]);
  });
  return out;
}
export const collectionLd = (name: string, url: string, items: { title: string; url: string }[], lang = 'en-IN') => ({
  '@type': 'CollectionPage', '@id': url + '#page', url, name, inLanguage: lang, isPartOf: { '@id': siteUrl() + '/#web' },
  mainEntity: { '@type': 'ItemList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.title, url: abs(x.url) })) },
});
export const breadcrumbLd = (c: [string, string][]) => ({
  '@type': 'BreadcrumbList', itemListElement: c.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(url) })),
});

export function faqLd(blocks: { type: string; items?: { q: string; a: string }[] }[]) {
  const qs = blocks.filter((b) => b.type === 'faq').flatMap((b) => b.items || []).filter((x) => x.q && x.a && !/\[CLIENT/i.test(x.a));
  if (!qs.length) return null;
  return { '@type': 'FAQPage', mainEntity: qs.slice(0, 30).map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: mdText(x.a) } })) };
}
export function howToLd(page: Page) {
  const st = page.blocks.find((b) => b.type === 'steps') as { heading?: string; items?: { title: string; text: string }[] } | undefined;
  if (!st?.items?.length) return null;
  return { '@type': 'HowTo', name: st.heading || page.title, step: st.items.map((x, i) => ({ '@type': 'HowToStep', position: i + 1, name: x.title, text: mdText(x.text) })) };
}
export function webPageLd(page: Page, url: string) {
  return { '@type': 'WebPage', '@id': url + '#page', url, name: page.seo?.title || page.title, description: page.seo?.description, isPartOf: { '@id': siteUrl() + '/#web' }, inLanguage: 'en-IN', dateModified: page.updated_at };
}
const rate = (paise: number, region?: string) => ({
  '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: (paise / 100).toFixed(0), currency: 'INR' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN', ...(region ? { addressRegion: region } : {}) },
  deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' }, transitTime: { '@type': 'QuantitativeValue', minValue: 3, maxValue: 7, unitCode: 'DAY' } },
});
export function productLd(product: Product, variants: Variant[], rating?: { avg: number; n: number } | null, ship: { kerala_paise: number; india_paise: number } = { kerala_paise: 0, india_paise: 10000 }) {
  const url = abs('/shop/naikurana');
  const active = variants.filter((v) => v.active);
  const valid = new Date(Date.now() + 180 * 864e5).toISOString().slice(0, 10);
  return {
    '@type': 'ProductGroup', '@id': url + '#product', name: product.name, url, brand: { '@type': 'Brand', name: 'Naikurana' },
    description: product.description || 'Herbal food supplement and health drink made from Naikurana (Mucuna pruriens, velvet bean) seed grown on our farm in Kannur, Kerala.',
    image: [abs('/img/box-800.webp'), abs('/img/seeds-800.webp')], productGroupID: 'NKR', variesBy: 'https://schema.org/size',
    manufacturer: { '@id': siteUrl() + '/#org' }, countryOfOrigin: 'IN',
    ...(rating && rating.n >= 5 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: rating.avg.toFixed(1), reviewCount: rating.n } } : {}),
    hasVariant: active.map((v) => ({
      '@type': 'Product', sku: v.sku, name: `Naikurana ${v.label}`, size: v.short, image: abs('/img/box-800.webp'),
      offers: { '@type': 'Offer', url: `${url}?pack=${v.sku}`, priceCurrency: 'INR', price: (v.price_paise / 100).toFixed(2), priceValidUntil: valid,
        availability: v.track_stock && v.stock <= 0 ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition',
        seller: { '@id': siteUrl() + '/#org' },
        shippingDetails: [rate(ship.kerala_paise, 'KL'), rate(ship.india_paise)],
        hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'IN', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 2, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/FreeReturn', merchantReturnLink: abs('/policies/refunds') } },
    })),
  };
}
/** Only a named person counts as a reviewer; automatic labels must never be shown as a medical or editorial review. */
export const realReviewer = (r?: string | null) => !!r && !/auto|editorial|\bAI\b|team/i.test(r);
export function articleLd(a: Article, url: string, image?: string) {
  return {
    '@type': 'BlogPosting', '@id': url + '#article', headline: a.title, description: a.excerpt, url, mainEntityOfPage: url, inLanguage: LANGS[langOf(a.lang)].bcp,
    image: image ? [abs(image)] : [abs('/img/seeds-800.webp')], datePublished: a.published_at, dateModified: a.updated_at || a.published_at,
    author: { '@type': a.author && a.author !== 'Naikurana team' ? 'Person' : 'Organization', name: a.author || 'Naikurana team' },
    ...(realReviewer(a.reviewed_by) ? { reviewedBy: { '@type': 'Person', name: a.reviewed_by } } : {}),
    publisher: { '@id': siteUrl() + '/#org' }, keywords: [a.target_keyword, ...(a.tags || [])].filter(Boolean).join(', '),
  };
}
