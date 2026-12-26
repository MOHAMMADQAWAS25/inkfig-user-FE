# Project state - inkfig-user-FE

2026-12-26 - [INKFIG-EXPAND-1226](../collaboration/tasks/INKFIG-EXPAND-1226.md). Full-screen images retain the loaded preview until decode. Verified slow downloads and retry on production.

2026-12-22 - [INKFIG-MPO-1222](../collaboration/tasks/INKFIG-MPO-1222.md). Multi-picture JPEG uploads now extract the main still before upload. Live motion is separate.

2026-12-22 - [INKFIG-HEIC-1222](../collaboration/tasks/INKFIG-HEIC-1222.md). HEIC/HEIF uploads use a local fallback decoder on demand. The server still receives supported image formats.

2026-12-21 - [INKFIG-SIGNUP-1221](../collaboration/tasks/INKFIG-SIGNUP-1221.md). Live signup field errors follow the selected language and expose invalid fields to assistive technology. Catalog migration 070 verified.

2026-12-20 - [INKFIG-API-RESTORE-1220](../collaboration/tasks/INKFIG-API-RESTORE-1220.md). Public API connectivity restored. Check production origins in generated JavaScript before upload.

2026-12-20 - [INKFIG-ADMIN-NAV-1220](../collaboration/tasks/INKFIG-ADMIN-NAV-1220.md). The web administration menu now lists only active sections.

2026-12-20 - [INKFIG-ROLE-DELETE-1220](../collaboration/tasks/INKFIG-ROLE-DELETE-1220.md). System Administrator may delete generated custom roles, automatically returning affected accounts to User.

2026-12-20 - [INKFIG-PAGE-RECOVERY-1220](../collaboration/tasks/INKFIG-PAGE-RECOVERY-1220.md). Recover missing route scripts once per tab in five minutes and offer bilingual fallback navigation.

2026-12-20 - [INKFIG-CARD-MENU-1220](../collaboration/tasks/INKFIG-CARD-MENU-1220.md). Keep Not interested in work details only.

2026-12-20 - [INKFIG-VIEWER-LOCK-1220](../collaboration/tasks/INKFIG-VIEWER-LOCK-1220.md). Make Viewer read-only in Roles and Permissions.

2026-12-20 - [INKFIG-ROLE-SYNC-1220](../collaboration/tasks/INKFIG-ROLE-SYNC-1220.md). Refresh active sessions and honor current permissions in navigation and moderation.

2026-12-20 - [INKFIG-ROLE-UNLOCK-1220](../collaboration/tasks/INKFIG-ROLE-UNLOCK-1220.md). Unlock all role switches and display permission dependencies.

2026-12-19 - [INKFIG-ROLE-EDITOR-1219](../collaboration/tasks/INKFIG-ROLE-EDITOR-1219.md). Add bilingual role management and live permission refresh.

2026-12-19 - [INKFIG-PROFILE-GRID-1219](../collaboration/tasks/INKFIG-PROFILE-GRID-1219.md). Profile cards fill the shortest column in newest-first order across screen sizes.

2026-12-19 - [INKFIG-SINGLE-HALL-1219](../collaboration/tasks/INKFIG-SINGLE-HALL-1219.md). Each exhibition tour now spans all public works in a single hall with nearby previews.

2026-12-19 - [INKFIG-LIMIT-COPY-1219](../collaboration/tasks/INKFIG-LIMIT-COPY-1219.md). Corrected the video duration and suggestion length errors in both locales. Existing limits are unchanged.

2026-12-19 - [INKFIG-UNLIMITED-ENTRIES-1219](../collaboration/tasks/INKFIG-UNLIMITED-ENTRIES-1219.md). Eligible students may submit any number of works to an exhibition while submissions are open.

2026-12-19 - [INKFIG-PARTICIPATION-OTP-1219](../collaboration/tasks/INKFIG-PARTICIPATION-OTP-1219.md). Eligible students confirm access to their primary university email once per exhibition before uploading or resubmitting.

2026-12-19 - [INKFIG-EXHIBITION-COLLEGES-1219](../collaboration/tasks/INKFIG-EXHIBITION-COLLEGES-1219.md). Exhibitions accept uploads from all eligible students by default. Admins can restrict submissions to one or more of the 13 colleges.

