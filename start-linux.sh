#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
command -v node >/dev/null && node -e "process.exit(Number(process.versions.node.split('.')[0]) < 22 ? 1 : 0)" || { echo 'Install Node.js 22 or newer from https://nodejs.org/' >&2; exit 1; }
if [[ "${1:-}" != '--dev' && -f out/index.html && -f out/version.json ]]; then
  exec node scripts/serve.mjs
fi
command -v npm >/dev/null || { echo 'npm is required for source builds' >&2; exit 1; }
[[ -f node_modules/next/package.json ]] || npm ci
exec npm run dev
