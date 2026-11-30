# Production video publishing

Completed 2026-11-30. Repository source commit `2a0fa22`. Approved by the project owner for production.

MP4 and WebM clips of up to 20 seconds are published through the existing works API. The browser compresses larger clips. The backend checks media, prepares a short analysis clip for Voyage, and atomically stores the work, embedding, and automatic tags. Thumbnails and video are delivered through the existing Supabase works bucket. Management uses existing artwork permissions.

Migration `20261130_022_allow_work_videos.sql` was applied and verified. Live Edge testing covered upload, playback, content search, five stored tags, and cleanup of the test artwork and objects.

Cloudflare Worker `inkfig-user-fe` version `7180f9a0-e713-402a-86a7-3a12ddfa39a2` is live. GitHub Actions run 46511554272 stopped before job steps, so Wrangler published the verified build directly.

Production larger-file compression depends on browser encoding. The optional FFmpeg source compression remains available in the local review fixture.