2026-12-19 - [INKFIG-COLLEGE-1219](../collaboration/tasks/INKFIG-COLLEGE-1219.md). College is required at signup. Existing profiles start in Information Technology. Administrators can correct it within their existing target scope.

2026-12-19 - [INKFIG-FEED-1219](../collaboration/tasks/INKFIG-FEED-1219.md). Personalized home and type feeds combine visual neighbours, weighted tags, freshness, artist affinity, history and explicit dismissals. The identity backend is unchanged.

2026-12-19 - [INKFIG-TOUR-1219](../collaboration/tasks/INKFIG-TOUR-1219.md). Public exhibition cards and toolbar open the separate Three.js tour. Verify hardware on a physical headset before claiming compatibility.

2026-12-18 - [INKFIG-AUDIT-1218](../collaboration/tasks/INKFIG-AUDIT-1218.md). Show neutral recovery guidance and delivery choice before lookup. Reuse the address switcher, show withdrawn and expired history in both languages, coalesce mobile profile layout writes and split routes. The build shares localized noindex rules and enforces the Cloudflare header limit.

2026-12-18 - [INKFIG-SHARED-1218](../collaboration/tasks/INKFIG-SHARED-1218.md). Shared autocomplete now uses eligible public tags, curated aliases and phrases learned from successful authenticated general searches. Work titles are excluded. Personal history remains separate.

2026-12-18 - [INKFIG-CODE-BUTTON-1218](../collaboration/tasks/INKFIG-CODE-BUTTON-1218.md). Verify Email now offers a full-width outlined existing-code button. It validates the email locally and opens code entry without sending a new code.

2026-12-18 - [INKFIG-RECOVERY-1218](../collaboration/tasks/INKFIG-RECOVERY-1218.md). Forgot Password and Verify Email now return to an editable email field with combined guidance if the requested code is unavailable. This supersedes the previous neutral request behavior.

2026-12-18 - [INKFIG-VERIFY-1218](../collaboration/tasks/INKFIG-VERIFY-1218.md). Standalone email verification is available from sign in and password reset. Existing signup still enters the code step directly.

2026-12-17 - [INKFIG-ACCESS-1217](../collaboration/tasks/INKFIG-ACCESS-1217.md). Integrate rejection choice with migrations 058–060. Admin upload removed. Ownership and staff edit rights remain separate. Account and mention search now start at one character.

2026-12-17 - [INKFIG-REJECTION-1217](../collaboration/tasks/INKFIG-REJECTION-1217.md). The feature branch adds a mandatory Yes/No choice to exhibition rejection. Release pending. Apply main migration 059 before either API and release web last.

2026-12-17 - [INKFIG-SEARCH-111](../collaboration/tasks/INKFIG-SEARCH-111.md). Home and artwork details share bilingual autocomplete after two characters. The @ picker and selected artist, category or group remain separate from semantic search. Reachable via keyboard and touch.

2026-12-17 - [INKFIG-SAVER-110](../collaboration/tasks/INKFIG-SAVER-110.md). Data Saver defaults to Off. Only Automatic responds to network signals. Earlier manual choices persist.

2026-12-17 - [INKFIG-SAVER-109](../collaboration/tasks/INKFIG-SAVER-109.md). The frontend announces automatic Data Saver activation via a five-second local notice. No new requests or media policy changes.

2026-12-17 - [INKFIG-MEDIA-108](../collaboration/tasks/INKFIG-MEDIA-108.md). Responsive detail media, Data Saver, exclusive video hover, same-tab upload recovery and queue status are live. No storage, limit or API changes.

2026-12-16 - [INKFIG-STAFF-107](../collaboration/tasks/INKFIG-STAFF-107.md). Admin menus hide new exhibition blocks for staff targets. Existing restrictions remain reversible.

2026-12-16 - [INKFIG-GUEST-106](../collaboration/tasks/INKFIG-GUEST-106.md). Guest artist profiles and action-specific sign-in prompts are live. Public @ search remains enabled.

2026-12-16 - [INKFIG-OWNER-105](../collaboration/tasks/INKFIG-OWNER-105.md). My Submissions now permits owner metadata edits on pending exhibition uploads only using pending_submission_id. Decision locking is server-side. Existing staff privileges are unchanged.

