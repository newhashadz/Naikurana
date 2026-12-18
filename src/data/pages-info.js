// Seed content: dosage, shop, about, quality, FAQ, contact, Learn, consult, gallery, reviews, gift,
// real vs fake, international, cultivation (last, R12), policies (Razorpay-compliant), landing pages.

const L = (label, url) => ({ label, url });
const shop = L('Shop now', '/shop/naikurana');
const wa = (code, label = 'Ask on WhatsApp') => L(label, `wa:${code}`);

export const INFO_PAGES = [
  // ─────────────────────────── How to use ───────────────────────────
  {
    slug: 'how-to-use', template: 'info', status: 'published', system: true, page_code: 'HOW', title: 'How to take Naikurana',
    seo: { title: 'How to Take Naikurana: Dosage, Timing, Who Should Not', keyword: 'how to take naikurana', description: 'Take Naikurana twice a day: in the morning on an empty stomach and at night after dinner. How to prepare it, family servings, diet and who should not take it.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Dosage guide', h1: 'How to Take Naikurana: Twice a Day, the Right Way', intro: 'Two warm cups a day, the same simple routine for the whole family.', image: 'cta', primary: shop },
      { type: 'cards', heading: 'Morning and night', items: [
        { icon: 'sun', title: 'Morning', text: 'On an empty stomach, as your first drink. Wait 30 minutes before breakfast.' },
        { icon: 'moon', title: 'Night', text: 'After dinner, about 30 minutes before sleep. Leave about 1 hour after dinner if you can.' },
        { icon: 'clock', title: 'The one rule', text: '**Take it 30 minutes before food or 1 hour after food.**' } ] },
      { type: 'steps', anchor: 'prepare', heading: 'How to prepare it', tint: true, intro: '[FORMAT to confirm: powder or tea-bag sachet, Doc 53 Q2]', items: [
        { title: 'Heat', text: 'Bring about 150 ml of milk to a boil, or warm some water.' },
        { title: 'Add', text: 'Add one serving and stir, or steep for 3 to 5 minutes.' },
        { title: 'Drink warm', text: 'Sip it while it is warm.' } ] },
      { type: 'cards', heading: 'Three ways to mix it', items: [
        { icon: 'milk', title: 'Boiled milk', text: 'The traditional way.' }, { icon: 'drop', title: 'Diluted milk', text: 'Half milk, half water. Lighter.' },
        { icon: 'water', title: 'Warm water', text: 'No milk. Good if you watch your sugar or avoid dairy.' } ] },
      { type: 'table', anchor: 'family-dosage', heading: 'Family dosage', columns: 'Who | How much | When', rows: [
        { cells: 'Adult men and women | [SERVING] | Morning and night' }, { cells: 'Elderly parents | [SERVING] | Morning and night' },
        { cells: 'Children [AGE+] | One-fourth of [SERVING] | Morning and night' }, { cells: 'Pregnant women | Not for use | –' }, { cells: 'Breastfeeding mothers | Not for use | –' } ] },
      { type: 'richtext', heading: 'Diet (pathyam)', body: 'There are no strict diet restrictions with Naikurana. You can eat your normal home food. The only exception: if you are taking Naikurana for sperm count, motility or morphology, follow our [food guidance](/benefits/male-fertility#food-guidance) for the best result.' },
      { type: 'callout', anchor: 'who-should-not-take', style: 'important', title: 'Who should not take Naikurana', text: '- Pregnant women\n- Breastfeeding mothers\n\nIf you are under a doctor\'s care for a long-term condition, check with your doctor before adding Naikurana to your routine. Everyone else in the family can take it.' },
      { type: 'richtext', heading: 'How long to take it', body: '[CLIENT: e.g. at least 3 months for best results].\n\n**Storage:** keep in a cool, dry place and close the box after use. Use within [SHELF_LIFE].' },
      { type: 'lifestyle', long: true },
      { type: 'proof_rail' },
      { type: 'faq', items: [
        { q: 'Can I take it only once a day?', a: 'For the full benefit, take it twice a day.' },
        { q: 'What if I miss a dose?', a: 'Just take the next one at the usual time. Don\'t double up.' },
        { q: 'Can I take it with tea or coffee?', a: '[CLIENT TO CONFIRM].' },
        { q: 'Can I mix it with juice?', a: '[CLIENT TO CONFIRM].' } ] },
      { type: 'cta_band', heading: 'Ready for your first cup?', text: 'Start with 15 days, or take the 3-month course.', primary: shop, secondary: L('Ask a doctor · ₹100', '/consult') },
    ],
  },

  // ─────────────────────────── Product page (top section is built from the Products module) ───────────────────────────
  {
    slug: 'shop/naikurana', template: 'product', status: 'published', system: true, page_code: 'PDP', title: 'Shop: Naikurana',
    seo: { title: 'Buy Naikurana Powder Online | From Our Farm, from ₹700', keyword: 'buy naikurana', description: 'Buy Naikurana from our own farm in Kannur, Kerala. 15-day, 1-month, 45-day and 3-month packs. Pay by UPI. Delivery across India.' },
    blocks: [
      { type: 'proof_rail' },
      { type: 'family', heading: "Who it's for" },
      { type: 'dosage' },
      { type: 'table', heading: "What's inside", columns: 'Item | Detail', rows: [
        { cells: 'Ingredients | [INGREDIENTS]' }, { cells: 'Serving | [SERVING]' }, { cells: 'L-DOPA per serving | [x mg]' },
        { cells: 'Protein per 100 g | 37.37 g (lab report K2038)' }, { cells: 'Fibre per 100 g | 19.24 g (lab report K2038)' }, { cells: 'Preservatives | No preservatives added' } ] },
      { type: 'lifestyle' },
      { type: 'reviews', heading: 'Verified reviews', min: '10' },
      { type: 'faq', heading: 'Product questions', items: [
        { q: 'Who can take it?', a: 'Men, women, elderly parents and children (one-fourth serving). Not for pregnant women or breastfeeding mothers.' },
        { q: 'How do I take it?', a: 'Twice a day: morning on an empty stomach, night after dinner about 30 minutes before sleep. In boiled milk, diluted milk or warm water.' },
        { q: "What is the children's serving?", a: 'One-fourth of the adult serving.' },
        { q: 'How long until I see results?', a: '[CLIENT TO CONFIRM].' },
        { q: 'Will it itch?', a: 'No. We use only de-haired, processed seeds.' },
        { q: 'What are the delivery charges?', a: '₹100 in Kerala and ₹200 anywhere else in India, one charge per order.' },
        { q: "What if it's damaged in transit?", a: 'Send us a photo within 48 hours of delivery and we replace it or refund you in full. See our [refund policy](/policies/refunds).' },
        { q: 'Is it FSSAI licensed?', a: 'Yes. Our FSSAI licence number is printed on every pack and in the footer of this site.' } ] },
      { type: 'richtext', heading: 'Delivery, returns and manufacturer', body: '**Delivery:** ₹100 in Kerala, ₹200 across India. Dispatched in 1 to 2 working days. See [shipping](/policies/shipping).\n\n**Returns:** damaged, wrong or expired packs replaced or refunded. See [refunds](/policies/refunds).\n\n**Manufacturer:** JJ Herbals, Mini Industrial Estate, Peruvalathuparamba, Irikkur, Kannur, Kerala 670593.\n\n**Storage:** cool, dry place. Close the box after use.' },
    ],
  },
  {
    slug: 'shop', template: 'info', status: 'published', system: true, page_code: 'PRD', title: 'Products',
    seo: { title: 'Naikurana Products: Herbal Drink Packs, Gifts and Delivery', keyword: 'naikurana products', description: 'All Naikurana products in one place: the herbal health drink in 15-day to 3-month packs, gift packs, and delivery outside India.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Products', h1: 'Naikurana Products', intro: 'One honest product, made from the seeds we grow on our own farm in Kannur. Choose the pack that suits your family.', primary: L('See Naikurana', '/shop/naikurana'), secondary: L('Compare packs', '/shop/compare-packs') },
      { type: 'product_card', heading: 'Naikurana herbal health drink', sub: 'De-haired, processed Naikurana seed powder. Two warm cups a day, in milk or warm water.', default_sku: 'NKR-090' },
      { type: 'cards', heading: 'More ways to buy', items: [
        { icon: 'rupee', title: 'Compare packs and prices', text: 'Price per day for every pack, and a family calculator.', url: '/shop/compare-packs' },
        { icon: 'gift', title: 'Gift a pack', text: 'Send Naikurana to your parents or family, with a note from you.', url: '/gift' },
        { icon: 'truck', title: 'Order from abroad', text: 'Living in the Gulf or elsewhere? Ask us about delivery to your country.', url: '/international' },
        { icon: 'flask', title: 'Lab reports', text: 'Check the L-DOPA and protein results for each batch.', url: '/quality' },
      ] },
      { type: 'dosage' },
      { type: 'proof_rail' },
    ],
  },
  {
    slug: 'shop/compare-packs', template: 'info', status: 'published', system: true, page_code: 'CMP', title: 'Compare packs',
    seo: { title: 'Naikurana Price: Compare Packs and Price per Day', keyword: 'naikurana price', description: 'Compare Naikurana packs: 15 days, 1 month, 45 days and 3 months. Price per day, best for, and a family calculator.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Shop', h1: 'Compare Naikurana Packs', intro: 'Price per day, who each pack suits, and how much your family needs.', primary: shop },
      { type: 'compare', heading: 'All packs side by side', calculator: true },
      { type: 'dosage' },
      { type: 'proof_rail' },
    ],
  },

  // ─────────────────────────── About ───────────────────────────
  {
    slug: 'about', template: 'info', status: 'published', system: true, page_code: 'ABOUT', title: 'About us',
    seo: { title: 'About Naikurana: Jayesh, Teena and Our Kannur Farm', keyword: 'jj herbals naikurana', description: 'Meet Jayesh and Teena, the family behind Naikurana. Our own farm in Kannur, Kerala, how we process the seed, and JJ Herbals since 2013.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Our story', h1: 'The Family Behind Naikurana', intro: 'We are Jayesh and Teena. We grow Naikurana on our own farm in Kannur, and we make it into a health drink we give our own family.', image: 'founders', primary: L('Shop Naikurana', '/shop/naikurana'), secondary: L('Visit our YouTube', 'social:youtube') },
      { type: 'image_text', heading: 'Our story', image: 'grower', side: 'left', body: '[FOUNDER_STORY: how JJ Herbals began, 20+ years with herbs, why Naikurana. 150 to 200 words, first person.]\n\nJJ Herbals has worked with Naikurana and Ayurvedic herbs for more than 20 years, and was registered as a company in 2013.' },
      { type: 'image_text', anchor: 'our-farm', heading: 'Our farm', image: 'rows', side: 'right', tint: true, body: 'Our farm sits on tropical hilly land near [EXACT PLACE], Kannur, the kind of land known for the richest Naikurana seed. We grow the vines on trellises, let the pods ripen and dry on the vine, and harvest by hand in [MONTHS]. [ACRES] acres, farmed for [10+] years.' },
      { type: 'gallery', heading: 'On the farm', collections: 'farm' },
      { type: 'steps', heading: 'From farm to box', items: [
        { title: 'Hand-picking', text: 'Ripe, dry pods picked by hand.' }, { title: 'De-hairing', text: 'The itchy pod hairs carefully removed.' },
        { title: 'Sun-drying', text: 'Seeds dried in the sun.' }, { title: 'Traditional cleaning', text: 'Cleaned the traditional way.' },
        { title: 'Roasting and milling', text: 'Gently roasted and milled.' }, { title: 'Lab testing', text: 'Every batch tested for L-DOPA, protein and safety.' },
        { title: 'Packing', text: 'Packed in our own facility. No preservatives added.' } ] },
      { type: 'cards', heading: 'JJ Herbals in numbers', tint: true, items: [
        { icon: 'calendar', title: '20+ years', text: 'With Naikurana and Ayurvedic herbs.' }, { icon: 'shield', title: 'Since 2013', text: 'Registered as a company.' },
        { icon: 'users', title: '[5,000+] customers', text: '[Proof needed before publishing.]' }, { icon: 'sparkles', title: '[8+] awards', text: '[Names and years to confirm.]' } ] },
      { type: 'callout', style: 'info', title: 'Naikurana™ by JJ Herbals', text: 'Trademark application in progress [CONFIRM status].' },
      { type: 'video', heading: 'Our farm in the morning mist', file: '/img/farm-mist.mp4', poster: 'farm-mist-poster', title: 'Naikurana farm in Kannur', transcript: 'A quiet morning on our Naikurana farm in Kannur: mist over the trellised vines, and pods ripening on the vine.' },
      { type: 'faq', heading: 'Questions people ask', items: [
        { q: "Who makes Naikurana?", a: "Naikurana is made by JJ Herbals, a family business started by Jayesh and Teena in Irikkur, Kannur. We grow the plant on our own farm and process and pack it ourselves." },
        { q: "Is JJ Herbals FSSAI licensed?", a: "Yes. Our FSSAI licence number is printed on every box and in the footer of this website. You can check it on the FSSAI FoSCoS portal." },
        { q: "Can I visit the farm?", a: "We welcome visits by appointment. Message us on WhatsApp a few days ahead and we will find a time that works during the growing season." },
        { q: "Why grow our own Naikurana?", a: "Growing our own means we know where every seed comes from, when it was harvested, and how it was cleaned and dried. It is the simplest way to keep quality the same from batch to batch." },
      ] },
      { type: 'cta_band', heading: 'From our farm to your cup', text: 'Grown, processed and packed by our family.', primary: L('Shop Naikurana', '/shop/naikurana'), secondary: wa('ABOUT') },
    ],
  },

  // ─────────────────────────── Quality ───────────────────────────
  {
    slug: 'quality', template: 'info', status: 'published', system: true, page_code: 'QUAL', title: 'Quality and lab reports',
    seo: { title: 'Naikurana Lab Reports: Every Batch Tested', keyword: 'naikurana lab report', description: 'What we test in every batch of Naikurana: L-DOPA, protein, fibre and safety. Latest lab reports, batch check and our FSSAI licence.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Quality', h1: 'Quality and Lab Reports', intro: 'Every batch of Naikurana is tested before it is packed. Here is what we test and what we found.', image: 'seeds-processing', primary: shop },
      { type: 'cards', heading: 'What we test', items: [
        { icon: 'flask', title: 'Natural L-DOPA', text: '3.61 to 4.88% in our latest reports (K2038, K2039).' }, { icon: 'seed', title: 'Protein and fibre', text: '37.37 g protein and 19.24 g fibre per 100 g.' },
        { icon: 'shield', title: 'Safety', text: 'Microbial and heavy-metal limits [CONFIRM test list].' }, { icon: 'check', title: 'De-hairing', text: 'Checked so no pod hairs remain.' } ] },
      { type: 'batches', heading: 'Batch results', sub: 'Scan the QR on your box, or open your batch below.' },
      { type: 'richtext', heading: 'Licences and certificates', tint: true, body: '- **FSSAI licence:** 10021041000321 [confirm renewed number]\n- **GMP certificate:** [GMP no.]\n- **ISO 9001:2015:** [certificate to confirm]\n\nPDF copies: [upload in Admin → Media library, collection "lab"].' },
      { type: 'proof_rail' },
      { type: 'faq', heading: 'Questions people ask', items: [
        { q: "Is every batch tested?", a: "Yes. Each batch is tested by an independent lab before it is packed. The batch number on your box matches the lab report on this page." },
        { q: "How do I check my batch?", a: "Type the batch number printed on the bottom of your box into the batch checker on this page. It shows the lab report and the packing date for that batch." },
        { q: "What does the lab test for?", a: "The report covers protein, natural L-DOPA content, moisture and microbial counts, along with checks for heavy metals. We publish the full report, not just a summary." },
        { q: "Why is the seed de-haired?", a: "The pod of the Naikurana plant has fine hairs that make skin itch. We use only the cleaned seed, so the powder is comfortable to handle and drink." },
      ] },
      { type: 'cta_band', heading: 'Lab-tested, from our own farm', primary: shop, secondary: L('How to spot real Naikurana', '/real-naikurana') },
    ],
  },

  // ─────────────────────────── FAQ ───────────────────────────
  {
    slug: 'faq', template: 'info', status: 'published', system: true, page_code: 'FAQ', title: 'FAQ',
    seo: { title: 'Naikurana FAQ: Names, Dosage, Who Can Take It', keyword: 'naikurana faq', description: 'Answers to common questions about Naikurana: what it is, who can take it, how to take it twice a day, diet, delivery, payment and returns.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Help', h1: 'Naikurana: Frequently Asked Questions', intro: 'Short answers to the questions families ask us most.' },
      { type: 'faq', heading: 'About Naikurana', items: [
        { q: 'What is Naikurana in English?', a: 'Velvet bean, botanical name *Mucuna pruriens*. In Hindi it is kaunch beej; in Ayurveda, kapikacchu. Also spelled Naikkurana.' },
        { q: 'Where does it grow?', a: 'Across the warm tropical belt. Plants from tropical hilly land, like Kerala\'s Western Ghats, are known for the richest seed.' },
        { q: 'Why is it called Naikurana?', a: "The hairs on the pod lie flat like a dog's fur; *nāy* means dog in Malayalam." },
        { q: 'Will the pod hairs make me itch?', a: 'No. We use only de-haired, processed seeds.' } ] },
      { type: 'faq', heading: 'Who can take it', items: [
        { q: 'Can the whole family take it?', a: 'Yes: men, women, elderly parents, and children at one-fourth serving.' },
        { q: 'Who should not take it?', a: 'Pregnant women and breastfeeding mothers.' } ] },
      { type: 'faq', heading: 'How to take it', items: [
        { q: 'How often?', a: 'Twice a day: morning on an empty stomach, and at night after dinner about 30 minutes before sleep.' },
        { q: 'What do I mix it with?', a: 'Boiled milk, milk diluted with water, or warm water.' },
        { q: 'What if I miss a dose?', a: 'Take the next one at the usual time.' } ] },
      { type: 'faq', heading: 'Diet and lifestyle', items: [
        { q: 'Is there a pathyam?', a: 'No strict diet, except when taken for sperm health: see the [food guidance](/benefits/male-fertility#food-guidance).' },
        { q: 'Does lifestyle matter?', a: 'Yes. Results depend on food habits, exercise, clothing and routine.' } ] },
      { type: 'faq', heading: 'Orders, delivery and payment', items: [
        { q: 'What are the delivery charges?', a: '₹100 in Kerala, ₹200 anywhere else in India.' },
        { q: 'How can I pay?', a: 'UPI first, plus cards and net banking, all through Razorpay.' },
        { q: 'My payment failed but money was taken.', a: 'It is refunded automatically in 5 to 7 working days. Contact us if you don\'t see it.' },
        { q: 'Can I order from abroad?', a: 'We deliver within India. See [order from abroad](/international) to send a pack home.' } ] },
      { type: 'faq', heading: 'Returns', items: [
        { q: 'Can I return an opened pack?', a: 'Because it is a food product, opened packs can\'t be returned. Damaged, wrong or expired packs are replaced or refunded.' } ] },
      { type: 'cta_band', heading: 'Still have a question?', primary: wa('FAQ', 'WhatsApp us'), secondary: L('Contact us', '/contact') },
    ],
  },

  // ─────────────────────────── Contact (Razorpay requirement) ───────────────────────────
  {
    slug: 'contact', template: 'info', status: 'published', system: true, page_code: 'CONTACT', title: 'Contact us',
    seo: { title: 'Contact Naikurana: Phone, WhatsApp, Email | Kannur', keyword: 'naikurana contact number', description: 'Contact the Naikurana team at JJ Herbals, Irikkur, Kannur, Kerala. Call or WhatsApp +91 99465 51444, or send us a message.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Contact', h1: 'Contact Us', intro: 'Call, WhatsApp or write to us. We reply within one working day.' },
      { type: 'contact_details', heading: 'Reach us', map: true },
      { type: 'contact_form', heading: 'Send us a message', intro: 'For orders, product questions or wholesale. Please don\'t share health details here; use [Ask a doctor](/consult) instead.' },
    ],
  },

  // ─────────────────────────── Learn hub ───────────────────────────
  {
    slug: 'learn', template: 'hub', status: 'published', system: true, page_code: 'LEARN', title: 'Learn',
    seo: { title: 'Naikurana Articles: Health, Family and the Farm', keyword: 'naikurana uses', description: 'Simple articles about Naikurana (Mucuna pruriens): names, benefits for men, women and families, the science of L-DOPA, recipes and cultivation.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Learn', h1: 'Learn About Naikurana', intro: 'Simple, honest articles for families: the plant, the science and daily habits.' },
      { type: 'articles', heading: 'Latest articles', count: '24' },
      { type: 'lead_magnet' },
    ],
  },

  // ─────────────────────────── Consult intro (booking is a live page) ───────────────────────────
  {
    slug: 'consult', template: 'info', status: 'published', system: true, page_code: 'DOC', title: 'Doctor consultation',
    seo: { title: 'Talk to an Ayurvedic Doctor Online: ₹100 Call', keyword: 'ayurvedic doctor online consultation kerala', description: 'Book a private online call with a BAMS doctor. Ask how to take Naikurana and whether it suits your family. ₹100, credited to your first order.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Ask a doctor · ₹100', h1: 'Talk to Our Ayurvedic Doctor Before You Start', intro: 'A private call with a qualified BAMS doctor from the JJ Herbals team. Ask how to take Naikurana, whether it suits you, and how your family can take it.', image: 'founders', primary: L('Book a consultation · ₹100', '/consult/book'), secondary: wa('DOC') },
      { type: 'callout', style: 'info', title: 'Your ₹100 comes back', text: 'After your call, you get a ₹100 coupon for your first Naikurana order, valid for 30 days.' },
      { type: 'steps', heading: 'How it works', items: [
        { title: 'Choose a time', text: 'Pick a day, then morning, afternoon or evening.' }, { title: 'Pay ₹100', text: 'Securely by UPI, card or net banking.' },
        { title: 'Get confirmation', text: 'On WhatsApp and email, with the doctor and time.' }, { title: 'The doctor calls you', text: 'On phone, WhatsApp or video.' },
        { title: 'Receive a short note', text: 'A written note of the advice, and your ₹100 coupon.' } ] },
      { type: 'doctors', heading: 'Meet our doctors', sub: 'Qualified BAMS doctors from the JJ Herbals team. Choose a day and morning, afternoon or evening, and the doctor calls you.' },
      { type: 'list', heading: 'What you can ask', style: 'tiles', tint: true, items: [
        { text: 'How should I take Naikurana with my daily routine?' }, { text: 'Can my wife, parents or children take it too? How much?' },
        { text: "I'm planning a family. How should we take it, and what should we eat?" }, { text: "I'm under a doctor's care for a long-term condition. Can I add Naikurana?" },
        { text: 'What food and lifestyle changes will help me get the best result?' }, { text: 'Which pack should I start with?' } ] },
      { type: 'proof_rail' },
      { type: 'callout', style: 'important', title: 'Privacy and good to know', text: 'Your call is private. Only your doctor sees the note you write when booking. This consultation is guidance on diet, lifestyle and how to take Naikurana. It is not an emergency service: in an emergency, go to the nearest hospital.' },
      { type: 'faq', items: [
        { q: 'How much does it cost?', a: '₹100, and you get it back as a ₹100 coupon on your first Naikurana order within 30 days.' },
        { q: 'Do I have to buy anything?', a: 'No. The call is yours either way.' },
        { q: 'Can I call from the Gulf or abroad?', a: 'Yes, by WhatsApp call or video.' },
        { q: 'Can my husband, wife or parents join?', a: 'Yes, tell the doctor at the start of the call.' },
        { q: 'Can I change my time?', a: 'Yes, up to 3 hours before, by WhatsApp. If the doctor can\'t attend, we refund in full or rebook you.' },
        { q: 'What languages do the doctors speak?', a: 'Malayalam and English.' } ] },
      { type: 'cta_band', heading: 'Book your private call', text: '₹100, credited to your first order.', primary: L('Book a consultation · ₹100', '/consult/book'), secondary: wa('DOC') },
    ],
  },

  // ─────────────────────────── Real vs fake ───────────────────────────
  {
    slug: 'real-naikurana', template: 'info', status: 'published', page_code: 'REAL', title: 'How to spot real Naikurana',
    seo: { title: 'How to Choose Real Naikurana: 7 Checks Before You Buy', keyword: 'original naikurana', description: 'How to spot original, pure Naikurana powder: seven checks for the farm, de-hairing, L-DOPA per serving, lab reports, FSSAI licence, ingredients and address.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Buying guide', h1: 'How to Spot Real Naikurana: 7 Checks Before You Buy', intro: 'Seven simple things to look for on any pack, ours included.', image: 'seeds', primary: L('Shop the real thing', '/shop/naikurana'), secondary: L('See our lab reports', '/quality') },
      { type: 'steps', heading: 'The 7 checks', items: [
        { title: 'The farm is named', text: 'Real sellers tell you where it was grown. Ours: [our own farm, Kannur](/about#our-farm).' },
        { title: 'The seed is de-haired', text: 'Pod hairs cause strong itching; proper processing removes them.' },
        { title: 'L-DOPA is stated per serving', text: 'A number, not "high potency". Ours: [x] mg per serving.' },
        { title: 'A lab report matches your batch', text: 'Scan the QR on our box to see your [batch report](/quality).' },
        { title: 'The FSSAI licence number is on the pack', text: 'And it is valid. Ours: 10021041000321.' },
        { title: 'All ingredients are listed in full', text: 'Ours: [INGREDIENTS].' },
        { title: 'A real address and phone number', text: 'Ours: JJ Herbals, Irikkur, Kannur · +91 99465 51444.' } ] },
      { type: 'proof_rail' },
      { type: 'faq', items: [
        { q: "Is the powder sold loose in markets the same?", a: "Not always. Loose powder may include pod hairs or other seeds and usually has no batch number or lab report. Look for a sealed box with an FSSAI number and a batch you can check." },
        { q: "What if my box looks different from the photos?", a: "Message us on WhatsApp with a photo of the box and the batch number. We will tell you straight away whether it came from us." },
        { q: 'Why is real Naikurana more expensive than some powders?', a: 'Hand-picking, de-hairing, lab testing and our own farm all cost more than an anonymous powder.' },
        { q: 'Is the black seed always Naikurana?', a: 'Not always. Ask for the farm, a lab report and the FSSAI number.' },
        { q: 'How should real Naikurana smell and look?', a: '[Jayesh to describe].' },
        { q: 'Can I visit the farm?', a: '[CONFIRM].' } ] },
      { type: 'cta_band', heading: 'Seven ticks, one box', primary: L('Shop the real thing', '/shop/naikurana'), secondary: L('See our lab reports', '/quality') },
    ],
  },

  // ─────────────────────────── Gallery, reviews, gift, international ───────────────────────────
  {
    slug: 'gallery', template: 'info', status: 'published', page_code: 'GAL', title: 'Gallery',
    seo: { title: 'Naikurana Farm Gallery: Photos From Kannur', keyword: 'naikurana plant photos', description: 'Photos of our Naikurana farm in Kannur, Kerala: the vines, pods, seeds, harvest and processing, and the family behind it.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Gallery', h1: 'Naikurana Farm and Process Gallery', intro: 'The vines, the pods, the seeds and the people, all from our farm in Kannur.' },
      { type: 'video_gallery', heading: 'Videos', sub: 'From our YouTube channel, Reels and Shorts.', collections: 'gallery,farm,doctors,recipes,reviews' },
      { type: 'video', heading: 'Pods on the vine', file: '/img/pods-sway.mp4', poster: 'pods-sway-poster', title: 'Naikurana pods swaying on the vine', transcript: 'Naikurana pods hanging in bunches from the vine at our farm in Kannur, moving gently in the breeze.' },
      { type: 'gallery', heading: 'Photos', collections: 'farm,founders,process,product-box,team' },
      { type: 'cta_band', heading: 'From this farm to your cup', primary: shop },
    ],
  },
  {
    slug: 'reviews', template: 'info', status: 'published', page_code: 'REV', title: 'Reviews',
    seo: { title: 'Naikurana Reviews From Verified Customers', keyword: 'naikurana reviews', description: 'Reviews of Naikurana from verified customers, linked to real orders.', robots: 'noindex,follow' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Reviews', h1: 'Naikurana Reviews From Verified Customers', intro: 'Only customers with a real order can leave a review. We never pay for reviews.' },
      { type: 'reviews', heading: 'What customers say', min: '1' },
    ],
  },
  {
    slug: 'gift', template: 'info', status: 'published', page_code: 'GIFT', title: 'Gift Naikurana',
    seo: { title: 'Gift Naikurana: A Healthy Gift for Your Family', keyword: 'healthy gift for parents', description: 'Send a box of Naikurana to your parents, in-laws or family at home. Free gift note, delivery anywhere in India.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Gifts', h1: 'Gift Naikurana: A Healthy Gift for Your Family', intro: 'Send a box to your parents, in-laws or family at home.', image: 'family', primary: L('Send as a gift', '/shop/naikurana?gift=1') },
      { type: 'cards', heading: 'For every occasion', items: ['Onam', 'Vishu', 'Diwali', 'Christmas', 'Eid', 'Weddings', "Father's Day", "Mother's Day"].map((t) => ({ icon: 'gift', title: t, text: '' })) },
      { type: 'list', heading: 'Gift options', style: 'ticks', tint: true, items: [{ text: 'A free gift note, written by you' }, { text: 'Send to another address' }, { text: 'Gift box [CONFIRM if available]' }, { text: 'Hide prices on the invoice' }] },
      { type: 'callout', style: 'info', title: 'Living abroad?', text: 'Order here and we deliver anywhere in India.' },
      { type: 'dosage' },
      { type: 'cta_band', heading: 'Send health home', primary: L('Send as a gift', '/shop/naikurana?gift=1'), secondary: wa('GIFT') },
    ],
  },
  {
    slug: 'international', template: 'info', status: 'published', page_code: 'INTL', title: 'Order from abroad',
    seo: { title: 'Order Naikurana From Abroad: Gulf, UK, US', keyword: 'buy naikurana in uae', description: 'Living in the Gulf or abroad? Order Naikurana for your family in India, or ask us about delivery outside India by WhatsApp.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'From abroad', h1: 'Order Naikurana From Abroad', intro: 'Send a pack to your family in India from anywhere, or ask us about delivery to you.', primary: shop, secondary: wa('INTL', 'WhatsApp us') },
      { type: 'cards', heading: 'Two ways to order', items: [
        { icon: 'gift', title: 'Deliver in India', text: 'Pay online with an Indian or international card, and we deliver to any Indian address.', url: '/shop/naikurana' },
        { icon: 'truck', title: 'Deliver outside India', text: 'Message us on WhatsApp with code NKR-INTL. We share the delivery charge and send a secure Razorpay payment link.' } ] },
      { type: 'proof_rail' },
    ],
  },

  // ─────────────────────────── Cultivation (always last, R12) ───────────────────────────
  {
    slug: 'how-to-grow-naikurana', template: 'info', status: 'published', page_code: 'GROW', title: 'How to grow Naikurana',
    seo: { title: 'How to Grow Naikurana (Mucuna Pruriens) in Kerala', keyword: 'naikurana cultivation', description: 'A short guide to growing Naikurana (Mucuna pruriens, velvet bean): climate, sowing, support, care and harvest, from our farm in Kannur.' },
    blocks: [
      { type: 'page_hero', eyebrow: 'Cultivation', h1: 'How to Grow Naikurana: A Short Guide From Our Farm', intro: 'What we have learned growing the vine on our land in Kannur.', image: 'canopy', primary: shop },
      { type: 'steps', heading: 'Six steps', items: [
        { title: 'Climate and land', text: 'A warm, tropical climate; hilly or well-drained land; full sun. [Jayesh to confirm]', image: 'farm-in-bloom' },
        { title: 'When to sow', text: '[SOWING MONTHS, e.g. with the start of the monsoon].' },
        { title: 'Sowing', text: 'Soak the seeds for [x hours]; sow [x cm] deep and [x m] apart.' },
        { title: 'Support', text: 'The vine climbs: give it a trellis, fence or pandal.', image: 'vines-farm-rows' },
        { title: 'Care', text: 'Natural manure; water in dry spells; [pest notes].' },
        { title: 'Harvest', text: 'Pods ripen in [x months]. Pick when dry and dark. **Wear gloves and full sleeves: the pod hairs cause strong itching.**', image: 'hand-harvest' } ] },
      { type: 'callout', style: 'info', title: 'Or skip the wait', text: 'Growing it takes months. Our Naikurana comes ready: cleaned, de-haired and lab-tested.' },
      { type: 'faq', heading: 'Questions people ask', items: [
        { q: "When is the best time to plant Naikurana in Kerala?", a: "Most growers in Kerala sow at the start of the south-west monsoon, in late May or June, so the young vines get steady rain while they establish." },
        { q: "How long until the pods are ready?", a: "The vine usually flowers within three to four months, and pods are ready to harvest about five to six months after sowing, once they turn dark and dry." },
        { q: "Does the plant need support?", a: "Yes. Naikurana is a climbing vine. Give it a trellis, a fence or a strong tree to climb. Two to three metres of support is enough for most home gardens." },
        { q: "Do I need gloves at harvest?", a: "Yes. The pods carry fine hairs that cause strong itching. Wear gloves, long sleeves and eye protection when you pick and open the pods." },
      ] },
      { type: 'cta_band', heading: 'Ready-made, from our farm', primary: shop, secondary: wa('GROW') },
    ],
  },
];

