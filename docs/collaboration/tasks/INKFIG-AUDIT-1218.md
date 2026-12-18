## INKFIG-AUDIT-1218 · 2026-12-18

### Request
Apply the approved audit fixes and preview web changes. Leave videos and legacy uploads untouched.

### Changes
Show neutral recovery guidance and delivery choice before lookup. Reuse the address switcher, show withdrawn and expired history in both languages, coalesce mobile profile layout writes and split routes.

### Repositories
inkfig-user-system, inkfig-main-system and inkfig-user-FE. Integration owner is the project owner through Codex on fix/audit-1218.

### Files
src/app/AppRouter.tsx src/app/route-loading.css src/features/auth/PasswordResetPage.tsx src/features/auth/VerificationAddress.tsx src/features/auth/VerifyEmailPage.tsx src/features/exhibitions/MyExhibitionSubmissionsPage.tsx src/features/exhibitions/exhibitionApi.ts src/features/profile/ProfilePage.tsx src/i18n/resources.ts tests/auth-recovery.test.tsx tests/backup-email.test.tsx tests/mobile-artwork-navigation.test.tsx

### API
Send explicit primary or backup destination. Accept withdrawn in review history. No new API calls for grouping.

### Database
No migration required.

### Permissions and scope
Existing authorization applies. No production test email, private artwork download or destructive backfill.

### Frontend
My submissions and review history include withdrawn and expired labels. Reset offers both destinations. Verification and reset explain conditional delivery.

### Verification
130 Node and 782 Vitest tests passed. Vite build passed. Main JS 1028508 to 736674 bytes. Mocked Chrome screens in English and Arabic.

### Deployment
Direct release order is identity, migrations, main Lambda and EC2, then Cloudflare. Verify health and public pages independently. Keep additive database history if application code is rolled back.

### Git
Synchronize with main before publishing. Direct release replaces the automatic CI deployment for this change.

### Notes
Review the unlinked records separately before any cleanup. Response contents are neutral, delivery timing is not guaranteed constant.

## INKFIG-AUDIT-1218 web release follow-up

### Request
Publish the audit fixes and preserve caching for fingerprinted files.

### Changes
Cloudflare rejected 102 rules after route splitting. Combine localized noindex patterns using a language placeholder. Fail the build before deployment if the rules exceed 100.

### Repositories
inkfig-user-FE

### Files
scripts/build-seo.mjs and tests/seo-build.test.mjs

### API
No API change.

### Database
No migration required.

### Permissions and scope
No permission changes.

### Frontend
Same JavaScript and CSS. Keep exact asset paths for immutable caching.

### Verification
83 rules in dist. Build and 131 Node tests passed including boundary cases at 100 and 101. 782 Vitest tests passed.

### Deployment
Direct Cloudflare retry after verifying both API releases. Check noindex and cache headers live.

### Git
Follow-up to 6dd794b on main.

### Notes
A future build with more than 81 fingerprinted assets will need additional rule consolidation.
