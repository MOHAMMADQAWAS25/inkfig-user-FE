## INKFIG-EXPAND-1226 - Full-screen artwork loading
### Request
Prevent partial image strips when expanding an artwork.
### Changes
Use the already loaded detail candidate while the authorized full image loads and decodes. Fade the preview away over 200 ms and release it. Skip the transition for reduced motion.
### Repositories
inkfig-user-FE from a51a2ab.
### Files
src/features/works/ArtworkImageExpand.tsx, ArtworkPageMedia.tsx, artworkViewer.css and tests/artwork-original-viewer.test.tsx.
### API
Existing media URLs and renewal path only. No prefetch before expansion.
### Database
No migration required.
### Permissions and scope
No change to access, watermark, Data Saver or upload rules.
### Frontend
Retain the preview during failure and retry. Keep mobile pan transforms aligned. Ignore stale decode completion.
### Verification
134 Node tests and 900 Vitest tests passed. Build and production API guard passed. Checked the Robot artwork on the local build and live site with delayed full-size responses at 1440x900, 1024x768 and 390x844. Simulated initial failure and retry at phone size with reduced motion. Preview and final bounds differed by less than one pixel. Verified deployed entry script, viewer JS and CSS bytes and HTTP 200 from both health routes.
### Deployment
Direct Cloudflare release efafb8e3-b9f5-49c6-911f-72ac5d03d7ff replaces a59c7c76-68dd-4284-8d39-0fc2119076d5.
### Git
Isolated checkout on main. Skip duplicate automatic deployment following verified direct release.
### Notes
Chrome viewport emulation only. Physical iOS Safari was not tested.
