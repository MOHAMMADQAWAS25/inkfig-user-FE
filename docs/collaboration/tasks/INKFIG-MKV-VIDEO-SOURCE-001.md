# INKFIG-MKV-VIDEO-SOURCE-001

- Human owner and integration owner: a7mad.ishaq. Agent: Codex frontend checkout.
- Scope: admit MKV to the existing video preparation flow. Prefer MP4 packet copy for eligible H.264/AAC sources and otherwise use existing browser conversion.
- Contract: original publishing limits and backend contract apply. No change to MOV, MP4 or WebM policies.
- Verification: generated H.264/AAC MKV became a playable 92,793-byte MP4. Video packet hash matched. AAC decoded successfully; container packet manifests differed.
- Gap: physical iPhone decoding, editing and motion preview have not been verified.
- Status: local on feature/mkv-video-source from b95ef50.
- Checks: 126 source checks, 553 frontend tests and production build passed. No push or deployment.
