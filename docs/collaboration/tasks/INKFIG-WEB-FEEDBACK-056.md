# INKFIG-WEB-FEEDBACK-056

Codex integrates inkfig-user-FE for the owner. No Flutter changes.

Web actions share timed feedback. Loading failures offer a localized retry and form validation stays in context.

No API changes. Distinguish network, service and rate limit failures from invalid credentials and verification codes.

Success lasts two seconds and action errors six. Keep interactive upload recovery controls and validation messages available until handled.

Failed optimistic likes, saves and follows must propagate back to the caller for rollback. A failed list request differs from an empty list.

Use LoadError for failed reads, FeedbackToast for action results and inline alerts for fields. Keep dialog feedback visible above the modal.

Retry the affected view or page. Keep existing items on pagination failures and distinguish failed read receipts from an empty inbox.

Check English and Arabic retry, rollback, error and success timing, sign-in service failures and mobile layout. Roll back the web build only.
