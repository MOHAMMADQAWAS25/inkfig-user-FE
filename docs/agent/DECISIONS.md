# Frontend decisions

2026-12-20 - [INKFIG-API-RESTORE-1220](../collaboration/tasks/INKFIG-API-RESTORE-1220.md). Wrangler checks compiled assets rather than trusting deployment environment variables.

2026-12-20 - [INKFIG-ADMIN-NAV-1220](../collaboration/tasks/INKFIG-ADMIN-NAV-1220.md). Use the same permitted landing page on desktop, mobile and retired deep links.

2026-12-20 - [INKFIG-ROLE-DELETE-1220](../collaboration/tasks/INKFIG-ROLE-DELETE-1220.md). Serialize with assignment and grant changes. Reject stale counts, retain active sessions and signal access.changed after commit.

2026-12-19 - [INKFIG-UNLIMITED-ENTRIES-1219](../collaboration/tasks/INKFIG-UNLIMITED-ENTRIES-1219.md). Remove count checks at preflight, listing, draft creation and publication. Retain the event lock and all participation safeguards.

2026-12-19 - [INKFIG-PARTICIPATION-OTP-1219](../collaboration/tasks/INKFIG-PARTICIPATION-OTP-1219.md). Check eligibility before access to verification, sending or confirming. Use the identity SES gateway with a separate per-student quota across exhibitions. Code delivery does not alter account verification.

2026-12-19 - [INKFIG-EXHIBITION-COLLEGES-1219](../collaboration/tasks/INKFIG-EXHIBITION-COLLEGES-1219.md). Keep admission separate from visibility and voting. A missing PUT field preserves existing restrictions for older clients. Explicit null reopens admission across colleges.

2026-12-19 - [INKFIG-COLLEGE-1219](../collaboration/tasks/INKFIG-COLLEGE-1219.md). Use 13 stable slugs across locales. Assign information-technology once to existing accounts and remove the database default immediately. Pending signup retries preserve the stored value.

2026-12-19 - [INKFIG-FEED-1219](../collaboration/tasks/INKFIG-FEED-1219.md). Keep 13/4/3 and stable cursor snapshots. Blend available signals using stored vectors. Limit passive points to 20% of total input when explicit signals exist. Seeing a card never adds preference points.

2026-12-19 - [INKFIG-TOUR-1219](../collaboration/tasks/INKFIG-TOUR-1219.md). Keep Three.js off the main entry. Use six-work rooms and opt-in low power rendering. Return to the regular gallery if WebGL fails.

2026-12-18 - [INKFIG-AUDIT-1218](../collaboration/tasks/INKFIG-AUDIT-1218.md). Keep private submission lineage, neutral recovery replies and grouped autocomplete. Retain the one-user policy. No new provider calls.

2026-12-18 - [INKFIG-SHARED-1218](../collaboration/tasks/INKFIG-SHARED-1218.md). Recognized bilingual art terms and tag words or an exact public artist name qualify after safety checks. Unknown phrases can be searched privately. This conservative vocabulary may omit legitimate phrases or admit ambiguous names. Score weights are 35% typed match, 25% popularity, 15% personal relevance, 10% trend, 10% result engagement and 5% eligible result volume.

2026-12-18 - [INKFIG-RECOVERY-1218](../collaboration/tasks/INKFIG-RECOVERY-1218.md). The owner requested combined errors to avoid suggesting successful delivery. A single error groups multiple causes. Comparing success and error across endpoints still permits account enumeration. Revert to uniform responses for stronger privacy.

2026-12-18 - [INKFIG-VERIFY-1218](../collaboration/tasks/INKFIG-VERIFY-1218.md). Keep password checks first. Use neutral wording for unknown addresses. Never store a password, code or reset token in navigation state. Only pending registrations receive verification codes and only verified accounts receive reset codes.

2026-12-17 - [INKFIG-ACCESS-1217](../collaboration/tasks/INKFIG-ACCESS-1217.md). Never infer owner edit or delete from works.upload on the API. Require an explicit upload grant even for system.manage. Keep the existing distinction between regular and exhibition staff grants.

2026-12-17 - [INKFIG-REJECTION-1217](../collaboration/tasks/INKFIG-REJECTION-1217.md). Keep the decision per attempt. Check the stored choice for reuse and replacement, including final publication. Replayed decisions cannot flip the choice.

