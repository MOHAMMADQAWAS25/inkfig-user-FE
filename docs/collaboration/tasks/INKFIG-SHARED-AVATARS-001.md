# INKFIG-SHARED-AVATARS-001

- Human owner and integration owner: a7mad.ishaq. Agent: Codex shared-avatars checkout.
- Issue link: authenticated issue access unavailable.
- Objective: share avatar rendering and match the artwork card's fallback across frontend surfaces while retaining local sizes.
- Scope: profile avatar component, feed, mobile navigation, exhibition submission identity, profile connections, reports, avatar styles and associated tests.
- Contracts: existing avatar URLs and display names. Reporters without an avatar URL in the existing payload still use initials.
- Status: implemented on fix/shared-avatars from 5b26a30. Next step: complete frontend verification and release when authorized.
- Verification: 126 source checks, 549 frontend tests, and production build passed. Visual checks on physical devices remain pending.
- Owner revision: share only the initials markup and CSS. Restored the baseline image tags, CSS, data sources and error handlers. Keep local pending explicit release approval.
- Revision verification: original image markup matched in every edited component, original artwork photo stylesheet matched, and the original tests passed (126 source checks, 549 frontend tests). Production build passed.
- Follow-up on fix/navbar-fallback-avatar: stripped the navbar trigger gradient, border and open shadow only when its direct child is a fallback initial. Real photo summaries retain the original rules.
- Follow-up verification: 127 source checks, 549 frontend tests and production build passed. Physical-device visual check pending.
- Owner requested rollback of all three avatar commits. Frontend source and tests restored to the 5b26a30 snapshot on revert/avatar-unification.
- Rollback verification: 126 source checks and 549 frontend tests passed, with Vitest using one worker after a first-login timing failure on parallel runs. Production build passed.
- Follow-up: fix/navbar-initial-background removes only the inner initial background and inherits the navbar text color. Owner approved publishing to main.
- Follow-up verification: 126 source checks, 549 frontend tests with two workers, and the production build passed.
