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

## Voyage indexing

Set these environment variables for the fixture process before starting it:

- `INKFIG_VIDEO_INDEX_PYTHON`: Python executable with the main backend's dependencies installed.
- `INKFIG_VIDEO_INDEX_BACKEND_DIR`: absolute path to the main backend checkout with `scripts/index_review_video.py`.
- `INKFIG_VIDEO_INDEX_ENV_FILE`: absolute path to a backend settings file with Voyage credentials and a database URL for read-only access to the current tag catalog and its model vectors.
- `INKFIG_REVIEW_FFMPEG`: FFmpeg executable if it is outside PATH. Indexing requires FFmpeg for both MP4 and WebM.

When configured, the fixture creates a reduced MP4 for Voyage and retains the original preview clip. It saves the returned vector and up to five catalog tags with similarities of at least 0.30. The work details API includes the tags, similarity scores, and shares. Search also compares the text embedding with saved video vectors. With indexing disabled, the fixture uses title and description search.

Production uploads, R2 storage, and production indexing are separate from this fixture.
