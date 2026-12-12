# INKFIG-WEBSOCKET-TAB-REFRESH-001

- Owner and integration decision-maker ? Mohammad Qawasmi.
- Scope ? Web frontend, startup/reconnect requests and exhibition visibility refresh.
- Branch ? `fix/websocket-tab-refresh`, implementation `d661230`.
- GitHub issue ? no issue link.
- Checkpoint ? verified locally. GitHub publication awaits specific authorization. Production rollout has not run.

## Verification

- Chrome with mocked socket and HTTP calls observed one initial request per badge and no HTTP reads on a routine tab return.
- Hidden notification delivery queued until visible, then made only an unread-count and latest-five request.
- A simulated disconnect acquired a new socket ticket and refreshed each badge once.
- Component tests cover crossing a known exhibition start while hidden, processing the deadline once, and refreshing the schedule after an explicit edit.

Next step after approval is to publish the feature branch and deploy the verified frontend build. No backend or database release is required.

## Production release

Live since 2026-12-09, Cloudflare Worker version `1bd5e61a-e2ad-45e8-bf27-f47014277f8c` at 100% traffic. Chrome on the production exhibition page loaded 11 cards with one initial artwork list request. Simulated tab return caused zero requests. Both localized home routes serve `index-Zuhr_O_R.js`. GitHub publication remains pending separately.

## Sitewide follow-up

The preceding live build still refetched the stale Reports badge on home when returning to the tab. The shared QueryClient and the Reports badge now disable focus-only refetch. Cloudflare version `4f11db0e-dc72-4425-ba80-c8efc47a90ff` serves bundle `index-nOhL2e1K.js`. The live Chrome matrix passed 40 cases across English desktop and Arabic mobile, using mocked HTTP and socket data. The existing targeted tests verify that real update events still trigger appropriate requests.
