# INKFIG-ORIGINAL-DOWNLOAD-001

- Owner and integration owner: MOHAMMADQAWAS25.
- Agent: Codex /root.
- Scope: Owner-only download from the profile Posts menu, using the original stored image or published video.
- Affected modules: Main works API, repository and storage adapters. Frontend profile menu and works API client.
- Acceptance: Owners receive the saved source including for exhibition works. Signed links expire. Anonymous callers receive 401 and other users receive 404.
- Dependencies: Existing Supabase and R2 storage. No migration required.
- Publication: Use the existing main workflows. Deploy main backend before frontend and verify the live button and downloads.
- GitHub issue: No authenticated issue-writing access established.
- Checkpoint: Implementation and automated verification. See the feature log for results and the handoff for remaining deployment checks.

## Production frontend

Source `cf8449a` was pushed and the local production build passed. GitHub run `47915635873` failed and production continued to serve its previous bundle. Wrangler's default authorization request was too broad for this release. The narrowed Workers authorization returned `invalid_client`. Resume with a credential scoped to publishing the existing InkFig Worker and verify an authenticated owner download.
