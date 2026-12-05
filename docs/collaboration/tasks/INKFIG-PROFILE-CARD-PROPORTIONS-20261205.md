# INKFIG-PROFILE-CARD-PROPORTIONS-20261205

The owner asked to restore the expected appearance of profile artwork cards.
Implementation b8faba8 is scoped to Posts, Saved, and Likes. The artwork image
uses its existing metadata to reserve the correct aspect ratio before loading
and uses its natural ratio once decoded. Profile columns use actual card sizes
during layout. The existing image source, thumbnail behavior, and card controls
remain in use.

In the production baseline, all three delayed desktop fixtures started at zero
height. In the fixed build they reserved 571, 116, and 279 px at a card width of
279 px and kept those heights when loaded. Equivalent measured mobile heights
also remained stable. All 590 frontend checks and the production build passed.
Fixture-backed Playwright verification passed in all three profile tabs on
the deployed desktop and mobile layouts.

Cloudflare Worker version 684cf865-d42e-48f0-99cf-c54d15145317 serves the fix.
Deployment was direct. No API, storage, or database changes were needed.
