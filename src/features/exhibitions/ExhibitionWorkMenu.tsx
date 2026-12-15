import { Ban, CircleCheck, Ellipsis, Pencil, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { describeActionError } from "../../api/describeActionError";
import { useI18n } from "../../i18n/I18nProvider";
import { hasPermission } from "../../lib/permissions";
import { RestrictionsDialog } from "../admin/RestrictionsDialog";
import { useAuth } from "../auth/AuthContext";
import { showActionError, showActionSuccess } from "../layout/ActionSuccessFeedback";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { canEditMetadata } from "../works/workEditAccess";
import { WorkEditDialog } from "../works/WorkEditDialog";
import { getWork, type FeedWork } from "../works/worksApi";
import { getSubmissionArtwork, removeExhibitionWork } from "./exhibitionApi";
import "./exhibitionWorkMenu.css";

type Props = {
  exhibitionId: string;
  item: {work_id: string; title: string; user_id?: string; artist_name?: string | null; blocked_in_exhibition?: boolean};
  approved?: boolean;
  reviewSubmissionId?: string;
  artwork?: FeedWork;
  onEdited?: (work: FeedWork) => void;
  block?: () => void;
  onRemoved?: () => void;
  disabled?: boolean;
};

export function ExhibitionWorkMenu({exhibitionId, item, approved = true, reviewSubmissionId, artwork, onEdited, block, onRemoved, disabled}: Props) {
  const { session } = useAuth();
  const { t, language } = useI18n();
  const canRemove = approved && hasPermission(session?.permissions ?? [], "exhibitions.remove_work");
  const canEdit = (approved || Boolean(reviewSubmissionId)) &&
    canEditMetadata(session, artwork?.owner_user_id ?? item.user_id, true);
  const [editing, setEditing] = useState<FeedWork>();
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
  if (!block && !canRemove && !canEdit) return null;

  async function edit() {
    setAnchor(null);
    trigger.current?.focus({preventScroll:true});
    if (!canEdit || busy) return;
    setBusy(true);
    try {
      const detail = artwork ?? await (reviewSubmissionId
        ? getSubmissionArtwork(exhibitionId, reviewSubmissionId, "manage")
        : getWork(item.work_id, undefined, exhibitionId));
      if (detail.work_id !== item.work_id || !canEditMetadata(session, detail.owner_user_id, true)) {
        showActionError(t("works.changeFailed"));
        return;
      }
      setEditing(detail);
    } catch (cause) {
      showActionError(describeActionError(cause, t, t("works.loadFailed")));
    } finally { setBusy(false); }
  }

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
      aria-label={t("exhibitions.artworkActions") + " · " + item.title} ref={trigger} disabled={disabled || busy}
      onClick={event => setAnchor(anchor ? null : event.currentTarget.getBoundingClientRect())}>
      <Ellipsis size={21} aria-hidden="true"/>
    </button>
    {anchor && createPortal(<div className="exhibition-options-panel" ref={panel} dir={language === "ar" ? "rtl" : "ltr"}
      style={{left:Math.max(8, Math.min(window.innerWidth - 264, language === "ar" ? anchor.left : anchor.right - 256)),
              ...(anchor.bottom + (manageAll ? 192 : 128) + (canEdit ? 52 : 0) <= window.innerHeight ? {top:anchor.bottom + 4} : {bottom:window.innerHeight - anchor.top + 4})}}>
      {canEdit && <button type="button" onClick={() => void edit()}>
        <Pencil size={17}/>{t("works.editPost")}</button>}
      {block && <button type="button" onClick={() => { setAnchor(null); trigger.current?.focus(); block(); }}>
        {item.blocked_in_exhibition
          ? <><CircleCheck size={17}/>{t("blocks.unblockOne")}</>
          : <><Ban size={17}/>{t("exhibitions.block")}</>}</button>}
      {manageAll && <button type="button" onClick={() => {
        setAnchor(null); trigger.current?.focus(); setRestrict(true);
      }}><Ban size={17}/>{t("blocks.allMenu")}</button>}
      {canRemove && <button type="button" className="remove-entry" onClick={() => {
        setAnchor(null); trigger.current?.focus(); setError(""); setReason(""); setConfirm(true);
      }}><Trash2 size={17}/>{t("exhibitions.removeWork")}</button>}
    </div>, trigger.current?.closest("dialog") ?? document.body)}
    {canEdit && editing?.work_id === item.work_id && createPortal(
      <WorkEditDialog editing={editing} exhibition onClose={() => setEditing(undefined)} onSaved={onEdited}/>,
      document.body)}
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
