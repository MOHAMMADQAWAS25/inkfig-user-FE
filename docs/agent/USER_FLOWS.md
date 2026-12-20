# Frontend user flows

2026-12-20 - [INKFIG-API-RESTORE-1220](../collaboration/tasks/INKFIG-API-RESTORE-1220.md). Check the live login preflight and both health endpoints after deploying the web client.

2026-12-20 - [INKFIG-ADMIN-NAV-1220](../collaboration/tasks/INKFIG-ADMIN-NAV-1220.md). An old bookmark opens the first available administration section or the localized home page.

2026-12-20 - [INKFIG-ROLE-DELETE-1220](../collaboration/tasks/INKFIG-ROLE-DELETE-1220.md). Deleting a custom role moves its members to User in one transaction. Cancel leaves the role intact. Review the count again after a conflict.

2026-12-20 - [INKFIG-PAGE-RECOVERY-1220](../collaboration/tasks/INKFIG-PAGE-RECOVERY-1220.md). A stale page import reloads the same URL once. With pending uploads, drafts, forms, offline status or blocked storage, recovery is manual.

2026-12-20 - [INKFIG-CARD-MENU-1220](../collaboration/tasks/INKFIG-CARD-MENU-1220.md). Open another artist's work, open the options menu and choose Not interested. Undo restores the work.

2026-12-19 - [INKFIG-UNLIMITED-ENTRIES-1219](../collaboration/tasks/INKFIG-UNLIMITED-ENTRIES-1219.md). An 11th or later work follows the same student, permission, college, block, deadline, email and review checks as the first. Resubmissions still require an eligible source.

2026-12-19 - [INKFIG-PARTICIPATION-OTP-1219](../collaboration/tasks/INKFIG-PARTICIPATION-OTP-1219.md). Recheck blocks, college, submission window, permissions and resubmission source. An existing proof cannot override eligibility. Public upload, viewing, ratings and withdrawals retain prior rules.

2026-12-19 - [INKFIG-EXHIBITION-COLLEGES-1219](../collaboration/tasks/INKFIG-EXHIBITION-COLLEGES-1219.md). Recheck college at draft creation, final admission and resubmission, including reused media. Existing work, withdrawals, review, viewing and rating retain their current permissions.

2026-12-19 - [INKFIG-COLLEGE-1219](../collaboration/tasks/INKFIG-COLLEGE-1219.md). Select a college during registration. For corrections, an authorized administrator edits another eligible user in System Administration. Users cannot change their own college.

2026-12-19 - [INKFIG-FEED-1219](../collaboration/tasks/INKFIG-FEED-1219.md). Observe loaded cards in public browsing surfaces. Count intentional detail views and unique video playback only in focus. Skip previews, own work, guests and review surfaces. Batch telemetry without interrupting browsing.

2026-12-19 - [INKFIG-TOUR-1219](../collaboration/tasks/INKFIG-TOUR-1219.md). Open a started exhibition, enter Virtual tour, choose a work and use the existing like and rating actions. Phone gaze actions require confirmation.

2026-12-18 - [INKFIG-AUDIT-1218](../collaboration/tasks/INKFIG-AUDIT-1218.md). Pending withdrawal goes to history. At closing, pending reviews expire and existing approved removal requests remain actionable. Successful search evidence is rechecked against visible works.

2026-12-18 - [INKFIG-SHARED-1218](../collaboration/tasks/INKFIG-SHARED-1218.md). After a first-page general search, post-response processing checks account age, privacy, limits and matching public work IDs. Other users can receive qualified phrases on matching prefixes. Three consecutive eligible empty searches retire a phrase. Successful matching searches restore it unless manually hidden or blocked.

2026-12-18 - [INKFIG-CODE-BUTTON-1218](../collaboration/tasks/INKFIG-CODE-BUTTON-1218.md). Verify Email now offers a full-width outlined existing-code button. It validates the email locally and opens code entry without sending a new code.

