// Simple admin screens are described here once; /admin/r/<entity> renders the list and the edit form.
import type { Perm } from '../lib/auth';

export type FieldType = 'hours' | 'text' | 'textarea' | 'number' | 'money' | 'bool' | 'select' | 'date' | 'datetime' | 'tags' | 'json' | 'readonly' | 'password' | 'image';
export interface Field { name: string; label: string; type: FieldType; options?: string[]; required?: boolean; help?: string; max?: number; upper?: boolean; createOnly?: boolean }
export interface Entity {
  table: string; title: string; singular: string; perm: Perm; key?: string; order: string; columns: [string, string][];
  fields: Field[]; canCreate?: boolean; canDelete?: boolean; purge?: string[]; search?: string[]; filters?: { name: string; options: string[] }[]; help?: string;
}

export const ENTITIES: Record<string, Entity> = {
  coupons: {
    table: 'coupons', title: 'Coupons', singular: 'coupon', perm: 'coupons.edit', order: 'created_at desc', canCreate: true, canDelete: false, search: ['code', 'description'],
    help: 'Promotions are checked on the server at checkout. A coupon can be limited by dates, total uses, uses per phone number, minimum order and packs.',
    columns: [['code', 'Code'], ['kind', 'Type'], ['value', 'Value'], ['used_count', 'Used'], ['usage_limit', 'Limit'], ['ends_at', 'Ends'], ['active', 'Active']],
    fields: [
      { name: 'code', label: 'Code', type: 'text', required: true, upper: true, help: 'Capital letters, numbers and dashes. Example: DIWALI10' },
      { name: 'description', label: 'Shown to customer', type: 'text', max: 120 },
      { name: 'kind', label: 'Type', type: 'select', options: ['percent', 'fixed', 'free_shipping'], required: true },
      { name: 'value', label: 'Value (percent 1–90, or rupees for fixed)', type: 'number', help: 'For a fixed discount enter rupees, e.g. 200.' },
      { name: 'min_order_paise', label: 'Minimum order (₹)', type: 'money' },
      { name: 'max_discount_paise', label: 'Maximum discount (₹, optional)', type: 'money' },
      { name: 'skus', label: 'Only these packs (optional)', type: 'tags', help: 'Comma list, e.g. NKR-030, NKR-090. Empty = all packs.' },
      { name: 'starts_at', label: 'Starts', type: 'datetime' }, { name: 'ends_at', label: 'Ends', type: 'datetime' },
      { name: 'usage_limit', label: 'Total uses allowed (optional)', type: 'number' }, { name: 'per_phone_limit', label: 'Uses per phone number (optional)', type: 'number' },
      { name: 'used_count', label: 'Used so far', type: 'readonly' }, { name: 'active', label: 'Active', type: 'bool' },
    ],
  },
  nudges: {
    table: 'nudges', title: 'Popups and nudges', singular: 'nudge', perm: 'nudges.edit', order: 'priority desc, created_at desc', canCreate: true, canDelete: true, purge: ['nudges'],
    help: 'Small on-site prompts that guide visitors: a toast, a slide-in card, a centred popup or a top bar. Each shows at most once per page view and respects the frequency you set. Keep wording to health-supplement language.',
    columns: [['name', 'Name'], ['kind', 'Style'], ['trigger', 'When'], ['pages', 'Pages'], ['views', 'Views'], ['clicks', 'Clicks'], ['leads', 'Leads'], ['active', 'Active']],
    fields: [
      { name: 'name', label: 'Internal name', type: 'text', required: true },
      { name: 'kind', label: 'Style', type: 'select', options: ['toast', 'slidein', 'popup', 'bar'], required: true },
      { name: 'title', label: 'Title', type: 'text', required: true, max: 80 }, { name: 'body', label: 'Text', type: 'textarea', max: 240 },
      { name: 'cta_label', label: 'Button text', type: 'text', max: 40 }, { name: 'cta_url', label: 'Button link', type: 'text', help: 'e.g. /shop/naikurana?pack=NKR-015 or /consult/book' },
      { name: 'collect_lead', label: 'Ask for WhatsApp number instead of a link (saved to Leads)', type: 'bool' },
      { name: 'trigger', label: 'Show when', type: 'select', options: ['time', 'scroll', 'exit', 'idle', 'cart'], help: 'time = after N seconds · scroll = after N% of the page · exit = when leaving · idle = no activity for N seconds · cart = cart has items' },
      { name: 'trigger_value', label: 'N (seconds or %)', type: 'number' },
      { name: 'pages', label: 'Show on pages', type: 'text', help: 'Comma list. * = all, /benefits/* = all benefit pages, / = home' },
      { name: 'exclude', label: 'Never on', type: 'text' },
      { name: 'audience', label: 'Who', type: 'select', options: ['all', 'new', 'returning', 'utm'] }, { name: 'utm_match', label: 'If who = utm: source contains', type: 'text' },
      { name: 'device', label: 'Device', type: 'select', options: ['all', 'mobile', 'desktop'] },
      { name: 'frequency', label: 'At most once per', type: 'select', options: ['session', 'day', 'week', 'always'] },
      { name: 'priority', label: 'Priority (higher wins)', type: 'number' }, { name: 'starts_at', label: 'Starts', type: 'datetime' }, { name: 'ends_at', label: 'Ends', type: 'datetime' },
      { name: 'active', label: 'Active', type: 'bool' },
    ],
  },
  announcements: {
    table: 'announcements', title: 'Announcement bar', singular: 'announcement', perm: 'content.edit', order: 'sort, id', canCreate: true, canDelete: true, purge: ['site'],
    help: 'The rotating line at the very top of every page. Up to 5 active messages rotate every 5 seconds.',
    columns: [['text', 'Text'], ['link', 'Link'], ['sort', 'Order'], ['active', 'Active']],
    fields: [{ name: 'text', label: 'Text', type: 'text', required: true, max: 120 }, { name: 'link', label: 'Link', type: 'text' }, { name: 'sort', label: 'Order', type: 'number' },
      { name: 'starts_at', label: 'Starts', type: 'datetime' }, { name: 'ends_at', label: 'Ends', type: 'datetime' }, { name: 'active', label: 'Active', type: 'bool' }],
  },
  redirects: {
    table: 'redirects', title: 'Redirects', singular: 'redirect', perm: 'seo.edit', order: 'from_path', canCreate: true, canDelete: true, search: ['from_path', 'to_path'],
    help: 'Send old or mistyped URLs to the right page (keeps Google rankings when a page moves). Paths are lower-case, starting with /.',
    columns: [['from_path', 'From'], ['to_path', 'To'], ['code', 'Type'], ['hits', 'Hits'], ['active', 'Active']],
    fields: [{ name: 'from_path', label: 'From path', type: 'text', required: true }, { name: 'to_path', label: 'To path or URL', type: 'text', required: true },
      { name: 'code', label: 'Type', type: 'select', options: ['301', '302'] }, { name: 'hits', label: 'Hits', type: 'readonly' }, { name: 'active', label: 'Active', type: 'bool' }],
  },
  reviews: {
    table: 'reviews', title: 'Reviews', singular: 'review', perm: 'reviews.moderate', order: "case status when 'pending' then 0 else 1 end, created_at desc", canCreate: true, canDelete: true, purge: ['site'],
    filters: [{ name: 'status', options: ['pending', 'approved', 'hidden'] }],
    help: 'Only approved reviews appear on the site. Hide any review that claims to cure or treat a disease. Never edit what a customer wrote, except to remove personal details.',
    columns: [['name', 'Name'], ['rating', 'Stars'], ['title', 'Title'], ['verified', 'Verified'], ['status', 'Status'], ['created_at', 'Date']],
    fields: [{ name: 'name', label: 'Name', type: 'text', required: true }, { name: 'city', label: 'City', type: 'text' }, { name: 'rating', label: 'Stars (1–5)', type: 'number', required: true },
      { name: 'title', label: 'Title', type: 'text' }, { name: 'body', label: 'Review', type: 'textarea', required: true }, { name: 'verified', label: 'Verified buyer', type: 'bool' },
      { name: 'status', label: 'Status', type: 'select', options: ['pending', 'approved', 'hidden'] }],
  },
  leads: {
    table: 'leads', title: 'Enquiries', singular: 'enquiry', perm: 'leads.view', order: 'created_at desc', canCreate: false, canDelete: false, search: ['name', 'phone', 'email', 'message'],
    filters: [{ name: 'status', options: ['new', 'contacted', 'converted', 'closed'] }, { name: 'kind', options: ['contact', 'lead_magnet', 'popup', 'international', 'notify_stock', 'abandoned_checkout', 'consult'] }],
    help: 'Every enquiry from the site: contact form, popups, the free guide, international orders, back-in-stock requests and abandoned checkouts. Reply on WhatsApp or email, then mark it as contacted.',
    columns: [['created_at', 'When'], ['kind', 'Type'], ['name', 'Name'], ['phone', 'Phone'], ['topic', 'Topic'], ['status', 'Status']],
    fields: [{ name: 'kind', label: 'Type', type: 'readonly' }, { name: 'name', label: 'Name', type: 'readonly' }, { name: 'phone', label: 'Phone', type: 'readonly' }, { name: 'email', label: 'Email', type: 'readonly' },
      { name: 'topic', label: 'Topic', type: 'readonly' }, { name: 'message', label: 'Message', type: 'readonly' }, { name: 'page', label: 'From page', type: 'readonly' }, { name: 'consent_marketing', label: 'Agreed to WhatsApp messages', type: 'readonly' },
      { name: 'status', label: 'Status', type: 'select', options: ['new', 'contacted', 'converted', 'closed'] }, { name: 'notes', label: 'Notes', type: 'textarea' }],
  },
  doctors: {
    table: 'doctors', title: 'Doctors', singular: 'doctor', perm: 'consult.manage', order: 'sort', canCreate: true, canDelete: false, purge: ['site'],
    help: 'Published = name, photo and details show in the Doctors section of the site. Add the registration number when you have it (it is shown with the profile). Bookable = takes calls. Photos get the logo watermark automatically.',
    columns: [['name', 'Name'], ['qualification', 'Qualification'], ['reg_no', 'Reg. no.'], ['published', 'Published'], ['active', 'Bookable'], ['sort', 'Order']],
    fields: [{ name: 'slug', label: 'Slug', type: 'text', required: true, createOnly: true }, { name: 'name', label: 'Name', type: 'text', required: true }, { name: 'title', label: 'Title', type: 'text' },
      { name: 'qualification', label: 'Qualification', type: 'text' }, { name: 'reg_no', label: 'Registration number', type: 'text' }, { name: 'languages', label: 'Languages', type: 'tags' },
      { name: 'focus', label: 'Focus areas (one line)', type: 'text', max: 120 }, { name: 'bio', label: 'Short bio', type: 'textarea' }, { name: 'photo', label: 'Photo', type: 'image' }, { name: 'fee_paise', label: 'Fee (₹)', type: 'money' }, { name: 'slot_minutes', label: 'Minutes per call', type: 'number' },
      { name: 'weekly_hours', label: 'When this doctor takes calls', type: 'hours', help: 'Tick the parts of the day for each weekday. Customers book Morning, Afternoon or Evening; the times come from Settings → Doctor calls.' },
      { name: 'consent_on_file', label: 'Written consent to be shown on the site is on file', type: 'bool' }, { name: 'published', label: 'Published on site', type: 'bool' }, { name: 'active', label: 'Bookable', type: 'bool' }, { name: 'sort', label: 'Order', type: 'number' }],
  },
  batches: {
    table: 'batches', title: 'Lab batches', singular: 'batch', perm: 'products.edit', key: 'batch_no', order: 'mfg_date desc nulls last', canCreate: true, canDelete: false, purge: ['batches', 'site'],
    help: 'Each batch shows on the Quality page and at /quality/batch/<number> so buyers can check the box they hold.',
    columns: [['batch_no', 'Batch'], ['sku', 'Pack'], ['ldopa_pct', 'L-DOPA %'], ['protein_g', 'Protein g'], ['mfg_date', 'Made'], ['qc_status', 'Status']],
    fields: [{ name: 'batch_no', label: 'Batch number', type: 'text', required: true, upper: true, createOnly: true }, { name: 'sku', label: 'Pack (optional)', type: 'text' },
      { name: 'mfg_date', label: 'Made on', type: 'date' }, { name: 'expiry', label: 'Best before', type: 'date' }, { name: 'ldopa_pct', label: 'Natural L-DOPA %', type: 'number' }, { name: 'protein_g', label: 'Protein g per 100 g', type: 'number' },
      { name: 'report_url', label: 'Lab report link (PDF)', type: 'text' }, { name: 'qc_status', label: 'Status', type: 'select', options: ['pending', 'passed', 'failed', 'recalled'] }, { name: 'notes', label: 'Notes', type: 'textarea' }],
  },
  banned_terms: {
    table: 'banned_terms', title: 'Banned and review words', singular: 'word', perm: 'content.legal_ok', key: 'term', order: 'kind, term', canCreate: true, canDelete: true,
    help: 'Block = the page or article cannot be published while it contains this word. Review = it can be published only after a legal OK. Keeps copy within health-supplement wording.',
    columns: [['term', 'Word or phrase'], ['kind', 'Rule'], ['note', 'Why']],
    fields: [{ name: 'term', label: 'Word or phrase', type: 'text', required: true, createOnly: true }, { name: 'kind', label: 'Rule', type: 'select', options: ['block', 'review'] }, { name: 'note', label: 'Why / safer wording', type: 'text' }],
  },
  staff: {
    table: 'staff_users', title: 'Users and roles', singular: 'user', perm: 'users.manage', order: 'created_at', canCreate: true, canDelete: false,
    help: 'Owner: everything, including legal OK. Admin: everything except legal OK. Editor: pages, articles, media, popups, reviews. Ops: orders and stock. Finance: orders, refunds, coupons, price requests. Support: orders, customers, leads, bookings. Doctor: own bookings only. Owners, admins and finance must use two-step sign-in. Each person links their own authenticator apps (up to 5) under My account.',
    columns: [['name', 'Name'], ['email', 'Email'], ['role', 'Role'], ['mfa_enabled', 'Two-step'], ['active', 'Active'], ['last_login_at', 'Last sign-in']],
    fields: [{ name: 'email', label: 'Email', type: 'text', required: true, createOnly: true }, { name: 'name', label: 'Name', type: 'text', required: true },
      { name: 'role', label: 'Role', type: 'select', options: ['owner', 'admin', 'editor', 'ops', 'finance', 'support', 'viewer', 'doctor'], required: true },
      { name: 'password', label: 'Set a new password (optional)', type: 'password', help: 'At least 12 characters. They must change it at next sign-in.' },
      { name: 'active', label: 'Active (untick to block sign-in)', type: 'bool' }, { name: 'mfa_enabled', label: 'Two-step sign-in on', type: 'readonly' },
      { name: 'reset_mfa', label: 'Reset two-step sign-in (removes all their authenticator apps and trusted devices; use when a phone is lost)', type: 'bool', createOnly: false }],
  },
};