2026-12-16 - [INKFIG-REPORTS-104](../collaboration/tasks/INKFIG-REPORTS-104.md). The protected Review Content counter response includes all three status totals. The sidebar uses pending only.

2026-12-16 - [INKFIG-REPORTS-103](../collaboration/tasks/INKFIG-REPORTS-103.md). Review Content uses Pending, Approved and Rejected tabs with status-specific paging.

2026-12-16 - [INKFIG-REPORTS-102](../collaboration/tasks/INKFIG-REPORTS-102.md). History badges, including dismissals, share a centered column and stack for multiple decisions.

2026-12-16 - [INKFIG-REPORTS-101](../collaboration/tasks/INKFIG-REPORTS-101.md). History rows and details use exact outcomes with a single action filter. Compact report panels reserve a separate line for badges.

2026-12-16 - [INKFIG-REPORTS-100](../collaboration/tasks/INKFIG-REPORTS-100.md). User migration 034 replaces Reviewed with pending queues and action history. Reports share live totals. Exhibition removal uses its own permission and workflow. No reporter outcome notices.

2026-12-16 - [INKFIG-BANNER-097](../collaboration/tasks/INKFIG-BANNER-097.md). The homepage reserves banner height by viewport so featured exhibitions and slide changes keep the feed in place.

2026-12-16 - [INKFIG-UPLOAD-POLLING-095](../collaboration/tasks/INKFIG-UPLOAD-POLLING-095.md). Upload status checks now use 2, 5 and 10 second delays for photos and videos.

2026-12-16 - [INKFIG-RESTRICTIONS-094](../collaboration/tasks/INKFIG-RESTRICTIONS-094.md). Update open controls after restriction changes.

2026-12-16 - [INKFIG-SESSION-093](../collaboration/tasks/INKFIG-SESSION-093.md). Clear revoked sessions across tabs.

2026-12-16 - [INKFIG-WATERMARK-092](../collaboration/tasks/INKFIG-WATERMARK-092.md). Visible public cards and open artwork details share a bounded status check for each exact work and exhibition. Private review screens and ready media do not use it.

2026-12-16 - [INKFIG-HOME-OTHER-091](../collaboration/tasks/INKFIG-HOME-OTHER-091.md). Home shows Other once. Existing group filters and visibility checks are unchanged.

2026-12-16 - [INKFIG-FEED-CATEGORIES-090](../collaboration/tasks/INKFIG-FEED-CATEGORIES-090.md). Live home filters use the populated public catalog. Search, pagination and personalization do not narrow the filters. Upload and administration retain the full catalog.

2026-12-16 - [INKFIG-ROLE-089](../collaboration/tasks/INKFIG-ROLE-089.md). Existing Viewer accounts can be identified and reassigned. Both administrator roles are prevented from assigning Viewer.

2026-12-16 - [INKFIG-RESPONSIVE-088](../collaboration/tasks/INKFIG-RESPONSIVE-088.md). Web c61ac2f on main and Cloudflare. Phone, landscape, RTL, tablet and review layouts updated. Includes 087. No API or database changes.

2026-12-16 - [INKFIG-EXHIBITION-LENS-087](../collaboration/tasks/INKFIG-EXHIBITION-LENS-087.md). Directly released 91c6fb2 (main backend) and a64a24b (web) on feat/exhibition-lens-087. SerpApiWebDetection is enabled for new exhibition photos. GoogleWebDetection remains off. No backfill. Keep both settings consistent on EC2 and Lambda.

2026-12-16 - [INKFIG-SEARCH-085](../collaboration/tasks/INKFIG-SEARCH-085.md). Home keeps the carousel mounted for all search states. Only submitting a search or selecting a filter moves the page to results.

2026-12-16 - [INKFIG-BANNER-084](../collaboration/tasks/INKFIG-BANNER-084.md). Home now links to the top three public photos and presents exhibitions as tickets. Signed URL refresh preserves placement for ties. New like rankings take precedence.

2026-12-15 - [INKFIG-CATEGORY-079](../collaboration/tasks/INKFIG-CATEGORY-079.md). Applied main 055. Group filters cover both categories. Active and archived members prevent deletion. The main API and web client are live.

