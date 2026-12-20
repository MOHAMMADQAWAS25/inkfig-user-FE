# Mobile dark authentication background

The mobile transparency rule now matches the specificity of the desktop dark fallback and wins by source order. The shared root image remains fixed, and scroll, scrollbar and overscroll rules are unchanged. This covers sign-in, signup, password reset and verification.

Chrome at 390px confirmed the correct image, transparency and fixed attachment in both themes on all four routes. Desktop dark retains its original image layer. No API changes. No migration required.

## Follow-up: fixed viewport layer

Mobile now reuses the existing fixed watercolor layers with a stable large viewport height, cover sizing and no repeat. The document continues to scroll independently. Chrome checked both themes on all four auth routes before and after scrolling at 390 × 400.
