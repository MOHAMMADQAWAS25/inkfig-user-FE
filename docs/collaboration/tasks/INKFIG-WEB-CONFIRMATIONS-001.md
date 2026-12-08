# INKFIG-WEB-CONFIRMATIONS-001

Feature branch feature/shared-web-confirmations from c84f353. Implementation 69accc0.
Integration owner and requester Mohammad Qawasmi. Web UI scope.

Shared confirmation dialog and two-second success feedback cover artwork, settings,
user administration, reports, and exhibitions. Existing backend contracts and
permissions remain authoritative. No migration required.

Local gallery http://localhost:5190/en/confirmations-preview and its /ar equivalent
show 24 sample actions. The gallery is a temporary local preview. Chromium checked
Escape, failure and retry, toast expiry, and 390 px Arabic layout. npm test,
npm run build and git diff --check passed.

Branch published for review. Production release remains pending preview approval.

## Production release

Approved and published on 2026-12-08. Main source 1f0ca07. Cloudflare version
dc134120-77d0-4262-bef6-8d14d328c1b9 activated at 100%. Live English and Arabic
routes serve the new frontend. The blocked-deletion toast directs the artist to
My Submissions. Upload and Edit show a five-link limit, with distinct guidance
for missing, invalid and duplicate links. The API contract stays compatible.
126 source tests, 497 Vitest tests and the production build passed.
Isolated Chromium verified the blocked-deletion toast and five-link behavior
on the live frontend with simulated API requests.
