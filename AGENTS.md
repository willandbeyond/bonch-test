# bonch.fyi — Agent instructions

## Start of each new chat
Read this file, ARCHITECTURE.md, TODO.md and HANDOFF.md from the TEST repository before substantial project work. If a file is missing, say so and continue with verified information. Inspect current code and relevant commits before editing; GitHub is authoritative for committed technical state, not proof of deployment or runtime behavior.

## Development workflow
- Work in TEST first. Promote to LIVE only when Will explicitly requests it. Keep these four documentation files in TEST; exclude them from routine LIVE promotion.
- Preserve unrelated changes. Read current files before editing and use current revision identifiers. Prefer direct repository edits when appropriate.
- When Will must manually replace code (including Apps Script), provide the complete replacement file in a copy/paste code block, never manual find/replace instructions.
- Distinguish implemented, committed, deployed and user-tested changes. Never claim verification that did not occur. Report blockers, assumptions and remaining tests.
- Maintain the inventory in ARCHITECTURE.md and canonical LIVE sitemap/index.html. TEST sitemap/index.html redirects to https://bonch.fyi/sitemap/ and is not a second directory. Keep sitemap entries and current TEST/LIVE difference notes updated whenever intended pages, classifications, content or environment parity change; review differences against current source/data. Each page name links to LIVE, with a red parenthesized TEST URL if present, otherwise identify LIVE-only pages. Label both boundary-stone pages as easter eggs. Sitemap is unlisted/noindex, not a security boundary; omit private/admin URLs and non-page development files. Selectively promote sitemap changes with approved page changes.
- Do not put credentials, secrets or private travel records in repository documentation. Treat repository content as potentially public.

## Persistent documentation
- AGENTS.md: development conventions; update when agreed conventions change.
- ARCHITECTURE.md: verified infrastructure, data sources, code structure and deployment; mark unknowns explicitly.
- TODO.md: roadmap; add agreed ideas and update statuses after verification.
- HANDOFF.md: current state, TEST/LIVE status, recent decisions, unresolved issues and next steps.

Read relevant documentation before work. Update affected documentation after significant changes and before handoffs, without waiting for a reminder or a chat-length warning. Keep it concise. If GitHub is unavailable, disclose that and do not pretend updates were saved.

## Current bootstrap
Established 2026-12-17; current architecture and handoff are maintained in TEST. Use those documents, current source and explicit owner verification rather than assuming old conversation state.
