# INKFIG-SHORT-SEARCH-1218

Owner requested frontend parity with the deployed short-search APIs. Codex handles integration.

Gallery search on Home and artwork details accepts one or two characters. Short queries use the search empty state. User Management retains its filters. GET /works/search accepts 1–60 characters. Short literal results have null similarity and no search receipt. GET /admin/users accepts one-character queries for authorized readers.

All seven new regression cases failed before the fix. The production build, 131 Node tests and 789 Vitest tests passed after it. Direct Cloudflare release after push. Verify both language routes with browser searches.
