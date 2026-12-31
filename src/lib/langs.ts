// Languages an article can be written in. English is the default; the others pair with an English guide through alt_slug.
export type Lang = 'en' | 'ml' | 'ta';
export const LANGS: Record<Lang, { bcp: string; og: string; name: string; read: string; faq: string; more: string; cta: { heading: string; text: string; buy: string; ask: string }; home?: string }> = {
  en: { bcp: 'en-IN', og: 'en_IN', name: 'English', read: 'Read in English', faq: 'Questions', more: 'More to read',
    cta: { heading: 'Try Naikurana from our farm', text: 'Start with the 1-month pack, or take the 3-month course.', buy: 'Shop now', ask: 'Ask on WhatsApp' } },
  ml: { bcp: 'ml-IN', og: 'ml_IN', name: 'മലയാളം', read: 'മലയാളത്തിൽ വായിക്കുക', faq: 'പൊതുവായ ചോദ്യങ്ങൾ', more: 'കൂടുതൽ വായിക്കാം', home: '/ml',
    cta: { heading: 'ഞങ്ങളുടെ കൃഷിയിടത്തിൽ നിന്ന് നായ്ക്കുരണ', text: 'ഒരു മാസത്തെ പായ്ക്കിൽ തുടങ്ങാം. കേരളത്തിൽ ഡെലിവറി സൗജന്യം.', buy: 'വാങ്ങാം', ask: 'വാട്സാപ്പിൽ ചോദിക്കാം' } },
  ta: { bcp: 'ta-IN', og: 'ta_IN', name: 'தமிழ்', read: 'தமிழில் படிக்க', faq: 'பொதுவான கேள்விகள்', more: 'மேலும் படிக்க',
    cta: { heading: 'எங்கள் பண்ணையிலிருந்து நாய்க்குரணா', text: '1 மாத பேக்கில் தொடங்கலாம். தமிழ்நாட்டுக்கு டெலிவரி கட்டணம் ₹100.', buy: 'வாங்க', ask: 'வாட்ஸ்அப்பில் கேட்க' } },
};
export const langOf = (l?: string | null): Lang => (l === 'ml' || l === 'ta' ? l : 'en');

/** Every live language version of the same guide, English first. Empty when there is only one. */
export function versionsOf<T extends { slug: string; lang?: string; alt_slug?: string | null }>(a: { slug: string; lang?: string; alt_slug?: string | null }, all: T[]): T[] {
  const en = langOf(a.lang) === 'en' ? a.slug : a.alt_slug;
  if (!en) return [];
  const v = all.filter((x) => (langOf(x.lang) === 'en' ? x.slug === en : x.alt_slug === en));
  v.sort((x, y) => Object.keys(LANGS).indexOf(langOf(x.lang)) - Object.keys(LANGS).indexOf(langOf(y.lang)));
  return v.length > 1 && langOf(v[0].lang) === 'en' ? v : [];
}
