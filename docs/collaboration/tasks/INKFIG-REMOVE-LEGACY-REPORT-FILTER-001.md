# INKFIG-REMOVE-LEGACY-REPORT-FILTER-001

- Human owner and integration owner: a7mad.ishaq. Agent: Codex frontend checkout.
- Issue link: authenticated issue access unavailable.
- Scope: remove Sexual content from the All Reports and Post Reports filter options. Preserve labels for historical report rows and keep Explicit Content available.
- Files: reportReasons.ts and report-live.test.tsx.
- Status: implemented on fix/remove-legacy-report-filter. Frontend only.
- Verification: production build and 126 source checks passed. The full run passed 547 tests and failed two assertions from an intermediate test edit. After correcting that edit, all 29 tests in the affected report suite passed.
