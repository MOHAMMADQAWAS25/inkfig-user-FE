import { Ban, Ellipsis, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { describeActionError } from "../../api/describeActionError";
import { useI18n } from "../../i18n/I18nProvider";
import { hasPermission } from "../../lib/permissions";
import { RestrictionsDialog } from "../admin/RestrictionsDialog";
import { useAuth } from "../auth/AuthContext";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { removeExhibitionWork } from "./exhibitionApi";
import "./exhibitionWorkMenu.css";

type Props = {
  exhibitionId: string;
  item: {work_id: string; title: string; user_id?: string; artist_name?: string | null};
  approved?: boolean;
  block?: () => void;
  onRemoved?: () => void;
  disabled?: boolean;
};

export function ExhibitionWorkMenu({exhibitionId, item, approved = true, block, onRemoved, disabled}: Props) {
  const { session } = useAuth();
  const { t, language } = useI18n();
  const canRemove = approved && hasPermission(session?.permissions ?? [], "exhibitions.remove_work");
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [restrict, setRestrict] = useState(false);
  const manageAll = block && item.user_id && session && session.userId !== item.user_id &&
    ["admin", "system_administrator"].includes(session.role) && hasPermission(session.permissions, "users.status.manage");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!anchor) return;
    const close = () => setAnchor(null);
    const outside = (event: Event) => {
      if (event.target instanceof Node && !panel.current?.contains(event.target) && !trigger.current?.contains(event.target)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        trigger.current?.focus({preventScroll:true});
      }
    };
    panel.current?.querySelector("button")?.focus({ preventScroll: true });
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    document.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
      document.removeEventListener("scroll", close, true);
    };
  }, [anchor]);
  if (!block && !canRemove) return null;

  async function remove() {
    if (busy || !canRemove) return;
    setBusy(true);
    try {
      await removeExhibitionWork(exhibitionId, item.work_id, reason.trim());
      setConfirm(false);
      window.dispatchEvent(new Event("inkfig:exhibition-artwork-changed"));
      showActionSuccess(t("confirmation.submissionUpdated"));
      onRemoved?.();
    } catch (cause) {
      setError(describeActionError(cause, t, t("exhibitions.failed")));
    } finally { setBusy(false); }
  }
  return <div className="exhibition-work-options" onClick={event => event.stopPropagation()}>
    <button type="button" className="exhibition-options-button" aria-expanded={!!anchor}
      aria-label={t("exhibitions.artworkActions") + " · " + item.title} ref={trigger} disabled={disabled}
      onClick={event => setAnchor(anchor ? null : event.currentTarget.getBoundingClientRect())}>
      <Ellipsis size={21} aria-hidden="true"/>
    </button>
    {anchor && createPortal(<div className="exhibition-options-panel" ref={panel} dir={language === "ar" ? "rtl" : "ltr"}
      style={{left:Math.max(8, Math.min(window.innerWidth - 264, language === "ar" ? anchor.left : anchor.right - 256)),
              ...(anchor.bottom + (manageAll ? 192 : 128) <= window.innerHeight ? {top:anchor.bottom + 4} : {bottom:window.innerHeight - anchor.top + 4})}}>
      {block && <button type="button" onClick={() => { setAnchor(null); trigger.current?.focus(); block(); }}>
        <Ban size={17}/>{t("exhibitions.block")}</button>}
      {manageAll && <button type="button" onClick={() => {
        setAnchor(null); trigger.current?.focus(); setRestrict(true);
      }}><Ban size={17}/>{t("blocks.allMenu")}</button>}
      {canRemove && <button type="button" className="remove-entry" onClick={() => {
        setAnchor(null); trigger.current?.focus(); setError(""); setReason(""); setConfirm(true);
      }}><Trash2 size={17}/>{t("exhibitions.removeWork")}</button>}
    </div>, trigger.current?.closest("dialog") ?? document.body)}
    {restrict && manageAll && item.user_id && <RestrictionsDialog userId={item.user_id} name={item.artist_name ?? item.title}
      participationOnly onClose={() => setRestrict(false)}/>}
    {confirm && <ConfirmationDialog title={t("exhibitions.removeWork")} subject={item.title}
      description={t("exhibitions.removeDescription")} confirmLabel={t("exhibitions.removeWork")}
      danger busy={busy} error={error} confirmDisabled={reason.trim().length < 3}
      onConfirm={() => void remove()} onCancel={() => setConfirm(false)}>
      <label>{t("exhibitions.reason")}<textarea data-confirm-focus value={reason} minLength={3} maxLength={255}
        required disabled={busy} onChange={event => setReason(event.target.value)}/></label>
    </ConfirmationDialog>}
  </div>;
}
