const prefersReducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Replacing the virtual feed can collapse the page for one layout pass.
// Keep the current scroll position reachable until the browser finishes sliding.
let releaseHeight: (() => void) | undefined;
export function prepareHomeFeedScroll() {
  const home = document.querySelector<HTMLElement>(".gallery-home");
  const start = window.scrollY;
  releaseHeight?.();
  if (!home || start <= 0 || prefersReducedMotion()) return;
  home.style.minHeight = `${start + window.innerHeight}px`;
  home.style.overflowAnchor = "none";
  const timeout = window.setTimeout(release, 1500);
  function release() {
    window.clearTimeout(timeout);
    window.removeEventListener("scrollend", release);
    home?.style.removeProperty("min-height");
    home?.style.removeProperty("overflow-anchor");
    releaseHeight = undefined;
  }
  releaseHeight = release;
  window.addEventListener("scrollend", release);
}

/** Keep both rows of filters visible below the sticky search header. */
export function scrollToHomeFeed() {
  const filters = document.getElementById("home-artwork-filters");
  const header = document.querySelector<HTMLElement>(".gallery-home > .gallery-header");
  if (!filters || !header) return;
  const top = Math.max(0, window.scrollY + filters.getBoundingClientRect().top - header.offsetHeight - 12);
  window.scrollTo({ top, behavior: prefersReducedMotion() ? "instant" : "smooth" });
}
