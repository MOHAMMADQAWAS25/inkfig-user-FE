# INKFIG-MODERATED-ARTWORK-NOTIFICATION-001

- Human owner and integration owner: a7mad.ishaq
- Agent session: fix/moderated-artwork-notification
- Scope: notify artwork owners after moderation deletion, with the deleted title and reviewer reason.
- Contract: work_deleted event plus title snapshot and existing reason field. WebSocket sends the existing recipient-only invalidation.
- Files: work moderation repository, user notifications migration and API, notification panel and toast.
- Rollout dependency: user-system migration and reader, then frontend renderer, then main-system writer.
- Status: implementing in independent checkouts.

- Verification: 126 source checks, 501 Vitest tests and 27 targeted tests (including report and toast coverage) passed. TypeScript and production build passed.
- Next step: publish in rollout order after explicit approval for the production migration.
