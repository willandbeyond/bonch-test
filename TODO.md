# bonch.fyi — To-do list

Living roadmap maintained in TEST.

## Next

- [ ] **Escape-room map / date-gated country visits** — nine source cells filled; TEST 89-room projection, global/US count column, room/venue popup, DC escape-only row, date gate committed. Desktop TEST global/state counts and state map click verified; check mobile, hover and global popup; owner approval for escape/running promotion. Install revised full publisher with ESCAPE_SHEET_ID and publish canonical activity sections; remove TEST fixtures afterward. LIVE date gate deployed and three exact country rows committed/read back; verify latest canonical data reaches both browsers before marking complete.

- [ ] **World Conquest country running** — TEST visit/run table, filter/map shading and TEST-only eight-country preview; updated publisher reference offline-validated. Deployed desktop TEST filters/map/search and 50-state regression verified; check mobile and USA map drill-down; on owner approval install full revised Travel Code.gs, preview and publish canonical `countryRuns`, then promote frontend and remove preview fallback asset. Reconcile LIVE sitemap parity.


- [ ] **First genuine data publications** — on the next real update, validate each single-target publisher's actual LIVE commit, then both frontend data versions/contents after Pages/cache refresh; no artificial trips or country visits.
- [ ] **Map-based travel editor** — after publisher verification, design authenticated map/list selection, field edits and preview; protect private notes and use two-source ownership rules.

## Eventually

- [ ] **Amtrak network database refresh** — as needed when routes change; document repeatable geometry validation.
- [ ] **Amtrak final regression scenarios** — test native map error/retry; actual publication checks are tracked above.
- [ ] **General-purpose GPX refresh** — decide whether/how to replace narrow importer and consolidate classifier orchestration.

## Completed

- [x] **Shared header** — compact 34px header/contact component deployed to TEST and LIVE after owner approval; verified all seven desktop headers, alignment, branding, and Contact open/close on representative pages. Source parity and existing sitemap indicators verified; independent mobile-width and mailto dispatch tests not exercised.

- [x] Shared canonical LIVE snapshots for Amtrak and World Conquest: TEST frontends verified reading LIVE; owner confirmed revised desktop/mobile publisher previews after correcting the deployments; removed the two duplicate TEST data files after matching SHA checks. LIVE data unchanged.
- [x] Documented Dropbox source retrieval and authorized download fallback in architecture; agent workflow references it before requesting manual uploads.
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
