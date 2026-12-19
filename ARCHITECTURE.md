# bonch.fyi — Architecture

Current consolidated inventory, 2026-12-19. GitHub is authoritative for committed code and data; deployed behavior is separately verified. Older investigation checkpoints are preserved in Git history.

## Hosting, DNS and environments

- TEST: `willandbeyond/bonch-test`, public main branch, GitHub Pages root, `test.bonch.fyi`.
- LIVE: `willandbeyond/bonch-fyi`, public main branch, GitHub Pages root, `bonch.fyi`.
- Owner screenshots (2026-12-17) confirmed Pages deployment from main / root, successful custom domain checks and Enforce HTTPS enabled on both.
- Porkbun manages registration and DNS. Owner dashboard showed four apex A records 185.199.108.153–185.199.111.153; test and www CNAME to willandbeyond.github.io; TTL 600 seconds. Keep. Porkbun labels its DNS as powered by Cloudflare, independent of the retired standalone Cloudflare application.
- Browser verification 2026-12-19: http://bonch.fyi/ and https://www.bonch.fyi/ both resolved to the HTTPS apex homepage; both sitemap pages rendered and matched the committed inventory. Public DNS resolution verified 2026-12-19 using Google Public DNS: NS = curitiba.ns.porkbun.com, fortaleza.ns.porkbun.com, maceio.ns.porkbun.com and salvador.ns.porkbun.com; apex A records = 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153; test and www CNAMEs = willandbeyond.github.io. A/CNAME TTL 600 seconds; NS TTL 21600 seconds as returned. All four queries returned NOERROR. This verifies publicly resolving records, not a multi-resolver propagation/DNSSEC audit. No DNS edits made.
- Static HTML/JS/JSON/GeoJSON, no web build step beyond GitHub Pages. Everything committed to either public repository must be treated as publicly accessible, including docs, admin source templates, logs and unlisted pages. Never commit credentials or private travel notes.
- TEST and LIVE are not interchangeable trees: LIVE has Count the Rice; TEST has documentation, workflows and Apps Script reference source. Selectively promote approved files; never blindly synchronize repositories.

## Sitemap (public and unlisted pages)

Canonical directory: https://bonch.fyi/sitemap/ (heading “Sitemap”). TEST `/sitemap/` redirects to LIVE, with static meta refresh and JavaScript replacement plus a fallback link. This inventory describes navigation, not access control; unlisted pages and easter eggs are accessible to anyone with their URLs. Do not link sitemap from the landing page; retain noindex/nofollow. Keep this table and canonical LIVE sitemap aligned whenever intended pages, visibility, or TEST/LIVE differences change. Page names link to LIVE; right-align the LIVE URL and a red “Test” link, or gray “live only”. The unlisted heading has hover text explaining that these pages are not prominently linked, not password-protected, and request no search indexing. All TEST pages and LIVE unlisted/easter egg pages request noindex/nofollow; the five ordinary LIVE public pages remain indexable. The two easter eggs are nested under Running the Union for discovery in this unlisted directory, but are not intended to be search-indexed. Every content page includes the existing analytics beacon; the TEST sitemap redirect sends visitors to the tracked LIVE content. The footer links the Cloudflare Web Analytics dashboard.

| Page | Path | Visibility | Parent | Environment |
|---|---|---|---|---|
| Home | `/` | Public | — | TEST + LIVE |
| Amtrak Completion | `/trains/` | Public | `/` | TEST + LIVE |
| Running the Union | `/union/` | Public | `/` | TEST + LIVE |
| Route animation | `/union/animate/` | Public | `/union/` | TEST + LIVE |
| Routes + Boundary Stones | `/union/stones/` | Easter egg | `/union/` | TEST + LIVE |
| World Conquest | `/travel/` | Public | `/` | TEST + LIVE |
| Personal boundary stone guide | `/union/stones/guide/` | Easter egg | `/union/stones/` | TEST + LIVE |
| Count the Rice | `/counttherice/` | Unlisted | — | LIVE only |
| Soundboard | `/counttherice/soundboard/` | Unlisted | `/counttherice/` | LIVE only |
| Sitemap | `/sitemap/` | Unlisted | — | LIVE directory; TEST redirects |

Both boundary-stone pages are easter eggs: the Union page links to the stone map through a small rock icon, and the stone map links the personal guide through the inconspicuous word "guide". In the sitemap both are labeled as easter eggs and nested under Running the Union. Count the Rice and its soundboard are LIVE-only.

