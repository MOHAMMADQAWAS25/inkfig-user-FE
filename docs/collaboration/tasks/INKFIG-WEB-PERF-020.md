# InkFig website performance review · 14 December 2026

Branch `perf/inkfig-web-media-1214` in inkfig-user-FE (4b08ded) and inkfig-main-system (0371ca4). Frontend and main API changes are for review. No merge to main, deployment, database write, storage change, AWS configuration change or media backfill. The user API is unchanged.

## Mobile homepage comparison

| Median of three runs per build | Before | After |
|---|---:|---:|
| LCP | 4.256 s | 3.936 s |
| CLS | 0 | 0 |
| Total transferred, including partial media | 4,056,373 B | 1,329,508 B |
| Completed transfers only | 4,056,293 B | 1,329,500 B |
| Network requests started | 29 | 29 |

Local production builds, baseline 4c6baed, headless Chromium, Android profile, 390 × 844 CSS pixels, DPR 3, CPU throttled 4×, 4 Mbps down, 1.2 Mbps up, 100 ms latency, cold browser cache. Each run observed 13 seconds after DOMContentLoaded. The same public 20-work feed responses were replayed with a fixed 500 ms API delay. Public media came from the real URLs. Local gzip delivery excludes production analytics and live API variance. Each run included one cancelled video metadata request (HTTP 206). Transfers include partial bytes where reported by Chromium.

LCP was the feed artwork in all six runs. LCP samples were 4900, 4256, 4128 ms before and 3988, 3936, 3924 ms after. The median fell by 320 ms in this run. An earlier pilot changed very little. A 67.2% reduction in bytes is the clearest result. These measurements do not establish a production LCP gain.

## Implementation and coverage

- The 2,891,740-byte PNG stays in source. CSS now uses a 1080 × 608 WebP (164,118 B) through 768 CSS pixels and a 1672 × 941 WebP (167,060 B) above that. Mean absolute RGB differences after the 82% overlay were 0.43 and 0.49 on a 0–255 scale at 390 × 844 DPR 3 and 1920 × 1080 DPR 1. Visual approval still needs human review.
- Available preview widths reach leaderboard and submission clients via preview_sizes, banners via banner_sizes, gallery and profile via media.sizes. The main API reads existing metadata, including exact banner siblings in Supabase storage.objects. Verify SELECT access and query cost in any other environment. Original access and existing watermark selection are unchanged. Foreground and blurred preview layers share candidate selection. Missing or failed candidates use the display URL supplied for that view.
- Read-only checks found resized images for 50/50 non-draft still works, 5/5 current banners, 11/11 rated leaderboard items and 19/21 public exhibition gallery items. The two gallery exceptions are video posters. Across all inspected non-draft works seven video posters have no resized versions (four regular, three exhibition). Four avatar objects also lacked feed derivatives. Unfinished drafts were excluded. No files generated or changed in storage.
- Profile tabs request data on first open. Unopened counts display a dash. The first tile of each actual CSS column is eager. Remaining images use native lazy loading, which may fetch nearby images before they become visible.
- The frontend build generates exact immutable rules for hashed asset paths only. HTML, API, private responses and unversioned assets retain existing behavior. Tested the generated file, not deployed headers.

## Lambda investigation only

CloudWatch REPORT records from 02:34:30 to 10:34:30 UTC on 14 December 2026. All 618 records had no reported timeout or failure. Cold means Init Duration present. Cold total is calculated per invocation before taking percentiles. It excludes browser and API Gateway time.

| Metric, median / p95 in ms | Main API | User API |
|---|---:|---:|
| Cold / warm sample counts | 31 / 365 | 28 / 194 |
| Cold initialization | 3471.8 / 3716.9 | 3212.5 / 3824.5 |
| Cold handler | 1018.3 / 1906.7 | 275.5 / 1010.2 |
| Cold init + handler | 4504.1 / 5574.7 | 3547.5 / 4197.7 |
| Warm handler | 161.5 / 479.3 | 144.6 / 719.6 |
| Maximum cold / warm | 5623.6 / 1570.7 | 5231.6 / 1288.5 |
| At least 5 s | 5 cold | 1 cold |