2026-12-18 - [INKFIG-RECOVERY-1218](../collaboration/tasks/INKFIG-RECOVERY-1218.md). After Send, correct the address or use Verify email or Sign up from reset, and Sign in or Sign up from verification. No code step or new timer on 409/404. An existing code can still be entered during a cooldown. Sign in still checks the password first.

2026-12-18 - [INKFIG-VERIFY-1218](../collaboration/tasks/INKFIG-VERIFY-1218.md). Sign in or reset password → Verify now → request verification or enter an existing code → confirm → return to the original page. Verification never signs in or starts a reset automatically.

2026-12-17 - [INKFIG-ACCESS-1217](../collaboration/tasks/INKFIG-ACCESS-1217.md). Reviewers choose Yes or No when rejecting. Artists may resubmit only eligible attempts. Admins can edit other users’ eligible work without an upload button. Mention and sidebar searches cancel stale requests.

2026-12-17 - [INKFIG-REJECTION-1217](../collaboration/tasks/INKFIG-REJECTION-1217.md). A reviewer must choose Yes or No. An eligible artist can retry the latest allowed rejection. Deleted files require a replacement. Withdrawal decisions do not ask this question.

2026-12-16 - [INKFIG-GUEST-106](../collaboration/tasks/INKFIG-GUEST-106.md). Select an @ artist and press Enter to filter, or open their artist link. Protected interactions offer Sign in, Create account or dismissal.

2026-12-16 - [INKFIG-EXHIBITION-LENS-087](../collaboration/tasks/INKFIG-EXHIBITION-LENS-087.md). Pending reviewers with exhibitions.manage can open a blue Found online pill in the reserved middle warning slot for up to five external sources. No automatic decision. Public, personal, history, video and regular upload flows are excluded. Reused photos inherit completed results without another search.

2026-12-16 - [INKFIG-BANNER-084](../collaboration/tasks/INKFIG-BANNER-084.md). Open a framed work from Home or use the arrows, dots, keyboard or horizontal swipes to browse exhibitions. Rotation advances every six seconds when active. Reduced motion keeps manual navigation and skips automatic changes.

2026-12-15 - [INKFIG-QUIET-ACTIONS-078](../collaboration/tasks/INKFIG-QUIET-ACTIONS-078.md). Successful likes, saves, follows and their reversals use button state only. Failures identify the action and roll back. Other confirmations still show the outcome for two seconds.

2026-12-15 - [INKFIG-ROUTE-SCROLL-077](../collaboration/tasks/INKFIG-ROUTE-SCROLL-077.md). Fresh page and navbar visits start at the top. Back and Forward restore the individual history entry. Closing a preview and appending cards preserve the reading position.

2026-12-15 - [INKFIG-RESTRICTIONS-070](../collaboration/tasks/INKFIG-RESTRICTIONS-070.md). Participation-only stops new submissions and resubmissions. Full additionally hides work across the affected exhibitions, suspends voting, review and withdrawal actions, and preserves media. Overlaps keep the stronger effect. Suspended pending submissions at close expire in history. Frozen positions remain stable when entries are subsequently hidden.

2026-12-15 - [INKFIG-ASYNC-MEDIA-SES-061](../collaboration/tasks/INKFIG-ASYNC-MEDIA-SES-061.md). The server job continues if the tab closes. Toast tracking lasts while this session stays mounted. Retrying the same draft reuses a running job.

2026-12-15 - [INKFIG-WEB-FEEDBACK-056](../collaboration/tasks/INKFIG-WEB-FEEDBACK-056.md). Retry the affected view or page. Keep existing items on pagination failures and distinguish failed read receipts from an empty inbox.

2026-12-15 - [INKFIG-PROFILE-TOTALS-055](../collaboration/tasks/INKFIG-PROFILE-TOTALS-055.md). On profile entry load just the selected gallery. Successful likes, saves and deletions adjust private counts without opening the affected tabs.

2026-12-15 - [INKFIG-ACTIVE-UPLOAD-CATEGORIES-047](../collaboration/tasks/INKFIG-ACTIVE-UPLOAD-CATEGORIES-047.md). When both old categories are retired, select a replacement before resubmitting. A remaining active secondary type becomes primary.

