## INKFIG-ROLE-SYNC-1220 · 2026-12-20
### Request
Verify grants, revocations, and custom roles across protected actions and active sessions.
### Changes
Refresh active sessions and honor current permissions in navigation and moderation. Use explicit grants for actions. Show all dependent changes before save. Preserve existing assignments. Restriction responses include can_report and can_participate. Shared suggestion management uses suggestions.manage.
### Repositories
inkfig-user-system, inkfig-main-system, inkfig-user-FE. Owner and Codex coordinate.
### Files
src/features/admin/AdminReportsPage.tsx src/features/admin/AdminSuggestions.tsx src/features/admin/AdministrationTabs.tsx src/features/admin/RestrictionsDialog.tsx src/features/admin/administrationApi.ts src/features/admin/roleCatalog.ts src/features/auth/AuthContext.tsx src/features/exhibitions/ExhibitionWorkMenu.tsx src/features/exhibitions/MyExhibitionSubmissionsPage.tsx src/features/home/GallerySearch.tsx src/features/home/HomePage.tsx src/features/home/useSearchHistory.ts src/features/navigation/AppSidebar.tsx src/features/navigation/MobileNavigation.tsx src/features/settings/SettingsPage.tsx src/features/works/ArtworkHeader.tsx src/features/works/ArtworkPage.tsx tests/admin-suggestions.test.tsx tests/admin-user-pagination.test.tsx tests/artwork-header.test.tsx tests/artwork-page.test.tsx tests/backup-email.test.tsx tests/exhibitions.test.tsx tests/gallery-interactions.test.tsx tests/mobile-navigation.test.tsx tests/role-editor.test.ts tests/access-sync.test.tsx
### API
User API /api/v1/admin/roles GET, POST, PUT /{code}/permissions, GET /options, /history and /access. Assignment uses PATCH /admin/users/{id}/role. WebSocket access.changed refreshes current rights.
### Database
User migration 20261220_037_suggestion_permission.sql seeds Admin and System Administrator only on first installation. Apply before backend updates.
### Permissions and scope
All 29 grants are editable, including on Viewer and the default signup role. The active System Administrator retains editor access by role. No other role gains the editor through system.manage. Target hierarchy, account verification, exhibition eligibility and block checks still apply.
### Frontend
System administration, Roles & Permissions, User Management assignment. Refresh grants on access.changed and check visible tabs every minute. Reset cached and mounted views on real access changes.
### Verification
132 Node and 852 Vitest passed. Production build passed with chunk size warning. Local Chromium with fixtures showed 29 enabled controls for each built-in role and no page overflow on English desktop and Arabic mobile.
### Deployment
Apply 037 then release APIs before the frontend. Verify role controls, health, anonymous denial and deployed assets.
### Git
Independent checkout from c7c8e2d, main with duplicate CI deployment skipped.
### Notes
New signups inherit User permissions. Treat changes to this role as affecting future signups too.
