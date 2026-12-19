## INKFIG-ACCOUNT-TYPE-1219 · 2026-12-19

### Request
Classify university accounts at signup and restrict exhibition participation to students.

### Changes
Signup and Settings show account type. Exhibition entry and retry controls are limited to students. Keep historical submission access. Support older saved sessions using primary email. Validate verification and backup addresses.

### Repositories
inkfig-user-system, inkfig-main-system and inkfig-user-FE.

### Files
src/api/describeActionError.ts, src/features/auth/AuthContext.tsx, src/features/auth/LoginPage.tsx, src/features/auth/PasswordResetPage.tsx, src/features/auth/SignupPage.tsx, src/features/auth/VerifyEmailPage.tsx, src/features/auth/authenticationApi.ts, src/features/auth/registrationApi.ts, src/features/auth/universityEmail.ts, src/features/exhibitions/ExhibitionToolbar.tsx, src/features/exhibitions/ExhibitionsPage.tsx, src/features/exhibitions/MyExhibitionSubmissionsPage.tsx, src/features/home/HomeTypographyHero.tsx, src/features/settings/BackupEmailSettings.tsx, src/features/settings/SettingsPage.tsx, src/features/settings/settingsApi.ts, src/features/works/UploadWorkPage.tsx, src/i18n/resources.ts, src/shared/types.ts, tests/exhibitions.test.tsx, tests/foundation.test.mjs, tests/gallery-interactions.test.tsx, tests/submission-attempts.test.tsx, tests/university-email.test.ts.

### API
Signup, session, settings and managed user responses expose read-only account_type. Non-students get no eligible exhibitions and admission fails with 403.

### Database
No migration required. No backfill.

### Permissions and scope
Preserve role grants, existing submissions, withdrawal access, ratings, public publishing and review rights. Block only new exhibition entries and retries for non-students.

### Frontend
Signup and Settings show account type. Exhibition entry and retry controls are limited to students. Keep historical submission access.

### Verification
Production build, Node and Vitest including teacher direct links and legacy sessions.

### Deployment
Direct release to Cloudflare under owner release policy. Verify live health and signup.

### Git
Independent feature/account-kind-1219 checkout based on ac207d8. Owner integration via Codex.

### Notes
Derive account type from the existing primary address to avoid drift and classify current accounts without rewriting records. Teacher is a domain label, not a verified job title.

## INKFIG-ACCOUNT-TYPE-1219 · Signup follow-up

### Request
Remove both account type messages from signup.

### Changes
Keep the general university email example for both address formats. Validate the address on submit.

### Repositories
inkfig-user-FE.

### Files
SignupPage.tsx, resources.ts, auth-media-design.test.tsx and screen notes.

### API
Unchanged.

### Database
No migration required.

### Permissions and scope
Exhibition rules and read-only account classification are unchanged.

### Frontend
English and Arabic signup. Settings retains the type label.

### Verification
Regression test covers both university formats. Run the full suite and production build before release.

### Deployment
Direct Cloudflare frontend release under owner policy.

### Git
Owner integration via Codex in the dedicated account-type checkout.

### Notes
The earlier signup screenshots predate this change.
