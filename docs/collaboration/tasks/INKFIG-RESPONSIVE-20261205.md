# INKFIG-RESPONSIVE-20261205

The project owner is the integration owner. Codex worked in an independent frontend checkout.

## Request and results

Make InkFig usable across phones, tablets, laptops and wide desktops. The measured public
baseline dropped from three feed columns at 720 px to two at 721 px. The 4K desktop
had six columns at about 602 px each. Some previously recorded media requests stayed pending.

The supported transition keeps three columns on both sides of the sidebar breakpoint.
Content width increases the number of gallery columns up to a bounded 16. The tested
4K viewport uses 13 columns at about 268 px. Short-height desktop navigation scrolls,
and search lists fit inside the viewport with keyboard highlighting and touch scrolling.
Feed cards target up to two device pixels per CSS pixel. A visible thumbnail with a
pending request receives one timed fallback, favoring a smaller responsive variant.
The artwork detail continues to use the full-size image.

## Verification and deployment

All 585 frontend checks passed after the observer mock update. The 45 feed and first-login
checks were rerun after the final layout adjustment, and the production build passed.
Playwright exercised 13 emulated viewport and language combinations spanning 320 px to
3840 px. The public login, exhibition and artwork routes were also exercised. Separate
fixture-backed checks covered Profile, Settings, Upload, User Management and Reports at four sizes.
A deliberately stalled phone thumbnail recovered through the 236 px variant on the deployed
build. These checks used Chromium emulation and do not certify physical devices.

Implementation 8f94719 was built locally and deployed directly to Cloudflare Worker
version cfe6cf48-95f3-4830-b1ec-ecc9187aa531. English, Arabic and exhibition routes
serve bundle index-CnWUWePE.js. The previous version was 0a1d4ffe-d705-4a8e-a279-acb39906b1de.
No backend deployment or migration was required.
