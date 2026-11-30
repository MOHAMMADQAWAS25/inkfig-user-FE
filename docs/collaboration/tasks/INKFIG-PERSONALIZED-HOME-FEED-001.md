# INKFIG-PERSONALIZED-HOME-FEED-001

Owner and integration decision-maker: InkFig project owner. Agent: Codex.
Scope: recover from expired personalized Home feed cursors in the existing feed hook.
The main backend owns ranking, filtering, and the 10/4/6 mix. It continues to return
items, nextCursor, and hasNextPage. HTTP 409 with detail "Feed session expired."
resets the scoped query to its first page. Other errors use the existing retry flow.
Release the main backend and migration before the frontend. Production rollout is pending.
Issue URL unavailable in this checkout.
