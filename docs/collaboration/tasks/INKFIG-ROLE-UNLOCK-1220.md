## INKFIG-ROLE-UNLOCK-1220 · 2026-12-20
### Request
Remove every role editor permission lock for the System Administrator.
### Changes
Unlock all role switches and display permission dependencies. Use explicit grants for actions. Show all dependent changes before save. Keep existing assignments and permission rows unchanged.
### Repositories
inkfig-user-system, inkfig-main-system, inkfig-user-FE. Owner and Codex coordinate.
### Files
src/features/admin/AdminUsersPage.tsx src/features/admin/AdministrationTabs.tsx src/features/admin/RolesPage.tsx src/features/admin/roleCatalog.ts src/features/admin/roleEditor.css src/features/auth/AuthContext.tsx src/features/notifications/LiveNotifications.tsx tests/report-live.test.tsx tests/report-permissions.test.ts tests/role-editor.test.ts
### API
User API /api/v1/admin/roles GET, POST, PUT /{code}/permissions, GET /options, /history and /access. Assignment uses PATCH /admin/users/{id}/role. WebSocket access.changed refreshes current rights.
### Database
No migration required. Uses the existing role catalog and audit ledger.
### Permissions and scope
All 28 grants are editable, including on Viewer and the default signup role. The active System Administrator retains editor access by role. No other role gains the editor through system.manage. Target hierarchy, account verification, exhibition eligibility and block checks still apply.
### Frontend
System administration, Roles & Permissions, User Management assignment. Show dependent permission changes and affected account counts before saving.
### Verification
Production build, Node and Vitest suites, browser checks with test session and all five roles.
### Deployment
Release APIs before the frontend. Verify role controls, health, anonymous denial and deployed assets.
### Git
Independent checkout from 158f463, main with duplicate CI deployment skipped.
### Notes
New signups inherit User permissions. Treat changes to this role as affecting future signups too.