2026-12-15 - [INKFIG-GALLERY-073](../collaboration/tasks/INKFIG-GALLERY-073.md). The homepage retains frame positions during refresh, updates signed artwork URLs before expiry and hides removed work. Eligibility requests require exhibitions.participate and an active registration window. Only a visible countdown needs one-second updates.

2026-12-15 - [INKFIG-RESTRICTIONS-070](../collaboration/tasks/INKFIG-RESTRICTIONS-070.md). Shared DB requires user 032 and main 053. Restriction dialogs now share duration choices and bilingual notices. Closed board ranks survive redaction.

2026-12-15 - [INKFIG-GLOBAL-BLOCK-MENU-069](../collaboration/tasks/INKFIG-GLOBAL-BLOCK-MENU-069.md). The all-exhibitions action reads the selected participant’s global restriction when an authorized reviewer opens the row menu.

2026-12-15 - [INKFIG-PARTICIPANT-MENU-068](../collaboration/tasks/INKFIG-PARTICIPANT-MENU-068.md). Reviewer actions reflect the current event block separately from global participation restrictions.

2026-12-15 - [INKFIG-REJECTION-MEDIA-067](../collaboration/tasks/INKFIG-REJECTION-MEDIA-067.md). Flagged exhibition rejection can permanently remove private files. Keep the history and require a replacement file for a new attempt.

Updated: 2026-11-27. Evidence: synchronized mainc910a7e and immediate navigation labels.
Start with [instructions](../../AGENTS.md) and [active handoff](../collaboration/tasks/INKFIG-NAV-TOOLTIPS-009.md).

## Latest operational checkpoint

2026-12-15 - [INKFIG-ASYNC-MEDIA-SES-061](../collaboration/tasks/INKFIG-ASYNC-MEDIA-SES-061.md). The browser now requests background publication for photos and videos and follows the job while navigating.

2026-12-15 - [INKFIG-WEB-FEEDBACK-056](../collaboration/tasks/INKFIG-WEB-FEEDBACK-056.md). Web actions share timed feedback. Loading failures offer a localized retry and form validation stays in context.

2026-12-15 - [INKFIG-PROFILE-TOTALS-055](../collaboration/tasks/INKFIG-PROFILE-TOTALS-055.md). The user API returns visible Posts, Saved and Likes totals to the owner on the existing profile request. No migration required.

2026-12-15 - [INKFIG-ACTIVE-UPLOAD-CATEGORIES-047](../collaboration/tasks/INKFIG-ACTIVE-UPLOAD-CATEGORIES-047.md). Activate main migration 047 for Admin and System Administrator category removal. The web client handles retired categories on retry.

2026-12-15 - [INKFIG-STAFF-ARTWORK-EDITS-048](../collaboration/tasks/INKFIG-STAFF-ARTWORK-EDITS-048.md). Main migration 048 grants two metadata permissions. Refresh existing sessions to expose the staff edit controls.

2026-12-15 - [INKFIG-ACCOUNT-RESTRICTIONS-031](../collaboration/tasks/INKFIG-ACCOUNT-RESTRICTIONS-031.md). Independent publishing and submission restrictions. Apply user migration 031 before releasing either backend, then release web.

2026-12-15 — INKFIG-ADMIN-PROFILE-EDIT-030. Managed profile editing for administrators. Newly granted permissions appear after a fresh sign-in.

2026-12-14 — INKFIG-ADMIN-REPORT-ACCESS-029. Administrator roles can manage reports but cannot file them. See the task handoff for migration and verification.

2026-12-14 — INKFIG-PARTICIPANT-HISTORY-047. My Submissions separates active entries from participant decisions. Deploy main API before web. No database changes.

2026-12-14 [Exhibition resubmission](../collaboration/tasks/INKFIG-EXHIBITION-RESUBMIT-046.md) requires main migration 046 before API and web. Rejections retain their original media and decision.

2026-12-14 [Exhibition edits](../collaboration/tasks/INKFIG-EXHIBITION-EDIT-044.md) live. Migration 044 enables own metadata edits for supervisor, admin and system_administrator. Existing R2 settings unchanged.

2026-12-14 [Participate eligibility](../collaboration/tasks/INKFIG-PARTICIPATE-1214.md) live from 985afe7. The R2 legacy access notice below remains current.

