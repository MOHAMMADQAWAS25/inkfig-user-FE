# INKFIG-EXHIBITION-PARTICIPATION-ROLE-001

- Human owner and integration owner: a7mad.ishaq
- Agent session: fix/restrict-exhibition-participation-rollout
- Scope: remove exhibitions.participate from Supervisor, Admin, and System Administrator.
- Contract: ordinary User participation and elevated-role review continue. The current upload-only flow and public artwork visibility rules apply.
- Approval: owner approved pushing and applying this production grant migration.
- Deployment order: main-system production migration, then frontend.

- Verification: 126 source checks, 512 Vitest tests, TypeScript and production build passed.
- Frontend remains driven by the returned grant. Backend commit 0b1c749 reached main. Its first automated deployment run failed before executing any steps.
