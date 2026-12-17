# bonch.fyi — Architecture

Status: initial read-only inventory, 2026-12-17. This describes committed configuration and code, not independently verified deployments. No cleanup authorized by this document.

## Repositories and hosting
- TEST: willandbeyond/bonch-test, public, main, CNAME test.bonch.fyi.
- LIVE: willandbeyond/bonch-fyi, public, main, CNAME bonch.fyi.
- Both are static HTML/JS/data sites. Existing TEST security documentation identifies GitHub Pages as hosting; verify actual Pages settings for both repositories.
- Cloudflare analytics beacon is present in LIVE homepage and trains page. Verify DNS, proxy status, registrar, analytics coverage and actual reporting in dashboards.
- TEST and LIVE are not identical trees; use selective promotion, not blind synchronization. LIVE also contains counttherice pages absent from TEST. Keep project documentation in TEST.

## Components
- Amtrak: trains/index.html, snapshot-data.js, train-map-data.json; LIVE trains page references a Google Apps Script deployment and OpenFreeMap, Leaflet and MapLibre. Audit publishing and fallback behavior separately.
- Travel: travel/index.html and travel/travel-data.json; external geographic boundaries and OpenFreeMap/Leaflet/MapLibre. Audit editor and source data.
- Running the Union: union/index.html, animation, routes.geojson, Puerto Rico GeoJSON, flags, GPX import/classification scripts, boundary stones and guide.
- TEST GitHub Actions: flag cache, Delaware classification, remaining route classification, GPX import, security smoke.
- TEST private notes experiment: wrangler.toml, src/worker.js, db/schema.sql, docs/security-setup.md, import-notes.html. Cloudflare Worker bonch-dev, D1 binding DB to bonch-dev-db, Clerk authentication. Config targets test-domain /api/*; actual routing and database state unverified. Worker code implements authenticated notes read, write, delete and import. Existing security documentation incorrectly describes read-only behavior relative to current code. Do not remove or expose private data; verify actual deployment and dependencies first.
- TEST legacy candidates: legacy-dashboard.html, legacy-map.html, map.html, services.html, snapshot.html, trains/native-map.html, versions.html, release-metadata.js, train image assets, connection test text. Names alone do not prove disuse. Release metadata fetches GitHub comparison at runtime. Audit inbound links, redirects, data and dependencies before removal.

## Review sequence
1. Verify domain registrar, Cloudflare DNS/proxy/SSL, GitHub Pages source and deployment settings, analytics.
2. Inventory Worker, D1, Clerk and Apps Script deployments and private data boundaries.
3. Trace each feature's source of truth, publish pipeline, runtime dependencies and fallback.
4. Agree target architecture and classify keep/simplify/consolidate/retire.
5. Make small reversible TEST changes with regression checks; promote only on explicit request.

## Open questions
- Actual DNS records, hosting settings, domain registrar, certificate and redirect behavior.
- Which Worker routes and deployments are active, whether private notes exist, and whether Clerk is still needed.
- Exact Sheets and Apps Script ownership, deployment versions, and TEST/LIVE data isolation.
- Which legacy files remain reachable or depended upon.
- Rollback procedure and deployment verification.
- Amtrak geometry accuracy audit pending.

Do not include secrets or private records in this public repository. 
