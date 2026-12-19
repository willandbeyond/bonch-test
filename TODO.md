# bonch.fyi — To-do list

Living roadmap maintained in TEST.

## Next

- [ ] **Finish canonical publisher migration** — TEST frontends verified loading shared LIVE trip/travel snapshots; single-target Apps Script references committed and offline mock-tested. Owner to install both complete files in each bound project, update existing Amtrak mobile deployment and create the correct Travel-bound mobile deployment (owner found accidental deployment under Train Map), verify four desktop/mobile previews; then remove unused TEST snapshot-data.js and travel/travel-data.json. First approved real data write and cache/Pages freshness verification remain pending.
- [ ] **World Conquest publisher** — prior dual-target desktop preview verified; Travel mobile deployment discovery invalidates earlier mobile confirmation; first approved genuine data write using the single-target publisher remains pending.
- [ ] **Map-based travel editor** — after publisher verification, design authenticated map/list selection, field edits and preview; protect private notes and use two-source ownership rules.

## Eventually

- [ ] **Amtrak network database refresh** — as needed when routes change; document repeatable geometry validation.
- [ ] **Amtrak final regression scenarios** — test native map error/retry and confirm actual new-data publication at next approved update.
- [ ] **General-purpose GPX refresh** — decide whether/how to replace narrow importer and consolidate classifier orchestration.

## Completed

- [x] Analytics tag coverage accepted by owner; dashboard detail insufficient to verify individual visits, actual event receipt remains unverified by choice.
- [x] GPX importer shelved: preserve script/workflow, manual confirmation only and shared classifier concurrency; all 51 planned geometries complete (50 states + Puerto Rico). Six unused TEST train images archived with identical blobs; LIVE images retained.
- [x] Personal source links added to sitemap and architecture: Trains, Travel, Running and Boundary Stones Google Sheets plus architecture link. GitHub code/data and repo-folder links removed from sitemap; directory browsing remains documented in architecture, sheet permissions unchanged. TEST link status checkmarks/circular arrows reflect current feature/data parity.
- [x] Travel source reconciliation: exclude explicitly marked non-owner/cancelled trips; Running / Places supplies all running/race metadata; offline candidate matches existing snapshot exactly.
- [x] Public DNS verification (2026-12-19): Google Public DNS returned four Porkbun nameservers, four GitHub Pages apex A records, and TEST/WWW CNAMEs to willandbeyond.github.io. HTTP/www HTTPS redirects previously verified. No DNS changes needed.
- [x] Human-readable unlisted canonical LIVE sitemap, inventory in ARCHITECTURE.md, TEST redirect, right-aligned LIVE URLs and red Test links (or gray live only), current source/data difference notes, and both stone-page easter egg labels. Unlisted hover explanation, noindex policy for TEST and LIVE unlisted/easter eggs, and analytics footer/coverage verified in repository source. Sitemap maintenance required per AGENTS.md.
- [x] Current architecture baseline, source/dependency and GitHub Actions inventory, data parity and structural audit, regression/rollback procedure; consolidated documentation.
- [x] Removed obsolete TEST native-map preview, release metadata and GitHub connection-test marker (2026-12-19). No LIVE feature-code changes.
- [x] Apps Script legacy map retirement — native maps verified in TEST and LIVE; removed iframe fallback, legacy map endpoint and Map.html. Simplified Code.gs verified in desktop and mobile publisher previews. Active deployment v28 kept; bare /exec map-moved notice verified.
- [x] Retired experimental private Amtrak notes backend — Worker and D1 removed, owner confirmed notes preserved in Sheets and waived backup; Clerk dormant by choice; regression checks passed.
- [x] World Conquest activity-specific shading for travel, running and biking.
- [x] Canadian provinces and Indian states.
- [x] UK constituent countries.
- [x] Running race names on state mouseovers.
- [x] Personal boundary stone collection map.
- [x] Standardized homepage icons and navigation headers.

## Scope

Roadmap started from the recovered 2026-12-13 list, expanded based on repository audit and owner requests. Older investigation checkpoints are in Git history. Feature functionality should be independently verified before making assumptions about current implementation.
