import { useQuery } from "@tanstack/react-query";
import { Ban, CircleCheck, Ellipsis, Pencil, RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ApiError } from "../../api/httpClient";
import { getRestrictions, type Restrictions } from "../admin/administrationApi";
import { describeActionError } from "../../api/describeActionError";
import { useI18n } from "../../i18n/I18nProvider";
import { hasPermission } from "../../lib/permissions";
import { RestrictionsDialog } from "../admin/RestrictionsDialog";
import { useAuth } from "../auth/AuthContext";
import { showActionError, showActionSuccess } from "../layout/ActionSuccessFeedback";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { canEditMetadata, canEditPendingSubmission } from "../works/workEditAccess";
import { WorkEditDialog } from "../works/WorkEditDialog";
import { getWork, type FeedWork } from "../works/worksApi";
import { getSubmissionArtwork, removeExhibitionWork } from "./exhibitionApi";
import "./exhibitionWorkMenu.css";

function AdminBlockActions({ actorId, userId, onSelect, onBlockOne }: {
  onBlockOne?: () => void;
  actorId: string;
  userId: string;
  onSelect: (state: Restrictions) => void;
}) {
  const { t } = useI18n();
  const access = useQuery({
    queryKey: ["user-restrictions", actorId, userId],
    queryFn: ({signal}) => getRestrictions(userId, signal),
    gcTime: 0, retry: false, refetchOnWindowFocus: false,
  });
  if (access.isFetching || access.isPending) {
    return <button type="button" disabled aria-busy="true">{t("blocks.checkAll")}</button>;
  }
  if (access.isError) {
    if (access.error instanceof ApiError && [403, 404].includes(access.error.status)) return null;
    return <button type="button" onClick={() => void access.refetch()}>
      <RefreshCw size={17}/>{t("blocks.retryAll")}</button>;
  }
  const participant = access.data.role === "user";
  if (!participant && !access.data.participation_blocked) return null;
  return <>
    {participant && onBlockOne && <button type="button" onClick={onBlockOne}>
      <Ban size={17}/>{t("exhibitions.block")}</button>}
    <button type="button" onClick={() => onSelect(access.data)}>
      {access.data.participation_blocked
        ? <><CircleCheck size={17}/>{t("blocks.unblockAll")}</>
        : <><Ban size={17}/>{t("blocks.blockAll")}</>}
    </button>
  </>;
}

type Props = {
  exhibitionId: string;
  item: {work_id: string; title: string; user_id?: string; artist_name?: string | null; blocked_in_exhibition?: boolean};
  approved?: boolean;
  reviewSubmissionId?: string;
  pendingSubmissionId?: string;
  onEditClosed?: () => void;
  artwork?: FeedWork;
  onEdited?: (work: FeedWork) => void;
  block?: () => void;
  onRestricted?: () => void;
  onRemoved?: () => void;
  disabled?: boolean;
};

