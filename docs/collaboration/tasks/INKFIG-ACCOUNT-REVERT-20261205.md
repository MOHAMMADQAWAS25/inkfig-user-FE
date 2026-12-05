# INKFIG-ACCOUNT-REVERT-20261205

The owner explicitly requested reverting all changes pushed under MOHAMMADQAWAS25
on December 5, 2026 in Asia/Hebron, including the responsive layout. GitHub shows
five pushes on frontend main, three on main backend main, and zero on user backend.
The activity matched eight frontend commits and four main backend commits under that
account. Runtime changes were reverted with new commits. Historical feature-log
and deployment entries provide the audit record. They were retained per the owner’s
append-only workflow.

## inkfig-user-FE

- Reverted the gallery, thumbnail renderer and device layout behavior introduced by 2fb44f0, 9eced4b and 8f94719.
- Restored the earlier homepage and authentication wallpapers, feed prefetch threshold, thumbnail rendering and previous feed column cap.

## Verification and release

- [passed] `npm test` (590 checks)
- [passed] `npm run build` with production API URLs
- [passed] `git diff --check`

Implementation `bbf196c`. The verified local build is prepared for direct Cloudflare deployment.
