# Naikurana on the Hostinger VPS (Docker + Traefik)

The VPS (srv920793, 157.173.219.17) runs Hostinger's "Ubuntu 24.04 with Docker and Traefik" template.
Traefik already owns ports 80 and 443 for every site on the box and issues Let's Encrypt certificates.
So Naikurana runs as its own Docker Compose project, `naikurana`, and Traefik routes
`naikurana.com` and `www.naikurana.com` to it. No other container, port or site is touched.

| Piece | Where |
|-------|-------|
| Compose project | hPanel > VPS > Docker Manager > `naikurana` (file: `/docker/naikurana/docker-compose.yml`, copy in `deploy/docker/compose.yml`) |
| Website + admin | container `naikurana-app`, Node on port 4321 inside the Docker network only (no host port) |
| HTTPS | Traefik, resolver `letsencrypt`; www redirects to the bare domain |
| Build + auto-update | `deploy/docker/boot.sh`: builds main into `/data/a` or `/data/b`, swaps only after a clean build, checks GitHub every 2 minutes |
| Scheduler (posts, AI drafts) | same script, every 15 minutes |
| GitHub access | read-only deploy key "naikurana-vps" (generated in the container volume) |
| Database | Supabase project `llrudtxykimooixileze` (eu-central-1), session pooler, login role `naikurana_app` (owns the site tables, nothing else) |
| Settings | Docker Manager > naikurana > Environment: DOMAIN, SITE_URL, DB_USER, DB_PASSWORD, DB_REGION, ADMIN_EMAIL, RAZORPAY_MODE/KEY_ID/KEY_SECRET/WEBHOOK_SECRET, ANTHROPIC_API_KEY |

## Every day

- **Updates:** push to `main`. Live within about 5 minutes (2-minute check + build). The old version stays
  up if a build fails; the log says `update: build failed`.
- **Logs:** Docker Manager > naikurana > Logs, or in the browser terminal: `docker logs -f naikurana-app`.
- **Razorpay live keys:** add them to the Environment and redeploy the project. Webhook URL:
  `https://naikurana.com/api/webhooks/razorpay`.
- **First admin login:** the one-time password is only on the server:
  `docker exec naikurana-app cat /data/key/first-admin-login.txt`. Sign in at /admin, change it,
  set up two-step sign-in, then delete the file: `docker exec naikurana-app rm /data/key/first-admin-login.txt`.
