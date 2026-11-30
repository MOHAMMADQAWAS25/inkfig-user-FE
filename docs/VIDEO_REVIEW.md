# Local video review

Run `npm ci`, then start the fixture API in one terminal:

```sh
node scripts/video-review-server.cjs
```

To enable the fallback encoder, install FFmpeg from its official distribution and put it on PATH or set `INKFIG_REVIEW_FFMPEG` to its executable path. The browser encoding path does not require FFmpeg. Fixture media persists in the operating system's temporary directory under `inkfig-video-review-media`.

In a second terminal, set both `VITE_MAIN_API_BASE_URL` and `VITE_USER_API_BASE_URL` to `/api/v1`, then run:

```sh
npm run dev -- --host 127.0.0.1 --port 4180 --strictPort --mode video-review
```

Open http://127.0.0.1:4180/en/upload. Use a short MP4 or WebM, add a title, select Video, choose a thumbnail, and publish. Verify that the poster remains on refresh, hover is muted, and detail playback starts on demand. The fixture uses a synthetic local user. Production authentication is untouched.

Production scope still open: validated R2 upload and publication, persistent media metadata, access checks and cleanup, and budgeted Voyage indexing after publishing. Text search in the fixture only matches title and description. Do not treat fixture validation as production media validation.
