# Align Review Submissions rows

2026-12-14 · Integration owner Mohammad Qawasmi · Codex

Web only, based on 43db2cd. Main 6ac7f48 replaces content-dependent review wrapping with named slots. Unavailable controls remain absent. My Submissions and the private artwork previews keep their existing behavior.

Published directly to Cloudflare 6a9797a4-20fa-4265-aabb-33a0269bb319. Build, 683 tests and 48 Chrome layout cases passed. Matched production JS and CSS exactly, using simulated API responses for private records. No migration or follow-up deployment required.

2026-12-14 follow-up 7f616a5. The two review warnings now share a 2.75rem minimum height in the list and dialog. Verified both measured 44px on production bundles with sample data in English and Arabic. Cloudflare 4bbc61a2-60d5-456f-8870-7bf750a52252.

2026-12-14 approved preview shipped in fde9503. Reserve sections and pack visible buttons together. List warnings are 38px with a 44px duplicate target. Details remain unchanged. Direct Cloudflare version 16a1245c-597a-4311-9b35-c9db55964fad passed 50 layout checks using simulated private data.
