# Web reliability production release

The InkFig owner approved releasing the pending session changes on 2026-12-09. Source `b901010` combines duplicate request fixes, photo recovery, render reductions and first-paint theme setup. The integration preserves the delivered administrator navigation and exhibition permissions.

Cloudflare version `90760ed3-3a45-476f-ae00-5ee392a3e00a` serves 100% of production traffic. Previous version `d42ad383-7650-4f46-b92c-ac20e8897882` remains available as a rollback target. Main AWS API source `217ce5b` was deployed first.

Local verification covered 634 automated checks, TypeScript, the production build, 108 browser first-paint checks across 18 routes, and exhibition scroll and reload on desktop and mobile. Both public AWS health endpoints and the exhibition list passed.
Production Chromium confirmed the new bundle, eight first-paint cases, and 11 exhibition cards with no duplicate titles after scroll and reload.