2026-12-14 [R2 activation](../collaboration/tasks/INKFIG-R2-CUTOVER-043.md) supersedes preparation below. Both stacks live on R2 with schema 043. Legacy public copies remain accessible pending approval. Writes resumed. Use R2-compatible rollback only.

2026-12-14 [R2 transfer](../collaboration/tasks/INKFIG-R2-CUTOVER-043.md) - Branch storage/r2-cutover-1214 prepared only. Use the operator guide in inkfig-main-system/docs/PRIVATE_MEDIA.md. No production changes.

2026-12-14 [Stored video duration](../collaboration/tasks/INKFIG-VIDEO-DURATION-029.md) on perf/video-duration-1214. Reviewed locally and pushed for approval. Main backend migration 040 required before release. Duration backfill manual. No merge or deployment.

2026-12-14 direct release of b1cbd58 from perf/feed-lambda-1214. Cloudflare Worker and static assets released directly from the PC. Cloudflare version 89501b25-edc2-4d05-a629-441a0f7178d6 replaces 6ef41610-25aa-40ca-b0cf-aeca149965d4 after both backend health checks passed. npm run build and wrangler deploy. Vite warned about large chunks. Live page checks follow the release.

2026-12-14: [Profile LCP, exhibition CLS and protected thumbnails](../collaboration/tasks/INKFIG-FEED-LAMBDA-022.md) on perf/feed-lambda-1214. Web 37a2a8c, main c07ef06. Verified locally and pushed. No merge or deployment.

2026-12-14: [Home feed and Lambda startup](../collaboration/tasks/INKFIG-FEED-LAMBDA-022.md) on perf/feed-lambda-1214 for review only. Keep EC2_MIGRATION.md in inkfig-main-system current when operational requirements change. No deployment or migration.

2026-12-14: [Website performance](../collaboration/tasks/INKFIG-WEB-PERF-020.md) on perf/inkfig-web-media-1214 for review only. No deployment or migration.

2026-12-14: [Exhibition popup removal](../collaboration/tasks/INKFIG-EXHIBITION-HISTORY-001.md) live in febc472. Authorized reviewers can remove currently approved entries from gallery, leaderboard and review details.

2026-12-14: [Exhibition review history](../collaboration/tasks/INKFIG-EXHIBITION-HISTORY-001.md) live. Main f1f0cd6 and web 9625fb0, migrations 038 and 039. Decisions are final. Only an approved work can be removed.

2026-12-14: [Review row alignment](../collaboration/tasks/INKFIG-EXHIBITION-REVIEW-ROWS-001.md) live through fde9503. Fixed sections group the visible actions with 8px spacing. Row warnings measure 38px and details warnings remain 44px.

2026-12-14: [Duplicate badge in review details](../collaboration/tasks/INKFIG-EXHIBITION-DUPLICATE-001.md) live in web 2fcf49a. Closing a matched artwork returns to the view that opened it.

2026-12-13: [Review duplicate warning](../collaboration/tasks/INKFIG-EXHIBITION-DUPLICATE-001.md) live on Cloudflare a9d9da2. The strongest earlier exhibition match at 80% or above is advisory and private to reviewers.

2026-12-13: [Browser image conversion](../collaboration/tasks/INKFIG-BROWSER-IMAGE-CONVERSION-001.md) implemented locally for artwork, profile, banner and watermark uploads.

2026-12-13: [Avatar unification rollback](../collaboration/tasks/INKFIG-SHARED-AVATARS-001.md) restores the pre-avatar frontend behavior at owner request.

2026-12-09: [background photo upload recovery](../collaboration/tasks/INKFIG-BACKGROUND-PHOTO-UPLOAD-001.md) is locally verified and awaiting coordinated release.

2026-12-09: [Exhibition upload-only and public visibility release](../collaboration/tasks/INKFIG-EXHIBITION-VISIBILITY-RELEASE-001.md) verified live. Main migrations 029 and 030 applied.

2026-12-09: [Web reliability release](../collaboration/tasks/INKFIG-WEB-RELIABILITY-RELEASE-001.md) is live. It includes request deduplication, photo recovery, render optimizations and the reload fix.

2026-12-08: [Live notification toasts](../collaboration/tasks/INKFIG-LIVE-TOASTS-001.md) use the existing socket and bounded recent-item requests.

