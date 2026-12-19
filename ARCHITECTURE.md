# bonch.fyi — Architecture

Status: updated 2026-12-19. Current components below; dated checkpoints preserve historical decisions. Committed configuration is not proof of deployment.

## Repositories and hosting
- TEST: willandbeyond/bonch-test, public, main, CNAME test.bonch.fyi.
- LIVE: willandbeyond/bonch-fyi, public, main, CNAME bonch.fyi.
- Both are static HTML/JS/data sites. GitHub Pages settings verified from owner screenshots 2026-12-17: both deploy from main / (root), using the standard Pages build and deployment workflow; both custom domains show successful DNS checks, live status and Enforce HTTPS enabled. Keep these settings. Repository-root publishing means development files and documentation must be treated as potentially public.
- Domain registration and DNS are managed in Porkbun (dashboard screenshots reviewed 2026-12-17). Porkbun labels DNS as powered by Cloudflare; the separate Cloudflare account Domains screen is empty. Authoritative nameserver delegation has not been independently checked.
- Porkbun DNS: apex A records 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153; test and www CNAME to willandbeyond.github.io; all TTL 600 seconds. Keep these records. No direct Cloudflare proxy or zone routing is evidenced.
- Cloudflare analytics beacon is present in LIVE homepage and trains page. Verify analytics coverage and actual reporting in dashboards.
- TEST and LIVE are not identical trees; use selective promotion, not blind synchronization. LIVE also contains counttherice pages absent from TEST. Keep project documentation in TEST.

## Components
- Amtrak: trains/index.html, snapshot-data.js, train-map-data.json; native maps use OpenFreeMap, Leaflet and MapLibre. Both sites no longer invoke Apps Script at runtime; authenticated Sheets publisher produces snapshots.
- Travel: travel/index.html and travel/travel-data.json; external geographic boundaries and OpenFreeMap/Leaflet/MapLibre. Audit editor and source data.
- Running the Union: union/index.html, animation, routes.geojson, Puerto Rico GeoJSON, flags, GPX import/classification scripts, boundary stones and guide.
- TEST GitHub Actions: flag cache, Delaware classification, remaining route classification, GPX import; security smoke retired.
- Retired private notes experiment: Worker, D1 and related TEST files removed. Private notes remain in Sheets; Clerk retained dormant, per owner.
- Remaining TEST legacy candidates: trains/native-map.html, release-metadata.js, train image assets, connection test text. Names alone do not prove disuse; audit dependencies before removal.

## Review sequence
1. Porkbun registrar and DNS inventory reviewed; Pages source, deployment settings and HTTPS enforcement verified; verify nameserver delegation, actual redirects and analytics.
2. Inventory Worker, D1, Clerk and Apps Script deployments and private data boundaries.
3. Trace each feature's source of truth, publish pipeline, runtime dependencies and fallback.
4. Agree target architecture and classify keep/simplify/consolidate/retire.
5. Make small reversible TEST changes with regression checks; promote only on explicit request.

## Open questions
- Authoritative nameserver delegation and actual HTTP/www redirect behavior; Pages HTTPS enforcement verified.
- Which Worker routes and deployments are active, whether private notes exist, and whether Clerk is still needed.
- Exact Sheets and Apps Script ownership, deployment versions, and TEST/LIVE data isolation.
- Which legacy files remain reachable or depended upon.
- Rollback procedure and deployment verification.
- Amtrak geometry accuracy audit pending.

Do not include secrets or private records in this public repository. 

## Cloudflare Worker dashboard review (2026-12-17)
- Owner screenshots show one application, bonch-dev, last manually deployed with Wrangler about one month earlier; zero invocations, CPU time and errors in the displayed last 24 hours. Logs and traces disabled; one D1 binding, no Worker or queue dependencies shown. workers.dev endpoint disabled; account-wide Cloudflare Access disabled. Dashboard still lists test.bonch.fyi and two domain entries; exact route status and reachability remain unverified.
- Candidate for retirement only after checking routes, client dependencies, D1 contents and backups, and deciding whether private notes functionality is still wanted. No deletion or configuration changes authorized.

