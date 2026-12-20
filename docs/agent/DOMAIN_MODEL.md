# Frontend domain vocabulary

2026-12-20 - [INKFIG-API-RESTORE-1220](../collaboration/tasks/INKFIG-API-RESTORE-1220.md). The API connection fix changes no entities or database state.

2026-12-20 - [INKFIG-ADMIN-NAV-1220](../collaboration/tasks/INKFIG-ADMIN-NAV-1220.md). Preserve the complete role grant set on save. Count visible switches separately.

2026-12-20 - [INKFIG-ROLE-DELETE-1220](../collaboration/tasks/INKFIG-ROLE-DELETE-1220.md). User migration 20261220_038_custom_role_deletion.sql adds a named deletion event. Retain per-account assignment history. Built-in roles are protected.

2026-12-19 - [INKFIG-UNLIMITED-ENTRIES-1219](../collaboration/tasks/INKFIG-UNLIMITED-ENTRIES-1219.md). Main migration 068 replaces inkfig_internal.submission_denial and preserves access restrictions. Existing works and proofs are unchanged.

2026-12-19 - [INKFIG-PARTICIPATION-OTP-1219](../collaboration/tasks/INKFIG-PARTICIPATION-OTP-1219.md). Main migration 067 adds private challenge and proof tables scoped by student and exhibition, bound to the current primary email and its confirmation time. The main API checks proof on writes.

2026-12-19 - [INKFIG-EXHIBITION-COLLEGES-1219](../collaboration/tasks/INKFIG-EXHIBITION-COLLEGES-1219.md). Main migration 066 adds nullable exhibitions.allowed_colleges text[] constrained to known college codes. Use the current user_profiles.college from identity migration 035. No per-user copies.

2026-12-19 - [INKFIG-COLLEGE-1219](../collaboration/tasks/INKFIG-COLLEGE-1219.md). User migration 20261219_035_profile_college.sql adds public.user_profiles.college, varchar(40) NOT NULL with a 13-value check constraint. College is independent of role and email-derived account type.

2026-12-19 - [INKFIG-FEED-1219](../collaboration/tasks/INKFIG-FEED-1219.md). Migration 065 in the main backend adds private inkfig_internal.work_engagements per user/work. Retain best active duration and time of scoring separately from last seen. Passive signals expire after 30 days. Hide persists until undone.

2026-12-19 - [INKFIG-TOUR-1219](../collaboration/tasks/INKFIG-TOUR-1219.md). Tour rooms are pages of public exhibition submissions. No additional stored entities.

2026-12-18 - [INKFIG-AUDIT-1218](../collaboration/tasks/INKFIG-AUDIT-1218.md). No migration required.

2026-12-18 - [INKFIG-SHARED-1218](../collaboration/tasks/INKFIG-SHARED-1218.md). 061 adds inkfig_internal.search_policy (one eligible account, 24 hours minimum age, ten new phrases per rolling 24 hour quota window), search_candidates, search_votes and search_limits. No historical searches imported. Candidate links reference evidence through public work IDs. No raw account identifiers in shared tables.

2026-12-18 - [INKFIG-RECOVERY-1218](../collaboration/tasks/INKFIG-RECOVERY-1218.md). No migration. Existing separate hashed quotas continue to prevent an ineligible attempt from delaying the first eligible code. Verification and reset challenges retain their existing lifetimes.

2026-12-18 - [INKFIG-VERIFY-1218](../collaboration/tasks/INKFIG-VERIFY-1218.md). No migration required. Reuse pending verification records and email rate limits. No new account is created during recovery. Throttling keys are hashed and separated from actual signup/reset delivery for ineligible attempts.

2026-12-17 - [INKFIG-ACCESS-1217](../collaboration/tasks/INKFIG-ACCESS-1217.md). Migration 060 assigns works.edit_own and works.delete_own to user, supervisor, admin and system_administrator. 058 removes works.upload for the last two. 059 preserves resubmission for previous rejections.

2026-12-17 - [INKFIG-REJECTION-1217](../collaboration/tasks/INKFIG-REJECTION-1217.md). Main migration 059 adds exhibition_submissions.allow_resubmission, default false. Previously rejected entries retain permission. Only a rejected attempt can be retried.

2026-12-16 - [INKFIG-GUEST-106](../collaboration/tasks/INKFIG-GUEST-106.md). A guest here is a signed-out visitor. Signed-in legacy viewer accounts retain their existing permission set.

2026-12-15 - [INKFIG-RESTRICTIONS-070](../collaboration/tasks/INKFIG-RESTRICTIONS-070.md). Current timers are keyed by account, scope and optional exhibition. A newer decision retires the previous timer. Closed boards retain scores independently of live artwork records.

2026-12-15 - [INKFIG-ASYNC-MEDIA-SES-061](../collaboration/tasks/INKFIG-ASYNC-MEDIA-SES-061.md). The backend owns the job. No media, credentials or signed URLs are saved for polling.

2026-12-15 - [INKFIG-WEB-FEEDBACK-056](../collaboration/tasks/INKFIG-WEB-FEEDBACK-056.md). Failed optimistic likes, saves and follows must propagate back to the caller for rollback. A failed list request differs from an empty list.

2026-12-15 - [INKFIG-PROFILE-TOTALS-055](../collaboration/tasks/INKFIG-PROFILE-TOTALS-055.md). Section likes count the viewer's liked artworks. The header like_count still measures likes received. Exclude unpublished works and inactive artists.