2026-12-07: [Mobile leaderboard cards](../collaboration/tasks/INKFIG-MOBILE-LEADERBOARD-CARD-001.md) use a portrait thumbnail, stacked details and a visible vote count.

2026-12-07: [Admin directory profile pictures](../collaboration/tasks/INKFIG-ADMIN-AVATARS-001.md). Optional avatar URLs in the paginated management API. Deploy the identity API before the frontend.

2026-12-07: [Owner original downloads](../collaboration/tasks/INKFIG-ORIGINAL-DOWNLOAD-001.md). The owner’s Posts menu requests the stored source on demand. The API must be deployed before the menu is released.

2026-12-06: [iPhone artwork card layout](../collaboration/tasks/INKFIG-IPHONE-FEED-LAYOUT-20261206.md). CSS cleanup verified locally and accepted on physical iPhone 13. See the handoff for verification and publication.

2026-12-05: [Profile card proportions](../collaboration/tasks/INKFIG-PROFILE-CARD-PROPORTIONS-20261205.md) in b8faba8, verified live on desktop and mobile layouts.

2026-12-05: [Account push rollback](../collaboration/tasks/INKFIG-ACCOUNT-REVERT-20261205.md) supersedes the earlier gallery and exhibition preview releases in this repository. Implementation bbf196c.

2026-12-05: [Responsive gallery release](../collaboration/tasks/INKFIG-RESPONSIVE-20261205.md). Implementation 8f94719 is live. Public layout tested from 320 px to 3840 px.

2026-12-05: [Artwork thumbnail recovery](../collaboration/tasks/INKFIG-ARTWORK-RENDER-20261205.md) in 9eced4b. Desktop feed and mobile profile fallbacks verified locally.

2026-12-05: [Feed media readiness](../collaboration/tasks/INKFIG-FEED-MEDIA-20261205.md). Frontend feed scheduling and wallpaper on the public homepage. Implementation 2fb44f0, verified locally. Verify production delivery through the normal workflows.

Opened exhibition artwork has a translucent white InkFig logo overlay.
See [the watermark task](../collaboration/tasks/INKFIG-EXHIBITION-WATERMARK-011.md).

Phone artwork, profile and exhibition polish is tracked in
[INKFIG-PHONE-POLISH-010](../collaboration/tasks/INKFIG-PHONE-POLISH-010.md).

2026-11-30: [Production network fixes](../collaboration/tasks/INKFIG-NETWORK-HOTFIX-001.md) deployed from `5eb2cc0`. The browser diagnostic completed without failed requests. See the handoff for deployment and audit scope.


## Current objective and approved scope
Owner requests navigation labels immediately on hover. Preserve tooltip styling,
translations, keyboard focus, mobile navigation and existing artwork controls,
history/voting, related masonry and notification isolation from preceding tickets.
Status: implemented;564 checks/build and browser fixtures verified; deployment checked separately.
Task: [INKFIG-NAV-TOOLTIPS-009](../collaboration/tasks/INKFIG-NAV-TOOLTIPS-009.md).
Integration owner: user of this session; agent /root, instant-nav-2026-11-27.
Preserved completed My Submissions spacing/divider6808da2 and deployment checkpoint
6b7e2b4; integration owner a7mad.ishaq. [Handoff](../collaboration/tasks/INKFIG-SUBMISSION-SPACING-001.md).
Frontend-only; no migration/API/authorization/dependency changes.
One focused source commit/publication follows verification; exact hash and automatic
deployment outcome reported in handoff. No manual deployment/production mutations.
Default integration decision-maker: owner, until explicitly delegated.
No partner workstreams or checkout/session assignments have been approved.

## Implemented in current source (not a live certification)
- Public masonry home, semantic/account search, upload/profile/follows/likes/saved,
  auth/verification/reset/settings, notifications panel/toasts and admin users/reports.
- Exhibitions/current-upcoming-past, submissions/review/blocks/withdrawals,
  per-exhibition rating popup and paginated category-filtered leaderboard.
- Dedicated artwork route now integrates a measured detail block with related masonry.
  Desktop related columns can grow beyond six; default home geometry is separate.