## Worker routes and D1 inventory (2026-12-17)
- Dashboard lists custom domain test.bonch.fyi and route test.bonch.fyi/api/*; workers.dev endpoint disabled. Actual reachability unverified; Porkbun DNS points to GitHub Pages.
- One D1 database, bonch-dev-db, with one table and 24.58 kB storage; zero queries, rows read and rows written in displayed last 24 hours. Storage size and inactivity do not establish whether notes exist. Next: read-only count of trip_notes rows, then private backup and source comparison if populated. Preserve database and Worker until dependencies and future feature requirements are resolved.

## Private notes architecture decision (2026-12-17)
- Owner confirms public/private notes are separated in Google Sheets and private notes are intentionally excluded from the website; this workflow meets current needs. Verify publisher exclusion and client dependencies before cleanup.
- D1 read-only aggregate query returned 44 records, all nonempty, with identical earliest/latest update timestamps (2026-10-24T12:26:15.300Z), consistent with a bulk import but not proof of equality with current Sheets data.
- Target: retain Sheets as notes source of truth; retire experimental Worker/D1/Clerk stack after private backup, reconciliation, dependency audit and explicit cleanup approval. No private note contents in GitHub. No runtime changes yet.

## Trains Apps Script source (2026-12-17)
- Versioned owner-supplied Code.gs at apps-script/trains/Code.gs in TEST only. Reference copy, not automatically deployed. Keep synchronized after confirmed manual changes; Map.html and Publish.html still needed. Script properties GITHUB_TOKEN and PUBLISHER_EMAIL stay outside GitHub.
- Publisher explicitly selects public Notes by exact header and constructs an allowlisted trip payload; private notes and PDF/source fields excluded. Full rows are read server-side. Deployed version and historical output not independently verified. Public map endpoint returns segment geometry and ride stats, not notes.
- Publisher validates segment IDs, mileage, coverage and dashboard counts, previews changes and commits versioned snapshot-data.js to TEST then LIVE with partial-failure recovery. Explicit user publication is separate from website code promotion.
- Owner confirmed all 44 D1 notes already exist in Sheets and explicitly waived backup. Initial active-page dependency checks found no Clerk/private API references; legacy pages and smoke workflow still depend on them. Finish inbound dependency audit before removal.

## Complete Trains Apps Script reference and map fallback (2026-12-17)
- Owner supplied Map.html and Publish.html; both committed and read-back verified under apps-script/trains/ alongside Code.gs. Reference only, not automatic Apps Script deployment. No credentials found in supplied HTML.
- Both current TEST and LIVE trains/index.html retain a native-map failure fallback creating an iframe pointing at the Apps Script web app. Map.html calls getMapData(); Code.gs default doGet serves Map, and snapshotSource_ also calls getMapData() if station names are empty. Publish.html independently calls getPublishPreview and publishSnapshot.
- Map retirement is a separate cleanup candidate: first replace website iframe fallback with explicit error/retry behavior in TEST, verify native map and publisher, remove internal getMapData dependency or preserve equivalent behavior, then promote and retire legacy Apps Script map only after owner approval. No runtime changes made.

## 2026-12-17 cleanup checkpoint
- Removed 12 obsolete TEST files: src/worker.js, wrangler.toml, db/schema.sql, docs/security-setup.md, .github/workflows/security-smoke.yml, import-notes.html, legacy-dashboard.html, services.html, legacy-map.html, map.html, snapshot.html, versions.html. Owner explicitly approved retiring version history. GitHub tree verified; LIVE and Apps Script untouched.
- Next: browser regression test TEST, then retire external bonch-dev Worker, bonch-dev-db D1 and Clerk application after confirming no other usage. Owner waived D1 backup. Preserve analytics and DNS. Native map iframe fallback remains a separate task.

- Owner confirmed all five post-cleanup regression checks passed (homepage, Amtrak, World Conquest, Running the Union, publisher preview). Authorized external infrastructure retirement. Worker/D1/Clerk deletion remains pending dashboard confirmation; retain analytics and DNS.

### External retirement checkpoint (2026-12-17)
- Owner confirmed Cloudflare Worker bonch-dev and D1 bonch-dev-db deleted. D1 backup explicitly waived because notes are preserved in Sheets.
- Clerk bonch.fyi development application retained dormant by owner preference; screenshot shows one test user and no apparent production instance. No known active website dependency. Billing and other external usage not independently verified. Do not delete Clerk account/application unless requested.
- Final post-infrastructure regression check pending. Keep Cloudflare Web Analytics, DNS and GitHub Pages. Native iframe fallback retirement remains separate.

- Post-infrastructure retirement: owner confirmed TEST and LIVE homepages and Amtrak pages work. Other pages and publisher passed earlier pre-retirement checks. Core backend retirement complete; iframe fallback cleanup next.

- TEST trains/index.html now replaces the legacy iframe fallback with an accessible error message and Retry map button (reloads page). Existing native rendering and coverage validation unchanged. Read-back verified; browser normal/error-path testing pending. LIVE and Apps Script unchanged until explicit promotion.

- Owner confirmed TEST native map works and explicitly approved promotion. Promoted only the fallback replacement to LIVE trains/index.html, preserving LIVE-specific content. Read-back verified. LIVE browser verification and error-path test pending; Apps Script remains unchanged.

### Apps Script map retirement checkpoint (2026-12-19)
- Owner confirmed promoted LIVE native Amtrak page works; TEST also confirmed. Native map error path not independently exercised.
- Updated TEST reference Code.gs (1b9ea67): removed the default public legacy Map template, getMapData(), and map-only helpers. Default web-app route now links to the LIVE map; authenticated ?page=publish route and Sheets modal remain. No actual Apps Script deployment changed by this commit.
- Publishing no longer falls back to the legacy map for station names. Empty Stations lookup now blocks publication with a validation error; normal station lookup and snapshot payload unchanged. Synthetic regression checks passed for syntax, snapshot parity, private-field exclusion, empty-station error, and authenticated/unauthenticated web publisher routing. Actual spreadsheet preview still needs owner verification.
- Next: owner replaces full Code.gs in Apps Script and checks Sheets Publish → Preview changes. Retain Map.html in Apps Script and the TEST reference until this passes. Then remove Map.html, and review active web-app deployment: archive if only the Sheets menu is used; otherwise update deployment to current code so the old public endpoint is no longer reachable. Publish.html and script properties retained. No changes to LIVE repository or snapshot data in this step.

### Verified publisher and reference cleanup (2026-12-19)
- Owner replaced and saved the simplified Apps Script Code.gs and verified the Sheets publisher preview. GitHub copy remains current. No data publish required for this check.
- Removed obsolete apps-script/trains/Map.html from TEST (commit 9c97a68); confirmed path no longer exists. Original available in Git history. Code.gs and Publish.html retained. Neither current TEST nor LIVE trains/index.html refers to an Apps Script URL or constructs an iframe; residual unused iframe CSS is harmless.
- Final owner steps: delete Map.html in Apps Script; if publishing exclusively via Sheets menu, archive old web-app deployment(s) after confirming no other consumers. If separate web publisher URL is needed, update deployment to new version instead. Re-test preview. Old deployment state remains unverified. No LIVE repo or spreadsheet data changes.

### Mobile publisher — required deployment (2026-12-19)
- Owner confirms the existing authenticated web-app URL ending in /exec?page=publish is intentionally used for mobile publishing because the desktop Sheets custom menu is unavailable on mobile. Preserve this existing deployment and bookmark. Do not archive the active publisher or create a replacement deployment unnecessarily; update that deployment in place for future script releases.
- Owner screenshot shows Apps Script Train Map project contains only Code.gs and Publish.html; Map.html deleted. Manage deployments lists one active deployment, Optimizing, version 28 (2026-12-19 9:22 AM), with deployment ID matching the owner's supplied mobile link prefix. Other shown deployments are archived. Do not reactivate them. Full authenticated publisher URL kept out of the public reference docs.
- Remaining verification: open the existing mobile publisher while signed in as the authorized owner; preview succeeds with expected data/no errors. Open same deployment URL without ?page=publish and confirm it displays the map-moved notice, not the legacy map. Version 28 is visible in screenshot, but deployed code and these two web routes have not yet been runtime-verified. If they pass, no further deployment work is required; if old code remains, update the existing active deployment to a new version without changing the existing URL or authorization settings.