2026-12-15 - [INKFIG-STAFF-ARTWORK-EDITS-048](../collaboration/tasks/INKFIG-STAFF-ARTWORK-EDITS-048.md). Open the three-dot menu and select Edit post. Staff may change title, description, types and links on published regular posts or pending and approved exhibition works within their permission scope.

2026-12-15 - [INKFIG-ACCOUNT-RESTRICTIONS-031](../collaboration/tasks/INKFIG-ACCOUNT-RESTRICTIONS-031.md). Admins manage subordinate accounts. System administrators manage other accounts. Public restriction prevents new posts and pending approval, keeps published posts and permits rejection. Exhibition restriction covers retained and replacement media retries.

2026-12-15 — Admins can edit lower-ranked accounts. System administrators can edit other accounts. A duplicate phone returns 409 and keeps the draft. A successful save refreshes the directory and displays confirmation.

2026-12-14 — Users and supervisors can submit reports subject to existing restrictions. Admin and system administrator review and resolve them. Reload the web client to drop old cached administrator filing controls.

2026-12-14 — Current covers pending and approved entries including open deletion requests. Decision notifications open ?tab=history. A rejected attempt links to its successor or offers Resubmit when eligible.

2026-12-14 (046) Open a rejected submission, correct metadata or replace media, then resubmit. The server checks participation, ownership, blocks, deadlines and permission again. Only the new pending entry receives a decision.

2026-12-14 [R2 transfer](../collaboration/tasks/INKFIG-R2-CUTOVER-043.md) - Use raw signed uploads for R2 while preserving legacy upload envelopes. Renew signed thumbnails, artwork and video URLs in their original access context after expiry.
Updated: 2026-11-15. [Screens](SCREENS.md), [API](API_OVERVIEW.md).

## First visit and account entry
- Root falls back to English home; anonymous users browse public art/exhibitions.
- Signup -> pending email-code page -> verification -> login; all required-field and
  resend/expiry/attempt/hour limits remain backend-owned.
- Login sets session metadata from user API cookies; shared refresh handles eligible401.
- Forgot password -> request/code/reset; settings also keeps current-password path.
- First login may offer optional backup email; settings handles profile/avatar/remove/status.

## Discovery
- Home keeps the banner mounted for groups, categories, text and artist searches. Text uses backend semantic rank.
- [Search and filter scrolling](../collaboration/tasks/INKFIG-SEARCH-085.md) aligns filters below the sticky header on category or group selection and valid search submission. Typing alone leaves the scroll position unchanged. [Smooth scrolling](../collaboration/tasks/INKFIG-SCROLL-082.md) respects reduced motion. History restores saved positions instantly.
- Typing @ opens account suggestions; selection scopes artwork search. Selected account
  alone returns that account's works; unselected plain text is not a trusted account ID.
- Find users sidebar supports live debounced name search without @ and paginated results.
- [Panel scrolling](../collaboration/tasks/INKFIG-MOTION-083.md) stays native. Notifications and Find users pause background decoration and banner rotation through the closing transition.
- Open card -> dedicated artwork route/related masonry. Phone keeps eligible background
  route inert and restores previous scroll on Back; direct links remain standalone.
- Consistent frames use restored portrait-height fitting/shrink-only landscapes;
  remaining gaps retain decorative blur. Forced side-gap enlargement was undone.
  Transparent Back stays inside the image corner, no separate row above loaded feed.
- Wide-image frames shorten around image/details; portraits retain their baseline.
  Long details stay scrollable; phone wide media shortens without toolbar resizing.
  Home-sized search/profile and shared gutters use more available page width.
- Only baseline four-sided blank space triggers proportional width enlargement;
  excess height centers/crops when necessary. Other fits and full-image expansion stay unchanged.
- Full-size icon shows the complete image fitted to screen, no toolbar/size toggle.
  Outside/close/Escape/Back animate dismissal while retaining the card/gallery.
- Artwork page and exhibition popup show search/profile access. Details scroll
  internally then chain to the surrounding scroll area rather than trapping input.
