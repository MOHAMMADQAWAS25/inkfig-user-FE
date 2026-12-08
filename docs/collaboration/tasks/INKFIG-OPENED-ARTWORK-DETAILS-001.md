# INKFIG-OPENED-ARTWORK-DETAILS-001

Integration owner is the InkFig project owner. Agent is Codex. This is the local
task identifier. No GitHub issue was created.

The React web frontend uses the regular artwork viewer as the reference for
media, artist identity, tags, descriptions, links, and disclosure controls.
Gallery, leaderboard, personal submissions, review submissions, and artwork
reports use the shared presentation. Voting, submission status and reasons,
and report moderation remain in their existing flows.

Public exhibition previews use the related artwork cursor endpoint on demand.
Private submission and management previews retain their original scope.
The frontend relies on the existing API and authorization contracts.

The feature branch is based on frontend main 700959e. Verification passed with
126 Node tests, 482 Vitest tests, and the TypeScript, Vite, and SEO build.
Browser and device visuals await review. The next release step is to integrate
the feature branch when the owner authorizes publication on main.
