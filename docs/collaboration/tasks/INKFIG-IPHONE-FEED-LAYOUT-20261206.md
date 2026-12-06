# INKFIG-IPHONE-FEED-LAYOUT-20261206

- Owner: a7mad.ishaq
- Agent session: iphone-feed-card-layout
- Integration owner: a7mad.ishaq
- GitHub issue: unavailable through the local CLI. Temporary task ID above.
- Baseline: frontend main e0b9de4.
- Scope: Remove artwork-card content skipping and its fallback. Preserve card spacing, pagination, virtualization, media loading, and API contracts.
- Intended files: src/styles.css, tests/foundation.test.mjs, feature log and task handoff.
- Acceptance: Cards retain dimensions after theme switching and closing Notifications on the iPhone. Compare baseline and candidate scrolling and run frontend tests and build.
- Status: Claimed. Owner approved implementation and verification.

## Local verification checkpoint

- Controlled iPhone diagnosis: theme switch reproduced with the CSS rule enabled. Disabling only the rule restored the art immediately.
- Candidate: remove the two CSS declarations and redundant profile override. Update the foundation assertion to protect normal layout while keeping feed containment.
- Automated checks: 126 Node tests and 466 Vitest tests passed. TypeScript and production build passed.
- Fixture benchmark: actual homepage, three runs per CSS variant and viewport with two page loads before scrolling. Median p95 frame interval 7.1 ms for both variants at 1440 x 900 and 390 x 645. Peak mounted cards unchanged at 53 desktop and 21 phone-sized.
- Physical candidate verification: pending. Local fixture preview on port 4491, candidate /en and baseline /en?baseline=1. Reproduce theme, Notifications, and scrolling in iPhone Safari and Chrome.
- Publication: no push or deployment pending physical verification.
- Chromium interaction check: theme switch and Notifications close preserved nonzero card dimensions at 1440 x 900 and 390 x 645.
- Repeat with the browser cache disabled: median p95 7.1 to 7.2 ms desktop and 7.1 to 7.1 ms phone-sized. Post-GC median JavaScript heap 5.96 to 5.92 MiB desktop and 5.21 to 5.21 MiB phone-sized. This does not measure GPU or decoded-image memory. Fixture image request counts varied between runs, so no production bandwidth conclusion.

## Release approval on 2026-12-07

The owner reported that the baseline reproduced the blank cards on a physical iPhone 13 and that the candidate kept artwork visible. The owner approved publishing the fix to main and deploying it. Frontend only. No migration required. The normal frontend workflow builds, tests, publishes to Cloudflare, and checks production.
