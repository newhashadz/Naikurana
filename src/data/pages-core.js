// Seed content: Home, Benefits hub, the 8 benefit pages and the Science page.
// Copy from update5/49_Page_Content_and_Layouts.md (v5 client rules R1–R17). Editable in Admin → Pages.
// ⚖ pages carry requires_legal_review = true (Doc 53 §2).

const L = (label, url) => ({ label, url });
const shop = L('Shop now', '/shop/naikurana');
const three = L('Start the 3-month pack', '/shop/naikurana?pack=NKR-090');
const wa = (code) => L('Ask on WhatsApp', `wa:${code}`);
const DISCLAIMER_FAQ = { q: 'Is Naikurana a supplement or a treatment?', a: 'Naikurana is a herbal food supplement and health drink, made from a seed families have eaten for generations.' };

export const BENEFIT_CARDS = [
  { title: "Men's health and vitality", text: 'For strength, desire and stamina in your 40s, 50s and 60s.', url: '/benefits/mens-health', image: 'b-men' },
  { title: 'Testosterone', text: 'Supports healthy male hormone levels, naturally.', url: '/benefits/testosterone', image: 'b-testo' },
  { title: 'Male fertility', text: 'Supports sperm count, motility and morphology, with the right food habits.', url: '/benefits/male-fertility', image: 'b-fert' },
  { title: 'Sports and gym', text: 'Natural plant protein for bones, muscles and energy.', url: '/benefits/sports-and-gym', image: 'b-gym' },
  { title: "Women's health", text: 'Nourishment for regular cycles and monthly comfort.', url: '/benefits/womens-health', image: 'b-women' },
  { title: 'Diabetes and sugar', text: 'A high-fibre, high-protein health drink for people watching their sugar.', url: '/benefits/diabetes-and-sugar', image: 'b-sugar' },
  { title: 'Office workers', text: 'Morning energy that lasts till evening, and daily immunity.', url: '/benefits/office-workers', image: 'b-office' },
  { title: 'Memory and family', text: "For children's focus and elders' strength.", url: '/benefits/memory-and-family', image: 'b-family' },
];

const related = (...urls) => ({
  type: 'related', heading: 'Keep reading',
  items: urls.map((u) => {
    const c = BENEFIT_CARDS.find((x) => x.url === u);
    if (c) return { title: c.title, text: c.text, url: u };
    if (u === '/science/l-dopa-and-dopamine') return { title: 'The science', text: 'How natural L-DOPA becomes dopamine in your body.', url: u };
    if (u === '/how-to-use') return { title: 'How to take it', text: 'Twice a day: the right times and the right mix.', url: u };
    if (u === '/consult') return { title: 'Ask a doctor', text: 'A private ₹100 call with an Ayurvedic doctor, credited to your first order.', url: u };
    return { title: u, text: '', url: u };
  }),
});

const benefit = (o) => ({
  template: 'benefit', status: 'published', ...o,
  seo: { title: o.seoTitle, description: o.meta, keyword: o.keyword },
});

