## INKFIG-VIEWER-LOCK-1220 · 2026-12-20
### Request
Make Viewer permissions read-only, including for the System Administrator.
### Changes
Make Viewer read-only in Roles and Permissions. No role assignments or grants change.
### Repositories
inkfig-user-system and inkfig-user-FE. Owner and Codex coordinate.
### Files
src/features/admin/RolesPage.tsx src/features/admin/roleCatalog.ts src/features/admin/roleEditor.css tests/role-editor.test.ts
### API
GET /api/v1/admin/roles returns read_only and the existing locked list. PUT /api/v1/admin/roles/viewer/permissions returns 403 before any write.
### Database
No migration.
### Permissions and scope
Only Viewer is locked. Role management stays exclusive to System Administrator.
### Frontend
Keep Viewer selectable with a lock icon and localized read-only label. Disable its switches, hide the review changes action and keep role creation and history available.
### Verification
132 Node and 853 Vitest passed. Build passed with chunk size warning. Chrome checked English desktop and Arabic mobile, no enabled Viewer switches or review action and 29 enabled switches per other built-in role.
### Deployment
Release user API then web and verify health and deployed assets.
### Git
Independent checkout from f46efe3 with duplicate CI deployment skipped.
### Notes
The frontend also locks Viewer with older catalog responses.
