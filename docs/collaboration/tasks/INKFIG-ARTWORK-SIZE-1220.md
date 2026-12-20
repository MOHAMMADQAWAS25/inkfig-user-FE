# INKFIG-ARTWORK-SIZE-1220 - Artwork preparation and publication progress

### Request
Prevent slow failures for oversized artwork and fix stationary loading circles.
### Changes
Check image headers on file selection. Prepare oversized static images in a cancellable worker before preview and upload. Animate pending loaders unless reduced motion is requested.
### Repositories
inkfig-main-system and inkfig-user-FE. Integration owner Codex.
### Files
src/api/describeActionError.ts src/features/works/UploadWorkPage.tsx src/features/works/VideoUploadProvider.tsx src/features/works/videoUploadToast.css src/features/works/workImageDimensions.ts src/i18n/resources.ts src/lib/normalizeUploadImage.ts src/styles.css tests/gallery-interactions.test.tsx src/features/works/artworkResize.worker.ts src/features/works/artworkSize.ts src/features/works/prepareArtwork.ts tests/artwork-resize.test.ts
### API
No schema change. Artwork above 25 MP produces a permanent 422 on publication or in job status.
### Database
No migration required.
### Permissions and scope
Existing authorization and privacy rules apply. Ordinary posts, exhibition entries and replacements use the prepared image. Existing media reuse bypasses file selection.
### Frontend
The browser tries to fit static artwork to 25 MP and 10 MiB. Oversized animations require manual resizing. No video conversion change.
### Verification
1,006 tests passed. Production build passed. Chrome synthetic 4800 x 8534 PNG became 3749 x 6666 with transparency. An over-10 MiB 800 x 600 fixture kept its dimensions. Mocked uploads and motion preferences checked.
### Deployment
Direct API and worker release, EC2 refresh, then Cloudflare frontend. No new infrastructure.
### Git
Isolated checkout from main. Skip duplicate deployment on push.
### Notes
Only the prepared source is submitted from the web form. Normal derived previews and watermarks remain. Previously failed uploads need a new selection.
