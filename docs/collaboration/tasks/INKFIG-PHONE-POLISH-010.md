# INKFIG-PHONE-POLISH-010

Integration owner is the session user. Frontend baseline is 1badb42.
Branch: fix/phone-artwork-profile-exhibitions. All three repositories were pulled.

Phone artwork details now grow with content. Exhibition previews scroll through
one outer container and support a directional swipe to dismiss. Artwork actions
are more compact and retain 44px touch targets. The initial phone page background
uses the saved or automatic theme before React starts to reduce first-paint flash.

Profile tabs retain their mounted galleries. Phone thumbnails load ahead of tab
selection and reserve their known aspect ratios. Swipe movement updates the track
and tab indicator directly, and shorter horizontal gestures switch tabs.
Exhibition listings use content-sized cards and stable banners. Exhibition toolbars
use a fixed two-column arrangement of controls.

No API or backend changes. No migration required. The frontend workflow owns deployment.
Checks include the full frontend suite, production build, and inert Edge fixtures
for long artwork details at 280px, 390px, 568px landscape, and desktop. Touch events
exercise exhibition dismissal in both directions. Physical-device flash timing
and Safari are outside that browser verification.
