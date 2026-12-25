# Land Layout Record

An India-first land-layout workspace. Release **v0.3.1** is an offline-capable reference MVP, focused on the original 83-site layout rather than universal PDF extraction.

## Run locally

Node.js 22+ required.

```bash
npm ci
npm run dev
```

Open `http://127.0.0.1:3000`. Or run `start-windows.bat` / `bash start-linux.sh`. For a production preview, run `npm run build` and `npm run preview`, then open `http://127.0.0.1:8080`. The full release ZIP includes a prebuilt preview. See the [deployment and release runbook](docs/DEPLOYMENT.md) for Cloudflare settings, build scripts, packaging and live version verification.

## Working scope

- India-centered 3D Earth, orbit and zoom, 2D alternative; only India is an actionable workspace.
- 83 numbered sites, selectable local 2D polygons, status/land-use layers, and schematic 3D extrusions.
- Data panel, local editable ownership/status records, owner visibility toggle, search/filter, CSV and print report.
- Reconciled analytical dashboard: gross/net/excluded land, site category breakdown, survey extents, land-use shares and historical approval notes.
- Import validated schema-v1 JSON and attach a local PDF for visual reference. The PDF is not automatically extracted yet.

The bundled dataset is a redacted source-derived reference schematic with fictional ownership/status records, not a cadastral survey. Actual village/survey identifiers are provided via the private dataset separately, never in this public repository. The map has no real coordinates. Irregular site areas remain unknown. Status edits are local, unverified, and not a legal title check. Never publish personal ownership data from this app.

## Verification

```bash
npm test
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

See [project state](docs/PROJECT_STATE.md) and [technical architecture](docs/ARCHITECTURE.md). These docs are the handoff for future ChatGPT/Codex sessions. GitHub is the canonical code source; Notion is the project knowledge and checkpoint tracker.

## Ownership register (v0.2)

In Plot registry, download the separate sample CSV or select **Load sample register**. Alternatively use **Import plot records** and upload the edited CSV. Review the matched-site count and overwrite count, then Apply import. It matches by numeric site ID in the current layout; unknown or duplicated sites and invalid statuses reject the entire import. No surveyed dimensions or map geometry change. Turn Owners on to show claimant names, notes and source filename. The sample contains 83 fictional records and is not evidence of title, availability or disputes. Records are stored locally per layout, not shared with other browsers. Supported CSV columns: site, status, owner, notes, record_basis (fictional demo or user supplied / unverified). CSV is Excel-compatible, not native XLSX or PDF.

## v0.3 — five market statuses and full sample register
Available (green), Sold (red), Resale (blue), Blocked/Booked (amber), Not for Sale (purple). Unrecorded or ambiguous legacy statuses remain neutral **Not specified**, not a sale status. The sample includes site, block, category, area_m2 (blank if unmeasured), dimensions_m, frontage, geometry, polygon_local, status, owner, notes, record_basis. Edit status/owner/notes; optional source layout metadata must match the active layout, not overwrite it. Existing local records are migrated without losing names or notes. Prior real Owned/Disputed is retained as legacy history and requires a new status; prior Reserved becomes Blocked/Booked. Geometry uses approximate local drawing coordinates, not GPS.
