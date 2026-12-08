# INKFIG-EXHIBITION-POPUP-CLEANUP-001

Integration owner is the InkFig project owner. Agent is Codex. No GitHub issue
was created for this task.

Remove artwork downloads, assignment, overflow actions, related works, and
exhibition tags from the gallery, leaderboard, My Submissions, and Review
Submissions artwork dialogs. Keep the artwork type, gallery voting, submission
status and reasons, and reviewer read-only behavior. The regular artwork route
and submission record actions retain their existing behavior.

The frontend-only change is based on main 581707d and is on
feature/clean-exhibition-artwork-popups. All 609 frontend tests, the production
build, and the diff check passed. Production publication awaits authorization.
