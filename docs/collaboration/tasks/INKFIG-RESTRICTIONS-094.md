# INKFIG-RESTRICTIONS-094

The admin directory distinguishes pending verification and owner deactivation from suspension in English and Arabic. It disables activation and omits the account restriction option where activation is invalid. A batch of new restriction notices rechecks affected open report forms, exhibition eligibility, banner eligibility and personal submissions. Unrelated shows and the public gallery do not reload.

GET /api/v1/admin/users and GET /api/v1/admin/users/{user_id}/restrictions add account_state (active, unverified, self_deactivated, admin_suspended). PATCH /api/v1/admin/users/{user_id}/status rejects owner deactivation or incomplete signup with 409. PUT /api/v1/reports/reporters/{user_id}/restriction restricts targets to users and supervisors. No new request fields.

Backend grants users.read, users.status.manage and reports.manage apply to the relevant administration operations. Existing hierarchy and self restrictions apply. Access to personal exhibition and reporting actions is checked by the server, including exhibitions.participate and reports.create. Notices confer no permissions.

System Administration shows inactive totals and separate status labels. Exhibition and reporting controls recheck eligibility on relevant notices. Existing loading, failure, and retry states remain. No new routes or polling.

Cloudflare version 2245f4a1-a25e-4696-b857-638e4f9514a8. Verified live HTML and JS/CSS hashes. No new environment variables or migrations. Main API and workers unchanged.

User API 7f76f61 and web fee267d on main. Roll back web first if required. Delivery of live notices is best effort. If a notice is missed, reopen the affected screen. Manual or timed account restoration never revives old tokens. Existing full exhibition blocks suspend withdrawals while participation-only blocks do not.

npm.cmd test -- --maxWorkers=2 (129 Node, 720 Vitest)

npm.cmd run build (existing chunk size warning)

Chrome fixtures for two-tab revocation, unrelated and relevant exhibition notices without gallery reloads

English and Arabic HTML and matching Cloudflare entry assets

Production health, guest and protected endpoints (12 checks)

Main backend regression suite (443 passed, 5 skipped), mypy and separate rollback test for exhibition restrictions
