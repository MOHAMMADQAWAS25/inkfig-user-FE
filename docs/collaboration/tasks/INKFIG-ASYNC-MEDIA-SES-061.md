# INKFIG-ASYNC-MEDIA-SES-061

Codex integrates the two APIs and inkfig-user-FE for the owner. No Flutter changes.

The browser now requests background publication for photos and videos and follows the job while navigating.

POST /works/{id}/publish?background=true can return 202 queued or processing. Poll GET /works/{id}/publication with the existing authenticated client. Legacy 204 and pending_review remain supported.

One upload per existing provider. Poll after 1, 2, 4 and 8 seconds, then every 15 seconds, stopping on completion, error, abort or timeout.

The backend owns the job. No media, credentials or signed URLs are saved for polling.

English and Arabic processing feedback permits browsing. Display the existing review notice for moderated uploads. The email logo is a static asset.

The server job continues if the tab closes. Toast tracking lasts while this session stays mounted. Retrying the same draft reuses a running job.

Release the user backend, main backend and web directly. Keep the Lambda origin for rollback and verify the email provider before removing any egress.
