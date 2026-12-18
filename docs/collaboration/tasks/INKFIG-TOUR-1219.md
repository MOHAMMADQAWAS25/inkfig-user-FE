## INKFIG-TOUR-1219 · 2026-12-19

### Request
Release the exhibition tour with bounded media, a battery-saving option and a fallback for sustained slow rendering.

### Changes
Use a separate Vite document for the standard tour, optional phone stereo viewer and WebXR. The public gallery stays accessible independently. Use up to six public works per room, smaller textures in low power mode and a sustained frame-rate check. Room links open another document. Exit immersive mode to change rooms.

### Repositories
inkfig-user-FE. Integration owner is the project owner through Codex on feature/virtual-tour-1219.

### Files
ExhibitionCard, ExhibitionToolbar, exhibitionApi, src/features/exhibitions/tour, mediaPreference, styles, tour.html, Vite config, package manifests, exhibition and tour tests, handoff and agent notes.

### API
Existing exhibition detail, public submissions (limit 6), exhibition-scoped work detail, work likes and exhibition ratings. Renew signed media from public submissions while visible.

### Database
No migration required.

### Permissions and scope
Public submissions after start, including past exhibitions. No private queues. Existing authenticated interaction APIs enforce permissions and eligibility. The API decides the rating score.

### Frontend
Three.js is loaded on the tour page only. Motion is opt-in. Mobile viewer has a drag preview, lens presets and confirmation for likes and votes. Low power reduces pixel density and preview sizes and disables reflections, antialiasing and background sampling. After two slow intervals the regular exhibition is offered. No forced redirect for low frame rate.

### Verification
Production-origin browser checks with local assets and public read-only APIs covered entry links, split screen, video, battery setting and guest sign-in. Test mutations are mocked. Verify physical sensors, lens alignment, thermal behavior and controller interaction separately.

### Deployment
Frontend-only Cloudflare Worker release requested. Verify the deployed bundle and live routes after publishing.

### Git
Full suite passed (131 Node, 791 Vitest) and production build passed. Integrated partner banner update dc853e5 and rechecked 184 affected tests. Separate checkout from dafdb77. Direct main integration after checks.

### Notes
No hardware comfort or thermal certification. No credentials, sample uploads or development proxy shipped.
