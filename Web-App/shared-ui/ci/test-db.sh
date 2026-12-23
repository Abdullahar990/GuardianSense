#!/bin/bash
# For GitHub's machines only. Starts a throwaway Supabase from the backend's migrations, loads the demo data,
# stops the 15-minute reset so it cannot run mid-test, and hands the address and key to later steps.
set -euo pipefail
[ "${CI:-}" = true ] || { echo "Run this only in CI." >&2; exit 1; }
root=$(cd "$(dirname "$0")/../../.." && pwd)
dir=$(mktemp -d)
mkdir "$dir/supabase"
cp -r "$root/Web-App/apps/backend/supabase/migrations" "$dir/supabase/"
printf 'project_id = "guardiansense-test"\n\n[api]\nschemas = ["public", "graphql_public", "guardiansense"]\n' > "$dir/supabase/config.toml"
cd "$dir"
npx --yes supabase@3.8.0 start --exclude studio,imgproxy,edge-runtime,logflare,vector,realtime,storage-api,mailpit
npx --yes supabase@3.8.0 status --output json > status.json
field() { node -p "const s = require('./status.json'); $1 || ''"; }
url=$(field s.API_URL); key=$(field "(s.SERVICE_ROLE_KEY || s.SECRET_KEY)"); db=$(field s.DB_URL)
[ -n "$url" ] && [ -n "$key" ] && [ -n "$db" ] || { node -p "Object.keys(require('./status.json'))"; exit 1; }
psql "$db" -v ON_ERROR_STOP=1 -c "select guardiansense.reset_demo()" -c "select cron.unschedule('guardiansense-reset')"
echo "::add-mask::$key"
printf 'SUPABASE_URL=%s\nSUPABASE_KEY=%s\n' "$url" "$key" >> "$GITHUB_ENV"