- Mobile background-route recovery/swipes, stable media and theme/localization.
- e3f4d07/5dd4ec9 measured discovery/expanded recommendations retained. The owner
  now uses adaptive shorter wide-image frames and unchanged portrait heights,
  side-by-side desktop details, centered media and internal metadata scrolling.
- Image sizing restored exactly to dd31376: portrait height fit, landscape/square
  baseline contain; only baseline four-sided gaps now qualify for width enlargement.
  Baseline is recalculated on resize, avoiding oscillation; other images unchanged.
- Back is a transparent44px overlay inside the image corner in both directions;
  no background/border, including hover; no separate loaded-card row.
- Native image popup fits the complete image to screen, no toolbar/size toggle;
  animated close/outside/Escape/Back preserve parent and focus. Compact tags retained.
- Artwork search/profile header is visible in the dedicated page and exhibition popup.
- Profile opens the home-style animated identity/preferences/logout menu, with
  dismiss-only outside clicks and existing Escape support. Shared home hover styles.
- Empty descriptions disappear; localized relative time sits beside report/owner
  controls with full-date title. Edit/delete share report hover; Back has faint hover.
- Empty-description divider has16px breathing room; popup uses one decorative
  theme-colored rule instead of restoring the omitted text/description section.
- Navigation rail/settings labels appear immediately on hover/focus, with no delay
  or fade. Other tooltips and existing phone navigation behavior are unchanged.
- Wide frame height uses image/metadata measurements with viewport bounds; phone
  wide-media height is width-based, preserving toolbar stability. Portraits unchanged.
- Header controls match home52px search/34px avatar desktop; shared20px page gutter
  aligns search, artwork and recommendations (responsive phone sizes/gutters retained).
- Artwork viewers use icon-only unframed accessible saves; card identities/counts
  keep their sizes but use regular weight. Exhibition previews have scoped same-URL
  history entries; Back closes/Forward restores without remounting their gallery.
- Notification/find-user panels portal to body, avoiding artwork hover inheritance;
  backdrop, focus/scroll locking and dismiss-only closing remain active.

## Git and preserved work
- Baseline mainc910a7e; independent fix/instant-navigation-labels.
- Clean frontend checkout at inspection; no pre-existing staged/unstaged/untracked files.
- Git authors evidence: MOHAMMADQAWAS25/mohammadqawas25, a7mad.ishaq, anasmazen;
  contributions do not establish exclusive ownership.
- Public GitHub issue queries returned no open issues on 2026-11-15.
  Other checkouts, private conversations and unpublished changes are not visible.
- Setup task issue URL unavailable: no authenticated issue-writing tool/gh here.
  Repository handoffs are publishable coordination, not locks.

## Verification / deployment distinction
- Current ticket:564 checks (125 Node/source +439 Vitest/40 files), strict TS/Vite/SEO
  build and whitespace passed. Native Edge actual-component/inert fixtures confirmed
  immediate opacity1/transition0s/delay0s on7 visible navigation labels in English/
  light and Arabic/dark;390px phone navigation/hidden rail-label behavior retained.
- Native original-viewer Back retained its parent popup, then parent Back retained
  gallery DOM. Phone120px height-only changes left frame/card dimensions unchanged.
- No live production mutations or physical Safari/iOS certification. Temporary
  browser/server closed; no helpers/screenshots/build output committed.
- Configured workflow: [.github/workflows/deploy.yml](../../.github/workflows/deploy.yml).
- No manual migrations, deployment, production writes or live browser tests authorized/run.
- Prior042a61d workflow45559637005 never started: GitHub account billing lock.
  New publication must check the workflow; do not bypass required CI or claim deployed.
- [skip ci] on setup commits avoids existing automatic production workflows.
- Setup commit dd424da0a051996ab538d9e19f3b28f6824c5a49 pushed successfully to origin/main.
  Final checkpoint/log commit follows it in Git history; no production deployment claimed.

## Applicable verification commands (not run for this docs-only setup)
npm test; npm run build. Local worker fallback: npm test -- --pool=threads --maxWorkers=2.
Do not run manual migrations/deployments or production fixtures without explicit approval.

