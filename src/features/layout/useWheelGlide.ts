import { useEffect, type RefObject } from "react";
import { useRouteActivity } from "../../app/RouteActivity";

const EASING_TIME_MS = 76;
const MIN_WHEEL_DELTA_PX = 60;

function isWithinScroller(element: Element, root: HTMLElement): boolean {
  for (let node: Element | null = element; node && node !== root; node = node.parentElement) {
    if (node.scrollHeight > node.clientHeight + 1 && /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)) {
      return true;
    }
  }
  return false;
}

export function useWheelGlide(
  surfaceRef: RefObject<HTMLElement | null>,
  { enabled = true, scrollContainer = false } = {},
) {
  const routeActive = useRouteActivity();
  useEffect(() => {
    const surface = surfaceRef.current;
    const scroller = scrollContainer ? surface : document.scrollingElement;
    if (!enabled || !routeActive || !surface || !scroller || !window.matchMedia) return;

    const desktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number | null = null;
    let target = 0;
    let position = 0;
    let lastApplied = 0;
    let lastFrame = 0;
    const scrollPosition = () => scrollContainer ? scroller.scrollTop : window.scrollY;
    const pageIsLocked = () => !scrollContainer && document.body.style.position === "fixed";

    function stop() {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
    }

    const animate = (time: number) => {
      if (pageIsLocked() || Math.abs(scrollPosition() - lastApplied) > 2) {
        stop();
        return;
      }
      const elapsed = Math.max(0, Math.min(time - lastFrame, 32));
      lastFrame = time;
      position += (target - position) * (1 - Math.exp(-elapsed / EASING_TIME_MS));
      const settled = Math.abs(target - position) < 0.75;
      const options: ScrollToOptions = { top: settled ? target : position, behavior: "instant" };
      if (scrollContainer) scroller.scrollTo(options);
      else window.scrollTo(options);
      lastApplied = scrollPosition();
      frame = settled ? null : window.requestAnimationFrame(animate);
    };

    const onWheel = (event: WheelEvent) => {
      const { deltaMode, deltaX, deltaY } = event;
      // Browsers do not expose a reliable wheel or trackpad hardware identifier.
      // Small pixel deltas keep the native path for precision gestures.
      if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey ||
          event.altKey || !deltaY || Math.abs(deltaX) > Math.abs(deltaY) ||
          (deltaMode === WheelEvent.DOM_DELTA_PIXEL && Math.abs(deltaY) < MIN_WHEEL_DELTA_PX) ||
          !(event.target instanceof Element) || event.target.closest('input, textarea, select, [contenteditable="true"]') ||
          isWithinScroller(event.target, surface) || pageIsLocked() ||
          document.querySelector('dialog[open], [role="dialog"][aria-modal="true"]')) {
        stop();
        return;
      }
      const viewport = scroller.clientHeight;
      const limit = Math.max(0, scroller.scrollHeight - viewport);
      const current = scrollPosition();
      if (frame !== null && (Math.sign(target - current) !== Math.sign(deltaY) || Math.abs(current - lastApplied) > 2)) stop();
      const scale = deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : deltaMode === WheelEvent.DOM_DELTA_PAGE ? viewport : 1;
      const step = Math.max(-viewport, Math.min(viewport, deltaY * scale));
      target = Math.max(0, Math.min(limit, (frame === null ? current : target) + step));
      if (frame === null && target === current) return;

      event.preventDefault();
      if (frame === null) {
        position = lastApplied = current;
        lastFrame = performance.now();
        frame = window.requestAnimationFrame(animate);
      }
    };

    const syncWheelListener = () => {
      stop();
      surface.removeEventListener("wheel", onWheel);
      if (desktopPointer.matches && !reducedMotion.matches) {
        surface.addEventListener("wheel", onWheel, { passive: false });
      }
    };
    syncWheelListener();
    desktopPointer.addEventListener?.("change", syncWheelListener);
    reducedMotion.addEventListener?.("change", syncWheelListener);
    window.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", stop);
    window.addEventListener("blur", stop);
    return () => {
      stop();
      surface.removeEventListener("wheel", onWheel);
      desktopPointer.removeEventListener?.("change", syncWheelListener);
      reducedMotion.removeEventListener?.("change", syncWheelListener);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
      window.removeEventListener("blur", stop);
    };
  }, [enabled, routeActive, scrollContainer, surfaceRef]);
}
