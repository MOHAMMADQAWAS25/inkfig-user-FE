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
