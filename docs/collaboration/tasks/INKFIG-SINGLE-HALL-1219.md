## INKFIG-SINGLE-HALL-1219 · 2026-12-19
### Request
Show all public works of a selected exhibition in one continuous virtual tour.
### Changes
Read successive public submission batches in order, deduplicate by submission, guard invalid cursors and refresh media URLs across the entire list. Keep a moving set of nearby stands and load previews and counters with bounded concurrency.
### Repositories
inkfig-user-FE only. Owner and Codex coordinate this release.
### Files
tour.html, src/features/exhibitions/tour/{gallery.ts,tour.js,mobile-vr.js,language.js,tour.css}, tests/tour.test.ts.
### API
Existing public submissions endpoint with limit 50. Keep visibility and start-time checks. No new endpoint.
### Database
No migration required.
### Permissions and scope
No permission, storage, or data changes.
### Frontend
One hall per exhibition. Navigation, guided movement, mobile split view and headset movement share the layout. Old cursor links enter the full tour.
### Verification
Production build, 131 Node tests and 829 Vitest tests passed. Headless Chrome covered 58 simulated works, two API pages, desktop navigation from 6 through 58, Arabic portrait power saving and landscape split preview. Physical VR hardware untested.
### Deployment
Direct Cloudflare release from the local production build. Check both locales and navigation in an exhibition with more than six works.
### Git
Independent checkout based on 1f44e6b. Push to main and skip the duplicate CI deployment.
### Notes
Opening and refreshing the hall fetch all metadata pages. Preview textures and like counts are fetched for nearby rows.
