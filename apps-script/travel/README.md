# World Conquest publisher

Reference source only (not a deployed web page). Owner chose the Amtrak-style preview/publish design, with Travel and Running as source spreadsheets. The public map remains read-only.

## Setup (owner)

1. Open the Travel Sheet → Extensions → Apps Script. If there is an existing script project, review its contents first and retain unrelated code. Otherwise create a bound project. Copy the complete `Code.gs` and `Publish.html` reference files into the project (HTML filename `Publish`).
2. Project Settings → Script Properties. Set `TRAVEL_SHEET_ID` and `RUNNING_SHEET_ID` to the IDs from the approved Sheets links in ARCHITECTURE.md; `PUBLISHER_EMAIL` to the authorized Google account; and `GITHUB_TOKEN` to an authorized GitHub token with contents write permission for the LIVE site repository (`willandbeyond/bonch-fyi`); existing token settings may stay unchanged during the transition. Never paste the token into HTML, source, GitHub or chat.
3. Save and reopen Travel desktop. Authorize Google permission prompts as needed. **🌎 Publish → Preview changes** should show no changes against the current source. Do not publish merely to test.
4. For an existing mobile bookmark, update the existing deployment to a new version in Manage deployments (do not create a new deployment); retain the owner-restricted access and identity settings. For a new installation, deploy as a web app restricted to the owner. Bookmark the deployment URL with `?page=publish` for mobile, and confirm its preview matches desktop. Do not publish the deployment URL on the sitemap or repo.
5. For the first intentional real data update, verify the exact preview, then select Publish shared data. Confirm the one LIVE commit link and check both deployed World Conquest pages after Pages and caches refresh. If the write fails or its response is uncertain, refresh preview before retrying; an already committed payload will be reported unchanged. No TEST write or synchronization.

## Source policy

Travel / Countries A:C and E: explicit not-Will or cancelled markers are excluded; never read Notes or publish the participation marker itself. The script excludes `Amy (not Will)`, `cancelled` and `canceled`; blanks or `Amy` are eligible. Unknown markers block preview. Travel / States A:B and D: state visit date and biking. Travel / Provinces A:B: Canada, India, UK. Running / Places A:D: 50 state names, first-run presence and race name, excluding DC for the 50-state map. Preserve public JSON schema, all existing country/region identities, and unrelated spreadsheet activity. Data edits stay in the authoritative spreadsheets.

## Verification

Original source-builder checks confirmed the generated payload matched existing site data exactly, excluded two intentional entries and rejected unknown participation markers. Updated single-target reference parsed and passed offline Node mock tests covering no-op, change preview, stale source/SHA rejection, failed write, one canonical write, post-commit no-op and lock release. TEST and LIVE website data loading verified in a desktop browser. Owner verified prior dual-target desktop/mobile previews; owner subsequently reported successful revised installation and desktop/mobile previews after correcting the misplaced deployment; first actual canonical data write remains pending. No private source fixtures committed.