- Artwork avatar opens identity/preferences/logout menu instead of navigating;
  identity link navigates to profile. Outside dismiss is consumed; Escape animates close.
- Empty descriptions are hidden; existing localized relativeTime renders beside
  report/edit/delete with full timestamp title. Permission/busy guards unchanged.
- Likes/saves/follow/edit/report/moderator delete update relevant caches with rollback on failure.

## Upload and profile
- Select file/type/title/optional links; type loading/error/empty are separate states.
- Image decode validates width>=200 AND height>=300 before backend draft/storage request.
- Successful publish returns home or submits to exhibition; membership retry must not republish.
- Profile Posts/Saved/Likes share card behavior; public counters/follower dialogs are separate.
- Profile artwork menu can assign an owned published work to an eligible exhibition.
- Video preview is not video publication; art type labels do not change supported MIME types.

## Exhibitions
- Current/Upcoming/Past listing; detail banner/schedule/countdown and authorized action bar.
- Before start, public works remain hidden; participation also requires backend-open window.
- My submissions show status/rejection/withdrawal state and backend-filtered pages. Participate rechecks eligibility on changes and matching video completion. Retry only checks eligibility.
- Review managers use same-page preview, review reasons, blocks and approved-withdrawal decisions.
- Approved public gallery may open exhibition-specific popup with eligibility-gated rating controls.
- Gallery/leaderboard/submission previews push scoped same-page history; Back closes
  the artwork, another Back follows normal navigation, and Forward restores it.
  Profile links replace the preview entry so they do not race a second Back action.
- Rating summaries/cache scope remain per event/work; leaderboard filters category before page.
- No-vote, closed, blocked, own/organizer and unauthorized states retain explanatory UI.

## Administration and live updates
- users.read -> server-filtered users; reports.manage -> server-filtered report queue/popup.
- Actor/reporter/target IDs and restrictions must not be confused.
- Socket-ticket REST -> WebSocket -> invalidation -> protected REST, with reconnect fallback.
- Notification panel marks read on open; toast queue shows at most five latest, one-minute
  lifetime under existing implementation; save actions do not notify.
- Dedicated notifications route is still placeholder, not equivalent to the panel.

## Failure/recovery
Keep loading/empty/error/retry distinct; cancel stale query/route/viewer responses.
401 refresh differs from403 permission,409 conflict,422 validation,429 limit,503 provider.
No prototype/fixture is live integration. Search Console and physical-device gaps remain
explicit in PROJECT_STATE; never claim universal deployment correctness from a build.

2026-12-16 - [INKFIG-VERIFY-099](../collaboration/tasks/INKFIG-VERIFY-099.md). Open the user row shield for details. Resend uses normal code limits. A manual confirmation activates only a pending signup and invalidates outstanding codes. Failed notice delivery is reported separately.

2026-12-18 · [INKFIG-ERASURE-1218](../collaboration/tasks/INKFIG-ERASURE-1218.md) A withdrawal request protects approved media. A completed removal becomes eligible after the exhibition ends. Deleting the exhibition also removes its exclusive approved media.

2026-12-18 · [INKFIG-SHORT-SEARCH-1218](../collaboration/tasks/INKFIG-SHORT-SEARCH-1218.md) Submit a short title or description fragment with Enter. Blank input restores browsing. A changed directory query returns to page one.

2026-12-19 · [INKFIG-ACCOUNT-TYPE-1219](../collaboration/tasks/INKFIG-ACCOUNT-TYPE-1219.md) New and reused uploads check student eligibility again at admission. Backup addresses do not confer eligibility.

2026-12-19 - [INKFIG-BIDI-1219](../collaboration/tasks/INKFIG-BIDI-1219.md) Enter Arabic, English or mixed paragraphs in existing forms. Newline-separated paragraphs align independently. Canvas tour labels use their first letter to choose the base direction.

2026-12-20 - [INKFIG-ARTWORK-SIZE-1220](../collaboration/tasks/INKFIG-ARTWORK-SIZE-1220.md) Ordinary posts, exhibition entries and replacements use the prepared image. Existing media reuse bypasses file selection.
