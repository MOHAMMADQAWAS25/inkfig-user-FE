# INKFIG-SAVER-109 — Automatic Data Saver notice

Frontend e385638 was pushed to main and deployed directly to Cloudflare. The notification uses the browser connection saveData flag or 2g/slow-2g. It dismisses after five seconds or on close, recovery or manual activation. A full reload can show it again. Route changes do not restart the timer. Settings distinguishes the manual preference from automatic saving.

Verified with simulated browser signals in Chrome and Strict Mode component tests. The artwork header test now stubs search history to prevent delayed calls after teardown. No backend or migration changes.
