# INKFIG-BIDI-1219

Owner: Codex. Requested 2026-12-19. Repository: inkfig-user-FE.

## Scope
Audit mixed Arabic/English user text across the application and publish to main.
Use automatic direction on text leaves and bidi isolation inside translated UI.
Preserve interface direction, numeric formatting, URL/email direction and stored text.

## Implementation
- Shared user-text CSS resolves newline-delimited paragraphs independently.
- Audited artwork views, cards, profiles, search, banners, notifications, submissions,
  exhibition details, moderation, category administration, settings and authoring forms.
- Native and themed select labels isolate their text without reversing control layout.
- Translated confirmation strings isolate interpolated names at display time.
- Canvas/XR exhibition labels resolve direction from the first letter, not any Arabic occurrence.
- No API changes. No migration required. No permission or storage changes.

## Verification
132 Node tests and 844 Vitest tests passed. Production build passed.
Chrome checked actual shared components in English/Arabic, light/dark and 390/1440px.
Each Arabic/English line aligned independently in a single multiline text node.
URLs and interface direction remained correct. Select geometry passed after its existing
chevron rotation finished. Browser fixtures are under tests/browser for repeatable inspection.
Physical phone and VR hardware were not tested.

## Publication
Based on origin/main f64945d. Fetch before the authorized direct-main push.
Automatic deployment is separate from verified source publication.
Rollback by reverting the focused fix commit.
