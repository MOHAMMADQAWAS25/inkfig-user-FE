import { MoreHorizontal } from "lucide-react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./mobileProfilePostMenu.css";

const menuGap = 8;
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
    const card = button?.closest(".artwork-card");
    if (!open || !button || !layer || !menu || !card) return;

    const viewport = window.visualViewport;
    const position = () => {
      const layerRect = layer.getBoundingClientRect();
      const anchor = button.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const viewLeft = viewport?.offsetLeft ?? 0;
      const viewTop = viewport?.offsetTop ?? 0;
      const viewWidth = viewport?.width ?? window.innerWidth;
      const viewBottom = viewTop + (viewport?.height ?? window.innerHeight);
      const dockTop = document.querySelector(".mobile-bottom-nav")?.getBoundingClientRect().top;
      const topEdge = viewTop + viewportInset;
      const bottomEdge = Math.min(viewBottom, dockTop != null && dockTop > topEdge ? dockTop : viewBottom) - viewportInset;
      const screenRoom = Math.max(0, bottomEdge - topEdge);

      menu.style.maxWidth = Math.max(0, viewWidth - 2 * viewportInset) + "px";
      const width = menu.offsetWidth;
      const preferredLeft = getComputedStyle(button).direction === "rtl" ? anchor.left : anchor.right - width;
      const left = Math.max(viewLeft + viewportInset, Math.min(preferredLeft, viewLeft + viewWidth - viewportInset - width));

      const naturalHeight = menu.scrollHeight + menu.offsetHeight - menu.clientHeight;
      const belowAnchor = anchor.bottom + menuGap;
      const aboveCard = cardRect.top - menuGap;
      const opensAbove = belowAnchor + naturalHeight > bottomEdge;
      const roomAbove = aboveCard - topEdge;
      // When the card reaches the top edge, use the visible area and let
      // the menu scroll instead of moving any cards.
      const room = opensAbove && roomAbove >= 48 ? roomAbove : screenRoom;
      const top = opensAbove ? Math.max(topEdge, aboveCard - Math.min(naturalHeight, room)) : belowAnchor;

      menu.style.left = left - layerRect.left + "px";
      menu.style.top = top - layerRect.top + "px";
      menu.style.maxHeight = room + "px";
    };

    if (typeof layer.showModal === "function") layer.showModal();
    else layer.setAttribute("open", "");
    position();
    menu.focus({ preventScroll: true });
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(position);
    observer?.observe(menu);
    window.addEventListener("scroll", position, { passive: true });
    window.addEventListener("resize", position);
    viewport?.addEventListener("resize", position);
    viewport?.addEventListener("scroll", position);
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", position);
      window.removeEventListener("resize", position);
      viewport?.removeEventListener("resize", position);
      viewport?.removeEventListener("scroll", position);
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
