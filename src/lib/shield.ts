// Bot shield: answers vulnerability-scanner probes (/.env, /wp-login.php, *.php ...) with a tiny 404 instead of
// rendering a full page, and puts IPs that keep probing on a 1-hour block list for /admin and /api.
// Public pages stay open to a blocked IP on purpose: Indian mobile networks share one IP between many people
// (CGNAT), so a hard block could lock real customers out of the shop. Memory only: one container, resets on deploy.

const PROBE = new RegExp([
  String.raw`^/\.(?!well-known/)`,                                          // /.env, /.git/config, /.aws, /.ssh ...
  String.raw`^/(wp-|wordpress|xmlrpc|phpmyadmin|pma|myadmin|adminer|cgi-bin|vendor/phpunit|actuator|server-status|solr|jenkins|boaform|HNAP1|owa/|ecp/|autodiscover|telescope|_profiler|console/|manager/html|druid)`,
  String.raw`\.(php\d?|aspx?|jsp|cgi|pl|sql|sqlite|bak|old|orig|swp|tar|tgz|gz|zip|rar|7z|env|ini|log|yml|yaml|config|pem|key)$`,
].join('|'), 'i');

const STRIKES_TO_BLOCK = 5;
const STRIKE_WINDOW_MS = 10 * 60_000;
const BLOCK_MS = 60 * 60_000;
const MAX_TRACKED = 20_000;

const strikes = new Map<string, { n: number; first: number }>();
const blocked = new Map<string, number>(); // ip -> blocked until (ms)

const isPrivate = (ip: string) => ip === 'local' || ip === '::1' || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|fc|fd|::ffff:127\.)/i.test(ip);

function prune(now: number) {
  if (strikes.size + blocked.size < MAX_TRACKED) return;
  for (const [k, v] of strikes) if (now - v.first > STRIKE_WINDOW_MS) strikes.delete(k);
  for (const [k, until] of blocked) if (until < now) blocked.delete(k);
  if (strikes.size > MAX_TRACKED) strikes.clear();
}

export const isProbe = (path: string) => PROBE.test(path);

/** Records a scanner probe from this IP. Returns true when the IP has just been put on the block list. */
export function strike(ip: string, now = Date.now()): boolean {
  if (isPrivate(ip)) return false;
  prune(now);
  const s = strikes.get(ip);
  if (!s || now - s.first > STRIKE_WINDOW_MS) { strikes.set(ip, { n: 1, first: now }); return false; }
  s.n++;
  if (s.n >= STRIKES_TO_BLOCK && !blocked.has(ip)) { blocked.set(ip, now + BLOCK_MS); strikes.delete(ip); return true; }
  return false;
}

export function isBlocked(ip: string, now = Date.now()): boolean {
  const until = blocked.get(ip);
  if (!until) return false;
  if (until < now) { blocked.delete(ip); return false; }
  return true;
}

export const shieldStats = () => ({ blocked: [...blocked.entries()].filter(([, u]) => u > Date.now()).length, watching: strikes.size });
