## INKFIG-PAGE-RECOVERY-1220 · 2026-12-20
### Request
Recover from failed page imports after a web release, including Exhibitions and Settings.
### Changes
Limit automatic recovery to route asset errors. Offer localized retry and Home controls.
### Repositories
inkfig-user-FE only. Codex and owner. No linked issue available.
### Files
AppRouter, PageBoundary, route-loading.css, VideoUploadProvider, resources and page recovery tests.
### API
No API changes. No retries of application mutations.
### Database
No migration required.
### Permissions and scope
No changes to authentication or permissions.
### Frontend
Keep upload state outside the failing page and avoid automatically reloading while work is pending.
### Verification
132 Node and 865 Vitest tests passed, including 11 recovery tests. Production build passed with the tour size warning. In Chrome on the built and live UI, deliberately returning HTML for page scripts on navigation recovered both Settings and Exhibitions after one reload. Persistent failures on Arabic mobile stopped at the fallback and the retry worked with files restored. Query and fragment survived the canonical exhibition URL. Settings used simulated profile data. Public Exhibitions used live reads for ordinary navigation.
### Deployment
Cloudflare cc345dd8-2b0a-43e5-8e45-9d62bd0fc5f7, index-CHmG5b-W.js. For this deployment only, included the existing hashed JS and CSS of DNNwzhUV and DwbJy60o in dist for tabs without recovery code. Confirmed all 39 route scripts byte-for-byte on production and retested navigation from the previously broken build. Future builds get the recovery code, without carrying forward old assets automatically.
### Git
Independent checkout from 1f3ed54. Skip the duplicate CI deployment after direct release.
### Notes
A tab that already crashed before this release needs a refresh. No change to API 409 handling. The page reload guard stores a timestamp in sessionStorage, with a five-minute cooldown. Reloads never run for ordinary API errors.
