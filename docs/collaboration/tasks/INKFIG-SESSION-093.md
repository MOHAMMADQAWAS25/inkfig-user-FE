# INKFIG-SESSION-093

Clear the React Query cache and browser session for session.revoked or cross-tab sign-out and stop socket retries. Coordinate rotating cookie refreshes with Web Locks where supported. A restriction returning 403 does not sign out the user. Temporary refresh failures do not broadcast logout.

Direct Cloudflare deployment 34faa4e1-472c-4da1-8fb4-ad0a13a26f97. User API 571bfef, main API 794ac9e and web 9505681 are coordinated on main. No new environment variables or schema changes. The existing database token_version and role grants remain authoritative. Roll back the web before the APIs and keep the ticket issuer and socket handler compatible. Restoring old backend code would reintroduce the stale access window.

npm.cmd test -- --maxWorkers=2 (129 Node and 716 Vitest passed)

npm.cmd run build (type checks and production bundle, existing chunk warning)

Two Chrome tabs on the production build with simulated API and WebSocket. One revocation returned both languages to login, without reconnects.

Both live language pages referenced the verified JS and CSS bundles.

No real account was suspended to test this. WebSocket delivery is best effort. A disconnected browser can retain a stale view until its next authenticated request. Requests already authorized and previously issued signed media URLs are not retroactively canceled.
