import { Clock3 } from "lucide-react";
import { useId, useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { usePageScrollLock } from "../layout/usePageScrollLock";
import { ContentReviewHint } from "./ContentReviewHint";
import "../layout/confirmation.css";

export function ContentReviewNotice({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  usePageScrollLock(true);
  useLayoutEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    if (typeof dialog?.showModal === "function") dialog.showModal();
    else dialog?.setAttribute("open", "");
    return () => {
      dialog?.close?.();
      dialog?.removeAttribute("open");
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return createPortal(<dialog ref={ref} className="confirmation-dialog content-review-notice" role="alertdialog"
    aria-labelledby={id} aria-describedby={id + "-description"}
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="confirmation-content">
      <span className="confirmation-icon"><Clock3 size={23} aria-hidden="true"/></span>
      <ContentReviewHint/>
      <h2 id={id}>{t("contentReview.uploadTitle")}</h2>
      <p id={id + "-description"} className="confirmation-description">{t("contentReview.uploadDescription")}</p>
      <div className="confirmation-actions"><button className="confirmation-primary" type="button" onClick={onClose}>{t("contentReview.acknowledge")}</button></div>
    </div>
  </dialog>, document.body);
}
