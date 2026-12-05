# INKFIG-FEED-MEDIA-20261205

The InkFig project owner is the integration owner. Codex worked in independent checkouts.
Affected repositories are inkfig-user-FE and inkfig-main-system. No issue was filed.

## Request and implementation

Resolve slow next-page thumbnails and partial wallpaper painting on the homepage.

Home requests the next page up to 2,200 px ahead. Preview images in and near the viewport can start immediately, native lazy loading remains for farther cards, and only two receive high request priority. Video metadata waits for its poster. A 213,720-byte WebP wallpaper and its tint share a fixed viewport and the texture is shown once it decodes.

## Evidence and verification

In the second public feed page, nine of 20 works lacked responsive watermarked previews.
One was 5,764 px wide. The prior wallpaper was 2,891,740 bytes.

- [passed] `npm test` (584 checks)
- [passed] `npm run build` with production API URLs
- [passed] Playwright public-feed replay at 390 × 844. The next request started at scroll position 0 instead of 720 px on the same recorded first page. The wallpaper stayed hidden until ready and retained its position during scrolling.

## Release checkpoint

Implementation commit `2fb44f0`. Publish the frontend via the existing Cloudflare workflow. The smaller signed media previews arrive independently through the main backend. No environment changes. No migration required.
Verify the live wallpaper and signed feed thumbnails after the workflows finish.
## Git and deployment result

The release checkpoint 4d12130 was pushed to main. GitHub Actions stopped before
executing any steps because the account is locked due to a billing issue.
[Deployment run](https://github.com/MOHAMMADQAWAS25/inkfig-user-FE/actions/runs/47546653279).
Production has not received this fix through GitHub Actions.

A read-only test on a public 5,764 px watermarked document reduced its transfer
size from 2,165,168 bytes to 8,582 bytes for the 474 px preview. It was encoded
locally from the published watermarked copy.
