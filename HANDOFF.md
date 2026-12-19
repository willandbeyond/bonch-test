# bonch.fyi — Current handoff

2026-12-19

- TEST and LIVE Amtrak native maps now have no iframe fallback; owner confirmed both work. Native error/retry path not tested independently.
- Cloudflare Worker and D1 retired by owner; private notes remain in Sheets, Clerk retained dormant; retain DNS, analytics and GitHub Pages.
- Simplified Apps Script reference at apps-script/trains/Code.gs, commit 1b9ea6736cb7a01304fccb8e92d2898a9418e9a3; GitHub read-back exact. Existing Apps Script installation has not been updated or tested yet. Publish.html remains unchanged; Map.html retained for now.
- Owner next step: replace whole Code.gs in Apps Script, save, then run the Trains Sheets Publish → Preview changes. Check no errors and no unexpected data changes. No data publication needed just to test.
- After owner confirmation, remove obsolete Map.html in Apps Script and GitHub reference; review whether to archive the old web deployment or edit it to use the new code if the web publisher is needed. Preserve Sheets modal, credentials in Script Properties, and all data sheets.
- Synthetic tests passed: syntax, snapshot parity, private fields omitted, empty station lookup blocks, web publisher authorization preserved. Apps Script actual runtime and old web deployment not verified.
- See ARCHITECTURE.md and TODO.md; no additional LIVE edits requested.
