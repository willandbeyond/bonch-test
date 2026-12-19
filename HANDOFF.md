# bonch.fyi — Current handoff

2026-12-19

- Sitemap created at /sitemap/ in both TEST and LIVE, identical HTML verified by read-back and browser. Unlisted, noindex/nofollow, no homepage link. Public navigation and unlisted guide, Count the Rice, soundboard and sitemap classified in ARCHITECTURE.md. Count the Rice LIVE-only. Keep all three sitemap representations in sync using AGENTS.md.
- Architecture consolidated with data/update workflow inventory, runtime dependencies, workflow review and regression/rollback checklist. Six shared source-data blobs match between TEST and LIVE. 50 unique state geometries and all edge flag lengths structurally valid; snapshot v7 has 48 trips with authoritative segment IDs. World Conquest currently read-only.
- Removed stale TEST-only native-map preview (v3 locked), unreferenced release-metadata.js, and connection test text; read-back absent. Unreferenced images retained. No existing LIVE feature-code edits in this step.
- All four remaining TEST Actions reviewed; preserve specialized tools pending GPX workflow decision. Narrow importer handles 44–50 only and overlap with remaining classifier trigger poses a possible concurrent write risk; don't run it as general importer. No workflow runs initiated.
- Browser confirmed HTTP and www reach HTTPS apex; DNS nameserver delegation and actual Cloudflare analytics reporting pending. Code beacon present on four public pages in both environments. LIVE homepage and animation titles contain Test; narrow correction pending approval.
- Cloudflare Worker/D1 retired; private notes preserved in Sheets; Clerk dormant; native maps and desktop/mobile publisher previews verified by owner. Required Apps Script active deployment Optimizing v28 retained; old URL gives map-moved notice. GitHub Code.gs + Publish.html reference retained, no Map.html. Do not archive mobile publisher; preserve original URL and credential properties.
- Next: remaining DNS/analytics confirmation and decide disposition of unused images/historical workflow. Then resume feature work; check TODO. New-data publication, native error/retry path and comprehensive page interaction regression not independently tested in this audit.
