# INKFIG-AVI-VIDEO-SOURCE-001

- Human owner and integration owner: a7mad.ishaq.
- AVI source files up to 64 MiB and 120 seconds are prepared as MP4 in the browser. The converter runs in a lazily loaded worker.
- Compatible H.264/AAC tracks are copied without re-encoding. Other decodable AVI inputs are encoded as H.264/AAC.
- The existing editor and 1–20 second, 6 MiB publication limits apply.
- The single-threaded FFmpeg core loads from jsDelivr on demand with pinned version and integrity hashes.
- Windows Edge converted H.264/AAC AVI and MPEG-4/MP3 AVI fixtures to MP4 with H.264/AAC. Physical iPhone and live publication remain unverified.
- Checks: 126 source checks, 555 frontend tests and production build.
- No database migration required. No push or deployment.