Both APIs use eu-west-1, Python 3.12 on x86_64, 512 MB allocated, 30 s timeout, ZIP packages, zero layers, X-Ray active and SnapStart off. The configured database pooler hostname also indicates eu-west-1. Reported ZIP sizes were 77,616,205 B main and 49,689,069 B user. Maximum reported memory was 166 and 145 MB respectively.

Initialization dominates cold latency. It includes runtime setup as well as application imports. CloudWatch and the 35 X-Ray traces examined per function did not separate imports, connection establishment, SQL and outbound services. No defensible per-phase numbers or attribution of a particular six-second browser request are available. Both backends use NullPool in Lambda (src/infrastructure/db/postgres/session.py). That makes connection setup worth measuring, but does not establish its cost.

### Recommended order for a separately authorized experiment

1. Add sampled phase timings and request ID correlation first. Time import/bootstrap, pool checkout, physical connect, SQL, external HTTP/SDK calls and Gateway integration latency separately. Low effort and logging cost, diagnostic only. Avoid logging payloads, URLs with tokens or SQL values.
2. Benchmark 512, 1024 and 1536 MB in isolation. High potential for startup improvement and low engineering effort. Compare cold p95 and billed cost per request. [AWS memory and CPU allocation](https://docs.aws.amazon.com/lambda/latest/dg/configuration-memory.html)
3. Inspect ZIP contents, remove verified unused dependencies and defer route-specific heavy imports. Medium effort, potentially high impact on both functions. Measure first use of deferred routes. [AWS initialization guidance](https://docs.aws.amazon.com/lambda/latest/dg/lambda-runtime-environment.html)
4. If cold latency persists, pilot SnapStart on an isolated version and test credential refresh and connection handling after restore. Compare costs before considering paid provisioned concurrency. [AWS SnapStart](https://docs.aws.amazon.com/lambda/latest/dg/snapstart.html)
5. Optimize connections, SQL or external calls only where traces show time spent. Validate async loop lifetime and connection limits before experimenting with pooling. Impact and cost unknown.

## Video badge plan only

VideoDurationBadge.tsx creates a temporary video element with preload set to metadata when a badge intersects the viewport. A range download can begin before any play action. The component then releases the element. work_video.py already reads duration using PyAV during upload validation.

Propose a nullable positive integer works.duration_ms. Capture validated duration for the final playable version during processing and update it when that version changes. Expose it on feed, profile, search, exhibition, submission and leaderboard responses. Render MM:SS with the existing round-up rule. Use actual playback state for the remaining time. Hide an unknown badge until playback instead of probing the media. Backfill legacy videos only with separate approval, in resumable batches guarded by media version. Verify zero badge-only video requests before playback or hover, accurate rounding and legacy/null behavior. No schema or player changes in this branch.

## Verification and manual review

Frontend build passed, 126 Node and 565 Vitest tests passed. Existing Vite warning about a chunk over 500 kB remains. Backend 290 passed, two opt-in integration tests skipped. Mypy passed for 125 files.

- Compare both themes at phone, tablet and desktop widths, including 768/769 px. Check texture, banding and that only one WebP loads.
- Open Profile and direct Saved links with Network visible. Check first tab only, retry, empty tabs, counts, swipe, browser Back, resize, long lists and returning from artwork details in English and Arabic.
- Check currentSrc, sizes and transferred bytes on leaderboard, gallery, banners and both submission views. Compare watermarks and fallbacks for missing variants. Test owner, reviewer and visitor access.
- Inspect dist/_headers and verify real headers on a future approved preview. Only fingerprinted files should have one year immutable caching.
