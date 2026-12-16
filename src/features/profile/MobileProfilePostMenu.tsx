import { MoreHorizontal } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./mobileProfilePostMenu.css";

const menuGap = 4;
const viewportInset = 12;

export function MobileProfilePostMenu({ label, children }: {
  label: string;
  children: (dismiss: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const button = trigger.current;
    const layer = dialog.current;
    const menu = panel.current;
    if (!open || !button || !layer || !menu) return;

    // Measure the button once so scrolling the feed cannot move the open menu.
    const anchor = button.getBoundingClientRect();
    const viewport = window.visualViewport;
    const viewLeft = viewport?.offsetLeft ?? 0;
    const viewTop = viewport?.offsetTop ?? 0;
    const viewWidth = viewport?.width ?? window.innerWidth;
    const viewBottom = viewTop + (viewport?.height ?? window.innerHeight);
    const dockTop = document.querySelector(".mobile-bottom-nav")?.getBoundingClientRect().top;
    const topEdge = viewTop + viewportInset;
    const bottomEdge = Math.min(viewBottom, dockTop != null && dockTop > topEdge ? dockTop : viewBottom) - viewportInset;

    if (typeof layer.showModal === "function") layer.showModal();
    else layer.setAttribute("open", "");
    const layerRect = layer.getBoundingClientRect();
    menu.style.maxWidth = Math.max(0, viewWidth - 2 * viewportInset) + "px";
    const width = menu.offsetWidth;
    const preferredLeft = getComputedStyle(button).direction === "rtl" ? anchor.left : anchor.right - width;
    const left = Math.max(viewLeft + viewportInset, Math.min(preferredLeft, viewLeft + viewWidth - viewportInset - width));
    const naturalHeight = menu.offsetHeight;
    const belowAnchor = anchor.bottom + menuGap;
    const aboveAnchor = anchor.top - menuGap;
    const roomBelow = bottomEdge - belowAnchor;
    const roomAbove = aboveAnchor - topEdge;
    const opensAbove = naturalHeight > roomBelow && roomAbove > roomBelow;

    menu.dataset.placement = opensAbove ? "above" : "below";
    menu.style.left = left - layerRect.left + "px";
    menu.style.top = (opensAbove ? aboveAnchor : belowAnchor) - layerRect.top + "px";
    menu.style.maxHeight = Math.max(0, opensAbove ? roomAbove : roomBelow) + "px";
    menu.focus({ preventScroll: true });

    const openingWidth = window.innerWidth;
    const closeOnWidthChange = () => {
      if (window.innerWidth !== openingWidth) setOpen(false);
    };
    window.addEventListener("resize", closeOnWidthChange);
    return () => {
      window.removeEventListener("resize", closeOnWidthChange);
      layer.close?.();
    };
  }, [open]);

  const dismiss = () => {
    dialog.current?.close?.();
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  return <>
    <button ref={trigger} type="button" className="mobile-profile-post-menu-trigger"
      aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
      <MoreHorizontal size={19} aria-hidden="true" />
    </button>
    {open && createPortal(
      <dialog ref={dialog} className="mobile-profile-post-menu" aria-label={label}
        onCancel={event => { event.preventDefault(); dismiss(); }}
        onClick={event => { if (event.target === event.currentTarget) dismiss(); }}>
        <div ref={panel} className="mobile-profile-post-menu-panel" tabIndex={-1}>{children(dismiss)}</div>
      </dialog>, document.body,
    )}
  </>;
}
