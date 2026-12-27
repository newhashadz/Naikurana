// Default site settings. Admin → Settings overrides any of these (stored in the `settings` table).
// Values in [SQUARE BRACKETS] are still pending from JJ Herbals (Doc 53 §4) and show as-is until filled.

export const DEFAULT_SETTINGS = {
  site: {
    brand: 'Naikurana',
    brand_full: 'Naikurana by JJ Herbals',
    descriptor: 'A herbal food supplement and health drink, grown on our own farm in Kannur, Kerala.',
    spellings: 'Naikkurana, Naikurna, Naikuruna, നായ്ക്കുരണ',
    url: 'https://naikurana.com',
    legal_entity: 'JJ Herbals',
    address: 'Mini Industrial Estate, Peruvalathuparamba, Irikkur, Kannur, Kerala 670593, India',
    locality: 'Irikkur, Kannur',
    region: 'Kerala',
    postal_code: '670593',
    phone_display: '+91 99465 51444',
    phone_e164: '+919946551444',
    whatsapp: '919946551444',
    office_phone: '+91 98473 80987',
    email: 'care@naikurana.com',
    hours: '9 am to 7 pm, Monday to Saturday',
    fssai: '10021041000321',
    gstin: '[GSTIN]',
    grievance_officer: '[GRIEVANCE OFFICER NAME]',
    grievance_email: 'grievance@naikurana.com',
    founders: 'Jayesh and Teena',
    registered_year: '2013',
    disclaimer: 'Naikurana is a herbal food supplement. It is not intended to diagnose or prevent any disease. Results vary from person to person and depend on food habits, exercise and lifestyle.',
    label_statement: '',
    map_embed: 'https://www.google.com/maps?q=Irikkur,+Kannur,+Kerala+670593&output=embed',
  },
  social: {
    youtube: { url: 'https://www.youtube.com/@Naikurana', handle: '@Naikurana', header: true, footer: true },
    facebook: { url: 'https://www.facebook.com/profile.php?id=100069606905228', handle: 'Naikurana by JJ Herbals', header: true, footer: true },
    instagram: { url: 'https://www.instagram.com/naikurana/', handle: '@naikurana', header: true, footer: true },
    pinterest: { url: 'https://www.pinterest.com/naikurana/', handle: 'naikurana', header: true, footer: true },
    linkedin: { url: 'https://www.linkedin.com/in/naikurana-jj-herbals-0247a1457/', handle: 'Naikurana by JJ Herbals', header: true, footer: true },
    x: { url: 'https://x.com/Naikurana', handle: '@Naikurana', header: true, footer: true },
    google_business: { url: '', handle: '', header: false, footer: false },
  },
  motion: {
    wandering_pods: true,
    wandering_pods_count: 6,
    wandering_pods_opacity: 0.22,
    scroll_story: true,
  },
  dosage: {
    heading: 'How to take Naikurana',
    sub: 'Twice a day, in boiled milk, milk diluted with water, or warm water.',
    morning: 'On an empty stomach.',
    night: 'After dinner, about 30 minutes before you sleep.',
    timing: 'Take it 30 minutes before food or 1 hour after food.',
    serving: '[SERVING: e.g. 1 sachet] each time.',
    children: 'One-fourth of the adult serving.',
    not_for: 'Pregnant women and breastfeeding mothers.',
    diet: 'No strict diet rules (pathyam). Taking it for sperm health? Follow the [food guidance](/benefits/male-fertility#food-guidance).',
  },
  lifestyle: {
    short: 'Naikurana works best alongside good food habits, regular exercise, comfortable clothing and a healthy routine. Without these, you may see less of a result.',
    long: 'A food supplement is one part of the picture. For the best results, especially for sperm count and motility, pair Naikurana with balanced home food and enough water, 30 minutes of movement a day, loose and breathable clothing (avoid tight fits and heat on the lower body), 7 hours of sleep, and less smoking and alcohol. When these habits are missing, the result drops.',
  },
  five: [
    { icon: 'memory', title: 'Memory power', text: 'Traditionally taken to support memory and focus.' },
    { icon: 'brainpower', title: 'Brain power', text: 'L-DOPA, a building block of dopamine, occurs naturally in the seed.' },
    { icon: 'strength', title: 'Physical strength', text: 'Rich in natural plant protein: 37 g per 100 g, from our lab report.' },
    { icon: 'work', title: 'Work efficiency', text: 'A morning cup for energy that lasts through the working day.' },
    { icon: 'vitality', title: 'Sexual wellness', text: 'Valued for generations for male and female vitality.' },
  ],
  family: [
    { icon: 'user', title: 'Men', text: 'Strength, stamina and vitality at every age.', serving: 'Full serving', pct: 100, url: '/benefits/mens-health' },
    { icon: 'women', title: 'Women', text: 'Nourishment for monthly wellness. Not during pregnancy or breastfeeding.', serving: 'Full serving', pct: 100, url: '/benefits/womens-health' },
    { icon: 'users', title: 'Elderly parents', text: 'A warm night-time cup for strength and memory.', serving: 'Full serving', pct: 100, url: '/benefits/memory-and-family' },
    { icon: 'baby', title: 'Children', text: 'For memory, focus and growing strength.', serving: 'One-fourth serving', pct: 25, url: '/benefits/memory-and-family' },
  ],
  trust: ['Our own farm', 'Lab-tested every batch', 'FSSAI licensed', 'Pay by UPI'],
  rail: {
    heading: 'From our farm, by our family.',
    farm: 'Our Naikurana farm in Kannur, Kerala',
    founders: 'Jayesh and Teena, the family behind Naikurana',
    box: 'Naikurana by JJ Herbals, herbal food supplement',
  },
  shipping: {
    kerala_paise: 0,
    india_paise: 10000,
    free_over_paise: 0,
    dispatch_days: '1 to 2 working days',
    delivery_days: '3 to 7 working days',
    courier: '[COURIER PARTNER]',
    international: false,
  },
  checkout: {
    enabled: true,
    consent_text: 'I confirm this is not for a pregnant woman or breastfeeding mother, and I have read how to take Naikurana.',
    notice_version: '2026-12-16',
  },
  chat: {
    mode: 'whatsapp_link',
    greeting: 'Hi, this is the Naikurana team. Want to order or ask a question?',
    embed_script: '',
    hide_on: '/checkout,/cart',
  },
  analytics: {
    // Paste either the bare ID/code or the whole snippet the tool gives you; the site pulls the ID out.
    ga4_id: '',
    gsc_verification: '',
    bing_verification: '',
    clarity_id: '',
    meta_pixel_id: '',
    facebook_domain_verification: '',
    pinterest_verification: '',
    gtm_id: '',
    indexnow_key: '',
    retention_days: 395,
  },
  ai_blog: {
    enabled: false,
    model: 'claude-opus-5-5',
    per_week: 2,
    auto_publish: false,
    words: 1100,
    voice: 'Warm, plain English for Indian families aged 40+. Short paragraphs. A herbal food supplement, never a medicine. Use "supports", "helps", "traditionally used". Mention Naikurana once or twice, naturally.',
  },
  consult: {
    enabled: true,
    fee_paise: 10000,
    credit_note: 'The ₹100 fee is credited to your first Naikurana order.',
    days_ahead: 14,
    min_notice_hours: 3,
    // Customers choose a day and one of these parts of the day (India time). The doctor calls within that window.
    periods: [
      { key: 'morning', label: 'Morning', from: '09:00', to: '12:00' },
      { key: 'afternoon', label: 'Afternoon', from: '12:00', to: '16:00' },
      { key: 'evening', label: 'Evening', from: '16:00', to: '21:00' },
    ],
  },
  watermark: {
    opacity: 0.5,          // 0.4 to 0.6
    position: 'bottom-center', // bottom-center or bottom-right
    size: 0.24,            // logo width as a share of the photo width
  },
  videos: {
    youtube_channel_id: 'UCTXw5aruC7InOrN3oR-6EJw', // @Naikurana: new uploads on this channel are added to the gallery automatically
    auto_import: true,
    auto_show: true,       // clean titles show at once; anything the wording check flags waits in Admin → Videos. false = all wait
    import_collection: 'gallery',
    push_token_hash: '',   // SHA-256 of the token the posting robot uses to add a new Reel (POST /api/videos/add)
  },
  // Written by the scheduler: when every changed URL was last sent to IndexNow (Bing, ChatGPT search, Yandex...).
  seo_sync: { indexnow_at: '', backlinks_at: '', writer_token_hash: '', ranks_at: '' },
  merchant: { brand: 'Naikurana', google_category: 'Health & Beauty > Health Care > Fitness & Nutrition > Vitamins & Supplements' },
};