Current differences (2026-12-19 source comparison): shared feature pages differ in TEST header/branding and TEST indexing policy; all six shared data blobs match. Both easter egg pages request noindex/nofollow in both environments. TEST sitemap redirects to LIVE; no separate directory. The LIVE-only Count the Rice and soundboard remain absent from TEST. No browser-title difference is documented for the homepage or route animation. Previous LIVE rendering and fresh TEST request with cache-busting verified the redirect; the previously cached bare TEST URL still briefly served old HTML. Latest source audit verified all 18 intended page paths, including the TEST redirect, after changes. Updated LIVE sitemap rendering verified in a fresh browser request. This is source/data verification, not a comprehensive interaction test.

TEST-only development inventory (not intended website pages, excluded from the public-facing sitemap): `apps-script/trains/Publish.html` (Apps Script HTML source, not a standalone public publisher). The obsolete `trains/native-map.html` preview was removed. Authenticated Apps Script mobile publisher is a separate service and its administrative URL must not appear on the sitemap. Data files, images, scripts, and documentation are not website pages.

## Data and update workflows

| Feature | Committed source for website | Update workflow |
|---|---|---|
| Homepage | `index.html` | Maintain project navigation, descriptions, contact controls. Add/remove intended pages in sitemap concurrently. |
| Amtrak | `snapshot-data.js`, `train-map-data.json`, `trains/index.html` | Trains Sheets is the authoritative trip-data source. Authorized desktop menu or mobile web app previews and publishes the same versioned snapshot to TEST then LIVE. Network geometry is separate; refresh deliberately when routes change. |
| World Conquest | `travel/travel-data.json`, `travel/index.html` | Update the JSON records in TEST, verify regions/activity coloring and lists, then selectively promote the same data to LIVE. Current page is read-only. The owner’s Travel spreadsheet is a confirmed source for the public snapshot (see travel source audit below); no automated publisher is currently verified. Do not rebuild the snapshot wholesale without reconciling intentional exclusions and activity sources. |
| Running the Union | `union/index.html` (inline states array), `union/routes.geojson`, `union/puerto-rico.geojson`, `union/flags/` | Website completion dates, route/Strava/Spotify links and run metadata are embedded in HTML; owner provides spreadsheet updates. Route geometry is separate GPX-derived GeoJSON; update only affected feature(s), preserve route numbers and classifications, validate before promotion. |
| Route animation | `union/animate/index.html`, shared `union/routes.geojson` | Reuses route geometry; no separate route database. Verify playback after any geometry changes. |
| Boundary stone map + personal guide | `union/stones/index.html`, `union/stones/guide/index.html`, shared `union/routes.geojson` plus external pinned stone-coordinate dataset | Map merges route data and boundary-stone coordinates. Personal guide has inline visit/photo/activity metadata; edit only intended entries and preserve discreet navigation. |
| Count the Rice + soundboard | LIVE-only `counttherice/index.html`, `counttherice/soundboard/index.html`, local texture/audio assets | Maintain LIVE-only pages separately. Do not copy them to TEST or remove without instruction. |
| Sitemap | LIVE `sitemap/index.html` + this sitemap table; TEST `sitemap/index.html` redirect | Keep canonical LIVE directory and documentation aligned; retain TEST redirect. Link primary names to LIVE, right-align LIVE URLs and red Test links or gray live-only labels; note meaningful differences and LIVE-only pages. Retain unlisted hover explanation and analytics dashboard link. |

### Travel source audit and proposed editor (2026-12-19)

- Read-only inspection of the owner’s Travel spreadsheet: Countries tab has Country, sequence marker, Date and Notes; States has State, Date, Notes, Biking, Run and Run date; Provinces has separate Canada, India, and UK sections. The spreadsheet also contains unrelated tabs and private notes. Do not expose its URL/ID, unrelated tabs, or notes through the public repository/site.
- The committed snapshot has 37 country visit records that match sheet name/date pairs; the sheet contains two additional dated country rows absent from the snapshot. State visit dates (50), Canadian province/territory dates (13), Indian state/territory dates (36), and UK constituent-country dates (4) match exactly; biking marking counts match (15). The site has 22 US running marks versus 20 in the inspected sheet activity columns; six site race flags/name fields have no verified source mapping. These differences may be intentional or derived from other records; never silently overwrite or publish the additional rows.
- Recommended design (pending owner choice): authenticated Google Apps Script editor connected to the source Sheet, separate from public Pages, reusing the successful Amtrak authorization/publishing pattern without introducing another auth/backend service. Map/list selection on desktop or mobile; display/edit only the selected place and authorized fields; preview the exact public JSON diff with explicit confirmation; preserve unmodified data and private notes, validate region identities, date text, visit history and activity metadata, prevent stale or concurrent writes, and publish to TEST before approved LIVE promotion. Keep the current public site read-only and preserve the existing JSON schema. Before implementation reconcile country inclusions and running/race source-of-truth and decide where edit/publish controls should live.
- Alternative: exclusively client-side editor with local JSON export, no tokens or writes from the browser, with reviewed TEST/LIVE commit workflow. No app/deployment or spreadsheet change has been made in this audit.

