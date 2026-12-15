/** Keep both rows of filters visible below the sticky search header. */
export function homeFeedTop() {
  const filters = document.getElementById("home-artwork-filters");
  const header = document.querySelector<HTMLElement>(".gallery-home > .gallery-header");
  if (!filters || !header) return 0;
  return Math.max(0, window.scrollY + filters.getBoundingClientRect().top - header.offsetHeight - 12);
}
