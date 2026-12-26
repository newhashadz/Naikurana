// Block library for the page builder (Doc 50 §4.1).
// Each block type lists the fields the admin editor shows. Field types:
//   text, textarea, md (limited markdown: **bold**, *italic*, [link](/url), lists), url, image (media picker),
//   bool, select (options), list (repeatable items with sub-fields), link ({label,url})
// The public site renders each type with src/components/blocks/<Type>.astro.

export const BLOCKS = {
  home_hero: { label: 'Home hero', fields: [
    ['eyebrow', 'text'], ['h1', 'text'], ['intro', 'md'], ['primary', 'link'], ['secondary', 'link'],
    ['image', 'image'], ['box_image', 'image'], ['trust', 'bool'],
  ] },
  page_hero: { label: 'Page hero', fields: [
    ['eyebrow', 'text'], ['h1', 'text'], ['intro', 'md'], ['image', 'image'], ['primary', 'link'], ['secondary', 'link'],
    ['highlight', 'text'],
  ] },
  quick_answer: { label: 'Quick answer (40–60 words)', fields: [['text', 'md']] },
  richtext: { label: 'Rich text', fields: [['anchor', 'text'], ['heading', 'text'], ['body', 'md'], ['tint', 'bool']] },
  image_text: { label: 'Image + text', fields: [['anchor', 'text'], ['heading', 'text'], ['body', 'md'], ['image', 'image'], ['caption', 'text'], ['side', 'select', ['right', 'left']], ['tint', 'bool']] },
  cards: { label: 'Card grid', fields: [
    ['anchor', 'text'], ['eyebrow', 'text'], ['heading', 'text'], ['sub', 'text'], ['tint', 'bool'],
    ['items', 'list', [['icon', 'select', ['', 'leaf', 'sprout', 'brain', 'bulb', 'strength', 'work', 'heart', 'sun', 'moon', 'milk', 'water', 'users', 'user', 'baby', 'clock', 'check', 'shield', 'flask', 'pin', 'stethoscope', 'sparkles', 'seed', 'pod', 'bone', 'run', 'drop', 'calendar', 'gift', 'truck', 'rupee']], ['title', 'text'], ['text', 'md'], ['url', 'url'], ['image', 'image']]],
  ] },
  situations: { label: 'Who this is for (quotes)', fields: [['heading', 'text'], ['items', 'list', [['text', 'text']]]] },
  list: { label: 'Tick list / tips', fields: [['anchor', 'text'], ['heading', 'text'], ['intro', 'md'], ['style', 'select', ['ticks', 'tiles', 'numbered']], ['items', 'list', [['text', 'md']]], ['tint', 'bool']] },
  research: { label: 'Research cards', fields: [['heading', 'text'], ['items', 'list', [['figure', 'text'], ['text', 'md'], ['source', 'text']]], ['footnote', 'text']] },
  names_table: { label: 'Names table', fields: [['heading', 'text'], ['rows', 'list', [['lang', 'text'], ['name', 'text']]]] },
  steps: { label: 'Steps (HowTo schema)', fields: [['anchor', 'text'], ['heading', 'text'], ['intro', 'md'], ['items', 'list', [['title', 'text'], ['text', 'md'], ['image', 'image']]], ['tint', 'bool']] },
  table: { label: 'Table', fields: [['anchor', 'text'], ['heading', 'text'], ['columns', 'text'], ['rows', 'list', [['cells', 'text']]], ['note', 'text']] },
  callout: { label: 'Callout box', fields: [['anchor', 'text'], ['style', 'select', ['info', 'important']], ['title', 'text'], ['text', 'md']] },
  cta_band: { label: 'CTA band', fields: [['heading', 'text'], ['text', 'text'], ['primary', 'link'], ['secondary', 'link'], ['image', 'image']] },
  faq: { label: 'FAQ (FAQPage schema)', fields: [['heading', 'text'], ['group', 'text'], ['items', 'list', [['q', 'text'], ['a', 'md']]]] },
  video: { label: 'Video', fields: [['heading', 'text'], ['youtube', 'url'], ['file', 'url'], ['poster', 'image'], ['title', 'text'], ['transcript', 'textarea']] },
  related: { label: 'Related pages', fields: [['heading', 'text'], ['items', 'list', [['title', 'text'], ['text', 'text'], ['url', 'url']]]] },
  sources: { label: 'Sources (footnotes)', fields: [['items', 'list', [['label', 'text'], ['url', 'url']]]] },
  // Shared components (content comes from Settings, so one edit updates every page)
  proof_rail: { label: 'Photo rail: farm · founders · box', fields: [['heading', 'text'], ['sub', 'text']] },
  five: { label: 'Five faculties', fields: [['heading', 'text'], ['sub', 'text'], ['tint', 'bool']] },
  family: { label: 'Family strip', fields: [['heading', 'text'], ['sub', 'text'], ['tint', 'bool']] },
  dosage: { label: 'Dosage card', fields: [['heading', 'text'], ['tip', 'md']] },
  lifestyle: { label: 'Lifestyle note', fields: [['long', 'bool'], ['tips', 'list', [['text', 'text']]]] },
  scroll_story: { label: 'Home: scroll story (pod walks a trail)', fields: [['heading', 'text'], ['sub', 'text'], ['items', 'list', [['title', 'text'], ['text', 'md'], ['pod', 'select', ['1', '2', '3', '4', '5', '6']]]]] },
  product_card: { label: 'Product card + pack picker', fields: [['heading', 'text'], ['sub', 'text'], ['default_sku', 'text']] },
  // Home-only sections
  plant: { label: 'Home: the plant', fields: [
    ['heading', 'text'], ['sub', 'text'], ['pod_title', 'text'], ['pod_text', 'md'], ['pod_video', 'url'], ['pod_poster', 'image'],
    ['names_title', 'text'], ['names', 'list', [['lang', 'text'], ['name', 'text']]],
    ['seed_title', 'text'], ['seed_text', 'md'], ['seed_image', 'image'],
    ['grow_title', 'text'], ['grow_text', 'md'], ['grow_image', 'image'],
    ['name_title', 'text'], ['name_text', 'md'],
  ] },
  benefit_grid: { label: 'Benefit cards', fields: [
    ['anchor', 'text'], ['eyebrow', 'text'], ['heading', 'text'], ['sub', 'text'], ['dark', 'bool'], ['note', 'text'], ['consult_button', 'bool'], ['science_link', 'bool'],
    ['items', 'list', [['title', 'text'], ['text', 'text'], ['url', 'url'], ['image', 'image']]],
  ] },
  dose_product: { label: 'Dosage + product (side by side)', fields: [['anchor', 'text'], ['heading', 'text'], ['sub', 'text']] },
  final_cta: { label: 'Final CTA (photo band)', fields: [['heading', 'text'], ['text', 'text'], ['image', 'image']] },
  // Dynamic data blocks
  contact_form: { label: 'Contact form', fields: [['heading', 'text'], ['intro', 'md']] },
  contact_details: { label: 'Contact details + map', fields: [['heading', 'text'], ['map', 'bool']] },
  lead_magnet: { label: 'Lead magnet (free guide)', fields: [['heading', 'text'], ['text', 'md'], ['button', 'text']] },
  gallery: { label: 'Photo gallery (media library)', fields: [['heading', 'text'], ['collections', 'text']] },
  video_gallery: { label: 'Video gallery (YouTube, Shorts, Reels links from Admin → Videos)', fields: [['heading', 'text'], ['sub', 'text'], ['collections', 'text'], ['count', 'text']] },
  articles: { label: 'Latest articles', fields: [['heading', 'text'], ['count', 'text'], ['category', 'text']] },
  topic_hub: { label: 'Topics (guides grouped by health question)', fields: [['heading', 'text'], ['sub', 'text']] },
  doctors: { label: 'Doctors list', fields: [['heading', 'text'], ['sub', 'text']] },
  batches: { label: 'Lab results table (batches)', fields: [['heading', 'text'], ['sub', 'text']] },
  reviews: { label: 'Verified reviews', fields: [['heading', 'text'], ['min', 'text']] },
  compare: { label: 'Pack comparison + family calculator', fields: [['heading', 'text'], ['calculator', 'bool']] },
  legal: { label: 'Legal text (policy)', fields: [['effective', 'text'], ['body', 'md']] },
};

export const TEMPLATES = ['home', 'hub', 'benefit', 'info', 'legal', 'landing'];
