# bonch.fyi — Architecture

Current consolidated inventory, 2026-12-19. GitHub is authoritative for committed code and data; deployed behavior is separately verified. Older investigation checkpoints are preserved in Git history.

## Hosting, DNS and environments

- TEST: `willandbeyond/bonch-test`, public main branch, GitHub Pages root, `test.bonch.fyi`.
- LIVE: `willandbeyond/bonch-fyi`, public main branch, GitHub Pages root, `bonch.fyi`.
- Owner screenshots (2026-12-17) confirmed Pages deployment from main / root, successful custom domain checks and Enforce HTTPS enabled on both.
- Porkbun manages registration and DNS. Owner dashboard showed four apex A records 185.199.108.153–185.199.111.153; test and www CNAME to willandbeyond.github.io; TTL 600 seconds. Keep. Porkbun labels its DNS as powered by Cloudflare, independent of the retired standalone Cloudflare application.
- Browser verification 2026-12-19: http://bonch.fyi/ and https://www.bonch.fyi/ both resolved to the HTTPS apex homepage; both sitemap pages rendered and matched the committed inventory. Public DNS resolution verified 2026-12-19 using Google Public DNS: NS = curitiba.ns.porkbun.com, fortaleza.ns.porkbun.com, maceio.ns.porkbun.com and salvador.ns.porkbun.com; apex A records = 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153; test and www CNAMEs = willandbeyond.github.io. A/CNAME TTL 600 seconds; NS TTL 21600 seconds as returned. All four queries returned NOERROR. This verifies publicly resolving records, not a multi-resolver propagation/DNSSEC audit. No DNS edits made.
- Static HTML/JS/JSON/GeoJSON, no web build step beyond GitHub Pages. Everything committed to either public repository must be treated as publicly accessible, including docs, admin source templates, logs and unlisted pages. Never commit credentials or private travel notes. Owner expressly approved linking the Travel, Running and Trains Google Sheets in the unlisted sitemap and architecture (permissions remain unchanged). Browse folders at [LIVE repository](https://github.com/willandbeyond/bonch-fyi/tree/main), [TEST repository](https://github.com/willandbeyond/bonch-test/tree/main), or [TEST archive](https://github.com/willandbeyond/bonch-test/tree/main/_archive). These are GitHub's file-browser equivalents of an FTP directory; archive files are not intended web pages and the public repo remains accessible.
- TEST and LIVE are not interchangeable trees: LIVE has Count the Rice; TEST has documentation, workflows and Apps Script reference source. Selectively promote approved files; never blindly synchronize repositories.

## Sitemap (public and unlisted pages)

Canonical directory: https://bonch.fyi/sitemap/ (heading “Sitemap”). TEST `/sitemap/` redirects to LIVE, with static meta refresh and JavaScript replacement plus a fallback link. This inventory describes navigation, not access control; unlisted pages and easter eggs are accessible to anyone with their URLs. Do not link sitemap from the landing page; retain noindex/nofollow. Keep this table and canonical LIVE sitemap aligned whenever intended pages, visibility, or TEST/LIVE differences change. Page names link to LIVE; right-align the LIVE URL and a red “Test” link, or gray “live only”. The unlisted heading has hover text explaining that these pages are not prominently linked, not password-protected, and request no search indexing. All TEST pages and LIVE unlisted/easter egg pages request noindex/nofollow; the five ordinary LIVE public pages remain indexable. The two easter eggs are nested under Running the Union for discovery in this unlisted directory, but are not intended to be search-indexed. Every content page includes the existing analytics beacon; the TEST sitemap redirect sends visitors to the tracked LIVE content. The footer links the Cloudflare Web Analytics dashboard, both repository directories, and the TEST archive. Each page row now links its public data/code files and owner-approved Google Sheet sources where applicable.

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

TEST-only development inventory (not intended website pages, excluded from the public-facing sitemap): `apps-script/trains/Publish.html` and `apps-script/travel/Publish.html` (Apps Script HTML source, not standalone public publishers), plus the archived images. The obsolete `trains/native-map.html` preview was removed. Authenticated Apps Script mobile publisher is a separate service and its administrative URL must not appear on the sitemap. Data files, images, scripts, and documentation are not website pages.

## Data and update workflows

Live sitemap source links (owner-approved Sheets URLs; file links open committed LIVE data/code):

| Page | Data/source links |
|---|---|
| Home | [Homepage source](https://github.com/willandbeyond/bonch-fyi/blob/main/index.html) |
| Amtrak Completion | [Trains spreadsheet](https://docs.google.com/spreadsheets/d/1tndDhlRDieNaZKxocxe-oyYKTKmGF-R2yx2fgFQwvJE/edit) · [Trip snapshot](https://github.com/willandbeyond/bonch-fyi/blob/main/snapshot-data.js) · [Network geometry](https://github.com/willandbeyond/bonch-fyi/blob/main/train-map-data.json) |
| Running the Union | [Running — Running the Union](https://docs.google.com/spreadsheets/d/1CZcxoo4T5rt0-iuZc02cf71m0g0bvKa-0DyuDy0QKek/edit#gid=696485336) · [Route metadata](https://github.com/willandbeyond/bonch-fyi/blob/main/union/index.html) · [State routes](https://github.com/willandbeyond/bonch-fyi/blob/main/union/routes.geojson) · [Puerto Rico](https://github.com/willandbeyond/bonch-fyi/blob/main/union/puerto-rico.geojson) |
| Route animation | [State routes](https://github.com/willandbeyond/bonch-fyi/blob/main/union/routes.geojson) |
| Routes + Boundary Stones | [State routes](https://github.com/willandbeyond/bonch-fyi/blob/main/union/routes.geojson) · [Stone coordinates](https://gist.githubusercontent.com/bng44270/c4de6eacce51cf1cdd3c07cdd1fb99d3/raw/f3de1b8401123a6ed357028e57ee8a0a2c8321fd/dcstones.json) |
| Personal boundary stone guide | [Visit / photo metadata](https://github.com/willandbeyond/bonch-fyi/blob/main/union/stones/guide/index.html) |
| World Conquest | [Travel spreadsheet](https://docs.google.com/spreadsheets/d/1gRwe0pHdqwxmxXdZfHxL2q4IYuNoPFSfEmGstMkejiE/edit) · [Running — Places](https://docs.google.com/spreadsheets/d/1CZcxoo4T5rt0-iuZc02cf71m0g0bvKa-0DyuDy0QKek/edit#gid=1198765432) · [Travel snapshot](https://github.com/willandbeyond/bonch-fyi/blob/main/travel/travel-data.json) |
| Count the Rice | [Game source](https://github.com/willandbeyond/bonch-fyi/blob/main/counttherice/index.html) · [Texture](https://github.com/willandbeyond/bonch-fyi/blob/main/counttherice/rice-texture.svg) |
| Soundboard | [Soundboard source](https://github.com/willandbeyond/bonch-fyi/blob/main/counttherice/soundboard/index.html) · [Audio files](https://github.com/willandbeyond/bonch-fyi/tree/main/counttherice/soundboard) |
| Sitemap | [Architecture inventory](https://github.com/willandbeyond/bonch-test/blob/main/ARCHITECTURE.md) · [Directory source](https://github.com/willandbeyond/bonch-fyi/blob/main/sitemap/index.html) |


| Feature | Committed source for website | Update workflow |
|---|---|---|
| Homepage | `index.html` | Maintain project navigation, descriptions, contact controls. Add/remove intended pages in sitemap concurrently. |
| Amtrak | `snapshot-data.js`, `train-map-data.json`, `trains/index.html` | Trains Sheets is the authoritative trip-data source. Authorized desktop menu or mobile web app previews and publishes the same versioned snapshot to TEST then LIVE. Network geometry is separate; refresh deliberately when routes change. |
| World Conquest | `travel/travel-data.json`, `travel/index.html` | Update the JSON records in TEST, verify regions/activity coloring and lists, then selectively promote the same data to LIVE. Current page is read-only. Travel provides country/region visit dates and biking; Running / Places supplies running and race flags and names. TEST reference Apps Script publisher built and offline-tested; deployment and authenticated desktop/mobile preview remain pending. See travel source audit below. |
| Running the Union | `union/index.html` (inline states array), `union/routes.geojson`, `union/puerto-rico.geojson`, `union/flags/` | Website completion dates, route/Strava/Spotify links and run metadata are embedded in HTML; owner provides spreadsheet updates. Route geometry is separate GPX-derived GeoJSON; update only affected feature(s), preserve route numbers and classifications, validate before promotion. |
| Route animation | `union/animate/index.html`, shared `union/routes.geojson` | Reuses route geometry; no separate route database. Verify playback after any geometry changes. |
| Boundary stone map + personal guide | `union/stones/index.html`, `union/stones/guide/index.html`, shared `union/routes.geojson` plus external pinned stone-coordinate dataset | Map merges route data and boundary-stone coordinates. Personal guide has inline visit/photo/activity metadata; edit only intended entries and preserve discreet navigation. |
| Count the Rice + soundboard | LIVE-only `counttherice/index.html`, `counttherice/soundboard/index.html`, local texture/audio assets | Maintain LIVE-only pages separately. Do not copy them to TEST or remove without instruction. |
| Sitemap | LIVE `sitemap/index.html` + this sitemap table; TEST `sitemap/index.html` redirect | Keep canonical LIVE directory and documentation aligned; retain TEST redirect. Link primary names to LIVE, right-align LIVE URLs and red Test links or gray live-only labels; note meaningful differences and LIVE-only pages. Retain unlisted hover explanation and analytics dashboard link. |

### World Conquest publisher and source reconciliation (2026-12-19)

- Authoritative sources: [Travel](https://docs.google.com/spreadsheets/d/1gRwe0pHdqwxmxXdZfHxL2q4IYuNoPFSfEmGstMkejiE/edit) — Countries (A:C plus E participation marker), States (A:B for visit date, D for biking), and Provinces (A:B; Canada, India and UK sections). [Running — Places](https://docs.google.com/spreadsheets/d/1CZcxoo4T5rt0-iuZc02cf71m0g0bvKa-0DyuDy0QKek/edit#gid=1198765432) — columns A:D for the 50 states (skip DC), first run, and race names. Private Notes columns and unrelated tabs are not read or published by the new publisher.
- Owner confirmed the two excluded country rows are intentional: column E marks one as `Amy (not Will)` and the other as `cancelled`. Explicit status exclusion is case-insensitive and also supports `canceled`; blank or `Amy` includes the record. Unknown nonempty participation markers block preview instead of silently publishing. The sheet's formatting (strikethrough) is not relied on. Do not export column E itself.
- Source audit and offline fixture test reproduced the complete existing snapshot payload exactly: 37 eligible country visits, 50 state visit dates, 15 biking marks, 22 running marks and all six race names, 13 Canadian province/territory dates, 36 Indian state/territory dates, and four UK constituent-country dates. The old two-state discrepancy was from comparing only Travel's running columns; Running / Places is authoritative, and there is no discrepancy.
- TEST reference publisher at `apps-script/travel/Code.gs` and `Publish.html`; bind to Travel with script properties `TRAVEL_SHEET_ID`, `RUNNING_SHEET_ID`, `PUBLISHER_EMAIL`, `GITHUB_TOKEN`. No credentials in source. Desktop Publish menu and authenticated mobile `?page=publish` deploy separately. Preview identifies exact published fields changed and target state; no-op stays unchanged. Confirmation digest includes both repository SHAs and source payload; lock/re-read before write; TEST first, stop if TEST fails, LIVE second. Partial split recoverable only if one snapshot matches current data; otherwise block. Existing JSON schema preserved. Apps Script and GitHub runtime calls still require owner deployment and live preview/approved publication tests; offline current-data fixture, no-op, change, recovery and rejection logic passed.
- Map/list-based editing is a distinct follow-on: keep public static page read-only; first validate publish workflow, then implement authenticated editor if desired. Never expose private/admin deployment URLs through sitemap or repository.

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
- Cloudflare Web Analytics: owner requested coverage of every page on 2026-12-19. Repository read-back confirms the same existing beacon exactly once on all 10 LIVE and seven TEST content pages; the TEST sitemap redirects to the tracked LIVE sitemap and has no separate beacon. Owner indicates dashboard detail is insufficient to confirm individual page events and accepts source coverage as adequate. Actual event receipt not independently verified; no further analytics work planned.

## TEST GitHub Actions and tooling (reviewed 2026-12-19)

| Workflow | Actual behavior | Disposition |
|---|---|---|
| `cache-union-flags.yml` | Downloads state flags and commits local cache; manual or workflow/script change | Keep as maintenance tool; avoid unnecessary runs. |
| `classify-delaware.yml` | Special Delaware classifier, writes route geometry metadata and diagnostics | Keep as explicit recovery tool; general classifier skips route 1. |
| `classify-remaining-union.yml` | Classifies non-DE routes lacking edge flags using OSM; commits data/diagnostics even on partial failure | Keep for unclassified/revised geometry. Check diagnostics before promoting. |
| `import-union-gpx.yml` | Downloads a shared Dropbox GPX zip, imports routes 44–50 only, classifies and commits | Shelved at owner request. Manual dispatch only, explicit confirmation required, shares classifier concurrency group. Scripts retained for future projects; not a general importer and may overwrite routes 44–50. All 51 geometries (50 states + bonus Puerto Rico) are complete per owner; retain recovery options. |

All four are TEST-only and can affect route data or assets. The GPX importer no longer has push triggers; requires explicit manual confirmation and shares concurrency group with the remaining classifier. Other workflows retain existing triggers. Source reviewed; no workflow run initiated, workflow execution untested. Security-smoke workflow already retired with Worker. Preserve scripts/data until a replacement workflow is agreed.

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
- Six unreferenced TEST train PNGs moved to [`_archive/train-images/`](https://github.com/willandbeyond/bonch-test/tree/main/_archive/train-images) at owner request. Verified each archived image has identical Git blob SHA and old root path is absent. LIVE bonch-train.png and rice.webp retained; no LIVE assets or audio removed.
- Public DNS resolution, browser redirects and prior sitemap deployment verified; owner accepts analytics tag coverage without dashboard event verification.
- Future tasks: verify World Conquest publisher deployment, then map-based travel editor; eventual general-purpose GPX refresh and Amtrak network refresh procedure/geometry accuracy audit. Keep testing/documentation routine.
