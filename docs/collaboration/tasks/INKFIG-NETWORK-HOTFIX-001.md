# Production network fixes

Completed 2026-11-30. The project owner requested a live browser Network audit and fixes. Source release: `5eb2cc0`.

## Implementation

The moderation Reports page uses the availability flags to skip preview requests for unavailable work and shows its historical report. Eligible moderators can still delete published work whose owner is inactive.

## Verification

- [passed] `npm test` (566 checks)
- [passed] `npm run build` with production API URLs
- [passed] Public Cloudflare HTML and release bundle verified (200).
- [passed] Production browser Network and console retest covering 28 visits. Two clean runs each recorded 19 successful WebSocket handshakes. The initial post-release pass showed intermittent missing CORS headers on four requests. The diagnostic pass observed valid CORS headers on all 45 targeted requests.
- [passed] CloudWatch showed no repeat of the original database pool saturation or event-loop exceptions after release.

## Deployment

Cloudflare Worker version `3943503c-e76b-41e0-95da-664e13f7f4c4` is live. Direct deployment followed GitHub Actions run 46486799483, which ended before executing job steps.

No migration required. The browser audit exercised read flows and sign-in. Active writes and sustained traffic were outside the audit. GitHub workflow execution remains a separate issue.
