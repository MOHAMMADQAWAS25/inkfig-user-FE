# INKFIG-SUPERVISOR-EXHIBITION-EDITING-001

- Human owner and integration owner: a7mad.ishaq
- Agent session: fix/restrict-exhibition-editing
- Scope: reserve exhibition creation, editing, and deletion for Admin and System Administrator. Supervisor retains review access.
- Modules: exhibition service authorization and exhibition page controls.
- Dependencies: existing administrator role check. No migration required.
- Status: implementing in independent checkouts. The participation ticket stays on its own branches.

- Verification: 126 source checks, 500 Vitest tests, TypeScript and production build passed.
- Next: publish after backend verification and release.
