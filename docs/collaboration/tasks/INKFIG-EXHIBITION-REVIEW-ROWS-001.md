# Align Review Submissions rows

2026-12-14 · Integration owner Mohammad Qawasmi · Codex

Web only, based on 43db2cd. Main 6ac7f48 replaces content-dependent review wrapping with named slots. Unavailable controls remain absent. My Submissions and the private artwork previews keep their existing behavior.

Published directly to Cloudflare 6a9797a4-20fa-4265-aabb-33a0269bb319. Build, 683 tests and 48 Chrome layout cases passed. Matched production JS and CSS exactly, using simulated API responses for private records. No migration or follow-up deployment required.
