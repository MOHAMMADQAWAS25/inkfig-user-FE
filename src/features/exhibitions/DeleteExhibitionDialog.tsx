import { describeActionError } from "../../api/describeActionError";
import { useState } from "react";
import { useI18n } from "../../i18n/I18nProvider";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { deleteExhibition } from "./exhibitionApi";

export function DeleteExhibitionDialog({ id, name, onClose, onDeleted }: {
  id: string; name: string; onClose: () => void; onDeleted: () => void;
}) {
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    if (busy) return;
    setBusy(true); setError("");
    try { await deleteExhibition(id); showActionSuccess(t("confirmation.exhibitionDeleted")); onDeleted(); }
    catch (cause) { setError(describeActionError(cause, t, t("exhibitions.failed"))); setBusy(false); }
  }
  return <ConfirmationDialog title={t("exhibitions.delete")} subject={name} description={t("exhibitions.deleteWarning")}
    danger busy={busy} busyLabel={t("exhibitions.deleting")} error={error}
    confirmLabel={t("exhibitions.delete")} onConfirm={() => void remove()} onCancel={onClose} />;
}
