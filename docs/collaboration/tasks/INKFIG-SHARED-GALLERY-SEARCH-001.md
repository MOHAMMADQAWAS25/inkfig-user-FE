# INKFIG-SHARED-GALLERY-SEARCH-001

- Owner and integration decision-maker ? Mohammad Qawasmi.
- Scope ? Frontend feed and artwork headers only.
- Branch ? `fix/shared-gallery-search`, implementation `458ebf4`.
- GitHub issue ? no issue link.
- Verification ? Full frontend suite, Vite build, and local Chrome flow in English desktop and Arabic mobile. See the feature log.
- Next ? Publish or deploy after authorization. No backend or migration work.

## Live release

Deployed on 2026-12-10 to Cloudflare Worker version `1c2c8187-2856-4a42-bda5-e161f318a6a4` at 100 percent traffic. Both live languages serve `index-DQ30TFzU.js`. Chrome verified the full search flow on the live frontend with mocked data in English desktop and Arabic mobile. The owner wants future InkFig changes verified and made live by default, except when a local-only preview is requested.
