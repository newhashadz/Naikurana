# naikurana.com security: what protects the site, and the steps that need the owner

Audit date: 21 Dec 2026. Re-check after any hosting change.

## Already in place (checked from outside and in the code)

| Layer | Protection |
|---|---|
| HTTPS | Traefik + Let's Encrypt, HTTP→HTTPS 308, `www`→bare redirect, HSTS 2 years with preload |
| Headers | Strict CSP, `X-Frame-Options`, `nosniff`, Referrer-Policy, Permissions-Policy, COOP. Admin pages `DENY` framing, `no-store`, `noindex` |
| Edge | Traefik rate limit (40 req/s, burst 120 per IP), 12 MB body cap, `Server` header removed. Spoofed `X-Real-Ip` / `X-Forwarded-For` are stripped by Traefik (tested: rate limits key on the real IP) |
| Network | Hostinger firewall 430089 allows only TCP 22/80/443 + ICMP. App port 4321 is not published on the host |
| Admin | Passwords + TOTP MFA for owner/admin/finance, 5-try account lockout (15 min), 10 logins per IP per 15 min, MFA 6 tries per 5 min, `SameSite=Strict` httpOnly cookies, same-origin check on every POST, role checks |
| Payments | Razorpay signatures and webhooks checked with HMAC + timing-safe compare. Cron needs a 60-char secret |
| Forms/APIs | Per-IP rate limits on every public POST endpoint |
| Uploads | JPG/PNG/WebP only, decoded with sharp (fake images rejected), EXIF/GPS stripped, re-encoded to WebP, stored in Postgres (nothing executable on disk) |
| Database | Supabase: RLS on every table, `anon`/`authenticated` have no table grants, app uses its own role `naikurana_app`. 21 Dec: revoked public `EXECUTE` on `rls_auto_enable()` (last Supabase security warning) |
| Bot shield (new) | `src/lib/shield.ts`: scanner probes (`/.env`, `/.git`, `/wp-login.php`, `*.php`, backups…) get a tiny 404 with no page render or DB work. An IP with 5 probes in 10 minutes is blocked from `/admin` and `/api` for 1 hour. Shop pages stay open to it, because Indian mobile networks share one IP between many customers. Blocks are logged as `[shield]` in the container log |
| Deploys | Main is built in a second folder and only swapped in if the build and migrations succeed; a broken build never goes live |

## Steps only the owner can do (in order of importance)

1. **Make the GitHub repo private.** It is public today, so anyone can read the whole site code and database layout. GitHub → newhashadz/naikurana → Settings → General → Danger Zone → Change visibility → Private. The server's deploy key keeps working.
2. **Turn on two-factor login for the GitHub account** (github.com/settings/security). Whoever can push to `main` can change the live site within 2 minutes.
3. **Review root SSH keys on the VPS.** Root accepts three keys made for other projects' GitHub Actions (`github-actions-physiodale`, `physiodale-os-deploy`, `github-actions-b2b-vps`). If any of those repos' secrets leak, the attacker is root on the server that holds Naikurana's database password and Razorpay keys. Either move Naikurana to its own VPS, or give those deploys a non-root user limited to their own folders.
4. **Hostinger VPS → Security → Malware scanner (Monarx): turn on.** Free on VPS plans.
5. **Backups.** Hostinger keeps weekly VPS snapshots (last one 15 Dec, before launch). Orders live in Supabase: check Supabase → Database → Backups is on (daily on Pro plan; free plan has none, so export weekly).
6. **Pin Traefik.** The `traefik` project uses `traefik:latest`, so a Docker pull can change it without warning. Pin a version (e.g. `traefik:v3.6`) in `/docker/traefik/docker-compose.yml`.

## Proposed container hardening (not applied: needs a redeploy in Docker Manager)

Changing `compose.yml` restarts the container (about 5–15 minutes of downtime while it rebuilds), so this waits for the owner's go-ahead. Add under `services.app`:

```yaml
    cap_drop: [ALL]
    cap_add: [CHOWN, DAC_OVERRIDE, FOWNER, SETGID, SETUID]
    pids_limit: 512
```

and a tighter limit for the login page, next to the other Traefik labels:

```yaml
      - traefik.http.routers.naikurana-login.rule=(Host(`${DOMAIN}`) || Host(`www.${DOMAIN}`)) && PathPrefix(`/admin/login`)
      - traefik.http.routers.naikurana-login.entrypoints=websecure
      - traefik.http.routers.naikurana-login.tls.certresolver=letsencrypt
      - traefik.http.routers.naikurana-login.middlewares=nk-www,nk-clean,nk-login-rate,nk-body
      - traefik.http.routers.naikurana-login.service=naikurana
      - traefik.http.middlewares.nk-login-rate.ratelimit.average=1
      - traefik.http.middlewares.nk-login-rate.ratelimit.burst=10
```

## Known, accepted

- `npm audit` lists 13 moderate + 1 high issues, all in build-time tools (Netlify adapter, svgo). None run on the live server's request path. Fixing them needs major upgrades of Astro and the Netlify adapter; do it in a separate tested change.
- The repo names the server IP and Supabase project ref in `deploy/docker/README.md`. Harmless once the repo is private.

## Re-test

`BASE=https://naikurana.com npm run test:security` (off-peak; it sends a burst of failed logins).
