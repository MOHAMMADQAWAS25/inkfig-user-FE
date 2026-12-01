import { useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArtworkHeader } from "../works/ArtworkHeader";
import { usePageScrollLock } from "../layout/usePageScrollLock";

export function ExhibitionArtworkDialog({ title, expanded = false, personalSubmission = false, onClose, children }: {
  title: string;
  expanded?: boolean;
  personalSubmission?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  usePageScrollLock(true);

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const previous = document.activeElement;
    node.showModal();
    node.querySelector<HTMLButtonElement>(".artwork-modal-close")?.focus({ preventScroll: true });
    return () => {
      node.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <dialog ref={dialog} className={`exhibition-artwork-popup${expanded ? " exhibition-expanded-card-popup" : ""}${personalSubmission ? " exhibition-personal-artwork-popup" : ""}`}
      aria-label={title} aria-modal="true" onCancel={event => {
        event.preventDefault();
        const close = dialog.current?.querySelector<HTMLButtonElement>(".artwork-modal-close");
        if (close) close.click();
        else onClose();
      }}>
      <ArtworkHeader />
      {children}
    </dialog>,
    document.body,
  );
}