// ─────────────────────────── Policies (meet Razorpay's website requirements) ───────────────────────────
const policy = (slug, title, description, body) => ({
  slug: `policies/${slug}`, template: 'legal', status: 'published', system: true, page_code: 'POL', title,
  seo: { title: `${title} | Naikurana`, description },
  blocks: [{ type: 'page_hero', eyebrow: 'Policies', h1: title }, { type: 'legal', effective: '16 December 2026', body }],
});

export const POLICY_PAGES = [
  policy('shipping', 'Shipping and Delivery Policy', 'Delivery charges, dispatch and delivery times for Naikurana orders across India.', `
## Where we deliver
We deliver to addresses **within India**. For delivery outside India, contact us on WhatsApp (code NKR-INTL); we share the charge and send a secure payment link.

## Delivery charges
One charge per order, including GST:
- **₹100** for addresses in Kerala
- **₹200** for addresses anywhere else in India

The charge is shown at checkout before you pay.

## Dispatch and delivery time
- Orders are dispatched within **1 to 2 working days** of payment.
- Delivery usually takes **3 to 7 working days** after dispatch, depending on your PIN code.
- Courier partner: [COURIER PARTNER]. You receive the tracking number by email and, if you agreed, on WhatsApp.

## Tracking
Track any order at [Track order](/track) with your order number and mobile number.

## Damaged or missing parcels
If your parcel arrives damaged or opened, please take a photo and tell us within **48 hours** of delivery. We replace it or refund you in full (see our [refund policy](/policies/refunds)).

## Contact
JJ Herbals, Mini Industrial Estate, Peruvalathuparamba, Irikkur, Kannur, Kerala 670593 · +91 99465 51444 · care@naikurana.com`),

  policy('refunds', 'Cancellation and Refund Policy', 'How to cancel a Naikurana order, returns for damaged or wrong packs, and refund timelines.', `
## Cancellation
You can cancel an order **before it is dispatched** by WhatsApp, phone or email. We refund the full amount to your original payment method.

## Returns and replacements
Naikurana is a food product, so opened packs can't be returned. If your pack arrives **damaged, tampered with, expired or wrong**, tell us within **48 hours** of delivery with a photo. We replace it or refund you in full, at no cost to you.

## Refund timeline
Approved refunds are started within **2 working days** and reach your account in **5 to 7 working days** through Razorpay, depending on your bank.

## Failed or duplicate payments
If money was taken but no order was confirmed, it is refunded automatically. Contact us if you don't see it within 7 working days.

## Doctor consultations
The ₹100 consultation fee is refunded in full if the doctor cannot attend, or if you cancel at least 3 hours before your slot.

## Contact
+91 99465 51444 · care@naikurana.com · Grievance officer: [GRIEVANCE OFFICER NAME], grievance@naikurana.com`),

  policy('privacy', 'Privacy Policy', 'How Naikurana and JJ Herbals collect, use and protect your personal data under India\'s DPDP Act 2023.', `
This policy explains how **JJ Herbals** ("we"), the maker of Naikurana, handles your personal data on naikurana.com, under India's Digital Personal Data Protection Act, 2023.

## What we collect
- **To deliver your order:** name, mobile number, email, delivery address, and GSTIN if you give one.
- **Payments:** handled by Razorpay. We never see or store your card, UPI PIN or bank details; we receive only the payment status and reference.
- **Doctor consultations:** name, mobile number, the time you choose, and an optional private note you choose to share with the doctor.
- **Messages:** what you send us in the contact form or on WhatsApp.
- **Website use:** pages visited and buttons clicked, counted with a random per-visit number. We do not use advertising cookies without your consent.

## Why we use it
To process and deliver orders, send order updates, answer your questions, run consultations you book, meet legal and tax duties, and, **only if you agree**, send you offers. You can withdraw marketing consent at any time.

## Who we share it with
Only with the services needed to do the above: our payment gateway (Razorpay), courier partner, hosting and database providers, and messaging providers. We never sell your data.

## How long we keep it
Order records for 8 years (tax law). Consultation notes for 90 days after the call unless you ask us to keep them. Website usage data for 13 months.

## Your rights
You can ask to see, correct or delete your data, or withdraw consent, by writing to our grievance officer. We reply within 30 days.

## Security
Data is encrypted in transit, stored on access-controlled servers, and only staff who need it can see it. Every staff action is logged.

## Grievance officer
[GRIEVANCE OFFICER NAME] · grievance@naikurana.com · JJ Herbals, Irikkur, Kannur, Kerala 670593.

*Draft pending legal review.*`),

  policy('terms', 'Terms and Conditions', 'Terms for using naikurana.com and buying Naikurana herbal food supplement from JJ Herbals.', `
These terms apply when you use naikurana.com or buy from us. The site is run by **JJ Herbals**, Mini Industrial Estate, Peruvalathuparamba, Irikkur, Kannur, Kerala 670593, India.

## The product
Naikurana is a **herbal food supplement** and health drink. It is not intended to diagnose or prevent any disease. Results vary with food habits, exercise and lifestyle. It is not for pregnant women or breastfeeding mothers. Read [how to take Naikurana](/how-to-use) before use.

## Orders and prices
Prices are in Indian rupees and include GST. Delivery charges are shown at checkout. An order is confirmed only when payment is received and confirmed by our payment gateway. We may cancel an order if the product is out of stock or a price was shown in error; you then get a full refund.

## Payments
Payments are processed securely by Razorpay (UPI, cards, net banking, wallets). By paying, you also accept Razorpay's terms.

## Coupons and offers
Each coupon has its own rules (value, minimum order, validity, one use per phone where stated). Coupons have no cash value.

## Doctor consultations
Consultations are guidance on diet, lifestyle and how to take Naikurana, given by qualified Ayurvedic (BAMS) doctors. They are not an emergency service.

## Reviews
Reviews must be honest and from real customers. We may hide reviews that contain health claims, offensive language or personal data.

## Use of the site
Don't misuse the site, try to break its security or copy its content without permission. Photos and text belong to JJ Herbals.

## Law and disputes
These terms are governed by Indian law. Courts in Kannur, Kerala have jurisdiction. Contact our grievance officer first; most issues are solved quickly.

## Contact
+91 99465 51444 · care@naikurana.com

*Draft pending legal review.*`),
];

