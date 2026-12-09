# INKFIG-ADMIN-USER-MANAGEMENT-001

- Human owner and integration owner: a7mad.ishaq
- Agent session: fix/admin-user-management
- Scope: expose the existing User Management page to Admins with users.read.
- Acceptance: Admins can manage only Viewer, User and Supervisor accounts. System Administrators retain their current controls. Both navigation layouts expose the page.
- Files: AdminUsersPage, AppSidebar and the directory regression tests.
- Contract: existing account administration API and role ceiling. No API or schema changes.
- Status: implementing and verifying in the independent frontend checkout.

- Verification: 126 source checks and 499 Vitest tests passed. TypeScript and production build passed.
- Next step: publish to frontend main and check deployment.
