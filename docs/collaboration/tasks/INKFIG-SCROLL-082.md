# INKFIG-SCROLL-082

Codex completed the frontend change on 2026-12-15. Prepare the current page height before replacing the virtual feed. The browser can otherwise clamp deep scroll positions before the first frame. Release on scrollend or after 1.5 seconds. Keep history restoration instant.

Commit 2cae74d is on main and live. English desktop and Arabic mobile Chrome checks include deep and repeated Enter, category and group transitions and reduced motion.
