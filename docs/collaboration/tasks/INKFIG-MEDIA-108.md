# INKFIG-MEDIA-108

2026-12-17. Web integration owner Codex. Frontend only. Based on b102dce, including the team's date range, leaderboard and guest sign-in styling updates. Released 2139f0a and 95868a6 directly on Cloudflare version 03e8d9bd-fb63-4399-9b0f-54dcc7e66e3e.

- Settings stores one device preference. Data Saver also follows Save-Data and 2G indications when supported. Prefer variants at or below 474 px, otherwise the smallest available. Preserve the authorized URL for expansion and failure fallback.
- The upload provider retains a single in-memory job per active account and reuses the draft and upload keys. Acknowledged queue jobs resume through status reads. Two automatic attempts, then manual recovery. A partial object can require a new transfer. Closing the tab discards the draft.
- No migrations, credentials, IAM, storage, server, moderation, mobile app or file-limit changes.
- See AGENT_FEATURE_LOG.md for measurements, verification and limits. For rollback deploy the previous frontend bundle. No data rollback required.
