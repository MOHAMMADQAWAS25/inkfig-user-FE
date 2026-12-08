# INKFIG-LIVE-TOASTS-001

- Owner and integration owner: a7mad.ishaq
- Agent session: live-notification-toasts
- Scope: Restore styled in-app live toasts with a bounded recent-notification request and no changes to the saved inbox or backend.
- Acceptance: New notifications display and dismiss, old items and duplicate events do not replay, and account changes clear state.
- Intended files: Notification toast component, notification client, sidebar socket handling and tests.

- Implementation: Existing WebSocket notification signal, bounded five-item batch with debounce, per-session deduplication, and six-second expiry.
- Verification: Frontend browser-component test covers baseline suppression, coalescing, deduplication and expiry. Existing full suite and build passed before integration. Final verification reruns on current main before publishing.
- Rollout: Standard frontend deployment only. No backend or database changes.
