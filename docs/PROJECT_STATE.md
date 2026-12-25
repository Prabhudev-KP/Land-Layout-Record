# Project state — 25 December 2026

## Current gate

Reference MVP v0.1.0, based on the source plan. 83 manually traced plot polygons; two 12×18 m, 23 9×15 m, 23 9×12 m and 35 irregular with unknown precise areas. Gross 267 guntas, excluded 54, net 213. Source-printed land-use totals reconcile to 21,549.50 m². The drawing is not GPS-registered and is not survey-grade. Public repo has redacted identifying fields; import the private JSON to view actual identifiers and source-specific history. Demo ownership statuses are fictional.

| Milestone | Scope |
|---|---|
| Day 1 | Reference extraction, schema, trace, privacy boundary |
| Day 2 | Main app, 2D Earth/layout, plot inspector |
| Day 3 | Analytical dashboard, registry, local editing, CSV and print |
| Day 4 | 3D Earth and schematic, local dataset/PDF attachment |
| Day 5 | Build, tests, portable preview, GitHub and Notion handoff; deployment readiness |
| Follow-on | Arbitrary document extraction, RAG, AI API, owner-data imports, GIS control points, secure shared DB |

Data checks and production compilation verified locally. Browser test result is documented in `docs/TEST_EVIDENCE.md`. Do not mark international coverage, legal verification, automatic analysis or deployed hosting as complete.

## Resume instruction

Before modifying, read this file and `ARCHITECTURE.md`; inspect git status, run test/lint/build, then read current Notion task tracker. Changes belong in the repository, private documents do not. Update status only with evidence. Do not overwrite a user's local records during dataset refresh. Work in small validated commits.

## v0.2 checkpoint — plot register import
User confirmed original version deployed on Cloudflare Workers. The separate sample CSV covers all 83 sites; local CSV parsing, preview/confirmation, merge by site ID, imported provenance, status colors, ownership visibility, and local persistence implemented. Reject duplicates/foreign IDs/invalid status without altering records. Only fictional sample is public. Actual Cloudflare release status is separate from local test success. Next: general PDF ingestion/OCR and source-grounded structured extraction after user review.

## v0.3 checkpoint — expanded test register and status taxonomy
User confirmed v0.2 live Cloudflare rollout and ownership import working. Requested Available, Sold, Resale, Blocked/Booked, Not for Sale. Distinct colors and labels cover both 2D and 3D, registry and CSV. The complete 83-row sample now includes source-derived plot metadata; import validates metadata without changing geometry, preserves unknown areas, and applies ownership details only. Legacy ambiguous real market statuses are retained for review, not reclassified as sales. Further PDF/OCR work is the next milestone after this checkpoint.

## v0.3.1 — release workflow repair
Public v0.3 was observed at the Workers URL on 25 December 2026 before this repair. Patch scope is packaging, startup, build and deployment traceability; plot data and storage behavior remain unchanged. Workers Builds remains the production deployment owner, with GitHub Actions as validation and ZIP artifact producer. See DEPLOYMENT.md. Do not mark v0.3.1 deployed until its live version and commit are verified.
