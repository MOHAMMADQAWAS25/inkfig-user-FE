## INKFIG-HEIC-1222 - HEIC and HEIF uploads
### Request
Accept phone photos on browsers without native HEIC decoding and check other image conversions.
### Changes
Use native decoding first. Fall back to a dedicated libheif-js worker for HEIC and HEIF only. Ship its license notices with the production build.
### Repositories
inkfig-user-FE based on 6bfbf5f. No service changes.
### Files
package.json, package-lock.json, scripts/heif-license.mjs, src/lib/{normalizeUploadImage.ts,heif.worker.ts,libheif.d.ts}, UploadWorkPage.tsx, ExhibitionsPage.tsx, resources.ts and tests/normalize-upload-image.test.ts.
### API
Existing accepted content types and size checks remain in effect. Only the converted file enters the upload flow.
### Database
No migration required.
### Permissions and scope
No changes. Conversion runs locally. No external conversion service.
### Frontend
Use the primary still image for artwork, avatar and exhibition branding. Convert before branding previews and reuse the result. Cancel pending worker on artwork reselection. Limit fallback input to 32 MiB and 80 MP, resize to at most 25 MP and terminate after 45 seconds.
### Verification
134 Node and 889 Vitest tests passed. Build and production API guard passed. Chrome and Edge tested with a synthetic 1459 by 1945 HEIC. Published modules converted to JPEG for work and avatar/banner, PNG for logo. PNG passthrough requested no decoder. No live upload.
### Deployment
Direct Cloudflare release 5c74fea0-11f0-46f4-b5d6-fcf17fd978f5. Previous 89ef67cc-7ecf-4358-9b4f-38497b037993. Homepage and both health endpoints returned 200. Verified deployed module and worker bytes.
### Git
Verified release checkout for main. Skip redundant deployment workflow after direct release.
### Notes
Other optional conversions such as TIFF still depend on browser support. HEIF sequences are treated as a single primary image.
