# Frontend API overview

2026-12-20 - [INKFIG-API-RESTORE-1220](../collaboration/tasks/INKFIG-API-RESTORE-1220.md). Vite production mode defaults to both public API addresses. Local development keeps loopback defaults.

2026-12-20 - [INKFIG-ADMIN-NAV-1220](../collaboration/tasks/INKFIG-ADMIN-NAV-1220.md). Web navigation change only. API access and ordinary search stay unchanged.

2026-12-20 - [INKFIG-ROLE-DELETE-1220](../collaboration/tasks/INKFIG-ROLE-DELETE-1220.md). DELETE /api/v1/admin/roles/{code}?affected=N uses the System Administrator gate. Catalog returns deletable and history resolves deleted role names.

2026-12-19 - [INKFIG-UNLIMITED-ENTRIES-1219](../collaboration/tasks/INKFIG-UNLIMITED-ENTRIES-1219.md). Existing eligible listing, identity status, send and verify calls and upload endpoints no longer exclude students based on entry count. Pagination is unchanged.

2026-12-19 - [INKFIG-PARTICIPATION-OTP-1219](../collaboration/tasks/INKFIG-PARTICIPATION-OTP-1219.md). Identity POST /settings/exhibitions/{exhibition_id}/participation accepts status, send or verify and optional source_id. Only verify accepts a six-digit code. The destination always comes from the account.

2026-12-19 - [INKFIG-EXHIBITION-COLLEGES-1219](../collaboration/tasks/INKFIG-EXHIBITION-COLLEGES-1219.md). POST and PUT /exhibitions accept allowed_colleges as null or a nonempty list of distinct college codes. A targeted GET /exhibitions/eligible can explain an empty result with college_mismatch.

2026-12-19 - [INKFIG-COLLEGE-1219](../collaboration/tasks/INKFIG-COLLEGE-1219.md). POST /auth/signup and PUT /admin/users/{id}/profile require college. Both private profile GETs return it. PUT /settings/profile rejects college.

2026-12-19 - [INKFIG-FEED-1219](../collaboration/tasks/INKFIG-FEED-1219.md). POST /api/v1/feed/engagement accepts viewer_id and 1-40 events. POST /api/v1/feed/feedback/{work_id} accepts viewer_id and hidden. Both require the current session to match. Success is 204. GET /feed retains its response shape.

2026-12-19 - [INKFIG-TOUR-1219](../collaboration/tasks/INKFIG-TOUR-1219.md). Tour uses scope=public and limit=6 after checking the event start. Reuse work detail, likes and exhibition ratings with existing cookies.

2026-12-18 - [INKFIG-AUDIT-1218](../collaboration/tasks/INKFIG-AUDIT-1218.md). Send explicit primary or backup destination. Accept withdrawn in review history. No new API calls for grouping.

2026-12-18 - [INKFIG-SHARED-1218](../collaboration/tasks/INKFIG-SHARED-1218.md). Existing GET /works/suggestions and POST /works/suggestions/engagement remain compatible. GET and POST /works/suggestions/manage allow admins and system administrators to list statistics, seed from a tag, hide, approve or block. No extra Voyage calls.

2026-12-18 - [INKFIG-RECOVERY-1218](../collaboration/tasks/INKFIG-RECOVERY-1218.md). POST /auth/password-reset/request returns 409 if there is no eligible destination. POST /auth/resend-verification returns 404 when no pending challenge exists. Both endpoints report throttling with 429 and Retry-After. No new response fields.

2026-12-18 - [INKFIG-VERIFY-1218](../collaboration/tasks/INKFIG-VERIFY-1218.md). POST /auth/resend-verification returns the normal cooldown response when no pending challenge exists, with no delivery. Missing challenges at code entry follow the invalid-code path. Reset requests before verification use a separate throttling identifier.

2026-12-17 - [INKFIG-ACCESS-1217](../collaboration/tasks/INKFIG-ACCESS-1217.md). Uploads, publication and status require works.upload explicitly. PATCH uses edit grants and checks the target. Owner DELETE requires works.delete_own. Profile search accepts 1–60 nonblank characters and treats wildcards literally.

2026-12-17 - [INKFIG-REJECTION-1217](../collaboration/tasks/INKFIG-REJECTION-1217.md). PATCH /api/v1/exhibitions/{id}/submissions/{sid} requires boolean allow_resubmission for rejection, alongside the reason. Private history, attempts and rejection notifications carry the decision.

2026-12-17 - [INKFIG-SEARCH-111](../collaboration/tasks/INKFIG-SEARCH-111.md). GET /api/v1/works/suggestions?query=mo returns up to eight visible matches scoped by type_id, type_code, group_id or owner_user_id. GET /api/v1/works/search may supply search_receipt for POST /api/v1/works/suggestions/engagement?receipt=UUID once per search. Errors must leave ordinary search usable.

2026-12-16 - [INKFIG-GUEST-106](../collaboration/tasks/INKFIG-GUEST-106.md). Guest galleries use GET /works/users/{userId} with before pagination. Guest artist mentions use GET /profiles/search and skip protected header requests.

