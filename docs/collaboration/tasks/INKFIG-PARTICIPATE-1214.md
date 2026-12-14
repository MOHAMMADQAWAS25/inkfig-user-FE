# INKFIG-PARTICIPATE-1214

2026-12-14. Owner and integration lead is the project owner, with Codex on
fix/submission-eligibility-1214 from 95070b2. No GitHub issue link available.

Scope is My Submissions, its localized error message and exhibition tests.
Refresh participation eligibility after submission changes and completed videos,
allow retry after an error, and skip the request in review and closed exhibitions.
Reuse GET /api/v1/exhibitions/eligible. The main API enforces the limit.
No database, storage, Flutter or backend changes.

Completed in 985afe7 on main. The page listens for successful actions and matching
video completion. Error feedback and retry are localized. The new tests reproduced
three failures before the fix. All 723 web tests and five audit probes now pass.
The production build passed with the existing chunk warning. Direct Cloudflare
version e129177b-e730-4dd1-8321-203c6ab2e6b5 verified by bundle comparison,
English and Arabic pages and API health checks. Authenticated changes were
simulated in component tests. No outstanding release action.