2026-12-16 - [INKFIG-GUEST-106](../collaboration/tasks/INKFIG-GUEST-106.md). Use the existing public gallery for anonymous profiles. Signed-in users retain permission checks. Never replay an attempted guest action.

2026-12-15 - [INKFIG-RESTRICTIONS-070](../collaboration/tasks/INKFIG-RESTRICTIONS-070.md). The user SAM stack runs the restriction expiry Lambda every minute using EventBridge Scheduler. Each pass handles up to 100 due events and 10 account email retries. Database deadlines govern restricted actions. Sign-in can restore a due admin suspension. Delivery can follow the deadline. Keep a single schedule and no timer in the main API or browser.

2026-12-16 - [INKFIG-UPLOAD-POLLING-095](../collaboration/tasks/INKFIG-UPLOAD-POLLING-095.md). One upload per existing provider. Wait 2 seconds between publication checks for the first 30 seconds, 5 seconds until one minute, then 10 seconds. Stop on completion, review, error, abort or timeout.

2026-12-15 - [INKFIG-WEB-FEEDBACK-056](../collaboration/tasks/INKFIG-WEB-FEEDBACK-056.md). Success lasts two seconds and action errors six. Keep interactive upload recovery controls and validation messages available until handled.

2026-12-15 - [INKFIG-PROFILE-TOTALS-055](../collaboration/tasks/INKFIG-PROFILE-TOTALS-055.md). Count visible works in the existing profile query to avoid loading all three galleries or counting just the first page.

2026-12-15 - [INKFIG-ACTIVE-UPLOAD-CATEGORIES-047](../collaboration/tasks/INKFIG-ACTIVE-UPLOAD-CATEGORIES-047.md). Filter restored IDs against active types before rendering or submitting, preserving their order. Keep historical artwork metadata intact.

2026-12-15 - [INKFIG-STAFF-ARTWORK-EDITS-048](../collaboration/tasks/INKFIG-STAFF-ARTWORK-EDITS-048.md). Use existing submission and history membership to classify legacy exhibition entries independently of public badges. Keep owner checks and removal privileges separate.

2026-12-15 - [INKFIG-ACCOUNT-RESTRICTIONS-031](../collaboration/tasks/INKFIG-ACCOUNT-RESTRICTIONS-031.md). The global submission block only stops new entries and retries. It does not hide existing entries or affect votes. Keep the single-event block separate and retain its visibility and voting behavior.

2026-12-15 — Reuse Settings validation and persistence. The server checks the active actor and grant from PostgreSQL, holds shared role locks and applies the existing account hierarchy before either operation.

2026-12-14 — Keep report filing separate from report management. The system.manage override excludes reports.create. Deny old admin tokens and recheck the live role grant for promotions.

2026-12-14 — Reuse the decision log with a participant filter. Keep mine and manager scopes compatible. Participant history excludes reviewer identities.

2026-12-14 (046) Independent private R2 objects keep rejection history readable and isolate cleanup. Retained bytes reuse analysis and reopen any exhibition content flag. Replacements use normal screening.

2026-12-14 [R2 transfer](../collaboration/tasks/INKFIG-R2-CUTOVER-043.md) - Preserve mixed legacy storage by default. Enable the R2 setting only after verified copy and before public R2 retirement.
Updated: 2026-11-15. Read current source before relying on historical UI descriptions.

- React19 + strict TS + Vite + React Router + Lucide + existing TanStack Query.
  Shared CSS/components; no unapproved UI/state framework. [Architecture](../ARCHITECTURE.md).
- InkFig olive/leaf/cream/fig tokens in styles.css supersede original orange/Shadow prose.
  Light/dark and English default/Arabic RTL retained; no invented dashboards.
- AuthContext/session helpers own frontend identity; requestJson uses credentials:include,
  coalesces refresh/retries and leaves JWT credentials in HttpOnly cookies.
- API clients separate user/main services; backend is final authority.
  [HTTP helper](../../src/api/httpClient.ts), [router](../../src/app/AppRouter.tsx).
- Ordinary home uses proportional masonry cards and bounded virtualization. Detail page's
  optional featured block, measured masonry and expanded column count are distinct.
- Owner-approved2026-11-24 consistent frames supersede image-dependent/wide stacking
  from2026-11-10, while preserving its masonry/zoom-responsive recommendations.
  Latest owner rollback restores dd31376 sizing: portrait height fit, landscapes/
  squares shrink-only contain, decorative gap blur; no forced side-gap enlargement.
  Transparent Back overlays the image corner without reserving a row. Retain
  scroll chaining and phone pixel locking. [Current design](../artwork-discovery-layout.md).
