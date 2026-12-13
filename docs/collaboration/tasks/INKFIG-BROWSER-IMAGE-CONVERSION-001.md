# INKFIG-BROWSER-IMAGE-CONVERSION-001

- Human owner and integration owner: a7mad.ishaq. Agent: Codex frontend checkout.
- Issue link: authenticated issue access unavailable.
- Scope: artwork images, profile pictures, exhibition banners and watermark logos. Existing supported inputs pass through to their usual preparation flow. Unsupported raster inputs are converted only if the browser can decode them.
- Contract: output JPEG for opaque images or PNG for transparency and watermarks. Keep existing API formats and byte caps.
- Status: local implementation on feature/browser-image-conversion from 6801356.
- Verification: 553 frontend tests, 126 source checks and production build passed. Tests exercise conversion decisions with browser API fixtures. Physical iPhone format support and upload remain unverified.
