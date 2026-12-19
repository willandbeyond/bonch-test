# bonch.fyi — To-do list

Living roadmap maintained in TEST.

## Next

- [ ] **Confirm Cloudflare analytics reporting** — source coverage verified for all 17 content pages (LIVE and TEST); TEST sitemap redirect exempt. Actual recent visit receipt/reporting awaits dashboard confirmation.
- [ ] **Decide remaining unused assets and historical GPX import workflow** — unreferenced train images and rice.webp retained; importer covers only routes 44–50 and is not a general refresh mechanism. All four workflows reviewed; no workflow was deleted without a confirmed replacement/disuse.
- [ ] **Map-based travel editor** — source Travel spreadsheet and current snapshot confirmed; reconcile two excluded country rows and two site-only running marks, identify race metadata authority, then decide authenticated Sheets + preview/publish (recommended) vs local JSON export. Never export private notes or overwrite intentional exclusions. See ARCHITECTURE.md for design.

## Eventually

- [ ] **Amtrak network database refresh** — as needed when routes change; document repeatable geometry validation.
- [ ] **Amtrak final regression scenarios** — test native map error/retry and confirm actual new-data publication at next approved update.
- [ ] **General-purpose GPX refresh** — decide whether/how to replace narrow importer and consolidate classifier orchestration.

## Completed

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