- Owner2026-11-25 supersedes uniform wide-card height: measure wide image/details,
  keep two columns, bound height420–680px and viewport; long metadata scrolls.
  Portrait/default heights unchanged. Phone wide-media height follows width/aspect,
  not toolbar height. Header control sizes/gutters follow the home design.
- Owner2026-11-25 permits proportional width enlargement only when unchanged baseline
  fitting leaves >2px aggregate gaps on BOTH axes (four sides). Derive eligibility
  from baseline on every resize, not current enlarged output; others retain sizing.
- Artwork headers reuse home profile-menu classes/SmoothDetails/preferences/logout;
  outside gestures dismiss without activating the artwork. Date uses existing
  localized relativeTime beside management buttons; full timestamp stays in title.
  Hide whitespace/empty description sections. Report/edit/delete retain permission guards.
- Expanded images use a screen-fitting native popup without a toolbar/size toggle.
  Same-URL history makes Back dismiss it first; close/outside/Escape animate and
  preserve focus/parent. Compact exhibition tags remain per-event links.
- Related ranking comes from main backend, not client popularity/category sorting.
  No new Voyage request when opening a work; do not add N+1 card calls.
- New work minimum200px wide AND300px tall, including boundary; client preflight plus
  authoritative publish check. [Validator](../../src/features/works/workImageDimensions.ts).
- @ account suggestions require selection to filter works to that user. Separate Find users
  panel searches names without @. Existing live searches debounce500ms.
- Profile Posts/Saved/Likes and public follow/counters are implemented, not placeholders.
- Exhibitions include separate submission/review records, popup rating and read-only
  leaderboard. Vote eligibility is backend-owned; gallery-only controls are presentation.
- Notifications are persistent inbox + WebSocket signals; toasts do not mark read.
  Notifications route still a placeholder; panel is the actual implemented surface.
- Sidebar sliders portal to body, isolating their dim/blur backdrop from page button
  hover rules. Exhibition popup history uses React Router state, not patched native
  history/listeners; preserve gallery DOM/cache and viewer/exhibition scope.
- SEO build provides four localized discovery URLs and brand schema, not full SSR or
  guaranteed ranking. About InkFig disclosure removed at owner request, metadata retained.
  [Indexing](../search-indexing.md); Search Console diagnosis remains pending.
- Personal preference ranking, automatic tags and predefined tag taxonomy are proposals,
  not shipped algorithms. Do not document them as implemented.
- 2026-11-15 workflow: independent clones/direct-main/published handoffs and bounded
  current files supersede whole historical-log rereads. Existing log remains append-only.

2026-12-16 - [INKFIG-VERIFY-099](../collaboration/tasks/INKFIG-VERIFY-099.md). Manual verification is an exception for independently confirmed email ownership. The current users.verify grant and system_administrator role are both required. Signup codes remain the default.

2026-12-18 · [INKFIG-ERASURE-1218](../collaboration/tasks/INKFIG-ERASURE-1218.md) Reserve moderation wording for actual moderation. Missing submission media can also mean end-of-event cleanup.

2026-12-18 · [INKFIG-SHORT-SEARCH-1218](../collaboration/tasks/INKFIG-SHORT-SEARCH-1218.md) Use the backend’s short-query support without changing the 200 ms autocomplete delay or three-character history minimum. User Management keeps its 500 ms debounce.

2026-12-19 · [INKFIG-ACCOUNT-TYPE-1219](../collaboration/tasks/INKFIG-ACCOUNT-TYPE-1219.md) Derive account type from the existing primary address to avoid drift and classify current accounts without rewriting records. Teacher is a domain label, not a verified job title.

2026-12-19 - [INKFIG-BIDI-1219](../collaboration/tasks/INKFIG-BIDI-1219.md) Use dir="auto" on user-text leaves, unicode-bidi: plaintext for paragraphs, and bdi/FSI-PDI inside translated messages. Keep layout containers in interface direction and stored strings unchanged.

2026-12-20 - [INKFIG-ARTWORK-SIZE-1220](../collaboration/tasks/INKFIG-ARTWORK-SIZE-1220.md) Resize before upload to avoid transmitting the oversized source. Enforce the pixel limit independently on the server.