### Current data parity (2026-12-19 repository audit)

All six corresponding blobs match across TEST and LIVE: `snapshot-data.js`, `train-map-data.json`, `travel/travel-data.json`, `union/routes.geojson`, `union/puerto-rico.geojson`, and `union/flags/sources.json`. Snapshot v7 contains 48 trips, all with segment IDs. Union GeoJSON contains 50 distinct state route numbers, all LineStrings with named-road edge arrays matching geometry lengths. Travel JSON includes countries, US states, Canadian provinces, Indian states and UK constituent countries; activity-specific US state fields include running, biking and race metadata. This is a structural audit, not independent verification of actual travel or geometry accuracy.

### Amtrak publisher and privacy

- Active Apps Script Train Map project contains only `Code.gs` and `Publish.html`; reference copies in TEST at `apps-script/trains/`. GitHub copies do not auto-deploy; owner saves Apps Script replacements manually.
- Publisher authorization uses Google active user checked against PUBLISHER_EMAIL; GITHUB_TOKEN and PUBLISHER_EMAIL are Script Properties only. Public Notes explicitly selected by exact column name, private notes and PDF/source excluded from output. Full spreadsheet rows are read server-side.
- Publisher validates mileage, segment IDs, coverage, dashboard counts and station names; compares both existing snapshots; requires fresh matching preview confirmation and uses a lock. Writes TEST then LIVE and supports partial-failure synchronization. Do not independently edit snapshot contents or manufacture data versions to repair a split.
- Preserve the active deployment (Optimizing, v28, 2026-12-19 9:22 AM) and existing authenticated mobile bookmark ending in `/exec?page=publish` because mobile Sheets lacks the desktop custom menu. Update the same deployment when necessary so the bookmark remains valid; preserve authorization settings. Full admin URL intentionally omitted from public docs.
- Both native maps now render locally from static data with explicit error/retry behavior, no Apps Script iframe or legacy endpoint. Bare active web-app URL displays map-moved notice. Owner verified desktop preview, mobile preview, old URL notice and normal native maps; actual new data publication after cleanup and native map error path not exercised.
- Retired Worker bonch-dev and D1 bonch-dev-db; owner confirmed all 44 D1 notes were already in Sheets and waived backup. Clerk application remains dormant by owner choice; do not delete it without request. Keep Cloudflare Web Analytics and DNS.

## Runtime dependencies

- Maps: Leaflet 1.9.4, MapLibre GL 4.7.1, leaflet-maplibre integration 0.0.20 via unpkg, OpenFreeMap positron map style. No live dependency on the removed Cloudflare Worker, Clerk or legacy Apps Script map.
- World Conquest pulls boundary GeoJSON from geoBoundaries (UK ADM1), geohacker/india (India), datasets/geo-countries (countries), click_that_hood (US and Canada), and FlagCDN. It retains list view if boundary data cannot load. External datasets may change or be unavailable.
- Boundary stones use a pinned dcstones JSON gist plus boundary stones reference site; maps share Union geometry. Guide links external photos/Strava.
- Running the Union hosts cached flags locally (50-state manifest and a special SVG), except Puerto Rico flag link; external Strava, PlotARoute and Spotify links are not required for core route data.
- Cloudflare Web Analytics: owner requested coverage of every page on 2026-12-19. Repository read-back confirms the same existing beacon exactly once on all 10 LIVE and seven TEST content pages; the TEST sitemap redirects to the tracked LIVE sitemap and has no separate beacon. Actual dashboard event receipt/reporting remains unverified.

## TEST GitHub Actions and tooling (reviewed 2026-12-19)

