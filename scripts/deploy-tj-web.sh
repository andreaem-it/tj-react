#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
export CLOUDFLARE_ACCOUNT_ID=7e95066c3fccb22a7bef063c0454013e
export TJ_API_BUILD_BASE_URL=https://backend.techjournal.it
unset NEXT_FONT_GOOGLE_MOCKED_RESPONSES
config=wrangler.production.jsonc
node_modules/.bin/wrangler whoami --config "$config" --json | node -e '
const result = require("node:fs").readFileSync(0,"utf8");
if (!result.includes(process.env.CLOUDFLARE_ACCOUNT_ID)) throw Error("Account Wrangler TechJournal non verificato")'
curl -fsS --max-time 20 "$TJ_API_BUILD_BASE_URL/api/price-radar/filters" -o /dev/null
stage=$(mktemp -d "${TMPDIR:-/tmp}/tj-web.XXXXXXXX")
trap 'rm -rf -- "$stage"' EXIT
git archive HEAD | tar -xf - -C "$stage"
git diff HEAD --name-only -z -- app components lib scripts | while IFS= read -r -d '' file; do
  case "$file" in app/confronta-iphone/*|app/fonti/*|app/politica-editoriale/*|scripts/wp-plugin/*) continue;; esac
  cp "$file" "$stage/$file"
done
for file in components/TechJournalLogo.tsx components/useClarityConsent.ts lib/analytics/consent.ts lib/articleCardData.ts scripts/cloudflare-asset-headers.mjs; do
  cp "$file" "$stage/$file"
done
for file in .env .env.local .env.production .env.production.local; do
  if [[ -f "$file" ]]; then cp "$file" "$stage/"; fi
done
cp -R node_modules "$stage/"
cd "$stage"
npm run cf:build:production 2>&1 | tee build.log
if grep -Eq 'ENOTFOUND|fetch fallito|fetch failed|ECONNREFUSED|ETIMEDOUT|errore caricamento home' build.log; then
  echo "Build degradata, deploy interrotto"; exit 1
fi
npm run cf:dry-run:production
node_modules/.bin/opennextjs-cloudflare deploy --config "$config"
curl -fsSL --max-time 30 https://www.techjournal.it/ -o homepage.html
grep -q 'TechJournal' homepage.html
