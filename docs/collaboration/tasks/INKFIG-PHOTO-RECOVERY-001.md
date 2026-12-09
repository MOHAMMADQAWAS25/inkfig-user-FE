# INKFIG-PHOTO-RECOVERY-001

Owner Mohammad Qawasmi. Web-only fix from main 29ceffd. Implementation f06c403.

Responsive feed images retry the API-provided artwork URL once. Profile and exhibition
cards, leaderboard entries and edit previews display a placeholder when unavailable.
Banner failures reuse the exhibition fallback. Profile, search, notification and report
avatars can show initials. Upload and crop explain corrupt files in the preview.
Mobile profile tabs keep their swipe layout and defer photo and video preview requests
until first activation. Backend, authorization and storage behavior stay the same.

Verified production build and 629 automated checks. Chromium reproduced the original
failures against the fixed build and checked lazy tab loading with distinct image URLs.
Local preview http://127.0.0.1:5198/en/?sample=broken uses simulated API responses.
Feature branch published for local review. No production release.
