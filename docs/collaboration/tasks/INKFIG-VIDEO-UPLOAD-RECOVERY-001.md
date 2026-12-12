## Video upload recovery

Owner and integration owner: a7mad.ishaq. Agent: Codex video upload recovery.

Scope: preserve video quality and indexing requirements while adding draft reconciliation, flight protection and output validation. Branch feat/video-upload-recovery. Depends on Main System and migration 035, after required prior migrations. No deployment authorized.

Video retry keeps the encoded file and upload key, and skips uploads already accepted by storage. Worker validates passthrough and final output. The existing compression settings and thumbnail design remain. Tests cover cover-only retry, exhibition retry, MOV conversion and photo regressions. Local Edge worker runs compared the same fixtures with the original implementation. The full frontend suite retains the same nine baseline exhibition failures. The existing local photo candidate is the frontend parent.

Changes remain on local feat/video-upload-recovery. Release requires the prior pending Main System migrations and migration 035, followed by the backend and the matching frontend. Browser-reopen recovery and storage cleanup are deferred.
