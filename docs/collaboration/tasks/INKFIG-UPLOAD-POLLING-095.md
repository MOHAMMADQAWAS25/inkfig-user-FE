# INKFIG-UPLOAD-POLLING-095

Owner-approved web change integrated by Codex. No GitHub issue link available.

After a queued or processing response, wait 2 seconds between checks for 30 seconds, 5 seconds up to one minute, then 10 seconds. Wait for the previous request to finish before scheduling the next. The existing 50-minute limit and cancellation apply. Stop at publication, review or failure.

Scope covers regular and exhibition uploads through worksApi.ts. No change to the upload itself, recovery retries, WebSockets, watermark checks or the exhibition photo search provider. No backend release or migration required.

Verify with tests/work-image-dimensions.test.ts, the full test suite and a production build. See the feature log for release checks. To roll back, restore the previous Cloudflare frontend.