2026-12-16 - [INKFIG-EXHIBITION-LENS-087](../collaboration/tasks/INKFIG-EXHIBITION-LENS-087.md). GET /api/v1/exhibitions/{id}/submissions?scope=manage retains the optional web_check contract. The image worker uses SerpApi Lens exact matches for new exhibition photo uploads only.

2026-12-15 - [INKFIG-GALLERY-073](../collaboration/tasks/INKFIG-GALLERY-073.md). GET /api/v1/works/most-liked returns up to six public photo previews, including signed watermarked exhibition sizes, with private, no-store headers. GET /api/v1/exhibitions?period=featured pages current and upcoming events, falling back to the latest event by end time only when the schedule is empty.

2026-12-15 - [INKFIG-RESTRICTIONS-070](../collaboration/tasks/INKFIG-RESTRICTIONS-070.md). Shared contracts follow.

- GET and PUT /api/v1/admin/users/{user_id}/restrictions read or change publishing and all-exhibition restrictions. PATCH /api/v1/admin/users/{user_id}/status controls suspension. PUT /api/v1/reports/reporters/{user_id}/restriction controls reporting.
- GET /api/v1/notifications includes optional restriction data. The browser uses expires_at for local time.
- PUT and DELETE /api/v1/exhibitions/{exhibition_id}/blocks/{user_id} manage a single exhibition. Block writes take a reason of 3–255 characters and optional duration_hours (1, 24, 168, 720 or null for Always). Exhibition level accepts participation or full. Invalid inputs return 422 and unauthorized operations return 401 or 403.
- GET /api/v1/exhibitions/{exhibition_id}/submissions includes reviewer restriction details in management scopes. GET /api/v1/exhibitions/{exhibition_id}/leaderboard preserves frozen positions with unavailable entries redacted.

2026-12-15 - [INKFIG-PARTICIPANT-MENU-068](../collaboration/tasks/INKFIG-PARTICIPANT-MENU-068.md). GET /exhibitions/{id}/submissions includes blocked_in_exhibition for reviewer scopes only. Repeated PUT to /exhibitions/{id}/blocks/{user_id} keeps the original decision.

2026-12-15 - [INKFIG-REJECTION-MEDIA-067](../collaboration/tasks/INKFIG-REJECTION-MEDIA-067.md). Submission review PATCH accepts delete_media only as a boolean, default false. True requires a flagged rejection. Private submissions and attempts expose media_removed. A removed file cannot be reused or previewed.

2026-12-15 - [INKFIG-ASYNC-MEDIA-SES-061](../collaboration/tasks/INKFIG-ASYNC-MEDIA-SES-061.md). POST /works/{id}/publish?background=true can return 202 queued or processing. Poll GET /works/{id}/publication with the existing authenticated client. Legacy 204 and pending_review remain supported.

2026-12-15 - [INKFIG-WEB-FEEDBACK-056](../collaboration/tasks/INKFIG-WEB-FEEDBACK-056.md). No API changes. Distinguish network, service and rate limit failures from invalid credentials and verification codes.

2026-12-15 - [INKFIG-PROFILE-TOTALS-055](../collaboration/tasks/INKFIG-PROFILE-TOTALS-055.md). GET /profiles/{user_id} includes section_counts with posts, saved and likes only when the authenticated viewer owns the profile. The owner response uses private, no-store.

2026-12-15 - [INKFIG-ACTIVE-UPLOAD-CATEGORIES-047](../collaboration/tasks/INKFIG-ACTIVE-UPLOAD-CATEGORIES-047.md). Existing GET /works/types supplies active choices. Rejected submission retries and recovered drafts refresh the catalog once when opened.

2026-12-15 - [INKFIG-STAFF-ARTWORK-EDITS-048](../collaboration/tasks/INKFIG-STAFF-ARTWORK-EDITS-048.md). PATCH /works/{id} retains the existing metadata schema and 204 success. A different artist's inaccessible work returns 404. Main rechecks staff grants against the active verified account.

2026-12-15 - [INKFIG-ACCOUNT-RESTRICTIONS-031](../collaboration/tasks/INKFIG-ACCOUNT-RESTRICTIONS-031.md). User GET/PUT /admin/users/{id}/restrictions uses users.status.manage. PUT changes publishing or participation with blocked boolean. Main GET /exhibitions/participant-blocks/{id} returns paginated exhibition choices and existing single-event reasons for administrators.

2026-12-15 — GET and PUT /api/v1/admin/users/{user_id}/profile require users.profile.edit. Both return only full_name, phone_number, gender and date_of_birth with private no-store caching. PUT requires all four fields.

2026-12-14 — POST /api/v1/reports and GET /api/v1/reports/eligibility require explicit reports.create and a current active account with the role grant. Both administrator roles receive 403.

2026-12-14 — GET /api/v1/exhibitions/{id}/submissions accepts current and my_history scopes with cursor and status. First pages include unfiltered current and history counts. Both require exhibitions.participate and filter by authenticated owner.

2026-12-14 (046) Owner or manager reads GET /exhibitions/{eid}/submissions/{sid}/attempts?scope=mine|manage. POST /exhibitions/{eid}/submissions/{sid}/resubmit accepts work metadata for retained private media. Replacement uploads send resubmitted_from_id to POST /works/uploads.