export const CORE_PAGES = [
  // ─────────────────────────── 1. Home ───────────────────────────
  {
    slug: '', template: 'home', status: 'published', system: true, page_code: 'HOME',
    title: 'Home: What is Naikurana',
    seo: {
      title: 'Naikurana Powder From Our Own Kannur Farm | Uses, Price', keyword: 'naikurana',
      description: 'Naikurana (നായ്ക്കുരണ, velvet bean), grown by one family in Kannur and lab-tested. What it is, how to take it in milk, and packs from ₹1,300. We ship worldwide.',
    },
    blocks: [
      { type: 'home_hero', eyebrow: 'Herbal food supplement and health drink from Kannur, Kerala', h1: 'What is Naikurana?',
        intro: 'Naikurana is the seed of a climbing bean plant, *Mucuna pruriens*, known in English as the velvet bean. Families in Kerala have taken it for generations to stay strong and active. We grow it on our own farm in Kannur and turn it into a simple herbal health drink for the whole family.',
        primary: L('Shop now', '#shop'), secondary: L('See the benefits', '#benefits'), image: 'hero', box_image: 'box', trust: true },
      { type: 'proof_rail', heading: 'From our farm, by our family.', sub: 'Every pack starts on our own land in Kannur, cared for by the family who started it.' },
      { type: 'plant', heading: 'The plant behind Naikurana', sub: 'A climbing vine of the tropical hills, its curved pods and the seeds inside them.',
        pod_title: 'The pod', pod_text: 'Naikurana grows as a curved pod, about 5 to 10 cm long, hanging in bunches from a climbing vine. Each pod is covered in fine, golden-brown hairs.',
        pod_video: '/img/pods-sway.mp4', pod_poster: 'pods-sway-poster',
        names_title: 'Its many names',
        names: [
          { lang: 'Malayalam', name: 'നായ്ക്കുരണ' }, { lang: 'Also spelled', name: 'Naikkurana' }, { lang: 'English', name: 'Velvet bean, cowhage' },
          { lang: 'Botanical', name: 'Mucuna pruriens' }, { lang: 'Ayurveda', name: 'Kapikacchu, Atmagupta' }, { lang: 'Hindi', name: 'Kaunch beej' },
        ],
        seed_title: 'The seeds', seed_text: 'Open the pod and you find glossy seeds, marked with a pattern much like a quail egg. These seeds are what we use.', seed_image: 'seeds',
        grow_title: 'Where it grows', grow_text: "Across the warm tropical belt of the world. Plants from tropical hilly land, like the slopes of Kerala's Western Ghats, are known for the richest seed. Our farm in Kannur sits on exactly this kind of land.", grow_image: 'farm',
        name_title: 'Why the name Naikurana?', name_text: "The hairs on the pod lie flat like a dog's fur. In Malayalam, *nāy* means dog, and so the plant came to be called Naikurana. Our seeds are carefully de-haired, so the hairs never reach your cup." },
      { type: 'scroll_story', heading: 'From our vine to your cup', sub: 'Scroll slowly. Follow one pod on its way to you.', items: [
        { title: 'It grows on our farm', text: 'Naikurana climbs the trellis on our land in Kannur. The pods hang in bunches and ripen in the sun.', pod: '1' },
        { title: 'Picked when ripe', text: 'We pick the pods by hand once they are mature and dry, then open them to take out the seeds.', pod: '3' },
        { title: 'Cleaned and de-haired', text: 'The fine hairs of the pod never reach your pack. Only cleaned, de-haired seeds are used.', pod: '4' },
        { title: 'Tested in the lab', text: 'Each batch is checked for natural L-DOPA and protein. You can see the reports on our [Quality page](/quality).', pod: '6' },
        { title: 'Into your warm cup', text: 'Stir it into boiled milk or warm water, once in the morning and once at night.', pod: '2' },
      ] },
      { type: 'five', heading: 'One natural supplement for five parts of your life', sub: 'What families have valued Naikurana for, for generations.' },
      { type: 'family', heading: 'Everyone in the family can take it', sub: 'Naikurana is not just for one problem or one person. It is a daily health drink that men, women, elderly parents and children (in a smaller serving) can all take.', tint: true },
      { type: 'benefit_grid', anchor: 'benefits', dark: true, eyebrow: 'For men', heading: "Men's health, strength and vitality", sub: 'The reasons most men first look for Naikurana, explained simply.',
        note: 'Private questions? Talk to our Ayurvedic doctor first.', consult_button: true, items: BENEFIT_CARDS.slice(0, 4) },
      { type: 'benefit_grid', eyebrow: 'For everyone', heading: 'Explore Naikurana for the whole family', sub: 'Women, people watching their sugar, busy office workers, children and elders.', science_link: true, items: BENEFIT_CARDS.slice(4) },
      { type: 'dose_product', anchor: 'shop', heading: 'Two warm cups a day', sub: 'Simple to take, and the same for the whole family, with a smaller serving for children.' },
      { type: 'faq', heading: 'Quick questions', items: [
        { q: 'What is Naikurana in English?', a: 'Velvet bean, botanical name *Mucuna pruriens*. In Hindi it is kaunch beej; in Ayurveda, kapikacchu.' },
        { q: 'Who can take Naikurana?', a: 'Men, women, elderly parents and children (one-fourth serving). Pregnant women and breastfeeding mothers should not take it.' },
        { q: 'How do I take it?', a: 'Twice a day: in the morning on an empty stomach and at night after dinner, about 30 minutes before sleep. Mix it in boiled milk, diluted milk or warm water.' },
        DISCLAIMER_FAQ,
        { q: 'Will the pod hairs make me itch?', a: 'No. We use only de-haired, processed seeds.' },
      ] },
      { type: 'final_cta', heading: "Start your family's Naikurana habit", text: 'One warm cup in the morning and one at night, from our farm to your home.', image: 'cta' },
    ],
  },

  // ─────────────────────────── 2. Benefits hub ───────────────────────────
  {
    slug: 'benefits', template: 'hub', status: 'published', system: true, page_code: 'BEN', requires_legal_review: true,
    title: 'Benefits for the whole family',
    seo: { title: 'Naikurana Powder Benefits for Men, Women and Elders', keyword: 'naikurana benefits', description: 'Naikurana powder benefits, explained honestly: strength, stamina, memory and daily energy for men, women and elderly parents, and who should not take it.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Naikurana benefits', h1: 'Naikurana Benefits for Men, Women, Elders and Children',
        intro: 'Many people think Naikurana is only for men\'s marital problems. It is much more than that. Naikurana is a nourishing herbal food supplement that supports memory, brain power, physical strength, work efficiency and sexual wellness, for everyone in the family.',
        image: 'family', primary: shop, secondary: L('Find your benefit', '#find') },
      { type: 'five', heading: 'One natural supplement for five parts of your life' },
      { type: 'list', heading: 'Many benefits in one natural supplement', style: 'tiles', tint: true,
        intro: 'Most health drinks do one job: protein, or energy, or a few vitamins. Naikurana brings natural plant protein, fibre and natural L-DOPA together in one seed, and has been valued for generations for strength, vitality and marital wellness. One cup in the morning, one at night.',
        items: [{ text: '**Natural plant protein**' }, { text: '**Natural L-DOPA**' }, { text: '**Dietary fibre**' }, { text: '**Traditional vitality food**' }] },
      { type: 'cards', anchor: 'find', heading: "Who it's for", sub: 'Pick the person you are buying for.', items: [
        { icon: 'user', title: 'For men', text: 'Strength and stamina · desire and vitality in your 40s, 50s and 60s · healthy testosterone and sperm health.', url: '/benefits/mens-health' },
        { icon: 'heart', title: 'For women', text: 'Regular, comfortable cycles · nourishment for egg health · energy for home and work.', url: '/benefits/womens-health' },
        { icon: 'users', title: 'For elderly parents', text: 'Strength in bones and muscles · memory and alertness · a warm night-time cup.', url: '/benefits/memory-and-family' },
        { icon: 'baby', title: 'For children (¼ serving)', text: 'Memory and focus for studies · growing strength.', url: '/benefits/memory-and-family' },
      ] },
      { type: 'benefit_grid', heading: 'Explore every benefit', science_link: true, items: BENEFIT_CARDS },
      { type: 'dosage' },
      { type: 'proof_rail' },
      { type: 'faq', heading: 'Questions about the benefits', items: [
        { q: 'Can my whole family take the same pack?', a: 'Yes. Adults take the full serving twice a day and children take one-fourth. Pregnant women and breastfeeding mothers should not take it.' },
        { q: 'How long before we notice a difference?', a: '[CLIENT TO CONFIRM typical timeline]. Most families take it as a daily habit for at least three months.' },
        { q: 'Is it only for men?', a: 'No. Women, elderly parents and children (one-fourth serving) take it too. See the page for each person above.' },
        { q: 'Do I need to change my diet?', a: 'There is no strict diet (pathyam). The only exception is when you take it for sperm count, motility or morphology: then follow our [food guidance](/benefits/male-fertility#food-guidance).' },
      ] },
      { type: 'cta_band', heading: 'Choose your pack', text: 'Start with 1 month, or take the 3-month course the studies used.', primary: L('Choose your pack', '/shop/naikurana'), secondary: wa('BEN') },
    ],
  },

  // ─────────────────────────── 3. Men's health ⚖ ───────────────────────────
  benefit({
    slug: 'benefits/mens-health', page_code: 'MEN', requires_legal_review: true, title: "Men's health and libido",
    seoTitle: 'Naikurana for Men: Strength and Stamina at 40, 50, 60', keyword: 'naikurana for men',
    meta: "Naikurana for men's strength, stamina and desire in your 40s, 50s and 60s. A traditional herbal food supplement from our Kerala farm, taken twice a day in milk.",
    blocks: [
      { type: 'page_hero', eyebrow: 'Benefits · For men', h1: "Naikurana for Men's Strength, Stamina and Desire", intro: 'A traditional herbal food supplement that men have trusted for generations, for strength, stamina and a healthy married life.', image: 'b-men', primary: three, secondary: wa('MEN') },
      { type: 'quick_answer', text: 'Naikurana (*Mucuna pruriens*, velvet bean) has been valued in Ayurveda for centuries as a vitality food for men (vajikarana). It naturally contains L-DOPA, the building block of dopamine, and is rich in plant protein. Men take it twice a day in milk to support strength, stamina and desire, alongside healthy habits.' },
      { type: 'proof_rail' },
      { type: 'situations', heading: 'Is this you?', items: [
        { text: 'In my 40s, work stress leaves little energy for my family.' }, { text: 'In my 50s, I feel my strength and interest are not what they were.' },
        { text: 'In my 60s, I want to stay active and close to my partner.' }, { text: 'I feel tired and low on stamina by evening.' } ] },
      { type: 'cards', heading: 'How Naikurana supports you', tint: true, items: [
        { icon: 'heart', title: 'Desire and interest', text: 'A traditional vitality food. Its natural L-DOPA is the building block of dopamine, the body\'s "drive and reward" messenger linked to motivation and desire.' },
        { icon: 'strength', title: 'Strength and stamina', text: '37 g of plant protein per 100 g (our lab report K2038) to support physical strength through the day.' },
        { icon: 'bulb', title: 'Healthy male hormones', text: 'See how it supports your body\'s own levels on the [testosterone page](/benefits/testosterone).', url: '/benefits/testosterone' },
        { icon: 'users', title: 'Confidence in married life', text: 'Valued for generations to support a healthy, satisfying married life.' } ] },
      { type: 'cards', heading: "Men's health by age", items: [
        { icon: 'clock', title: 'In your 40s', text: 'Long hours, stress and less sleep start to show. A morning cup supports energy for the day; a night cup supports rest and vitality.' },
        { icon: 'run', title: 'In your 50s', text: "Natural changes in strength and drive are common. Naikurana's protein and natural L-DOPA support strength and interest, with regular walking and good food." },
        { icon: 'moon', title: 'In your 60s', text: 'Staying active keeps you close to your family and partner. A warm cup of Naikurana in milk at night is an easy daily habit.' } ] },
      { type: 'richtext', heading: "What's behind it", body: "- Ayurveda's **Kapikacchu**, from the *vajikarana* and *balya* traditions [BAMS reviewer to add classical reference].\n- Natural L-DOPA measured in our seed: **3.61 to 4.88%** (lab reports K2038 and K2039).\n- Read [the science of L-DOPA and dopamine](/science/l-dopa-and-dopamine)." },
      { type: 'product_card', heading: 'Start with the pack that suits you', default_sku: 'NKR-090' },
      { type: 'dosage', tip: 'Many men prefer the night cup in warm milk, about 30 minutes before sleep.' },
      { type: 'lifestyle', long: true, tips: [{ text: 'Walk 30 minutes a day' }, { text: 'Keep your weight in check' }, { text: 'Limit alcohol and stop smoking' }, { text: 'Sleep 7 hours' }, { text: 'Talk openly with your partner' }, { text: 'Manage work stress' }] },
      { type: 'faq', items: [
        { q: 'At what age can men start?', a: 'Any adult age. Many men start in their 40s, 50s or 60s.' },
        { q: 'Can I take it with my wife?', a: 'Yes, except during her pregnancy or while she is breastfeeding.' },
        { q: 'How long should I take it?', a: '[CLIENT TO CONFIRM, e.g. at least 3 months]. The 3-month pack is the most popular choice.' },
        { q: 'Do I need to avoid any food?', a: 'No, there is no strict pathyam.' } ] },
      related('/benefits/testosterone', '/benefits/male-fertility', '/consult'),
      { type: 'cta_band', heading: 'Strength for every decade', text: 'Two warm cups a day, from our farm in Kannur.', primary: three, secondary: wa('MEN') },
    ],
  }),

  // ─────────────────────────── 4. Testosterone ⚖ ───────────────────────────
  benefit({
    slug: 'benefits/testosterone', page_code: 'TEST', requires_legal_review: true, title: 'Testosterone',
    seoTitle: 'Naikurana and Testosterone: Natural Support for Men', keyword: 'kapikachu testosterone',
    meta: 'How Naikurana (Mucuna pruriens) seed supports healthy testosterone in men: what the Lucknow studies found, why levels fall, and daily habits that help.',
    blocks: [
      { type: 'page_hero', eyebrow: 'Benefits · For men', h1: 'Naikurana and Testosterone: Natural Support for Healthy Male Hormones', intro: 'What testosterone does, why it falls with age, and how a traditional seed fits into a healthy routine.', image: 'b-testo', primary: three, secondary: wa('TEST') },
      { type: 'quick_answer', text: 'Testosterone is the main male hormone for strength, muscle, energy and desire. In clinical studies in Lucknow, men who took 5 g of *Mucuna pruriens* seed powder daily with milk for three months showed higher testosterone and LH levels. Naikurana is this same seed, from our farm.' },
      { type: 'proof_rail' },
      { type: 'cards', heading: 'What testosterone does', items: [
        { icon: 'bone', title: 'Muscle and bone strength', text: 'Helps build and keep muscle and bone.' }, { icon: 'sun', title: 'Energy and drive', text: 'Part of how you feel through the day.' },
        { icon: 'heart', title: 'Desire', text: 'A key part of male desire.' }, { icon: 'seed', title: 'Sperm production', text: 'Needed for healthy sperm.' } ] },
      { type: 'list', heading: 'Why levels fall', style: 'ticks', items: [{ text: 'Age, slowly from the 30s' }, { text: 'Stress and poor sleep' }, { text: 'Weight gain' }, { text: 'Sitting all day' }] },
      { type: 'richtext', heading: 'How Naikurana supports healthy levels', tint: true, body: 'Naikurana seed contains natural **L-DOPA**, which your body turns into **dopamine**. Dopamine helps keep a hormone called prolactin in check, and high prolactin lowers testosterone. The seed also brings plant protein and has a long traditional role as a vitality food.' },
      { type: 'research', heading: 'What the studies found', items: [
        { figure: 'T ↑ · LH ↑', text: 'Testosterone and LH rose and prolactin fell in men who took 5 g/day for 3 months.', source: 'Shukla et al., Fertility and Sterility, 2009' },
        { figure: '≈151 ng/dL', text: 'A review of studies reported an average rise of about 151 ng/dL in total testosterone with 5 g/day for 12 weeks.', source: 'Santos et al., Journal of Ethnopharmacology, 2019' } ],
        footnote: 'Small studies of men attending a fertility clinic, measured before and after, with no placebo group. They have not been repeated in healthy men, so your result may differ.' },
      { type: 'product_card', heading: 'The studies ran for 3 months', default_sku: 'NKR-090' },
      { type: 'dosage' },
      { type: 'lifestyle', tips: [{ text: 'Strength training 3 times a week' }, { text: 'Sleep 7 to 8 hours' }, { text: 'Morning sunlight' }, { text: 'Zinc-rich foods like pumpkin seeds and eggs' }, { text: 'Less sugar' }] },
      { type: 'faq', items: [
        { q: 'Is Naikurana a hormone?', a: 'No. It is a seed. It supports your body\'s own levels.' },
        { q: 'Can older men take it?', a: 'Yes. Men in their 50s and 60s take it twice a day.' },
        { q: 'Can women take it?', a: "Yes, for their own benefits. See [women's health](/benefits/womens-health)." },
        { q: 'When will I feel a difference?', a: '[CLIENT TO CONFIRM]. The studies measured results after three months.' } ] },
      { type: 'sources', items: [
        { label: 'Shukla KK et al. Mucuna pruriens improves male fertility by its action on the hypothalamus-pituitary-gonadal axis. Fertil Steril. 2009.', url: 'https://pubmed.ncbi.nlm.nih.gov/18973898/' },
        { label: 'Santos HO et al. Review of Mucuna pruriens and testosterone. J Ethnopharmacol. 2019.', url: 'https://pubmed.ncbi.nlm.nih.gov/30790614/' } ] },
      related('/benefits/mens-health', '/benefits/sports-and-gym', '/science/l-dopa-and-dopamine'),
      { type: 'cta_band', heading: 'Three months, two cups a day', text: 'The length of the studies, in one pack.', primary: three, secondary: wa('TEST') },
    ],
  }),

  // ─────────────────────────── 5. Male fertility ⚖ ───────────────────────────
  benefit({
    slug: 'benefits/male-fertility', page_code: 'FERT', requires_legal_review: true, title: 'Male fertility',
    seoTitle: 'Naikurana for Sperm Count, Motility and Morphology', keyword: 'naikurana for sperm count',
    meta: 'How Naikurana (Mucuna pruriens) seed has been studied for sperm count, motility and semen quality, plus the food and lifestyle habits that matter.',
    blocks: [
      { type: 'page_hero', eyebrow: 'Benefits · For couples planning a baby', h1: 'Naikurana for Male Fertility: Sperm Count, Motility and Morphology', intro: 'What the research found, the three things that matter, and the food and clothing habits that make the difference.', image: 'b-fert', primary: three, secondary: wa('FERT') },
      { type: 'quick_answer', text: 'Naikurana (*Mucuna pruriens*) seed has been studied for men\'s fertility. In clinical studies, men who took 5 g of the seed powder daily with milk for three months showed improvements in sperm count, sperm movement and semen quality. For the best results, pair it with the food and lifestyle habits below.' },
      { type: 'proof_rail' },
      { type: 'situations', heading: 'Who this is for', items: [{ text: 'We are planning a baby.' }, { text: 'I was told my count or motility is low.' }, { text: 'I have a desk job, heat at work or a lot of stress.' }] },
      { type: 'research', heading: 'The three things that matter', items: [
        { figure: 'Count', text: 'How many sperm. In a small group of about 20 men with very low counts, average sperm concentration rose **688%** from a very low starting point after 3 months.', source: 'Shukla et al., 2010' },
        { figure: 'Motility', text: 'How well they swim. Motility rose **32%** in a small group of men with low motility.', source: 'Shukla et al., 2010' },
        { figure: 'Morphology', text: "The shape of the sperm. A healthy shape helps sperm reach the egg. The seed's antioxidants support overall semen quality; the Lucknow studies reported better seminal antioxidant levels.", source: 'Shukla et al., 2007' } ],
        footnote: "Small studies of men attending a fertility clinic, measured before and after, with no placebo group. They show promise, not proof. Low counts need a specialist's check." },
      { type: 'list', anchor: 'food-guidance', heading: 'Food guidance (pathyam) while taking Naikurana for fertility', style: 'ticks', tint: true,
        intro: 'This is the one time we suggest a food routine. [CLIENT/BAMS to confirm the exact list.]',
        items: [{ text: '**Eat more:** home-cooked meals, fresh fruit and vegetables, nuts, eggs or fish if you eat them, and enough water.' }, { text: '**Avoid or reduce:** alcohol, smoking, very spicy or oily food, junk food, and too much tea or coffee.' }, { text: '**For how long:** throughout the 3-month course.' }] },
      { type: 'lifestyle', long: true, tips: [{ text: 'Loose cotton underwear' }, { text: 'No laptop on the lap' }, { text: 'Avoid hot baths and saunas' }, { text: '30 minutes of movement a day' }, { text: '7 hours of sleep' }] },
      { type: 'product_card', heading: 'One full 3-month course', default_sku: 'NKR-090' },
      { type: 'dosage' },
      { type: 'faq', items: [
        { q: 'How long should I take it?', a: 'Three months: the length of the studies and about one sperm cycle.' },
        { q: 'Do I need a semen test?', a: 'Testing before and after helps you see your progress.' },
        { q: 'Should my wife take it too?', a: 'She can, for her own nourishment, while you are planning. She should stop as soon as she is pregnant.' },
        { q: 'Should we also see a fertility specialist?', a: 'Yes, if you have been trying for over a year. Naikurana is a food supplement that fits alongside their advice.' } ] },
      { type: 'sources', items: [
        { label: 'Shukla KK et al. Mucuna pruriens reduces stress and improves the quality of semen in infertile men. Evid Based Complement Alternat Med. 2010.', url: 'https://pubmed.ncbi.nlm.nih.gov/18955292/' },
        { label: 'Shukla KK et al. Mucuna pruriens improves male fertility by its action on the HPG axis. Fertil Steril. 2009.', url: 'https://pubmed.ncbi.nlm.nih.gov/18973898/' } ] },
      related('/benefits/testosterone', '/benefits/womens-health', '/consult'),
      { type: 'cta_band', heading: 'Planning a family?', text: 'Start the 3-month course, and ask our doctor anything privately.', primary: three, secondary: L('Ask a doctor · ₹100', '/consult') },
    ],
  }),

  // ─────────────────────────── 6. Women's health ⚖ ───────────────────────────
  benefit({
    slug: 'benefits/womens-health', page_code: 'WOMEN', requires_legal_review: true, title: "Women's health",
    seoTitle: 'Naikurana for Women: Monthly Comfort and Wellbeing', keyword: 'naikurana for women',
    meta: 'Naikurana for women: a nourishing herbal supplement traditionally taken for monthly comfort and wellbeing. Not for pregnancy or breastfeeding.',
    blocks: [
      { type: 'page_hero', eyebrow: 'Benefits · For women', h1: "Naikurana for Women's Health: Regular Cycles, Egg Health and Monthly Comfort", intro: 'Nourishment for monthly wellness and busy days, from a seed families have trusted for generations.', image: 'b-women', primary: shop, secondary: L('Talk to our team', 'wa:WOMEN'), highlight: 'Not for pregnant women or breastfeeding mothers.' },
      { type: 'quick_answer', text: 'Naikurana is a nourishing herbal food supplement that women can take too. It is rich in plant protein and natural L-DOPA, and is traditionally taken to support regular monthly cycles, egg health and comfort during periods. Take it twice a day, alongside good food and exercise.' },
      { type: 'proof_rail' },
      { type: 'situations', heading: 'Who this is for', items: [{ text: 'My periods are irregular.' }, { text: 'We are planning a baby and I want to support egg quality.' }, { text: 'My periods are painful and uncomfortable.' }, { text: 'I live with PCOD and want a supportive daily routine.' }, { text: 'I am tired and low on energy.' }] },
      { type: 'cards', heading: 'How Naikurana supports you', tint: true, items: [
        { icon: 'calendar', title: 'Regular cycles', text: 'Traditionally taken to support hormonal balance and a regular cycle.' },
        { icon: 'seed', title: 'Egg health', text: 'Nourishment to support egg quality and quantity when planning a family.' },
        { icon: 'moon', title: 'Monthly comfort', text: 'A warm night-time cup in milk to support comfort during periods.' },
        { icon: 'leaf', title: 'PCOD lifestyle support', text: 'A high-protein, high-fibre health drink that fits a PCOD-friendly routine of regular meals, exercise and weight care.' },
        { icon: 'sun', title: 'Energy', text: 'Natural plant protein for busy days.' } ] },
      { type: 'table', heading: "What's behind it", columns: 'Per 100 g of our seed | Amount', rows: [{ cells: 'Protein | 37.37 g' }, { cells: 'Dietary fibre | 19.24 g' }, { cells: 'Natural L-DOPA | 3.61 to 4.88%' }], note: 'From our lab reports K2038 and K2039.' },
      { type: 'product_card' },
      { type: 'dosage' },
      { type: 'lifestyle', long: true, tips: [{ text: 'Regular sleep' }, { text: '30 minutes of movement' }, { text: 'Balanced meals with protein' }, { text: 'Less sugar and processed food' }, { text: 'Track your cycle' }] },
      { type: 'faq', items: [
        { q: "Can I take it if I'm trying to get pregnant?", a: 'You can take it while planning. Stop as soon as you are pregnant.' },
        { q: 'Can I take it during my period?', a: '[CLIENT TO CONFIRM].' },
        { q: 'Can I take it with PCOD?', a: "Yes, as a food supplement alongside your doctor's advice." },
        { q: 'Can my husband and I take it together?', a: 'Yes.' } ] },
      related('/benefits/memory-and-family', '/benefits/male-fertility', '/consult'),
      { type: 'cta_band', heading: 'A warm cup for you, too', text: 'Morning and night, in milk or warm water.', primary: shop, secondary: wa('WOMEN') },
    ],
  }),

  // ─────────────────────────── 7. Sports & gym ───────────────────────────
  benefit({
    slug: 'benefits/sports-and-gym', page_code: 'GYM', title: 'Sports, gym and athletes',
    seoTitle: 'Naikurana for Gym and Sports: Plant Protein and Strength', keyword: 'kapikachu for gym',
    meta: 'Naikurana seed is 37% natural plant protein. How gym-goers, runners and players take it twice a day for strength, recovery and energy.',
    blocks: [
      { type: 'page_hero', eyebrow: 'Benefits · For athletes', h1: 'Naikurana for Sports and Gym: Natural Protein for Strength Without Fatigue', intro: 'A traditional strength food with natural plant protein, for training days and rest days.', image: 'b-gym', primary: shop, secondary: wa('GYM') },
      { type: 'quick_answer', text: 'Naikurana seed is 37% natural plant protein (our lab report K2038) and a traditional strength food. Athletes and gym-goers take it twice a day to support bone and muscle strength, healthy testosterone and energy that keeps fatigue away, with no artificial additives.' },
      { type: 'proof_rail' },
      { type: 'situations', heading: 'Who takes it', items: [{ text: 'Gym beginners' }, { text: 'Bodybuilders' }, { text: 'Runners and footballers' }, { text: 'Cricket and kabaddi players' }, { text: 'Fitness after 40' }] },
      { type: 'cards', heading: 'How it supports your training', tint: true, items: [
        { icon: 'bone', title: 'Bone strength', text: 'A traditional food for strong bones.' }, { icon: 'strength', title: 'Muscle strength', text: 'Protein for building and keeping muscle.' },
        { icon: 'seed', title: 'Natural protein', text: '37 g per 100 g. Compare chickpeas, about 19 g, and toor dal, about 22 g [verify against IFCT 2017].' },
        { icon: 'bulb', title: 'Testosterone support', text: 'See the [testosterone page](/benefits/testosterone).', url: '/benefits/testosterone' },
        { icon: 'run', title: 'Less tiredness', text: 'Energy for training and recovery.' } ] },
      { type: 'callout', style: 'info', title: 'Training-day timing', text: 'Morning cup on an empty stomach before your day; night cup after dinner for recovery. The same twice-a-day routine as everyone else.' },
      { type: 'product_card' },
      { type: 'dosage' },
      { type: 'lifestyle', tips: [{ text: 'Protein at every meal' }, { text: '7 to 8 hours of sleep' }, { text: 'Stay hydrated' }, { text: 'Take rest days' }, { text: 'Progressive training' }] },
      { type: 'faq', items: [
        { q: "Can I mix Naikurana into my protein shake?", a: "Yes. Stir it into warm milk or water first so it dissolves, then add it to your shake. Keep the timing: 30 minutes before food or an hour after." },
        { q: "Is it suitable for women who train?", a: "Yes, for women who are not pregnant or breastfeeding. The serving is the same as for men." },
        { q: 'Can it replace my whey protein?', a: "It's a natural protein food you can add to your diet." },
        { q: 'Is it allowed in competitive sport?', a: '[CHECK before publishing: natural L-DOPA is not on the WADA prohibited list.]' },
        { q: 'Can teenage athletes take it?', a: '[Doc 53 C2: age floor to confirm.] Children take one-fourth of the adult serving.' } ] },
      related('/benefits/testosterone', '/benefits/office-workers', '/benefits/mens-health'),
      { type: 'cta_band', heading: 'Strength from a seed', text: 'Natural plant protein, twice a day.', primary: shop, secondary: wa('GYM') },
    ],
  }),

  // ─────────────────────────── 8. Diabetes & sugar ⚖ ───────────────────────────
  benefit({
    slug: 'benefits/diabetes-and-sugar', page_code: 'SUGAR', requires_legal_review: true, title: 'Diabetes and blood sugar',
    seoTitle: 'Naikurana for People With Diabetes: A High-Fibre Drink', keyword: 'naikurana for diabetes',
    meta: 'Can people with diabetes take Naikurana? A high-fibre, high-protein herbal health drink that fits a sugar-aware diet. How to take it without sugar.',
    blocks: [
      { type: 'page_hero', eyebrow: 'Benefits · Watching your sugar', h1: 'Naikurana and Diabetes: A Health Drink for People Watching Their Sugar', intro: 'Fibre and protein, without added sugar, in warm water or unsweetened milk.', image: 'b-sugar', primary: shop, secondary: wa('SUGAR') },
      { type: 'quick_answer', text: 'People with diabetes ask us if they can take Naikurana. Naikurana seed is high in fibre (19 g per 100 g) and plant protein (37 g per 100 g), nutrients that fit a sugar-aware diet, and researchers have studied *Mucuna pruriens* seed for how it affects blood sugar. Take it in warm water or unsweetened milk.' },
      { type: 'proof_rail' },
      { type: 'richtext', heading: 'Why fibre and protein matter for sugar', body: 'Fibre and protein slow how fast food turns into sugar in the blood. That is why a high-fibre, high-protein drink fits a sugar-aware routine better than a sweet one.' },
      { type: 'richtext', heading: 'What researchers have studied', tint: true, body: '*Mucuna pruriens* seed has been studied in laboratories for its effect on blood glucose and on the enzymes that digest carbohydrates.' },
      { type: 'cards', heading: 'How to take it if you watch your sugar', items: [
        { icon: 'water', title: 'In warm water', text: 'No milk, no sugar.' }, { icon: 'milk', title: 'In unsweetened milk', text: 'Boiled or diluted, without sugar.' },
        { icon: 'strength', title: 'For daily strength', text: 'Protein for people who feel tired and weak.' } ] },
      { type: 'callout', style: 'important', title: 'If you are under a doctor\'s care', text: 'If you are under a doctor\'s care for diabetes, tell your doctor you are adding Naikurana, so they can keep an eye on your sugar readings.' },
      { type: 'product_card' },
      { type: 'dosage' },
      { type: 'lifestyle', tips: [{ text: 'A 10-minute walk after meals' }, { text: 'Smaller rice portions' }, { text: 'More vegetables' }, { text: 'Regular sugar checks' }] },
      { type: 'faq', items: [
        { q: 'Does Naikurana contain sugar?', a: 'No added sugar [CONFIRM against label].' },
        { q: 'Can I take it with my sugar tablets?', a: "Tell your doctor you are adding Naikurana, so they can keep an eye on your sugar readings." },
        { q: 'Can my family take it too?', a: 'Yes. Everyone except pregnant women and breastfeeding mothers.' } ] },
      related('/benefits/office-workers', '/benefits/memory-and-family', '/consult'),
      { type: 'cta_band', heading: 'A sugar-aware daily cup', text: 'In warm water or unsweetened milk.', primary: shop, secondary: wa('SUGAR') },
    ],
  }),

  // ─────────────────────────── 9. Office workers ───────────────────────────
  benefit({
    slug: 'benefits/office-workers', page_code: 'OFFICE', title: 'Office workers: daily energy and immunity',
    seoTitle: 'Naikurana for Office Workers: All-Day Energy', keyword: 'natural energy drink for office workers',
    meta: 'Long hours at a desk? A morning cup of Naikurana gives natural plant protein and L-DOPA for steady energy and focus through the working day.',
    blocks: [
      { type: 'page_hero', eyebrow: 'Benefits · For busy workdays', h1: 'Naikurana for Office Workers: Energy From Morning to Evening', intro: 'For IT staff, bank and government employees, drivers, shop owners and everyone working from home.', image: 'b-office', primary: shop, secondary: wa('OFFICE') },
      { type: 'quick_answer', text: 'Long hours at a desk drain your energy and weaken your daily defences. A morning cup of Naikurana on an empty stomach gives you natural plant protein and natural L-DOPA to support steady energy and focus through the working day, and a night cup supports rest and daily immunity.' },
      { type: 'proof_rail' },
      { type: 'cards', heading: 'By age', items: [
        { icon: 'bulb', title: '20s and 30s', text: 'Focus and energy for long workdays and late nights.' },
        { icon: 'work', title: '40s', text: 'Stress, weight and tiredness: energy and strength support.' },
        { icon: 'shield', title: '50s and over', text: 'Strength, joints and immunity: the warm night cup.' } ] },
      { type: 'cards', heading: 'How Naikurana supports you', tint: true, items: [
        { icon: 'sun', title: 'All-day energy', text: 'The morning cup carries you to evening.' }, { icon: 'brain', title: 'Focus at work', text: 'Dopamine and motivation.' },
        { icon: 'shield', title: 'Daily immunity', text: 'A traditional rasayana: a daily food for strength and resilience.' }, { icon: 'moon', title: 'Less stress, better rest', text: 'The night cup.' } ] },
      { type: 'product_card' },
      { type: 'dosage' },
      { type: 'lifestyle', tips: [{ text: 'Stand every 45 minutes' }, { text: '10-minute walk after lunch' }, { text: 'Screen-free last hour before bed' }, { text: 'Keep a water bottle at your desk' }] },
      { type: 'lead_magnet' },
      related('/benefits/sports-and-gym', '/benefits/mens-health', '/how-to-use'),
      { type: 'faq', heading: 'Questions people ask', items: [
        { q: "When should an office worker take Naikurana?", a: "Take the first cup in the morning on an empty stomach, about 30 minutes before breakfast, and the second after dinner, about 30 minutes before sleep. Many people keep a pack at the office and mix the morning cup in warm milk or warm water." },
        { q: "Will it make me feel jittery like coffee?", a: "No. Naikurana has no caffeine. It is a plant food rich in natural protein and fibre, and the seed naturally contains L-DOPA. Most people describe a steady, calm kind of energy rather than a quick buzz." },
        { q: "Can I keep drinking tea or coffee?", a: "Yes. Keep about an hour between your coffee or tea and your Naikurana cup, so you do not take it too close to food or other drinks." },
        { q: "How long before I notice a difference?", a: "It is a food supplement, so give it time. Most people take it every day for 8 to 12 weeks. Results vary from person to person and depend on sleep, food and how active you are." },
      ] },
      { type: 'cta_band', heading: 'Your morning cup, sorted', text: 'Two cups a day for the working week.', primary: shop, secondary: wa('OFFICE') },
    ],
  }),

  // ─────────────────────────── 10. Memory & family ───────────────────────────
  benefit({
    slug: 'benefits/memory-and-family', page_code: 'FAMILY', requires_legal_review: true, title: 'Memory, brain power and the family',
    seoTitle: 'Naikurana for Memory: Children, Parents and Elders', keyword: 'naikurana for memory',
    meta: 'A health drink the whole family can share: children take one-fourth serving for memory and focus; elderly parents take a warm cup for strength and alertness.',
    blocks: [
      { type: 'page_hero', eyebrow: 'Benefits · For the whole family', h1: 'Naikurana for Memory, Brain Power and the Whole Family', intro: 'One pack, everyone\'s cup: children, students, parents and grandparents.', image: 'b-family', primary: L('Choose a family pack', '/shop/naikurana?pack=NKR-090'), secondary: wa('FAMILY') },
      { type: 'quick_answer', text: 'Naikurana is a health drink the whole family can share. Children take one-fourth of the adult serving to support memory, focus and growing strength; elderly parents take a warm cup to support strength and alertness. Only pregnant women and breastfeeding mothers should not take it.' },
      { type: 'proof_rail' },
      { type: 'cards', heading: 'For every age', tint: true, items: [
        { icon: 'baby', title: 'For children (¼ serving)', text: 'Memory and concentration for studies · physical strength for play and sport · one-fourth of the adult serving in warm milk, morning and night [age floor and doctor line, Doc 53 C2].' },
        { icon: 'brain', title: 'For students', text: 'Focus during exams: memory and brain power.' },
        { icon: 'users', title: 'For elderly parents', text: 'Strength in bones and muscles · memory and alertness · the warm night cup as a calming habit.' } ] },
      { type: 'table', heading: 'One pack, everyone\'s cup', columns: 'Who | How much | When', rows: [{ cells: 'Adults | Full serving | Morning and night' }, { cells: 'Elderly parents | Full serving | Morning and night' }, { cells: 'Children | One-fourth serving | Morning and night' }, { cells: 'Pregnant or breastfeeding | Not for use | –' }] },
      { type: 'five' },
      { type: 'product_card', heading: 'A family pack', default_sku: 'NKR-090' },
      { type: 'dosage' },
      { type: 'faq', items: [
        { q: 'From what age can children take it?', a: '[Doc 53 C2: age floor and doctor line to confirm.]' },
        { q: 'Can grandparents take it every day?', a: 'Yes, twice a day, the same as other adults.' },
        { q: 'Does it taste good to children?', a: '[CLIENT: taste notes; with milk and a little jaggery?]' } ] },
      related('/benefits/womens-health', '/benefits/office-workers', '/how-to-use'),
      { type: 'cta_band', heading: 'One pack for the whole family', text: 'Children count as one-fourth. Try the family calculator on the compare page.', primary: L('Compare packs', '/shop/compare-packs'), secondary: wa('FAMILY') },
    ],
  }),

  // ─────────────────────────── 11. Science ───────────────────────────
  {
    slug: 'science/l-dopa-and-dopamine', template: 'info', status: 'published', page_code: 'SCI', title: 'The science: L-DOPA, dopamine and blood oxygen',
    seo: { title: 'Naikurana and L-DOPA: How It Becomes Dopamine', keyword: 'mucuna pruriens l-dopa', description: 'Naikurana seed is one of nature\'s richest sources of L-DOPA. How your body turns it into dopamine, and what our lab measured in our seed.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'The science', h1: 'The Science of Naikurana: Natural L-DOPA, Dopamine and Your Body', intro: 'A calm, simple explanation of the one compound Naikurana is best known for.', image: 'seeds', primary: shop },
      { type: 'quick_answer', text: 'Naikurana seed is one of nature\'s richest sources of L-DOPA. Inside the body, L-DOPA is turned into dopamine, often called the "happiness hormone", the messenger that helps control mood, motivation, movement and many of the body\'s everyday functions. Our lab measured 3.61 to 4.88% natural L-DOPA in our seed.' },
      { type: 'steps', heading: 'From seed to dopamine, in three steps', items: [
        { title: 'Naikurana seed', text: 'contains natural L-DOPA.' }, { title: 'Your body', text: 'converts L-DOPA into dopamine.' },
        { title: 'Dopamine', text: 'acts as a messenger for happiness, motivation, focus, movement and desire.' } ] },
      { type: 'proof_rail' },
      { type: 'cards', heading: 'Why dopamine matters', tint: true, items: [
        { icon: 'sun', title: 'Mood and happiness', text: 'Part of how you feel day to day.' }, { icon: 'run', title: 'Motivation and drive', text: 'The push to get things done.' },
        { icon: 'brain', title: 'Focus and memory', text: 'Attention and learning.' }, { icon: 'strength', title: 'Smooth body movement', text: 'Coordination of movement.' },
        { icon: 'heart', title: 'Desire and reward', text: 'The feeling of reward.' } ] },
      { type: 'batches', heading: 'Measured in our lab', sub: 'L-DOPA in our seed, batch by batch.' },
      { type: 'faq', items: [
        { q: "Is L-DOPA from food the same as L-DOPA in a pharmacy product?", a: "It is the same molecule, but Naikurana is a whole seed food with protein and fibre, taken in small food amounts. If you take any prescribed tablets, speak with your doctor before adding Naikurana." },
        { q: "How much L-DOPA is in one serving?", a: "The lab report for each batch lists the L-DOPA content per 100 g. Your box shows the serving size, so you can see what one cup gives you." },
        { q: 'What is L-DOPA?', a: 'L-DOPA (levodopa) is an amino acid your body uses to make dopamine.' },
        { q: 'Is the L-DOPA natural?', a: 'Yes. It occurs naturally in the seed. Nothing is added.' },
        { q: 'How much is in one serving?', a: '[LDOPA_PER_SERVING: client to confirm from the label].' },
        { q: 'Why take it twice a day?', a: 'For steady levels through the day and night [CLIENT to confirm rationale].' } ] },
      related('/benefits/testosterone', '/benefits/mens-health', '/how-to-use'),
      { type: 'cta_band', heading: 'Natural L-DOPA, from our farm', text: 'Lab-tested every batch.', primary: shop, secondary: L('See our lab reports', '/quality') },
    ],
  },
];
