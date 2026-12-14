# INKFIG-ACTIVE-UPLOAD-CATEGORIES-047

Codex integrates inkfig-main-system and inkfig-user-FE for the owner. No Flutter changes.

Activate main migration 047 for Admin and System Administrator category removal. The web client handles retired categories on retry.

Existing GET /works/types supplies active choices. Rejected submission retries and recovered drafts refresh the catalog once when opened.

Filter restored IDs against active types before rendering or submitting, preserving their order. Keep historical artwork metadata intact.

work_types.delete permits deactivation only. New uploads and attempts require active types, while edits may keep previously assigned types.

The upload form warns in English or Arabic when it removes unavailable choices. Only visible active choices count toward the two-category limit.

When both old categories are retired, select a replacement before resubmitting. A remaining active secondary type becomes primary.

Verify a draft and rejected attempt after retiring either or both categories. Roll back the web build and revoke the two new role grants if necessary.