2026-12-14 [R2 transfer](../collaboration/tasks/INKFIG-R2-CUTOVER-043.md) - No API changes in the client. Existing work detail and authorized submission routes renew expired grants. No client-side bucket credentials.
[HTTP helper](../../src/api/httpClient.ts) is the shared request boundary.
Environment names only: VITE_USER_API_BASE_URL, VITE_MAIN_API_BASE_URL.
Configured production hosts: user-api.inkfig-hu.com/api/v1 and main-api.inkfig-hu.com/api/v1.
Never place backend secrets in VITE_ variables.

## Authoritative services
- [User contracts](../../../inkfig-user-system/docs/agent/API_OVERVIEW.md),
  [routes/DTOs](../../../inkfig-user-system/src/interface/api).
- [Main contracts](../../../inkfig-main-system/docs/agent/API_OVERVIEW.md),
  [routes/DTOs](../../../inkfig-main-system/src/interface/api).
- App feature API wrappers consume these; mock fixtures are not authoritative schemas.
- requestJson sends credentials:include, coalesces refresh on authorized401 paths
  then retries; AuthContext owns session metadata, not JS JWT storage.

## Main clients
- features/works/worksApi.ts: types/feed/search/profile collections, get/upload/publish,
  edit/delete/moderator delete and like/save. Upload validates decoded dimensions first.
- features/works/relatedArtworksApi.ts and useRelatedArtworks.ts: backend-ranked pages,
  query caching, dedup and excludes current work; no client rerank by likes.
- features/exhibitions/exhibitionApi.ts: listing, eligibility, submissions, management,
  bans/banners/withdrawals with server pagination/scope.
- features/exhibitions/exhibitionRatingsApi.ts: per-exhibition strict1..5 vote state,
  backend can_rate/unavailable_reason; cache update scope remains exhibition-specific.
- features/exhibitions/exhibitionRatingTypes.ts: frontend consumer types, not DB authority.
- Features expose lightweight badges/summaries without N+1 detail fetch per card.
- Runtime optional DTO fields must stay backwards-compatible during rolling deploy.

## User clients
- features/auth: signup/code/resend, login/logout/session and password recovery.
- features/profile/profileApi.ts: profiles/follow lists/search and avatar lifecycle.
- features/settings: profile/password/account/backup-email UI uses existing user API.
- features/reports/reportsApi.ts: protected queue/filter/eligibility/restriction/actions.
- features/notifications/notificationApi.ts: inbox/count/read/socket ticket.
- Search history is per-account; selected artist is separate from free text.
- Server-side report/user filters and total counts documented in
  [server pagination](../server-filtered-pagination.md).

## Live and failure semantics
Leaderboard popup reads GET /exhibitions/{id}/works/{workId}/rating from main API
for session-specific RatingState; cached by viewer/exhibition/work, private no-store.
Existing PUT/DELETE votes trigger server leaderboard refetch (all category variants).

User WebSocket ticket -> API Gateway connect -> invalidation -> protected REST refresh.
Signals include reports.changed, exhibitions.changed and notifications.changed.
Coalesce bursts, preserve loaded rows, cancel stale scopes, recover on reconnect/open.
Do not mark notifications read merely for toasts. Do not trust hidden UI as authorization.
Maintain loading/empty/error/retry and preserve401/403/404/409/422/429/503 meaning.
Health/build/push success does not prove contracts are deployed or user flows work live.

2026-12-16 - [INKFIG-VERIFY-099](../collaboration/tasks/INKFIG-VERIFY-099.md). GET /api/v1/admin/users/{user_id}/verification (users.status.manage) returns private details on demand. POST requires users.verify and system_administrator, email, reason and ownership_confirmed=true. Conflict 409 on stale or ineligible signup.

2026-12-18 · [INKFIG-ERASURE-1218](../collaboration/tasks/INKFIG-ERASURE-1218.md) Existing deletion endpoints and unavailable-media marker are unchanged. No client storage operations.

2026-12-18 · [INKFIG-SHORT-SEARCH-1218](../collaboration/tasks/INKFIG-SHORT-SEARCH-1218.md) GET /works/search accepts 1–60 characters. Short literal results have null similarity and no search receipt. GET /admin/users accepts one-character queries for authorized readers.

2026-12-19 · [INKFIG-ACCOUNT-TYPE-1219](../collaboration/tasks/INKFIG-ACCOUNT-TYPE-1219.md) Signup, session, settings and managed user responses expose read-only account_type. Non-students get no eligible exhibitions and admission fails with 403.

2026-12-19 - [INKFIG-BIDI-1219](../collaboration/tasks/INKFIG-BIDI-1219.md) Display-only bidi changes require no API contract changes. Isolation characters are applied to rendered confirmation messages, never saved to user records.

2026-12-20 - [INKFIG-ARTWORK-SIZE-1220](../collaboration/tasks/INKFIG-ARTWORK-SIZE-1220.md) No schema change. Artwork above 25 MP produces a permanent 422 on publication or in job status.
