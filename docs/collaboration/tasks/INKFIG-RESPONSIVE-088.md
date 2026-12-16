# INKFIG-RESPONSIVE-088

2026-12-16. Owner approved the 15 responsive previews for InkFig web. Codex integrated on feat/responsive-088 from the deployed frontend fb66dd3. The fast-forward to c61ac2f keeps the already live reviewer badge from 087. No backend, data, access, route or dependency changes.

- Narrow phones use bilingual category cards, report and content review cards, larger form targets, compact exhibition headings, full-width profile counters and a narrow creator layout.
- Short windows adjust banner controls, the leaderboard and the navigation rail. Tablet Settings keeps the form below its tabs at 721–820 px. The Arabic avatar menu opens inwards.
- Wide review rows keep three equal warning slots. No change to moderation or publication rules.

Local verification used the production build with simulated API responses in Chrome. 52 language and page states across 13 viewports gave 676 checks without document overflow or recorded page errors. 60 interaction checks passed on rerun. The horizontal category strip scrolls intentionally. Local comparisons use sample data. No physical devices tested.

129 Node tests and 699 Vitest tests passed with two workers. The build passed with the large chunk warning. The preceding three-worker run timed out on three exhibition restriction menu tests while browser checks were running. Assertions were unchanged.

Direct Cloudflare release 9fe67861-08dd-4b3f-98b8-385cd4e8989b. Both home shells, English login and Arabic exhibition returned HTTP 200 with the current assets. Live entry CSS and JS SHA-256 matched dist. Keep 087 in any rollback. Check real iOS safe areas, Android keyboard and landscape rotation on hardware when available.