## Partial / pending / known limits
- Arabic copy and count corrections are tracked in the [Arabic audit handoff](../collaboration/tasks/INKFIG-ARABIC-AUDIT-001.md). Account Management explains sign-in reactivation in both languages.
- Rendered audit findings 35–37 are tracked in the [follow-up handoff](../collaboration/tasks/INKFIG-ARABIC-RENDERED-002.md).
- Photos and videos publish through the same in-tab background upload queue. Eligible exhibition submissions return home and show the review confirmation on success. See [background photo uploads](../collaboration/tasks/INKFIG-BACKGROUND-PHOTO-UPLOAD-001.md).
- MOV files are accepted as local video sources and always converted before upload. See the [MOV handoff](../collaboration/tasks/INKFIG-MOV-UPLOAD-001.md) for verified codecs and limits.
- Local fix prepared for iPhone video editing without passive frame events. See the [video preparation handoff](../collaboration/tasks/INKFIG-IPHONE-VIDEO-PREP-001.md). Publication awaits owner approval.
- Search Console ranking diagnosis for brand Inkfig remains unresolved; metadata is not a ranking guarantee.
- /:language/notifications still renders FeaturePlaceholderPage; actual notification panel is implemented.
- Home scroll performance was investigated/rolled back in earlier work, not certified fixed by detail-layout changes.
- Current card/default-home geometry must be read from feedLayout.ts rather than old chat pixel estimates.
- Physical iOS/Safari verification is not established by prior synthetic fixture screenshots.
- Deployment versions, pending production migrations and live health are unverified.
- No authenticated Search Console access/browser bridge established in this session.
- Artwork tagging runs internally. The [personalized feed](../collaboration/tasks/INKFIG-PERSONALIZED-HOME-FEED-001.md) is live at 1e80e16 on Cloudflare Worker version 1fedc845-34ca-4a0e-8daa-3861361e917e.
- Expired/used email-code cleanup was deferred by owner until later; user service owns it.
- Physical-device and real PostgreSQL concurrency/plan certification are not implied by tests.

## Exact next actions
1. Fetch/integrate safely, publish the verified fit/lightbox ticket and inspect automatic CI.
2. Report exact hash, conflicts/push/merge/deployment separately; owner visual review next.
3. Retain independent checkouts, scoped handoffs and earlier unresolved limits.
4. Rollback by reverting the focused source commit while preserving feature-log history.

- The [WebSocket startup and exhibition tab refresh fix](../collaboration/tasks/INKFIG-WEBSOCKET-TAB-REFRESH-001.md) was deployed to Cloudflare and verified live on 2026-12-09. GitHub publication remains pending.

- Owner release default (2026-12-10): For requested InkFig changes, verify and deploy the affected components to production unless the owner requests local-only work.
- The [shared gallery search](../collaboration/tasks/INKFIG-SHARED-GALLERY-SEARCH-001.md) is live on Cloudflare.

2026-12-16 - [INKFIG-VERIFY-099](../collaboration/tasks/INKFIG-VERIFY-099.md). Account verification is available in System Administration. User migration 033 precedes the API and web release.

2026-12-18 · [INKFIG-ERASURE-1218](../collaboration/tasks/INKFIG-ERASURE-1218.md) Explain permanent loss of exhibition-only artwork, logo and banner, including approved submissions, in both locales. Show a neutral message for unavailable artwork.

2026-12-18 · [INKFIG-SHORT-SEARCH-1218](../collaboration/tasks/INKFIG-SHORT-SEARCH-1218.md) Artwork and User Management searches now accept one or two characters in addition to longer queries.

2026-12-19 · [INKFIG-ACCOUNT-TYPE-1219](../collaboration/tasks/INKFIG-ACCOUNT-TYPE-1219.md) Exhibition submissions and resubmissions require a verified student address and existing participation grants.

2026-12-19 - [INKFIG-BIDI-1219](../collaboration/tasks/INKFIG-BIDI-1219.md) Mixed-language rendering is audited across user-content surfaces. Text follows its own paragraph direction while the interface follows its locale. Verified with full tests, build and Chrome fixtures.

2026-12-20 - [INKFIG-ARTWORK-SIZE-1220](../collaboration/tasks/INKFIG-ARTWORK-SIZE-1220.md) Check image headers on file selection. Prepare oversized static images in a cancellable worker before preview and upload. Animate pending loaders unless reduced motion is requested.
