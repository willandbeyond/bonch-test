# World Conquest publisher

Reference source only (not a deployed web page). Owner chose the Amtrak-style preview/publish design, with Travel and Running as source spreadsheets. The public map remains read-only.

## Setup (owner)

1. Open the Travel Sheet → Extensions → Apps Script. If there is an existing script project, review its contents first and retain unrelated code. Otherwise create a bound project. Copy the complete `Code.gs` and `Publish.html` reference files into the project (HTML filename `Publish`).
2. Project Settings → Script Properties. Set `TRAVEL_SHEET_ID` and `RUNNING_SHEET_ID` to the IDs from the approved Sheets links in ARCHITECTURE.md; `PUBLISHER_EMAIL` to the authorized Google account; and `GITHUB_TOKEN` to an authorized GitHub token with contents write permission limited to the two intended site repositories. Never paste the token into HTML, source, GitHub or chat.
3. Save and reopen Travel desktop. Authorize Google permission prompts as needed. **🌎 Publish → Preview changes** should show no changes against the current source. Do not publish merely to test.
4. Deploy as a web app with access restricted to the owner; use the same email identity checks and authorized Google access. Bookmark the deployment URL with `?page=publish` for mobile, and confirm its preview matches desktop. Do not publish the deployment URL on the sitemap or repo.
5. For the first intentional real data update, verify the exact preview, then select Publish to TEST and LIVE. Confirm both commit links and check the two deployed World Conquest pages. If TEST fails, LIVE is not attempted; refresh preview after fixing. If LIVE fails after TEST, refresh and synchronize only if one snapshot matches current source; divergent source changes block.

## Source policy

Travel / Countries A:C and E: explicit not-Will or cancelled markers are excluded; never read Notes or publish the participation marker itself. The script excludes `Amy (not Will)`, `cancelled` and `canceled`; blanks or `Amy` are eligible. Unknown markers block preview. Travel / States A:B and D: state visit date and biking. Travel / Provinces A:B: Canada, India, UK. Running / Places A:D: 50 state names, first-run presence and race name, excluding DC for the 50-state map. Preserve public JSON schema, all existing country/region identities, and unrelated spreadsheet activity. Data edits stay in the authoritative spreadsheets.

## Verification

Offline checks with current source values confirmed the generated payload matches existing site data exactly, excludes two intentional entries, and supports no-op, update, partial recovery, stale preview rejection, unknown participation-marker rejection, divergent-source rejection and TEST-before-LIVE failure stopping. JavaScript parsed successfully under Node. Apps Script authorization, menu, mobile deployment, real GitHub write and website rendering still require owner verification. Test fixture not committed because it contains private sheet-derived source values.
