#!/usr/bin/env bash
# Naikurana in Docker behind Traefik (Hostinger VPS). Started by deploy/docker/compose.yml.
# Builds GitHub main into /data/a or /data/b, migrates Supabase, runs the Node server on :4321
# (container network only), checks main every 2 minutes and swaps to a new build only if it built
# cleanly, and calls the 15-minute scheduler. Needs DB_USER, DB_PASSWORD, DB_REGION (or DATABASE_URL).
export GIT_SSH_COMMAND="ssh -i /data/key/id_ed25519 -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"
set -u
[ -s /data/key/cron ] || (umask 077; node -e "process.stdout.write(require('crypto').randomBytes(30).toString('hex'))" > /data/key/cron)
export CRON_SECRET=$(cat /data/key/cron)
REPO=git@github.com:newhashadz/naikurana.git
dbcheck(){ node -e "import('postgres').then(async m=>{const s=m.default(process.argv[1],{ssl:'require',max:1,connect_timeout:10,prepare:false});await s.unsafe('select 1');await s.end()}).catch(e=>{console.error('db:',e.message);process.exit(1)})" "$1"; }
prep(){ # $1 = folder to build in
  [ -d $1/.git ] || git clone -q $REPO $1 || return 1
  cd $1 && git fetch -q origin main && git reset -q --hard origin/main || return 1
  npm ci --no-audit --no-fund --loglevel=error --include=dev || return 1
  dbfind || { echo "db: cannot connect"; return 1; }
  NK_ADAPTER=node npm run build --silent || return 1
  node scripts/migrate.mjs && node scripts/seed.mjs || return 1
  n=$(node -e "import('postgres').then(async m=>{const s=m.default(process.env.DATABASE_URL,{ssl:'require',max:1,prepare:false});const r=await s.unsafe('select count(*)::int n from staff_users');console.log(r[0].n);await s.end()})")
  if [ "$n" = 0 ] && [ -n "${ADMIN_EMAIL:-}" ]; then (umask 077; node scripts/create-admin.mjs "$ADMIN_EMAIL" "Owner" owner > /data/key/first-admin-login.txt) && echo "admin: created $ADMIN_EMAIL (one-time password in /data/key/first-admin-login.txt)"; fi
  git rev-parse --short HEAD > .built
}
dbfind(){ [ -n "${DATABASE_URL:-}" ] && return 0
  for r in aws-1 aws-0; do u="postgresql://$DB_USER:$DB_PASSWORD@$r-$DB_REGION.pooler.supabase.com:5432/postgres"
    dbcheck "$u" && { export DATABASE_URL="$u"; echo "db: $r-$DB_REGION pooler ok"; return 0; }; done; return 1; }
start(){ (cd /data/$CUR && exec node dist/server/entry.mjs) & PID=$!; echo $CUR > /data/current; echo "live: $CUR $(cat /data/$CUR/.built)"; }
CUR=$(cat /data/current 2>/dev/null || echo a)
if [ -f /data/$CUR/.built ] && [ -d /data/$CUR/node_modules ] && (cd /data/$CUR && dbfind); then cd /data/$CUR; dbfind
else until prep /data/$CUR; do echo "build failed, retry in 2 min"; sleep 120; done; fi
start; T=0
while sleep 120; do
  T=$((T+120))
  if [ $T -ge 900 ]; then T=0; curl -fsS -m 120 -X POST -H "x-cron-secret: $CRON_SECRET" http://127.0.0.1:4321/api/cron/run -o /dev/null || echo "cron: failed"; fi
  kill -0 $PID 2>/dev/null || { echo "server stopped, restarting"; start; continue; }
  cd /data/$CUR; git fetch -q origin main || continue
  [ "$(git rev-parse --short origin/main)" = "$(cat .built)" ] && continue
  NXT=$([ $CUR = a ] && echo b || echo a)
  echo "update: building $(git rev-parse --short origin/main) in $NXT"
  if prep /data/$NXT; then kill $PID; wait $PID 2>/dev/null; CUR=$NXT; start; else echo "update: build failed, old version stays live"; fi
done