// ─────────────────────────── Landing pages (noindex, logo-only header, sticky buy bar) ───────────────────────────
const lp = (slug, code, title, h1, intro, sku, extra = []) => ({
  slug: `lp/${slug}`, template: 'landing', status: 'published', page_code: code, title: `LP: ${title}`,
  seo: { title, description: intro, robots: 'noindex,follow' },
  blocks: [
    { type: 'page_hero', eyebrow: 'Naikurana · from our farm in Kannur', h1, intro, image: 'box', primary: L('Choose your pack', `/checkout?sku=${sku}&src=lp-${slug}`), secondary: wa(code) },
    { type: 'proof_rail' },
    ...extra,
    { type: 'product_card', default_sku: sku },
    { type: 'dosage' },
    { type: 'faq', items: [
      { q: 'Who can take it?', a: 'Men, women, elderly parents and children (one-fourth serving). Not for pregnant women or breastfeeding mothers.' },
      { q: 'How do I take it?', a: 'Twice a day, in boiled milk, diluted milk or warm water.' },
      { q: 'What does delivery cost?', a: '₹100 in Kerala, ₹200 across India.' } ] },
    { type: 'cta_band', heading: 'From our farm to your home', primary: L('Order now', `/checkout?sku=${sku}&src=lp-${slug}`), secondary: wa(code) },
  ],
});

