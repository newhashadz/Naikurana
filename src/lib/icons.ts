const MAP: Record<string, string> = {
  leaf: 'i-leaf', sprout: 'i-sprout', brain: 'i-brain', bulb: 'i-lightbulb', strength: 'i-dumbbell', work: 'i-briefcase', heart: 'i-heart',
  sun: 'i-sun', moon: 'i-moon', milk: 'i-milk', water: 'i-glass-water', users: 'i-users', user: 'i-user', baby: 'i-baby', clock: 'i-clock',
  check: 'i-check', shield: 'i-shield-check', flask: 'i-flask-conical', pin: 'i-map-pin', stethoscope: 'i-stethoscope', sparkles: 'i-sparkles',
  seed: 'nk-seed', pod: 'nk-strength', bone: 'i-person-standing', run: 'i-person-standing', drop: 'i-droplet', calendar: 'i-calendar',
  gift: 'i-gift', truck: 'i-truck', rupee: 'i-rupee', women: 'i-hand-heart', ban: 'i-ban', phone: 'i-phone', mail: 'i-mail', lock: 'i-lock',
  star: 'i-star', info: 'i-info', alert: 'i-alert', smartphone: 'i-smartphone', tag: 'i-tag', package: 'i-package', file: 'i-file',
  // Custom Naikurana marks for the five faculties
  memory: 'nk-memory', brainpower: 'nk-brainpower', vitality: 'nk-vitality', 'nk-strength': 'nk-strength', 'nk-work': 'nk-work',
};
const FIVE: Record<string, string> = { memory: 'nk-memory', brainpower: 'nk-brainpower', strength: 'nk-strength', work: 'nk-work', vitality: 'nk-vitality' };
export const iconId = (name: string | undefined, five = false) => (five && name && FIVE[name]) || MAP[name || ''] || (name?.startsWith('i-') || name?.startsWith('nk-') ? name : 'i-leaf');
export const SPRITE = '/icons.svg';
