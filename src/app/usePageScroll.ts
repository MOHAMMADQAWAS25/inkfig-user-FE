import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { homeFeedTop } from "../features/home/homeFeedScroll";
import type { ArtworkBackground } from "../features/works/artworkNavigation";

// History can return before the gallery has loaded. Watch only while the
// position is unreachable and allow one paint for browser scroll anchoring.
function restorePosition(top: number) {
  const apply = () => window.scrollTo({ top, behavior: "instant" });
  apply();
  if (!top || typeof ResizeObserver === "undefined") return;

  let frame = 0;
  const check = () => {
    if (frame) return;
    if (window.scrollY !== top) apply();
    if (window.scrollY < top - 1) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (window.scrollY !== top) apply();
      if (window.scrollY >= top - 1) stop();
    });
  };
  const observer = new ResizeObserver(check);
  const inputs = ["wheel", "touchstart", "pointerdown", "keydown"];
  const timeout = window.setTimeout(stop, 10000);
  function stop() {
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.clearTimeout(timeout);
    for (const event of inputs) window.removeEventListener(event, stop, true);
  }
  for (const event of inputs) window.addEventListener(event, stop, { capture: true, passive: true });
  observer.observe(document.body);
  if (window.scrollY >= top - 1) check();
  return stop;
}

export function usePageScroll(background: ArtworkBackground | null) {
  const location = useLocation();
  const navigation = useNavigationType();
  const previous = useRef({ location, background });
  const positions = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    const original = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = original; };
  }, []);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = { location, background };
    const history = positions.current;
    const returning = navigation === "POP";
    const changedPage = from.location.pathname !== location.pathname;
    const changedFeed = /^\/(en|ar)\/?$/.test(location.pathname) && from.location.search !== location.search;
    // Same-page modal entries and tab switches manage their own focus/scroll.
    const modal = location.state?.exhibitionArtworkPopup || location.state?.artworkOriginalImage;
    const reset = !returning && location.state?.resetScroll && !modal;
    let cancel: (() => void) | undefined;
    // Read the real navigation type here, above the background Routes location override.
    const alignFeed = !returning && !reset && location.state?.scrollToFeed;
    if (from.location.key !== location.key && alignFeed) {
      window.scrollTo({ top: homeFeedTop(), behavior: "instant" });
    } else if (from.location.key !== location.key && (changedPage || changedFeed || reset)) {
      const gallery = from.background?.location.key === location.key ? from.background : null;
      const top = returning ? gallery?.scrollY ?? history.get(location.key) ?? 0 : 0;
      cancel = restorePosition(top);
    }

    // Keys distinguish separate visits to the same URL. A locked desktop
    // dialog temporarily fixes the body at zero and must not replace its offset.
    let y = Math.max(0, window.scrollY);
    const remember = () => {
      if (document.body.style.position !== "fixed") y = Math.max(0, window.scrollY);
    };
    window.addEventListener("scroll", remember, { passive: true });
    return () => {
      cancel?.();
      window.removeEventListener("scroll", remember);
      history.delete(location.key);
      history.set(location.key, y);
      if (history.size > 100) history.delete(history.keys().next().value!);
    };
  }, [location, navigation, background]);
}
