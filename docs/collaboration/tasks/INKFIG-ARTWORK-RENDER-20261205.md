# INKFIG-ARTWORK-RENDER-20261205

The project owner is the integration owner. Codex worked in an independent frontend checkout.

The user reported solid-color artwork cards in the signed-in desktop feed and requested a site-wide artwork rendering review. A public desktop run showed 16 placeholders at five seconds while image requests were pending. On the next reload all 16 previews loaded by about 1.16 seconds. The captured screenshot's signed-in session was outside the browser test. The audit also found CSS visibility gated on React callbacks and no recovery path for a failed responsive variant.

Commit `9eced4b` makes the browser paint downloaded images without an opacity gate and shares thumbnail sizing and one-time fallback across the home feed, related works, profile grids, and exhibition artwork cards. The approved delivered image URL is the fallback, including signed watermarked versions where applicable. Both failed requests result in a localized error. The artwork detail still uses its full-size image.

Checks passed: 125 source tests, 460 Vitest tests, the production Vite/TypeScript/SEO build, and Playwright replay for desktop feed and simulated signed-in mobile profile recovery. Playwright also verified an accessible fallback state when both sources return 404. Production deployment is checked separately through the standard Cloudflare workflow.

## Direct Cloudflare deployment

The owner authorized direct publishing on 2026-12-05. The local production build of
9eced4b was deployed with Wrangler to the existing inkfig-user-fe Worker. Cloudflare
activated version 0a1d4ffe-d705-4a8e-a279-acb39906b1de. The previous version was
8928e3e4-00ab-44d8-83ea-f198eb92e2e0. GitHub Actions did not publish this release.

The English, Arabic and exhibition routes on the production custom domain returned
HTTP 200 with the new bundle. Production Playwright verified desktop-feed and simulated
signed-in mobile-profile recovery for a forced 404, plus an accessible failure state
when both test URLs failed. A separate unmodified desktop run loaded all 16 visible cards
and 20 after scrolling. All first-screen cards were ready at about 10.3 seconds in that
run, so network and feed latency remain relevant to perceived load time.
