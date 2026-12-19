## INKFIG-PROFILE-GRID-1219 · 2026-12-19
### Request
Fill all available columns on profiles and preserve newest-to-oldest work ordering.
### Changes
Apply the profile shortest-column placement and card size observation at desktop and tablet widths as well as on phones. Preserve the original API sequence through pagination and use logical inline positions for Arabic.
### Repositories
inkfig-user-FE. Owner and Codex coordinate the release.
### Files
src/features/profile/ProfilePage.tsx, src/styles.css and tests/mobile-profile.test.tsx.
### API
Existing GET /works/users/{user_id} orders by created_at descending, then work_id descending. Older pages use the existing before cursor.
### Database
No migration required.
### Permissions and scope
No permission, backend or storage changes.
### Frontend
Guest and authenticated profile grids use the same placement. The first works fill the first row in reading order. Later works fill the shortest available column.
### Verification
Production build, 131 Node tests and 830 Vitest tests passed. Regression test covers six columns and appending older works. Chrome compared a public profile with 14 works to its API response in English and Arabic at 340, 390, 720, 900, 1500 and 1914 pixels. All available columns filled, with no overlaps or overflow.
### Deployment
Direct Cloudflare release from the tested production build. Repeat the profile checks on the live site.
### Git
Independent checkout based on f4ad917. Push to main with duplicate CI deployment skipped.
### Notes
Desktop CSS multi-column balancing previously populated only five of six columns on the example profile.
