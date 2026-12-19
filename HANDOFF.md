# bonch.fyi — Current handoff

2026-12-19

- TEST and LIVE Amtrak native maps no longer have an iframe fallback; owner confirmed both work. Error/retry path not independently tested.
- Cloudflare Worker and D1 retired by owner; private notes remain in Sheets, Clerk retained dormant; retain DNS, analytics and GitHub Pages.
- Simplified Apps Script reference at apps-script/trains/Code.gs (1b9ea67): owner replaced and saved it in Apps Script and verified Sheets publisher preview. Publish.html unchanged. No actual data publication requested for this test.
- Removed obsolete Map.html from TEST repo (9c97a68); read-back confirmed absent. Historical copy remains in Git history.
- Owner next: delete Map.html in Apps Script; if only using Sheets menu, archive the old web app deployment(s) after confirming no other consumers; if separately using web publisher, update deployment instead. Recheck Sheets preview. Preserve Code.gs, Publish.html, properties and data sheets. Actual web-deployment state not verified.
- See ARCHITECTURE.md and TODO.md. No additional LIVE changes needed.
