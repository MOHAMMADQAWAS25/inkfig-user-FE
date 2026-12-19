## INKFIG-LIMIT-COPY-1219 · 2026-12-19
### Request
Correct two existing validation messages in English and Arabic. Keep the existing MB labels and all limits.
### Changes
Translate the encoder's invalid-duration error before generic codec errors. Clarify that spaces count towards the suggestion character limit.
### Repositories
inkfig-user-FE only. Owner and Codex coordinate this release.
### Files
src/features/works/{videoTrim.ts,compressReviewVideo.ts,VideoUploadProvider.tsx}, src/i18n/resources.ts and tests/video-background-upload.test.tsx.
### API
No API changes.
### Database
No migration required.
### Permissions and scope
No permission changes or data reset.
### Frontend
The existing errors describe the 1–20 second clip range and the six-word, 40-character suggestion limit.
### Verification
Production build passed. The first suite run had three upload retry failures. All 15 focused tests passed, including the English and Arabic duration messages. The full rerun passed 131 Node tests and 827 Vitest tests.
### Deployment
Direct Cloudflare release from the local production build. Verify both locales and the served encoder worker.
### Git
Independent checkout based on bc675eb. Push to main and skip the duplicate CI deployment.
### Notes
No new visible instructions or validation rules.
