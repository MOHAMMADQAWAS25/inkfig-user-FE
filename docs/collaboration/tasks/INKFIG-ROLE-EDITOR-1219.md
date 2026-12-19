## INKFIG-ROLE-EDITOR-1219 · 2026-12-19
### Request
Let the System Administrator grant and revoke role permissions and create assignable custom roles with zero grants.
### Changes
Add bilingual role management and live permission refresh. Separate exhibition review from creation/editing and admin-only deletion. Keep existing assignments and invalidate sessions on reassignment.
### Repositories
inkfig-user-system, inkfig-main-system, inkfig-user-FE. Owner and Codex coordinate.
### Files
src/app/AppRouter.tsx src/features/admin/AdminUsersPage.tsx src/features/admin/AdministrationTabs.tsx src/features/auth/AuthContext.tsx src/features/auth/authenticationApi.ts src/features/exhibitions/ExhibitionsPage.tsx src/features/exhibitions/ExhibitionToolbar.tsx src/features/exhibitions/MyExhibitionSubmissionsPage.tsx src/features/navigation/AppSidebar.tsx src/features/navigation/MobileNavigation.tsx src/features/notifications/LiveNotifications.tsx src/shared/types.ts tests/exhibitions.test.tsx tests/report-permissions.test.ts src/features/admin/RolesPage.tsx src/features/admin/roleCatalog.ts src/features/admin/roleEditor.css tests/role-editor.test.ts
### API
User API /api/v1/admin/roles GET, POST, PUT /{code}/permissions, GET /options, /history and /access. Assignment uses PATCH /admin/users/{id}/role. WebSocket access.changed refreshes current rights.
### Database
No migration required in this repository. Depends on user migration 036.
### Permissions and scope
System Administrator and Viewer are protected. Default User is limited to personal actions. Admin can only assign regular built-in roles below its level. Custom roles have unique codes and ranks 41 through 79. Account eligibility and other business rules remain independent of grants.
### Frontend
System administration, Roles & Permissions, User Management assignment. Show dependent permission changes and affected account counts before saving.
### Verification
Production build, 132 Node and 847 Vitest tests. Chrome with synthetic catalog and session in English and Arabic. Check mobile role strip, history, grants, and review dialog.
### Deployment
Release migration 036, user API, main API and web in that order. Direct release. Verify health and protected routes.
### Git
Independent checkout from 22798bc, main with duplicate CI deployment skipped.
### Notes
Audit history starts with this feature. Never remove the new permissions while their APIs are active.
