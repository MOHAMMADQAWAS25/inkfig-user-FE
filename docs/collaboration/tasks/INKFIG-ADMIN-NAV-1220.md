# INKFIG-ADMIN-NAV-1220 - Administration navigation
### Request
Hide the management tab for now. Keep autocomplete active.
### Changes
Remove the tab and lazy import, redirect bookmarks and share the landing-page selection with desktop and mobile navigation. Align role totals with the visible controls.
### Repositories
Codex integrates inkfig-user-FE only.
### Files
src/app/AppRouter.tsx src/features/admin/AdministrationTabs.tsx src/features/admin/RolesPage.tsx src/features/admin/administrationAccess.ts src/features/navigation/AppSidebar.tsx tests/admin-suggestions.test.tsx tests/role-deletion.test.tsx tests/foundation.test.mjs
### API
No contract changes. The web build excludes the management client.
### Database
No migration required.
### Permissions and scope
UI visibility only. Preserve full grant payloads, bundle confirmations, audit history and backend authorization.
### Frontend
Old links open an accessible administration page or the localized homepage.
### Verification
132 Node checks and 881 Vitest tests passed. Production build passed. The deployed entry and role editor assets matched the tested build. Checked both locales.
### Deployment
Direct Cloudflare release 64b12343-dd98-41ff-ba19-056ce5398355.
### Git
Independent main-based checkout. Skip repeat deployment on push.
### Notes
No content or role assignments removed.