2026-12-15 - [INKFIG-ACTIVE-UPLOAD-CATEGORIES-047](../collaboration/tasks/INKFIG-ACTIVE-UPLOAD-CATEGORIES-047.md). work_types.delete permits deactivation only. New uploads and attempts require active types, while edits may keep previously assigned types.

2026-12-15 - [INKFIG-STAFF-ARTWORK-EDITS-048](../collaboration/tasks/INKFIG-STAFF-ARTWORK-EDITS-048.md). works.edit_any grants Admin and System Administrator public editing. exhibition_works.edit_any also grants Supervisor exhibition editing. Existing exhibition_works.edit still governs owners.

2026-12-15 - [INKFIG-ACCOUNT-RESTRICTIONS-031](../collaboration/tasks/INKFIG-ACCOUNT-RESTRICTIONS-031.md). User migration 031 adds publishing_blocked and participation_blocked on user_accounts with independent actor and time fields. Both default false. The main API reads locked rows during admission and publication.

2026-12-15 — User migration 030 grants users.profile.edit to admin and system_administrator. No extra profile columns, directory fields or account security changes.

2026-12-14 — User migration 029 removes only the admin and system_administrator reports.create grants. User and supervisor retain filing rights. Existing reports and restrictions remain.

2026-12-14 — Count history by decision ID. The same submission can have multiple decisions. A pending withdrawal stays in current until decided.

2026-12-14 (046) Migration 046 links each new pending attempt to its rejected predecessor. Only one immediate child can exist. Removing a pending child releases its slot.

2026-12-14 [R2 transfer](../collaboration/tasks/INKFIG-R2-CUTOVER-043.md) - No migration required in this repository.
Updated: 2026-11-15. Backend DTOs/schema own persistence/invariants;
[API overview](API_OVERVIEW.md) links authoritative sources.

- Session: user identity/role/permission metadata in AuthContext; secret JWTs stay HttpOnly.
- Work/artwork/post: same published owned creative item; do not introduce a second post model.
- Work type/category: seeded system type selected on upload; distinct from proposed semantic tags.
- Feed card: lightweight work/creator/media/reaction flags; not all single-work metadata.
- ImageMedia: original URL, dimensions/dominant color and responsive variant sizes.
- Like and save: independent user states and caches; saved collection is not a public vote.
- Related artwork: image-embedding similarity to opened work, not learned user preference.
- Search rank: query-specific backend rank, not permanent work rank or rating.
- Public/own profile: identity plus posts/followers/following/aggregate received likes.
- Exhibition: schedule/participation window, banner, management and public gallery.
- Submission: event membership with pending/approved/rejected status; not a copy of work.
- Withdrawal: membership removal/request; must not delete original artwork.
- Participation block: event-specific restriction, not global account suspension.
- Rating: score1..5 per exhibition/work/voter; can_rate/reason comes from backend.
- Leaderboard: eligible counted-vote ranking within one event/category, distinct from search.
- Notification: persisted inbox item; toasts and WebSocket invalidations are presentations/signals.
- Report: moderation record; reported target and reporter actions have different scope.
- Search history: user-scoped recency and explicit selected account; not interest-learning consent.
- Featured detail block: measured content reserved inside recommendation masonry.
  Ordinary home masonry has separate geometry; CSS screen pixels != original image resolution.
- Temporary phone background route: inert preserved page behind artwork, not a second live feed.

## Invariants UI must respect
- Viewer may browse public content but cannot mutate; backend validates every operation.
- Do not send a client actor ID to replace server identity or trust page/referrer for auth.
- Preserve type/owner/filter/cursor/viewer scope when querying or invalidating caches.
- New work minimum200px width AND300px height; neither a total-area nor portrait-only rule.
- Only eligible event members/voters; approval is separate from uploading a public profile work.
- Do not merge rating averages between exhibitions or treat reported/blocked as deleted.
- Avoid per-card requests, destructive client cleanup or unapproved new schema assumptions.
- Tags/personalized multi-interest models remain future design, not current data contracts.

2026-12-16 - [INKFIG-VERIFY-099](../collaboration/tasks/INKFIG-VERIFY-099.md). Manual verification records the account, reviewer, timestamp and private reason in inkfig_internal.manual_email_verifications. An existing timestamp without an audit row or matching consumed code has an unknown method.

2026-12-18 · [INKFIG-ERASURE-1218](../collaboration/tasks/INKFIG-ERASURE-1218.md) A submission can retain its decision after media deletion. An unavailable preview alone does not imply inappropriate content.

2026-12-18 · [INKFIG-SHORT-SEARCH-1218](../collaboration/tasks/INKFIG-SHORT-SEARCH-1218.md) A nonempty artwork search remains distinct from the default feed even for one letter. Artist and category stay in the query key.

2026-12-19 · [INKFIG-ACCOUNT-TYPE-1219](../collaboration/tasks/INKFIG-ACCOUNT-TYPE-1219.md) Primary email determines student (eight ASCII digits at students.hebron.edu), teacher (valid hebron.edu address) or no affiliation (legacy external account). Roles remain independent.

2026-12-19 - [INKFIG-BIDI-1219](../collaboration/tasks/INKFIG-BIDI-1219.md) Mixed-language user strings retain original text. Presentation direction is inferred at rendering time. No migration required.

2026-12-20 - [INKFIG-ARTWORK-SIZE-1220](../collaboration/tasks/INKFIG-ARTWORK-SIZE-1220.md) Only the prepared source is submitted from the web form. Normal derived previews and watermarks remain. Previously failed uploads need a new selection.
