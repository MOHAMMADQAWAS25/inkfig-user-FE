import { useRef, useState, type ComponentProps } from "react";
import { ConfirmationDialog } from "./ConfirmationDialog";
import { useI18n } from "../../i18n/I18nProvider";
import { describeActionError } from "../../api/describeActionError";
import { showActionError, showActionSuccess } from "./ActionSuccessFeedback";

type Action = Pick<ComponentProps<typeof ConfirmationDialog>, "title" | "description" | "subject" | "confirmLabel" | "danger"> & {
  run: (reason: string) => Promise<void>;
  requireDeletionReason?: boolean;
  failure: string | ((error: unknown) => string);
  success: string;
  dismissOnFailure?: (error: unknown) => boolean;
};

export function useConfirmAction() {
  const { t } = useI18n();
  const [action, setAction] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const inFlight = useRef(false);
  const normalizedReason = reason.trim().replace(/\s+/g, " ");
  const reasonMissing = Boolean(action?.requireDeletionReason && (normalizedReason.length < 3 || normalizedReason.length > 255));

  function request(actionToConfirm: Action) {
    if (inFlight.current) return;
    setError("");
    setReason("");
    setAction(actionToConfirm);
  }

  async function confirm() {
    if (!action || inFlight.current || reasonMissing) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      await action.run(normalizedReason);
      setAction(null);
      showActionSuccess(action.success);
    } catch (cause) {
      const message = typeof action.failure === "function"
        ? action.failure(cause) : describeActionError(cause, t, action.failure);
      if (action.dismissOnFailure?.(cause)) {
        setAction(null);
        showActionError(message);
      } else setError(message);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  }

  const dialog = action && <ConfirmationDialog title={action.title} description={action.description}
    subject={action.subject} confirmLabel={action.confirmLabel} danger={action.danger}
    busy={busy} error={error} confirmDisabled={reasonMissing}
    onConfirm={() => void confirm()} onCancel={() => setAction(null)}>
    {action.requireDeletionReason && <label>
      {t("works.deletionReason")}
      <textarea data-confirm-focus required minLength={3} maxLength={255}
        value={reason} disabled={busy} onChange={event => setReason(event.target.value)} />
      <small>{t("works.deletionReasonHint")} {t("works.deletionReasonRecipient")}</small>
    </label>}
  </ConfirmationDialog>;
  return { request, dialog, busy };
}
