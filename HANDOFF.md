# bonch.fyi — Current handoff

2026-12-19

- TEST and LIVE Amtrak native maps no longer have an iframe fallback; owner confirmed both work. Error/retry path not independently tested.
- Cloudflare Worker and D1 retired by owner; private notes remain in Sheets, Clerk retained dormant; retain DNS, analytics and GitHub Pages.
- Simplified Apps Script reference at apps-script/trains/Code.gs (1b9ea67): owner replaced and saved it in Apps Script and verified Sheets publisher preview. Publish.html unchanged. No actual data publication requested for this test.
- Removed obsolete Map.html from TEST repo (9c97a68); read-back confirmed absent. Historical copy remains in Git history.
- Owner screenshot confirms Map.html deleted in Apps Script; only Code.gs and Publish.html remain. One active web deployment (Optimizing, version 28, Dec 19 9:22 AM); other shown deployments archived.
- **Keep active deployment:** existing authenticated /exec?page=publish URL is required for mobile publishing (desktop Sheets menu unavailable). Preserve the same deployment ID/bookmark and authorization settings; do not archive it. Full URL omitted from public docs.
- Owner confirmed both final web-route checks passed (mobile publisher preview and bare /exec map-moved notice). Legacy map retirement complete; no further deployment changes needed. Preserve the existing active mobile publisher. Desktop preview and TEST/LIVE native maps also verified by owner. Actual new-data publication and native-map error/retry path were not tested in this final cleanup.
- See ARCHITECTURE.md and TODO.md. No additional LIVE changes needed.
