# bonch.fyi — To-do list

Living roadmap for the website. Add new ideas here, update statuses as work progresses, and move finished tasks to Completed. Maintain this file in TEST; it is not intended as a live-site feature.

## Next

- [ ] **Finish Apps Script map retirement** — TEST/LIVE websites and Sheets desktop preview verified; Map.html removed from TEST and Apps Script. Retain the one active web app (Optimizing, v28) for the required mobile publisher at /exec?page=publish. Verify authenticated mobile preview and bare URL map-moved notice; update the existing deployment only if needed.

- [ ] **Map-based travel editor** — update travel records directly through the website.

## Eventually

- [ ] **Technical documentation and architecture cleanup** — in progress; see ARCHITECTURE.md.
- [ ] **Amtrak network database refresh** — as needed when routes change.

## Completed

- [x] Retire experimental private Amtrak notes backend — Worker and D1 removed, owner confirmed notes preserved in Sheets and waived backup; Clerk dormant by choice; regression checks passed.

- [x] World Conquest activity-specific shading for travel, running and biking.
- [x] Canadian provinces and Indian states.
- [x] UK constituent countries.
- [x] Running race names on state mouseovers.
- [x] Personal boundary stone collection map.
- [x] Standardized homepage icons and navigation headers.

## Scope

Initialized 2026-12-13 from the recovered chat #3 roadmap supplied by Will. Other historical website ideas may be missing; add them as recovered. Completed statuses reflect that supplied roadmap, not an independent audit.

## 2026-12-17 cleanup checkpoint
- Removed 12 obsolete TEST files: src/worker.js, wrangler.toml, db/schema.sql, docs/security-setup.md, .github/workflows/security-smoke.yml, import-notes.html, legacy-dashboard.html, services.html, legacy-map.html, map.html, snapshot.html, versions.html. Owner explicitly approved retiring version history. GitHub tree verified; LIVE and Apps Script untouched.
- Next: browser regression test TEST, then retire external bonch-dev Worker, bonch-dev-db D1 and Clerk application after confirming no other usage. Owner waived D1 backup. Preserve analytics and DNS. Native map iframe fallback remains a separate task.

### External retirement checkpoint (2026-12-17)
- Owner confirmed Cloudflare Worker bonch-dev and D1 bonch-dev-db deleted. D1 backup explicitly waived because notes are preserved in Sheets.
- Clerk bonch.fyi development application retained dormant by owner preference; screenshot shows one test user and no apparent production instance. No known active website dependency. Billing and other external usage not independently verified. Do not delete Clerk account/application unless requested.
- Owner confirmed TEST and LIVE homepages and Amtrak work after retirement. Keep Cloudflare Web Analytics, DNS and GitHub Pages. Native iframe fallback has since been removed on both sites and owner-verified; see next steps above.
