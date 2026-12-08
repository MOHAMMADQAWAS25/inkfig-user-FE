import { useRef, useState, type ComponentProps } from "react";
import { ConfirmationDialog } from "./ConfirmationDialog";
import { useI18n } from "../../i18n/I18nProvider";
import { describeActionError } from "../../api/describeActionError";
import { showActionError, showActionSuccess } from "./ActionSuccessFeedback";

type Action = Pick<ComponentProps<typeof ConfirmationDialog>, "title" | "description" | "subject" | "confirmLabel" | "danger"> & {
  run: () => Promise<void>;
  failure: string | ((error: unknown) => string);
  success: string;
  dismissOnFailure?: (error: unknown) => boolean;
};

export function useConfirmAction() {
  const { t } = useI18n();
  const [action, setAction] = useState<Action | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  function request(actionToConfirm: Action) {
    if (inFlight.current) return;
    setError("");
    setAction(actionToConfirm);
  }

  async function confirm() {
    if (!action || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      await action.run();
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
    busy={busy} error={error} onConfirm={() => void confirm()} onCancel={() => setAction(null)} />;
  return { request, dialog, busy };
}
