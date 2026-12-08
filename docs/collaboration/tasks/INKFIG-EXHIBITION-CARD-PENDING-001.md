# INKFIG-EXHIBITION-CARD-PENDING-001

- Owner and integration owner: a7mad.ishaq
- Agent session: exhibition-card-pending-badges
- Scope: Exhibitions listing card badge for nonzero submission plus removal requests, top-right in both directions.
- Contract: Reuse permission-gated exhibition count query and realtime invalidation with the existing sidebar.
- Acceptance: Correct per-card totals, zero hidden, no new request per card, existing aggregate retained.

- Implementation: One shared cached count lookup for the listing. Card badge uses the existing red style and physical top-right placement in either direction.
- Verification: Frontend regression checks for combined count, matching card, and zero omission. Existing realtime counter tests apply.
- Rollout: Existing frontend workflow. No API or migration changes.

- Final positioning: Top-right in LTR and top-left in RTL, verified with Chromium geometry at 320 and 1440 px. Full tests and build passed. Owner approved main publication and production verification.
