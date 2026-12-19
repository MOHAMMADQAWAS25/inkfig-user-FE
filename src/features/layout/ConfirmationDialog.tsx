import { DialogActionError } from "./FeedbackToast";
import { ShieldCheck, TriangleAlert } from "lucide-react";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { usePageScrollLock } from "./usePageScrollLock";
import "./confirmation.css";

type ConfirmationDialogProps = {
  title: string;
  description?: string;
  subject?: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
  busy?: boolean;
  busyLabel?: string;
  confirmDisabled?: boolean;
  keepActionsInline?: boolean;
  closeOnly?: boolean;
  alert?: boolean;
  error?: string;
  inlineError?: boolean;
  children?: ReactNode;
};

export function ConfirmationDialog({
  title, description, subject, confirmLabel, onConfirm, onCancel, danger, busy, busyLabel,
  confirmDisabled, keepActionsInline, closeOnly, alert, error, inlineError, children,
}: ConfirmationDialogProps) {
  const { t } = useI18n();
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  usePageScrollLock(true);
  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const trigger = document.activeElement;
    if (typeof node.showModal === "function") node.showModal();
    else node.setAttribute("open", "");
    const initial = node.querySelector<HTMLElement>("[data-confirm-focus]") ?? cancel.current;
    initial?.focus({ preventScroll: true });
    return () => {
      node.close?.();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  const Icon = danger ? TriangleAlert : ShieldCheck;
  return createPortal(<dialog ref={dialog} className="confirmation-dialog" data-danger={Boolean(danger)}
    role={alert ? "alertdialog" : "dialog"} aria-modal="true" aria-labelledby={id}
    aria-describedby={description ? `${id}-description` : undefined} aria-busy={Boolean(busy)}
    onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }}
    onClick={event => {
      if (event.target !== event.currentTarget || busy) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onCancel();
    }}>
    <form className="confirmation-content" onSubmit={event => {
      event.preventDefault();
      if (!busy && !confirmDisabled) onConfirm();
    }}>
      <span className="confirmation-icon"><Icon aria-hidden="true" size={23} /></span>
      <h2 dir="auto" data-user-text="" id={id}>{title}</h2>
      {subject && <p className="confirmation-subject" dir="auto">{subject}</p>}
      {description && <p dir="auto" data-user-text="" id={`${id}-description`} className="confirmation-description">{description}</p>}
      {children}
      {error && !busy && (inlineError ? <p className="confirmation-error" role="alert">{error}</p> : <DialogActionError message={error}/>)}
      <div className="confirmation-actions" data-inline={keepActionsInline || undefined}>
        {!closeOnly && <button ref={cancel} type="button" disabled={busy} onClick={onCancel}>{t("confirmation.cancel")}</button>}
        <button className="confirmation-primary" type="submit" disabled={busy || confirmDisabled}>
          {busy ? busyLabel ?? t("confirmation.working") : confirmLabel}
        </button>
      </div>
    </form>
  </dialog>, document.body);
}
