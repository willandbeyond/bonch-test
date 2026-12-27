# bonch.fyi — Agent instructions

## Start of each new chat
Read this file, ARCHITECTURE.md, TODO.md and HANDOFF.md from the TEST repository before substantial project work. If a file is missing, say so and continue with verified information. Inspect current code and relevant commits before editing; GitHub is authoritative for committed technical state, not proof of deployment or runtime behavior.

## Development workflow
- Work in TEST first. Promote to LIVE only when Will explicitly requests it. Keep these four documentation files in TEST; exclude them from routine LIVE promotion.
- When Will provides an existing Dropbox link/path/filename, retrieve it via the connected Dropbox workflow in ARCHITECTURE.md before requesting manual upload; do not expose credentials or private sources.
- For shared site chrome, use `assets/site-header.js` and `<bonch-header>`; never recreate the header, contact dialog or their CSS per page. Preserve TEST/LIVE branding and the homepage variant.
- Preserve unrelated changes. Read current files before editing and use current revision identifiers. Prefer direct repository edits when appropriate.
- When Will must manually replace code (including Apps Script), provide the complete replacement file in a copy/paste code block, never manual find/replace instructions.
- Distinguish implemented, committed, deployed and user-tested changes. Never claim verification that did not occur. Report blockers, assumptions and remaining tests.
- Maintain the inventory in ARCHITECTURE.md and canonical LIVE sitemap/index.html. TEST sitemap/index.html redirects to https://bonch.fyi/sitemap/ and is not a second directory. Keep sitemap entries and current TEST/LIVE difference notes updated whenever intended pages, classifications, content or environment parity change; review differences against current source/data. Each page name links to LIVE; right-align the LIVE URL and a red “Test” link, or gray “live only” if no TEST counterpart. Label both boundary-stone pages as easter eggs. Keep ordinary LIVE public pages indexable; request noindex/nofollow for all TEST pages, LIVE unlisted pages and LIVE easter eggs. The unlisted heading explains the indexing request and lack of password protection on hover. Sitemap is not a security boundary; omit private/admin URLs and non-page development files. Include the existing Cloudflare Web Analytics beacon exactly once on every intended content page in both environments (including unlisted/easter eggs); the TEST sitemap redirect is exempt because its LIVE destination is tracked. Link the analytics dashboard at the bottom of the canonical sitemap. Sitemap source links are restricted to owner-approved personal spreadsheets (Trains, Travel, Running, Boundary Stones); keep the architecture inventory link under Sitemap as the sole source-link exception. No GitHub/data-file or repository/archives links on the sitemap; repository directory views remain in architecture. Existing Sheet permissions must not be changed. Omit other private/admin URLs. Beside each Test link, maintain a green checkmark with hover text 'no changes between test and live' when feature code and data match (ignore baseline TEST branding, domain and indexing policy); use a circular arrows icon with exact differences in hover text otherwise, including intentional sitemap redirect. Compare current committed page sources/assets and update static indicators after every significant TEST/LIVE change. Do not imply comprehensive interaction verification from repository comparison. Keep archived files outside active website paths and exclude them from routine promotion. Selectively promote sitemap changes with approved page changes.
- Do not put credentials, secrets or private travel records in repository documentation. Treat repository content as potentially public.

## Persistent documentation
- AGENTS.md: development conventions; update when agreed conventions change.
- ARCHITECTURE.md: verified infrastructure, data sources, code structure and deployment; mark unknowns explicitly.
- TODO.md: roadmap; add agreed ideas and update statuses after verification.
- HANDOFF.md: current state, TEST/LIVE status, recent decisions, unresolved issues and next steps.

Read relevant documentation before work. Update affected documentation after significant changes and before handoffs, without waiting for a reminder or a chat-length warning. Keep it concise. If GitHub is unavailable, disclose that and do not pretend updates were saved.

## Current bootstrap
Established 2026-12-17; current architecture and handoff are maintained in TEST. Use those documents, current source and explicit owner verification rather than assuming old conversation state.
