# Deployment and release runbook

## Local startup
Install Node.js 22+ (22 LTS recommended). Extract **all** files first.
- Windows: double-click `start-windows.bat`.
- Linux: `bash start-linux.sh` (or `./start-linux.sh` after chmod +x).
- Source-only GitHub ZIP: launcher installs dependencies on first use and starts the dev server on http://127.0.0.1:3000. Internet required for npm installation.
- Full release ZIP: launcher serves the prebuilt static export on http://127.0.0.1:8080 without npm install, Python or internet. Node.js is still required.
- Force dev mode with `start-windows.bat --dev` or `bash start-linux.sh --dev`.
- Close the terminal or press Ctrl+C to stop. Browser storage is origin-specific; 3000, 8080 and Workers are separate local registries. Export records before switching origins; never overwrite private records with demo data.
- Rebuild using `build-windows.bat` or `bash build-linux.sh`.

## Cloudflare Workers Builds (recommended, one deployment owner)
In Workers & Pages → land-layout-record → Settings → Builds, verify:
| Setting | Value |
| --- | --- |
| Repository | Prabhudev-KP/Land-Layout-Record |
| Production branch | main |
| Root directory | / (repository root) |
| Build command | npm run build |
| Deploy command | npm run deploy:assets |
| Node version | 22 (NODE_VERSION=22 if necessary) |
| Automatic production builds | enabled |
| Worker name | land-layout-record |

Workers Builds installs dependencies before the build command. If automatic dependency installation is disabled, use `npm ci && npm run build` instead. The app is a static Worker asset project, not Pages or OpenNext; `wrangler.jsonc` points to `out/`. GitHub Actions validates and packages but does not deploy, avoiding competing production deployments. See https://developers.cloudflare.com/workers/ci-cd/builds/configuration/.

## Manual deployment alternative
Only deploy from reviewed source. Authenticate locally with `npx wrangler login`, select the correct Cloudflare account if requested. Use `deploy-windows.bat` or `bash deploy-linux.sh`. These install locked dependencies, test, type-check, build, verify and publish. Never commit or paste tokens. For CI outside Cloudflare, use scoped secret configuration, not plaintext environment files. `npm run deploy:dry-run` checks the static deployment locally without publishing.
Do not use manual and automatic deploy routes concurrently.

## Release / verify
- `npm run build` generates the footer version from package.json, commit from Workers CI/GitHub SHA or clean local git, and exports `out/version.json` with UTC build time and source fingerprint. A source ZIP without git reports an unknown commit unless supplied via the validated LLR_COMMIT variable.
- `npm run verify:build` rejects missing or stale output (including source changes without a version bump) and unexpected public files; the approved redacted reference and fictional sample are hash-checked. Never place private data in public/.
- `npm run verify:live` compares the published version/commit and footer with local output. Optional URL: `npm run verify:live -- https://example.workers.dev/`.
- `npm run release` creates a combined source + prebuilt static export ZIP and SHA-256 checksum under release/. Requires Python 3 for packaging only. GitHub Actions uploads both as a workflow artifact. GitHub's Code > Download ZIP contains source but not the prebuilt export.
- After a push, check the Cloudflare build log for successful installation, static export, upload, and deployment. Match the main commit to /version.json; verify the plot registry, 83 sites, statuses and import sample. A successful GitHub commit alone is not a deployment.
- If stale: confirm production branch and commit, inspect the newest build log, retry failed build, then hard-refresh or use a private browser window. Don't reset site records to clear a cache; do not clear local storage unless intentionally deleting your local data.
- Rollback: select a previously verified deployment in Cloudflare's Deployments UI if needed. Preserve local records.
