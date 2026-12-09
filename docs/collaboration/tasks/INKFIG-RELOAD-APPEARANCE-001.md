# Web reload appearance

2026-12-09. Owner is the integration decision-maker. Frontend branch fix/app-reload-flash, implementation 1f1e256.

The recording showed a Chrome reload. The exhibition had 11 unique cards before and after scrolling and reloading. The desktop document applied its saved theme via React after first paint. The old early-theme CSS and script covered mobile only.

The shared HTML shell applies the saved or Hebron-time theme and locale direction before the app bundle runs. The exhibition shows decorative placeholders during its initial pending state and keeps its existing gallery on background refetch.

Verification passed locally. The browser checked first paint with the JS and CSS bundles blocked across 18 routes, three screen widths and both themes. Desktop and phone exhibition tests delayed the API, verified the placeholders and found one fixture artwork before and after scrolling and reloading. All 626 automated checks, TypeScript, Vite, SEO generation and diff validation passed.

The fix is published to its feature branch for local review. Production deployment is pending approval.
