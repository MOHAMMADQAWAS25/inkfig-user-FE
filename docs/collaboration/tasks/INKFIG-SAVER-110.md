# INKFIG-SAVER-110 — Explicit Data Saver modes

Frontend 6aab2dc was pushed to main and deployed directly to Cloudflare. Keep inkfig.data-saver.v1 values 1 and 0 for existing manual choices. Missing or invalid preferences mean Off. Only automatic reacts to saveData, 2g and slow-2g, with recovery and a local five-second notice. Clicking the notice opens Settings at the preference. Guests see the device control only.

130 Node and 759 Vitest checks passed. Build and bundle verification passed. Simulated network signals tested in Chrome. First English live reload timed out. Two complete reruns passed in English and Arabic. No API or database changes.
