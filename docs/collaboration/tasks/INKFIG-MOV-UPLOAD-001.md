# INKFIG-MOV-UPLOAD-001

Human owner: a7mad.ishaq. Agent session: /root, feature/mov-video-upload.
Integration owner: project owner. GitHub issue link unavailable in this checkout.
Scope: frontend selection, browser preview, worker conversion and regression tests.
Acceptance: MOV always passes through conversion, including short and small clips.
Compatible iPhone video can publish using the existing MP4/WebM API. Incompatible
files receive localized guidance. No backend changes or new dependencies.
Status: implemented from ea1b0a4. Desktop Chrome previewed a synthetic 20-second
AVC/AAC QuickTime file. The real worker returned AVC MP4 with audio for the full
clip and a selected trim. Physical iPhone HEVC remains unverified. Next: verify
current main, push the focused commit, and inspect the automatic deployment.
