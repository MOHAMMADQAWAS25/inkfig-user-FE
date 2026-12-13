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
