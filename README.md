# Land Layout Record

An India-first land-layout workspace. Release **v0.1.0** is an offline-capable reference MVP, focused on the original 83-site layout rather than universal PDF extraction.

## Run locally

Node.js 22+ recommended.

```bash
npm ci
npm run dev
```

Open `http://localhost:3000`. For a production preview, run `npm run build` and `python -m http.server 8080 --directory out`, then open `http://localhost:8080`.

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