export function ExhibitionWorkMenu({exhibitionId, item, approved = true, reviewSubmissionId, pendingSubmissionId, onEditClosed, artwork, onEdited, block, onRemoved, onRestricted, disabled}: Props) {
  const { session } = useAuth();
  const { t, language } = useI18n();
  const canRemove = approved && hasPermission(session?.permissions ?? [], "exhibitions.remove_work");
  const editableByViewer = (ownerId?: string) => pendingSubmissionId
    ? !approved && canEditPendingSubmission(session, ownerId)
    : (approved || Boolean(reviewSubmissionId)) && canEditMetadata(session, ownerId, true);
  const canEdit = editableByViewer(artwork?.owner_user_id ?? item.user_id);
  const [editing, setEditing] = useState<FeedWork>();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const dismissSurface = useRef<HTMLDivElement>(null);
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [restrict, setRestrict] = useState<Restrictions>();
  const manageAll = block && item.user_id && session && session.userId !== item.user_id &&
    ["admin", "system_administrator"].includes(session.role) && hasPermission(session.permissions, "users.status.manage");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!anchor) return;
    const close = () => setAnchor(null);
    const outside = (event: Event) => {
      if (event.target instanceof Node && event.target !== dismissSurface.current && !panel.current?.contains(event.target) && !trigger.current?.contains(event.target)) close();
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
      const submissionId = pendingSubmissionId ?? reviewSubmissionId;
      const detail = artwork ?? await (submissionId
        ? getSubmissionArtwork(exhibitionId, submissionId, pendingSubmissionId ? "mine" : "manage")
        : getWork(item.work_id, undefined, exhibitionId));
      if (detail.work_id !== item.work_id || !editableByViewer(detail.owner_user_id)) {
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
      showActionSuccess(t("confirmation.exhibitionWorkRemoved"));
      onRemoved?.();
    } catch (cause) {
      setError(describeActionError(cause, t, t("exhibitions.failed")));
    } finally { setBusy(false); }
  }
  const openSingleBlock = block && (() => { setAnchor(null); trigger.current?.focus(); block(); });
  return <div className="exhibition-work-options" onClick={event => event.stopPropagation()}>
    <button type="button" className="exhibition-options-button" aria-expanded={!!anchor}
      aria-label={t("exhibitions.artworkActions") + " · " + item.title} ref={trigger} disabled={disabled || busy}
      onClick={event => setAnchor(anchor ? null : event.currentTarget.getBoundingClientRect())}>
      <Ellipsis size={21} aria-hidden="true"/>
    </button>
    {anchor && createPortal(<>
      <div className="exhibition-work-menu-dismiss" ref={dismissSurface} aria-hidden="true"
        onPointerDown={event => event.preventDefault()} onClick={() => {
          setAnchor(null);
          trigger.current?.focus({ preventScroll: true });
        }}/>
      <div className="exhibition-options-panel" ref={panel} dir={language === "ar" ? "rtl" : "ltr"}
      style={{left:Math.max(8, Math.min(window.innerWidth - 264, language === "ar" ? anchor.left : anchor.right - 256)),
              ...(anchor.bottom + (manageAll ? 192 : 128) + (canEdit ? 52 : 0) <= window.innerHeight ? {top:anchor.bottom + 4} : {bottom:window.innerHeight - anchor.top + 4})}}>
      {canEdit && <button type="button" onClick={() => void edit()}>
        <Pencil size={17}/>{t("works.editPost")}</button>}
      {openSingleBlock && (!manageAll || item.blocked_in_exhibition) && <button type="button" onClick={openSingleBlock}>
        {item.blocked_in_exhibition
          ? <><CircleCheck size={17}/>{t("blocks.unblockOne")}</>
          : <><Ban size={17}/>{t("exhibitions.block")}</>}</button>}
      {manageAll && item.user_id && session && <AdminBlockActions actorId={session.userId} userId={item.user_id}
        onBlockOne={item.blocked_in_exhibition ? undefined : openSingleBlock}
        onSelect={state => { setAnchor(null); trigger.current?.focus(); setRestrict(state); }}/>}
      {canRemove && <button type="button" className="remove-entry" onClick={() => {
        setAnchor(null); trigger.current?.focus(); setError(""); setReason(""); setConfirm(true);
      }}><Trash2 size={17}/>{t("exhibitions.removeWork")}</button>}
    </div></>, trigger.current?.closest("dialog") ?? document.body)}
    {canEdit && editing?.work_id === item.work_id && createPortal(
      <WorkEditDialog editing={editing} exhibition pendingSubmissionId={pendingSubmissionId} onEditClosed={onEditClosed} onClose={() => setEditing(undefined)} onSaved={onEdited}/>,
      document.body)}
    {restrict && manageAll && item.user_id && <RestrictionsDialog userId={item.user_id} name={item.artist_name ?? item.title}
      participationOnly={restrict} onSaved={onRestricted} onClose={() => setRestrict(undefined)}/>}
    {confirm && <ConfirmationDialog title={t("exhibitions.removeWork")} subject={item.title}
      description={t("exhibitions.removeDescription")} confirmLabel={t("exhibitions.removeWork")}
      danger busy={busy} error={error} confirmDisabled={reason.trim().length < 3}
      onConfirm={() => void remove()} onCancel={() => setConfirm(false)}>
      <label>{t("exhibitions.reason")}<textarea dir="auto" data-user-text="" data-confirm-focus value={reason} minLength={3} maxLength={255}
        required disabled={busy} onChange={event => setReason(event.target.value)}/></label>
    </ConfirmationDialog>}
  </div>;
}
