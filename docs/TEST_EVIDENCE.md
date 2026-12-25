# Test evidence — v0.1.0, 25 Dec 2026

Verified on the production static export, not just a development server.

- `npm test` — 6/6 data checks passed: IDs, categories, gross/net/Kharab, area/percent totals, nonzero finite polygon geometry, redaction.
- `npm run lint` — TypeScript passed.
- `npm run build` — Next.js static export succeeded.
- `npm run test:e2e` with Chromium software-rendered WebGL — 3/3 browser journeys passed (8.7 s): desktop view switches, 83 selectable plot elements, keyboard selection, record save/reload, report, registry search, privacy-aware CSV; mobile 83-site layout; structured import with unknown status and invalid total rejection.
- Independently opened both actual WebGL canvases (Earth and schematic layout); inspected screenshots of home, 2D map, analytical report, 3D layout. Private JSON import verified 83 plotted sites and the source survey identifier in the report, no page errors.
- Default Playwright browser download was blocked in the work environment. A temporary npm-distributed Chromium runner enabled local tests. CI installs its ordinary Chromium browser. CI status must be confirmed separately when GitHub runs it.

Not certified: topology/scale accuracy, exact boundaries, physical terrain elevations, georeferencing, actual ownership/sale/dispute status, all mobile browsers, legal validity, live deployment, full PDF extraction. The preview requires a modern browser and local HTTP server. WebGL failure has a 2D fallback.