| Workflow | Actual behavior | Disposition |
|---|---|---|
| `cache-union-flags.yml` | Downloads state flags and commits local cache; manual or workflow/script change | Keep as maintenance tool; avoid unnecessary runs. |
| `classify-delaware.yml` | Special Delaware classifier, writes route geometry metadata and diagnostics | Keep as explicit recovery tool; general classifier skips route 1. |
| `classify-remaining-union.yml` | Classifies non-DE routes lacking edge flags using OSM; commits data/diagnostics even on partial failure | Keep for unclassified/revised geometry. Check diagnostics before promoting. |
| `import-union-gpx.yml` | Downloads a shared Dropbox GPX zip, imports routes 44–50 only, classifies and commits | Historical narrow importer, not general purpose. Retain pending decision on future GPX refresh workflow. Do not run as a generic import; may overwrite revised geometries. |

All four are TEST-only, can affect `union/routes.geojson` or assets, and have push-path and manual triggers. The importer and classifier share a trigger on classifier-script changes but have different concurrency groups; avoid triggering both or running them concurrently. Source reviewed, workflow run history not obtained, no actions invoked. Security-smoke workflow already retired with Worker. Preserve scripts/data until a replacement workflow is agreed.

## Development, regression and rollback procedure

1. Read AGENTS, ARCHITECTURE, TODO, HANDOFF from TEST; inspect affected source and current revision. Identify public data vs private sources and do not expose secrets. Compare relevant TEST/LIVE files before changing either.
2. Make the smallest reversible TEST change. For a sitemap update, alter the table and canonical LIVE HTML together when LIVE is explicitly authorized, check every intended path, confirm unlisted/admin boundaries, and preserve the TEST redirect. Count the Rice remains LIVE-only; confirm both links for shared pages and compare data/source differences.
3. Check affected files for syntax/parse errors and relevant data invariants. For route changes, enforce exactly 50 unique numbered state features, valid geometry, one boolean named-road flag per edge when classified, and no unintended changes to other features. For travel changes, preserve expected schemas and untouched records. For publisher changes, validate preview, privacy exclusions, matching snapshots/version behavior and authorization.
4. After Pages deploys, check TEST homepage links and affected standalone pages, nested navigation, desktop/mobile layout, map rendering, and representative content. If changing Amtrak publisher, verify desktop and mobile previews; exercise error/retry and actual publishing on a deliberately approved data change. Where automation cannot verify an interaction, explicitly request owner verification. Keep an untested path labeled untested.
5. Promote only explicitly approved code or routine data changes authorized by the owner. Selectively update LIVE files from current revisions; preserve LIVE-specific analytics, URLs, titles and content. Leave TEST-only docs/scripts/workflows behind. For sitemap promotion, keep LIVE directory inventory and notes aligned with this table; confirm TEST redirect and all LIVE/TEST destinations.
6. Verify LIVE commit contents and deployed page behavior, record the result and remaining limitations in HANDOFF/TODO/ARCHITECTURE. If regression occurs, revert the responsible commit/file on TEST first, then LIVE on approval; do not reset branches or overwrite newer unrelated edits. For publisher partial failure, use existing preview recovery rather than creating a new data version.
7. Roll back code from Git history if needed. Apps Script rollback is a manual replacement of known-good source and, if required, updating the existing mobile deployment to that version; never archive the required mobile bookmark. A data rollback needs deliberate review and a validated publisher plan.

## Retired and remaining candidates

- Retired 12 obsolete TEST files (2026-12-17) including Worker/D1 config, private note import and auth setup, security smoke, version history, legacy dashboard/map and snapshot pages. Original files remain in Git history.
- Legacy map source and fallback removed from TEST/LIVE and Apps Script; reference removed from TEST (9c97a68). Owner verified final routes. In TEST, redundant `trains/native-map.html` (locked to obsolete snapshot v3), unreferenced `release-metadata.js` from retired history, and connection-test marker removed 2026-12-19. No LIVE feature code changed by this deletion.
- Unreferenced train image assets (TEST train-1.png to train-6.png, LIVE bonch-train.png) and LIVE rice.webp not used by inspected page source. Keep until confirming they are not standalone/shared assets. No assets or audio removed in this audit.
- Public DNS resolution, browser redirects and sitemap deployment verified; confirm actual analytics dashboard reporting.
- Future tasks: map-based travel editor, general-purpose GPX refresh workflow decision, Amtrak network refresh procedure/geometry accuracy audit. Keep testing/documentation routine.
