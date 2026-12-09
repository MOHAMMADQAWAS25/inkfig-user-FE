## INKFIG-BACKGROUND-PHOTO-UPLOAD-001

Owner: a7mad.ishaq. Agent: Codex, background-photo-uploads session.

Scope: UploadWorkPage, shared background upload provider, upload copy and regression checks. Reuse existing upload, publication and exhibition contracts. Acceptance: photos return to the home feed immediately, report real progress, and retry the same draft when available. Preserve video behavior.

Integration owner: a7mad.ishaq. GitHub issue link unavailable because issue tooling is unavailable in this checkout.

Implementation: the app-level provider handles photo preparation, upload progress, publication, same-draft retry and gallery refresh. Images still use the existing validation and storage path. The initiating form returns home for regular and exhibition photos.

Verification: interaction tests exercise homepage navigation, route changes during upload, progress, success, exhibition retry and image resolution errors. Existing background video tests cover the video path.

Branch: feat/background-photo-uploads. Checkpoint: verify the full frontend suite and publish the verified commit. No database migration or manual deployment required.
