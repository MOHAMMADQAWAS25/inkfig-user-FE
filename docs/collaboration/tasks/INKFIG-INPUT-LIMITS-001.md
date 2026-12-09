# INKFIG-INPUT-LIMITS-001

- Human owner and integration owner: a7mad.ishaq
- Agent session: fix/requested-input-limits
- Scope: requested form, search, video and moderation validation limits only.
- Dependencies: coordinated frontend and API rollout. Main-system audit migration must precede the writer.
- Status: implementing on isolated branches. Preserve existing stored values and prior pending tickets.

- Overlap: the separate, unpublished moderation notification ticket also edits Reports confirmation. Keep these new 3–255 limits and keep any notification-specific text when integrating that ticket.

- Verification: 126 source checks and 511 Vitest tests passed. TypeScript and production build passed.
- Next step: coordinate the three deployments and apply the audit migration after explicit approval.
