# INKFIG-ROUTE-SCROLL-077

Codex owns this frontend-only task on fix/route-scroll-077. No linked GitHub issue was available through the local CLI. No backend changes or migrations.

Reproduction on production at 1366 x 768 started 900 px down Home. The Exhibitions navigation link opened the list at 900 px. Clicking Home after scrolling the exhibition list also restored 900 px from the feed cache.

AppRouter now owns scroll positions per history entry. New page visits, explicit navigation and new Home filters start at the top. Back and Forward restore the last offset for each of the latest 100 entries in this tab. If the document is too short, restoration retries on layout growth for up to ten seconds, ending on input or navigation. Same-page overlays and internal tabs keep their own behavior. The footer and end-of-feed elements no longer act as browser anchors during pagination.

Check desktop and mobile navigation, gallery and leaderboard history, closing an artwork and reaching the next page. See AGENT_FEATURE_LOG.md for verification and release results.
