## INKFIG-MPO-1222 - Preserve the primary still in iPhone JPEG uploads
### Request
Resolve photo publication failures after selecting Live or Portrait photos from the iPhone library.
### Changes
Inspect JPEG segments for a real MPF APP2 before the first scan. Remove auxiliary data through primary JPEG extraction. Preserve compressed image bytes and ICC, and rebuild only the orientation tag from EXIF. Exclude the original APP1 blocks from the converted file.
### Repositories
inkfig-user-FE from c4434f8. No service changes.
### Files
src/lib/primaryJpeg.ts, src/lib/normalizeUploadImage.ts, src/features/works/prepareArtwork.ts and tests/primary-jpeg.test.ts.
### API
Existing validation rejects MPO. Submit an ordinary JPEG through the same workflow.
### Database
No migration required.
### Permissions and scope
No permission or moderation changes. Read-only diagnosis. No retry, mutation or publication of existing drafts.
### Frontend
Public and exhibition uploads normalize before checking size and building previews. Also applied to JPEG passthrough for banners and avatars. Ordinary JPEG stays unchanged.
### Verification
134 Node and 897 Vitest tests passed, plus build and API guard. Reproduced rejection locally and tested three affected inputs in memory. All produced matching RGB pixels, orientation and ICC with no EXIF GPS. Server validation and four resize variants succeeded. Tested a rotated synthetic MPO using production JS in Chrome and Edge.
### Deployment
Direct Cloudflare release d26ad351-00d5-4546-88af-a1e1e0d18657. Previous 5c74fea0-11f0-46f4-b5d6-fcf17fd978f5. After propagation verified homepage, both API health responses and matching production asset bytes.
### Git
Isolated release checkout. Skip duplicate CI release after direct deployment.
### Notes
Retains a still, not editable depth or motion. No physical iOS picker or live post tested. Metadata cleanup here covers converted MPO APP1 only. Review general media metadata retention separately.
