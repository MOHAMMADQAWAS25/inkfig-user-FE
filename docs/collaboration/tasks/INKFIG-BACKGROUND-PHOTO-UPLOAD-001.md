## INKFIG-BACKGROUND-PHOTO-UPLOAD-001

Owner: a7mad.ishaq. Agent: Codex, background-photo-uploads session.

Scope: UploadWorkPage, shared background upload provider, upload copy and regression checks. Reuse existing upload, publication and exhibition contracts. Acceptance: photos return to the home feed immediately, report real progress, and retry the same draft when available. Preserve video behavior.

Integration owner: a7mad.ishaq. GitHub issue link unavailable because issue tooling is unavailable in this checkout.

Implementation: the app-level provider handles photo preparation, upload progress, publication, same-draft retry and gallery refresh. Images still use the existing validation and storage path. The initiating form returns home for regular and exhibition photos.

Verification: interaction tests exercise homepage navigation, route changes during upload, progress, success, exhibition retry and image resolution errors. Existing background video tests cover the video path.

Branch: feat/background-photo-uploads. Checkpoint: verify the full frontend suite and publish the verified commit. No database migration or manual deployment required.

## Recovery fixes

The photo job supplies an owner-scoped key and remembers an acknowledged draft. Lost storage responses reconcile against the same draft. A confirmed transfer retries publish directly. Unrecoverable errors release the queue and offer a contextual action. Image decode abort revokes the preview-check URL. The exhibition form performs the single client-side eligibility check for photos.

Verification: 521 Vitest tests, 126 Node tests, both TypeScript checks, Vite and SEO build. Local Edge with mock services verified the expected request order on success and on lost prepare, transfer and publish responses, as well as expired signed transfers, navigation during a delayed transfer, successful exhibition submission, closed-exhibition handling and recovery from an undersized photo. Production and physical-device performance remain unverified.

Local branch feat/background-photo-uploads. Release order after separate approval: apply Main System migration 20261209_033_add_photo_upload_key.sql, deploy and verify Main System, then deploy the frontend. No production action taken.

## 2026-12-10 - Photo processing and retry hardening

The photo client reuses a successful dimension check for the same File and waits with bounded, abortable backoff only when the same draft is already being published. Normal transfer and publication still use three application requests. Same-tab recovery retains the file only while the job is actionable. Refresh recovery and automated cleanup are deferred. Relevant frontend tests, type checks and Vite/SEO build passed. The full suite still has the nine dated exhibition failures reproduced on the unchanged baseline.

Branch feat/background-photo-uploads. Release order after authorization: migrations 033 and 034, Main System, then frontend. No push or deployment.
