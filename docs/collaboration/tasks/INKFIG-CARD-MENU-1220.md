## INKFIG-CARD-MENU-1220 · 2026-12-20
### Request
Keep Not interested in the opened work menu only.
### Changes
Remove the extra menu beside feed likes and its portal. Preserve the feedback provider and Undo.
### Repositories
inkfig-user-FE only. Codex and owner. No linked issue available.
### Files
PostCard.tsx, HomePage.tsx, FeedFeedback.tsx, feedFeedback.css, resources.ts and feed tests.
### API
POST /api/v1/feed/feedback/{work_id} unchanged.
### Database
No migration required.
### Permissions and scope
Signed-in viewers can still hide other artists' works from details. No change to moderation.
### Frontend
Keep the creator, like count and save button on cards. The details menu still supports hide and Undo.
### Verification
132 Node and 854 Vitest tests passed. Build passed with a tour chunk size warning. Chrome verified the card footer, Save, details menu, hide and Undo on the build and deployed site with mock API responses in English desktop (1400px) and Arabic mobile (390px).
### Deployment
Released directly to Cloudflare version 0b927075-aba9-401d-93c0-b2a3fa7553c0. Confirmed the public homepage loads index-DNNwzhUV.js.
### Git
Independent checkout from 9544f64. Skip the duplicate deployment on push.
### Notes
No live account or feedback changes were made during verification.
