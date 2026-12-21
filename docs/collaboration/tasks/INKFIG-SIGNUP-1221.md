## INKFIG-SIGNUP-1221 - Localized signup validation
### Request
Review incoming changes, migrate the catalog and release.
### Changes
Use InkFig messages for invalid signup data, retain independent errors across edits, and associate each inline message with the visible control. Clear a stale password mismatch when either password changes.
### Repositories
Frontend release based on 923c022. Account service dbf7691 unchanged. Main backend ac0c14e contained SQL only.
### Files
SignupPage.tsx, PasswordField.tsx, DateOfBirthField.tsx, ThemedSelect.tsx, resources.ts and auth-media-design.test.tsx.
### API
Existing registration payload and server validation unchanged.
### Database
Main migration 070 removed the unused Digital Line Art category. Verified the ledger and unchanged count of 15 works. No frontend database changes.
### Permissions and scope
No access changes. Regression checks used invalid input and no registration calls.
### Frontend
English and Arabic required and format errors use the selected locale and identify invalid controls.
### Verification
134 Node and 883 Vitest tests passed. TypeScript build and production API guard passed. Backend 526 passed, 7 optional tests skipped, mypy clean. Tested SQL on four synthetic PostgreSQL cases and repeated execution. Production Chrome checked both signup locales at 390px, desktop home, both health checks and catalog of 22 types.
### Deployment
Direct Cloudflare release 89ef67cc-7ecf-4358-9b4f-38497b037993. Previous release 3645b910-5902-4260-8bdf-8fa8a51c1221. No Lambda or EC2 runtime diff.
### Git
Isolated release checkout. Publish to main with duplicate CI release skipped after local verification.
### Notes
No live account creation. Unrelated local changes in the original checkouts remain untouched.
