// Guides added 28 Dec 2026 from real Google searches (Search Console, 18 to 26 Dec 2026):
// people search for "naikurana parippu", its price, and നായ്ക്കുരണ പരിപ്പ് വില, and no page answered that.
import { DOCTOR } from './articles-3.js';
import { DOCTOR_ML } from './articles-ml.js';

const PROCESSING = [
  { label: 'Siddhuraju P, Becker K. Domestic processing methods and antinutrients in Mucuna pruriens var. utilis. J Agric Food Chem. 2001.', url: 'https://agris.fao.org/search/en/records/65df160c0f3e94b9e5d4dde3' },
  { label: 'Mugendi JB et al. Processing technique and the nutrition of mucuna bean. African Journal of Food Science. 2010.', url: 'https://core.ac.uk/download/80887295.pdf' },
];

export const ARTICLES_4 = [
  {
    slug: 'naikurana-parippu-seed', category: 'Family', cover: 'seeds',
    title: 'Naikurana Parippu: What the Seed Is, Its Benefits and Price',
    excerpt: 'Naikurana parippu is the seed inside the itchy pod. What it holds, how it is cleaned, why it is not eaten raw, and how it differs from the powder.',
    target_keyword: 'naikurana parippu', related_page: '/shop/naikurana', tags: ['naikurana seed', 'parippu', 'podi'],
    seo: { title: 'Naikurana Parippu (Seed): Benefits, Uses and Price', description: 'Naikurana parippu is the velvet bean seed. See its protein and L-DOPA, traditional uses, why it is not eaten raw, and seed or powder (podi): which to buy.' },
    body_md: `**Quick answer:** Naikurana parippu (നായ്ക്കുരണ പരിപ്പ്) is the seed inside the hairy Naikurana pod, *Mucuna pruriens* or velvet bean. It is rich in plant protein and fibre and holds natural L-DOPA. It must be de-haired and properly processed before use. Most families buy it as a ready powder, called **Naikurana podi**.

| | Parippu (seed) | Podi (powder) |
|---|---|---|
| What it is | The whole seed from the pod | The processed seed, finely milled |
| Ready to take? | No, it needs cleaning and processing | Yes, stir into milk or warm water |
| Main risk | Leftover pod hairs, uneven processing | Buying from an unknown source |
| Easy to check? | Hard at home | Yes, if the seller shows a lab report |

## What is in Naikurana parippu?
Our lab reports on our own seed show, per 100 g:

- **Plant protein:** about 37 g
- **Dietary fibre:** about 19 g
- **Natural L-DOPA:** 3.61% to 4.88%, depending on the crop

L-DOPA is what the body uses to make dopamine. Here is [L-DOPA explained simply](/learn/what-is-l-dopa).

## What are the benefits of Naikurana parippu?
In Ayurveda the seed is called kapikacchu and is placed among the foods taken for strength (*balya*) and vitality (*vajikarana*). In Kerala, families have taken it in warm milk to stay strong and active. Read what is known, and what is still not proven, for [men, women and elders](/benefits).

## Can you eat Naikurana parippu raw?
No. Raw seed carries its full L-DOPA and other natural compounds that upset digestion, and too much L-DOPA can cause nausea and vomiting. Studies show that cooking and pressure-cooking lower these compounds better than soaking alone. Do not collect wild pods and grind them at home: the [golden hairs](/learn/why-naikurana-pods-itch) cause a strong itch.

## How is the seed made ready?
1. Ripe, dry pods are picked by hand with gloves.
2. The seeds are taken out and every hair is removed.
3. They are washed and sun-dried.
4. They are traditionally processed, then milled into a fine powder.
5. Each batch is tested before packing.

See each step in [how Naikurana is made](/learn/how-naikurana-is-made).

## What is the price of Naikurana parippu?
Loose seed has no fixed price. It changes with the season, the place and how well it was cleaned. We do not sell loose seed. We sell the processed, lab-tested powder in a **1-month pack for ₹1,300** and a **3-month pack for ₹3,600**. Delivery is free in Kerala and ₹100 for the rest of India. [Compare the packs](/shop/compare-packs).

## Seed or powder: which should you buy?
Buy seed only to plant it ([how to grow Naikurana](/how-to-grow-naikurana)). For daily use, a tested powder is simpler and safer. Before you buy from anyone, use our [7 checks for real Naikurana](/real-naikurana).

## Who should not take it?
Pregnant and breastfeeding women, and anyone on tablets for Parkinson's or mental health unless their doctor agrees. The full list is in [is Mucuna pruriens safe?](/learn/mucuna-pruriens-side-effects)

${DOCTOR}`,
    faqs: [
      { q: 'What is Naikurana parippu in English?', a: 'Velvet bean seed, also called cowhage or cowitch seed. The botanical name is Mucuna pruriens.' },
      { q: 'What is Naikurana parippu called in Hindi and Tamil?', a: 'In Hindi it is kaunch beej (कौंच बीज). In Tamil the plant is poonaikkali (பூனைக்காலி).' },
      { q: 'Is Naikurana podi the same as parippu?', a: 'Podi means powder. Naikurana podi is the parippu after it has been de-haired, processed and milled.' },
      { q: 'What is the price of Naikurana powder?', a: 'Our 1-month pack is ₹1,300 and the 3-month pack is ₹3,600. Delivery is free in Kerala and ₹100 for the rest of India.' },
    ],
    sources: PROCESSING,
  },
  {
    lang: 'ml', alt_slug: 'naikurana-parippu-seed', slug: 'naikurana-parippu-malayalam', category: 'Family', cover: 'seeds',
    title: 'നായ്ക്കുരണ പരിപ്പ്: ഗുണങ്ങൾ, ഉപയോഗം, വില',
    excerpt: 'നായ്ക്കുരണ പരിപ്പിൽ എന്താണുള്ളത്, പച്ചയ്ക്ക് കഴിക്കാമോ, പരിപ്പും പൊടിയും തമ്മിലുള്ള വ്യത്യാസം, വില.',
    target_keyword: 'നായ്ക്കുരണ പരിപ്പ്', related_page: '/shop/naikurana', tags: ['നായ്ക്കുരണ പരിപ്പ്', 'നായ്ക്കുരണ പൊടി'],
    seo: { title: 'നായ്ക്കുരണ പരിപ്പ്: ഗുണങ്ങൾ, ഉപയോഗം, വില', description: 'നായ്ക്കുരണ പരിപ്പിന്റെ ഗുണങ്ങൾ, പച്ചയ്ക്ക് കഴിക്കാത്തത് എന്തുകൊണ്ട്, പരിപ്പും പൊടിയും തമ്മിലുള്ള വ്യത്യാസം, പൊടിയുടെ വില: ലളിതമായി.' },
    body_md: `**ചുരുക്കത്തിൽ:** നായ്ക്കുരണയുടെ രോമമുള്ള കായയ്ക്കുള്ളിലെ വിത്താണ് നായ്ക്കുരണ പരിപ്പ് (*Mucuna pruriens*, velvet bean). ഇതിൽ സസ്യ പ്രോട്ടീനും നാരും സ്വാഭാവിക L-DOPA-യും ഉണ്ട്. രോമം പൂർണമായി നീക്കി സംസ്കരിച്ച ശേഷം മാത്രമേ ഉപയോഗിക്കാവൂ.

| | പരിപ്പ് | പൊടി |
|---|---|---|
| എന്താണ് | കായയ്ക്കുള്ളിലെ വിത്ത് | സംസ്കരിച്ച് പൊടിച്ച പരിപ്പ് |
| നേരിട്ട് കഴിക്കാമോ | ഇല്ല, സംസ്കരിക്കണം | പാലിലോ ചെറുചൂടുവെള്ളത്തിലോ ചേർത്ത് കഴിക്കാം |

## നായ്ക്കുരണ പരിപ്പിൽ എന്തുണ്ട്?
ഞങ്ങളുടെ ലാബ് റിപ്പോർട്ട് പ്രകാരം 100 ഗ്രാമിൽ:

- **പ്രോട്ടീൻ:** ഏകദേശം 37 ഗ്രാം
- **നാരുകൾ:** ഏകദേശം 19 ഗ്രാം
- **സ്വാഭാവിക L-DOPA:** 3.61 മുതൽ 4.88% വരെ

ബലത്തിനും ഉന്മേഷത്തിനുമായി പരമ്പരാഗതമായി പാലിൽ ചേർത്ത് കഴിച്ചുവരുന്നു. കൂടുതൽ: [നായ്ക്കുരണയുടെ ഗുണങ്ങൾ](/learn/naikurana-gunangal-malayalam).

## പരിപ്പ് പച്ചയ്ക്ക് കഴിക്കാമോ?
പാടില്ല. പച്ചപ്പരിപ്പിൽ L-DOPA-യും ദഹനത്തെ ബാധിക്കുന്ന മറ്റു ഘടകങ്ങളും കൂടുതലാണ്. ഇത് ഓക്കാനവും ഛർദിയും ഉണ്ടാക്കാം. കുതിർക്കുന്നതിനേക്കാൾ വേവിക്കുന്നതാണ് ഇവ കുറയ്ക്കാൻ നല്ലതെന്ന് പഠനങ്ങൾ പറയുന്നു. കാട്ടിൽ നിന്ന് കായ പറിച്ച് വീട്ടിൽ പൊടിക്കരുത്. കായയുടെ രോമം കടുത്ത ചൊറിച്ചിൽ ഉണ്ടാക്കും.

## നായ്ക്കുരണ പരിപ്പിന്റെ വില എത്രയാണ്?
പരിപ്പിന് സ്ഥിരമായ വിലയില്ല. സീസണും സ്ഥലവും വൃത്തിയാക്കിയ രീതിയും അനുസരിച്ച് വില മാറും. ഞങ്ങൾ പരിപ്പ് വിൽക്കുന്നില്ല. സംസ്കരിച്ച് ലാബിൽ പരിശോധിച്ച പൊടിയാണ് വിൽക്കുന്നത്:

- **1 മാസത്തെ പായ്ക്ക്:** ₹1,300
- **3 മാസത്തെ പായ്ക്ക്:** ₹3,600

കേരളത്തിൽ ഡെലിവറി സൗജന്യമാണ്. ഇന്ത്യയിൽ മറ്റിടങ്ങളിൽ ₹100. [പായ്ക്കുകൾ കാണാം](/shop/naikurana).

## ആരൊക്കെ കഴിക്കരുത്?
ഗർഭിണികളും മുലയൂട്ടുന്ന അമ്മമാരും കഴിക്കരുത്. പാർക്കിൻസൺസിനോ മാനസികാരോഗ്യത്തിനോ ഗുളിക കഴിക്കുന്നവർ ഡോക്ടർ പറയാതെ കഴിക്കരുത്.

${DOCTOR_ML}`,
    faqs: [
      { q: 'നായ്ക്കുരണ പരിപ്പിന്റെ ഇംഗ്ലീഷ് പേര് എന്താണ്?', a: 'Velvet bean seed. ശാസ്ത്രീയ നാമം Mucuna pruriens.' },
      { q: 'നായ്ക്കുരണ പൊടിയുടെ വില എത്രയാണ്?', a: '1 മാസത്തെ പായ്ക്കിന് ₹1,300, 3 മാസത്തെ പായ്ക്കിന് ₹3,600. കേരളത്തിൽ ഡെലിവറി സൗജന്യമാണ്.' },
    ],
    sources: PROCESSING,
  },
];