export const LANDING_PAGES = [
  lp('sample', 'SMP', 'Try Naikurana for 15 Days – ₹700 Sample Box', "Try our farm's Naikurana for 15 days.", 'Grown on our own Kerala farm, processed in our own facility, lab-tested. 15-day box, ₹700, delivered to your door.', 'NKR-015', [
    { type: 'list', heading: 'Why start with 15 days', style: 'tiles', items: [{ text: '**Low commitment.** See if it fits your routine.' }, { text: '**Easy to take.** Two warm cups a day.' }, { text: '**Upgrade and save.** The 3-month pack is the best value per day.' }] }]),
  lp('3-months', 'UPG', 'Naikurana 3-Month Pack – Best Value per Day', 'Three months of Naikurana, at the best price per day.', 'The length of the studies, in one pack. Two warm cups a day for the whole course.', 'NKR-090'),
  lp('from-our-farm', 'FARM', 'Naikurana From Our Own Farm in Kannur', 'From our own farm in Kannur, to your cup.', 'We grow it, de-hair it, test it and pack it ourselves. Meet the family behind Naikurana.', 'NKR-030', [
    { type: 'video', heading: 'Our farm', file: '/img/farm-mist.mp4', poster: 'farm-mist-poster', title: 'Our Naikurana farm in Kannur', transcript: 'Morning mist over the Naikurana vines at our farm in Kannur.' }]),
  lp('gift-from-home', 'GCC', 'Send Naikurana Home – A Gift From the Gulf', 'Living abroad? Send health home.', 'Order a box for your parents in India. Free gift note. Delivered anywhere in India.', 'NKR-030'),
  lp('not-the-pod', 'ITCH', 'Naikurana Without the Itch – De-Haired Seed', "No itch. We've already dealt with the pod.", 'The pod hairs are what make Naikurana itch. We remove them carefully, so only the clean seed reaches your cup.', 'NKR-015'),
  lp('ask-a-doctor', 'DOC', 'Ask an Ayurvedic Doctor – ₹100 Private Call', 'Not sure yet? Ask our doctor first.', 'A private ₹100 call with a BAMS doctor, credited to your first order.', 'NKR-015', [
    { type: 'cta_band', heading: 'Book a private call', text: '₹100, credited to your first order.', primary: L('Book a consultation', '/consult/book') }]),
];
