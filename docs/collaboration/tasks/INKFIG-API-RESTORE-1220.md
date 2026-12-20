# INKFIG-API-RESTORE-1220 - Restore public API connections
### Request
Investigate login connection refusal on the live site.
### Changes
The last direct build lacked both public addresses and used development defaults. Set production defaults in Vite's production environment file. Check generated JavaScript in Wrangler before publishing.
### Repositories
Codex integrates inkfig-user-FE only.
### Files
.env.production, wrangler.jsonc, scripts/check-production-apis.mjs, tests/production-apis.test.mjs
### API
Use the existing production user and main API origins. No contract changes.
### Database
No migration required.
### Permissions and scope
No access or account changes. Development retains local APIs.
### Frontend
Refresh a previously opened tab to load the corrected entry and shared API module.
### Verification
134 Node and 881 Vitest tests passed. Production build with no shell overrides matched the deployed entry and shared module. Wrangler dry run accepted it and rejected an isolated localhost build. Both health checks and login preflight returned 200. No credentialed login attempted.
### Deployment
Restored directly on Cloudflare version 1029d886-9793-45d0-8514-5c00296c7193. The guard runs locally before deployment.
### Git
Isolated main checkout. Skip duplicate cloud release.
### Notes
Inspect the shared JS asset as well as the HTML entry in future release checks.
