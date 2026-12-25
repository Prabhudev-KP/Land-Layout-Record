# Architecture — v0.1.0

```mermaid
flowchart TD
  A[India-focused Earth overview] --> B[Load reference dataset]
  A --> C[Import schema-v1 JSON]
  A --> D[Attach original local PDF for reference]
  B --> E[Validated layout model]
  C --> E
  E --> F[Interactive 2D plot polygons]
  E --> G[Three.js 3D schematic]
  E --> H[Analytical report]
  E --> I[Plot registry]
  F --> J[Selected plot and editable record]
  G --> J
  I --> J
  J --> K[Browser localStorage]
  I --> L[CSV export]
  H --> M[Printable report]
  K --> I
```

Next.js/React/TypeScript static export; Three.js Earth and extruded local geometry; conventional SVG interactive vector plan; local Canvas world-map texture using Natural Earth via world-atlas. No map API key, no backend, no telemetry or uploads. Source PDF is a temporary object URL. The imported dataset and plot records persist in localStorage (not encrypted; use only trusted browsers). Display/export owner toggle is not access control. Geometry is local drawing coordinates, not WGS84.

## Next phase (not implemented)

PDF text extraction/OCR, source page citations, rule-based table parsing, digitization candidate review, validated JSON generation, optional RAG/AI reports triggered by the user, ownership spreadsheet import. Add Postgres/PostGIS with auth and access control then reliable georeferencing when survey control points are provided. Use actual source data only in private storage.

### v0.2 ownership register
CSV is parsed independently of the layout JSON, validated against active plot IDs, reviewed and explicitly applied to matching records only. Record basis and source filename stay with the local record. Existing unmatched sites remain unchanged. User-supplied claims are unverified; demo status is explicitly fictional. Browser storage is local, not shared.

### v0.3 market statuses and metadata reconciliation
Five market statuses plus a neutral unassigned display for missing or ambiguous records. A legacy migration preserves owner/notes and prior status; real Owned and Disputed need review. Optional source fields in CSV (block, category, area_m2, dimensions_m, frontage, geometry, polygon_local) are checked against the active layout and reject inconsistencies. No CSV ownership import edits source geometry or dimensions.

### v0.3.1 delivery
Source → locked dependencies → tests/type-check → Next static export → public fixture/build verification → Workers static assets. GitHub CI also checks Chromium and packages reviewed source plus static output. Version metadata is generated from package.json and CI commit; no backend or credentials are embedded.
