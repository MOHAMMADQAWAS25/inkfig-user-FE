import { Bookmark, ExternalLink, Flag, Heart, Link2, ShieldAlert, X } from "lucide-react";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";

import type { Language, TranslationKey } from "../../i18n/resources";
import { QueryClientContext } from "@tanstack/react-query";
import { hasPermission } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import { AssignExhibitionDialog } from "../exhibitions/AssignExhibitionDialog";
import { OpenedArtworkOwnerActions, OpenedArtworkOwnerMenu } from "../works/OpenedArtworkOwnerActions";
import { updateArtworkCache } from "../works/updateArtworkCache";
import { deleteWork, type Work } from "../works/worksApi";
import { workTypeTone } from "../works/workTypePresentation";
import { AnimatedPresence } from "../layout/AnimatedPresence";
import { ReportDialog } from "../reports/ReportDialog";
import { relativeTime } from "../../lib/relativeTime";
import { ArtworkDisclosure } from "../works/ArtworkDisclosure";
import { ArtworkMedia } from "./ArtworkMedia";
import { WorkExhibitionBadge } from "../works/WorkExhibitionBadge";
import { likeCountLabel } from "../../lib/likeCount";

type ArtworkDetailModalProps = {
  language: Language;
  work: Work;
  canLike: boolean;
  canSave: boolean;
  canModerateDelete?: boolean;
  canReport?: boolean;
  onClose: () => void;
  onToggleLike: (work: Work) => void;
  onToggleSave: (work: Work) => void;
  onModerateDelete?: (work: Work, reason: string) => Promise<void>;
  onEditOwnWork?: (work: Work) => void;
  onDeleteOwnWork?: (work: Work) => void;
  onOwnWorkRemoved?: () => void;
  extraDetails?: ReactNode;
  mediaFooter?: ReactNode;
  shareControls?: ReactNode;
  footerInDetails?: boolean;
  readOnly?: boolean;
  containedInDialog?: boolean;
  historyPreview?: boolean;
  interactionBusy?: boolean;
  expandedFrom?: DOMRect;
  t: (key: TranslationKey) => string;
};

export function ArtworkDetailModal({ language, work, canLike, canSave, canModerateDelete=false, canReport=false, onClose, onToggleLike, onToggleSave, onModerateDelete, onEditOwnWork, onDeleteOwnWork, onOwnWorkRemoved, extraDetails, mediaFooter, shareControls, footerInDetails=false, readOnly=false, containedInDialog=false, historyPreview=containedInDialog, interactionBusy=false, expandedFrom, t }: ArtworkDetailModalProps) {
  const { session } = useAuth();
  const client = useContext(QueryClientContext);
  const own = !readOnly && session?.userId === work.owner_user_id;
  const canManage = own && hasPermission(session?.permissions ?? [], "works.upload");
  const [assigningWork, setAssigningWork] = useState<string>();
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dismissSwipe = useRef<{x: number; y: number} | null>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const navigate = useNavigate();
  const [closing,setClosing]=useState(false);
  const closeTimerRef=useRef<number|undefined>(undefined);
  const onCloseRef=useRef(onClose);
  const zoom = useRef<Animation | null>(null);
  const zoomTransform = useRef<string | null>(null);
  useLayoutEffect(() => {
    const node=dialogRef.current;
    if(!node || !expandedFrom || expandedFrom.width<=0 || expandedFrom.height<=0 || !node.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const frame=requestAnimationFrame(()=>{
    const target=node.getBoundingClientRect();
    if(!target.width || !target.height) return;
    const transform=`translate(${expandedFrom.left-target.left}px, ${expandedFrom.top-target.top}px) scale(${expandedFrom.width/target.width}, ${expandedFrom.height/target.height})`;
    zoomTransform.current=transform;
    zoom.current=node.animate([{transform,opacity:.6},{transform:"none",opacity:1}],{duration:280,easing:"cubic-bezier(.2,.8,.2,1)"});
    });
    return()=>{cancelAnimationFrame(frame);zoom.current?.cancel();};
  }, [expandedFrom]);
  onCloseRef.current=onClose;
  function requestClose(afterClose?:()=>void, closeParent=true){
    if(closeTimerRef.current!==undefined)return;
    setClosing(true);
    if(zoomTransform.current && dialogRef.current?.animate && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){
      zoom.current?.cancel();
      zoom.current=dialogRef.current.animate([{transform:"none",opacity:1},{transform:zoomTransform.current,opacity:0}],{duration:240,easing:"ease-in",fill:"forwards"});
    }
    const duration=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?0:240;
    closeTimerRef.current=window.setTimeout(()=>{if(closeParent)onCloseRef.current();afterClose?.();},duration);
  }
  useEffect(()=>()=>{if(closeTimerRef.current!==undefined)window.clearTimeout(closeTimerRef.current);},[]);
  const [moderating,setModerating]=useState(false);const [reason,setReason]=useState("");const [deleting,setDeleting]=useState(false);const [deleteError,setDeleteError]=useState(false);
  const [reporting,setReporting]=useState(false);
  const uploadedAt = relativeTime(work.created_at, language);
  const creatorIdentity = <span className="artwork-creator-identity">
    <span>{t("home.by")} {work.artist_name}</span>
    <time className="artwork-relative-date" dateTime={work.created_at}
      title={new Date(work.created_at).toLocaleString(language)}>{uploadedAt}</time>
  </span>;


  useEffect(() => {
    if (containedInDialog) { closeButtonRef.current?.focus({preventScroll:true}); return; }
    const previousOverflow = document.body.style.overflow;
    const mobile = Boolean(window.matchMedia?.("(max-width: 720px)").matches);
    const scrollY = window.scrollY;
    const previousBody = { position: document.body.style.position, top: document.body.style.top, width: document.body.style.width };
    const previousRootOverflow = document.documentElement.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    if (mobile) {
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = "100%";
      document.documentElement.style.overflow = "hidden";
    }
    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open]')) return;
      if (event.key === "Escape" && !event.defaultPrevented) requestClose();
      if (!mobile || event.key !== "Tab") return;
      const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>("*") ?? []).filter(element => element.matches('button:not(:disabled), a[href], input:not(:disabled), textarea:not(:disabled), video[controls], [tabindex="0"]'));
      const first = controls[0]; const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    const containFocus = (event: FocusEvent) => {
      if (mobile && event.target instanceof Node && !dialogRef.current?.contains(event.target) && !document.querySelector('dialog[open], .report-dialog-backdrop, .moderation-dialog-backdrop, .profile-connections-backdrop')) closeButtonRef.current?.focus();
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("focusin", containFocus);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("focusin", containFocus);
      document.body.style.overflow = previousOverflow;
      if (mobile) {
        Object.assign(document.body.style, previousBody);
        document.documentElement.style.overflow = previousRootOverflow;
        window.scrollTo({ top: scrollY, behavior: "instant" });
        if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
      }
    };
  }, [containedInDialog]);

  async function submitModeration(event:React.FormEvent){event.preventDefault();if(!onModerateDelete||reason.trim().length<10||deleting)return;setDeleting(true);setDeleteError(false);try{await onModerateDelete(work,reason.trim());}catch{setDeleteError(true);setDeleting(false);}}

  async function removeOwnWork() {
    if (removing || !window.confirm(t("works.deleteConfirm"))) return;
    setRemoving(true);
    setRemoveError(false);
    try {
      await deleteWork(work.work_id);
      if (client) {
        updateArtworkCache(client, work, "remove");
        void client.invalidateQueries({ queryKey: ["exhibition-public-works"] });
      }
      requestClose(onOwnWorkRemoved);
    } catch {
      setRemoveError(true);
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className={`artwork-modal-backdrop${closing?" artwork-modal-closing":""}`} role="presentation" onMouseDown={(event) => event.target === event.currentTarget && requestClose()}>
      <section ref={dialogRef} className="artwork-modal artwork-fixed-viewer" role={containedInDialog ? undefined : "dialog"} aria-modal={containedInDialog ? undefined : true} aria-labelledby="artwork-modal-title"
        onTouchStart={event => {
          dismissSwipe.current = null;
          if (!containedInDialog || !window.matchMedia("(max-width: 720px)").matches || event.touches.length !== 1 ||
              (event.target as Element).closest("button,a,summary,input,textarea,video,[role=dialog] form")) return;
          dismissSwipe.current = {x:event.touches[0].clientX,y:event.touches[0].clientY};
        }}
        onTouchCancel={() => { dismissSwipe.current = null; }}
        onTouchEnd={event => {
          const start = dismissSwipe.current;
          dismissSwipe.current = null;
          if (!start || event.changedTouches.length !== 1 || event.touches.length) return;
          const {clientX,clientY} = event.changedTouches[0];
          const distance = (clientX-start.x) * (language === "ar" ? -1 : 1);
          if (distance > 52 && distance > Math.abs(clientY-start.y)*1.5) requestClose();
        }}>
        <button ref={closeButtonRef} className="artwork-modal-close" type="button" aria-label={t("works.closeDetails")} onClick={()=>requestClose()}>
          <X size={22} />
        </button>
        {mediaFooter && !footerInDetails ? <div className="artwork-modal-media-column"><ArtworkMedia fixedFrame exhibitionWatermark={Boolean(work.has_exhibition || work.exhibitions?.length)} imageLabels={{expand:t("artwork.viewOriginal"),close:t("artwork.closeOriginal"),fit:t("artwork.fitImage"),actual:t("artwork.actualSize"),failed:t("feed.imageFailed")}} url={work.video_url ?? work.image_url} poster={work.video_url ? work.image_url : undefined} title={work.title} mimeType={work.mime_type} readOnly={readOnly} pendingLabel={t("artwork.exhibitionMediaPreparing")} failureLabel={t("feed.imageFailed")}/><div className="artwork-modal-media-footer">{mediaFooter}</div></div> : <ArtworkMedia fixedFrame exhibitionWatermark={Boolean(work.has_exhibition || work.exhibitions?.length)} imageLabels={{expand:t("artwork.viewOriginal"),close:t("artwork.closeOriginal"),fit:t("artwork.fitImage"),actual:t("artwork.actualSize"),failed:t("feed.imageFailed")}} url={work.video_url ?? work.image_url} poster={work.video_url ? work.image_url : undefined} title={work.title} mimeType={work.mime_type} readOnly={readOnly} pendingLabel={t("artwork.exhibitionMediaPreparing")} failureLabel={t("feed.imageFailed")}/>}
        <div className="artwork-modal-content">
          {!readOnly && <OpenedArtworkOwnerMenu t={t} busy={removing || deleting}
              onEdit={onEditOwnWork ? () => requestClose(() => onEditOwnWork(work)) : canManage
                ? () => requestClose(() => navigate(`/${language}/profile?edit=${encodeURIComponent(work.work_id)}`, { replace: historyPreview }), !historyPreview) : undefined}
              onDelete={onDeleteOwnWork ? () => requestClose(() => onDeleteOwnWork(work)) : canManage ? () => void removeOwnWork() : undefined}
              onModerate={canModerateDelete ? () => setModerating(true) : undefined} />}
          <h2 id="artwork-modal-title">{work.title}</h2>
          <ArtworkDisclosure key={work.work_id} kind="tags"><div className="artwork-opened-tags">
            <span className={`artwork-type-tag artwork-modal-type-tag artwork-type-tag--${workTypeTone(work)}`}>{language === "ar" ? work.type_name_ar : work.type_name_en}</span>
            {!!work.exhibitions?.length && <WorkExhibitionBadge exhibitions={work.exhibitions} compact showVotingHint={!mediaFooter}/>}
          </div></ArtworkDisclosure>
          {!readOnly && extraDetails}
          <div className="artwork-modal-meta">
            {readOnly ? <span className="artwork-modal-artist"><ProfileAvatar name={work.artist_name} url={work.artist_avatar_url} language={language} className="artwork-modal-creator-avatar"/>{creatorIdentity}</span> : <Link className="artwork-modal-artist" to={`/${language}/profile/${work.owner_user_id}`} onClick={event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();requestClose(()=>navigate(`/${language}/profile/${work.owner_user_id}`,{replace:historyPreview}),!historyPreview);}}><ProfileAvatar name={work.artist_name} url={work.artist_avatar_url} language={language} className="artwork-modal-creator-avatar"/>{creatorIdentity}</Link>}
          </div>
          {readOnly && extraDetails}
          {work.description?.trim() ? <div className="artwork-modal-description">
            <h3>{t("works.description")}</h3>
            <ArtworkDisclosure key={work.work_id} kind="description"><p>{work.description}</p></ArtworkDisclosure>
          </div> : <hr className="artwork-empty-description-divider" aria-hidden="true"/>}
          {work.links.length > 0 && <div className="artwork-modal-links">
            <h3><Link2 size={17} />{t("works.links")}</h3>
            <div>{work.links.map((link, index) => <a href={link.url} key={link.url} target="_blank" rel="noopener noreferrer">{link.label?.trim() || `${t("works.openLink")} ${index + 1}`}<ExternalLink size={15} /></a>)}</div>
          </div>}
          {!readOnly && <div className="artwork-modal-actions"><button className={`artwork-modal-like ${work.liked_by_me ? "liked" : ""}`} disabled={!canLike||interactionBusy} aria-label={likeCountLabel(work.like_count,t)} aria-pressed={work.liked_by_me} type="button" onClick={() => onToggleLike(work)}><Heart size={20} fill={work.liked_by_me ? "currentColor" : "none"} /><span>{work.like_count}</span></button>{canSave&&<button className={`artwork-modal-save artwork-save-icon ${work.saved_by_me?"saved":""}`} type="button" aria-label={t(work.saved_by_me?"home.unsaveWork":"home.saveWork")} aria-pressed={work.saved_by_me} disabled={interactionBusy} onClick={()=>onToggleSave(work)}><Bookmark aria-hidden="true" size={20} fill={work.saved_by_me?"currentColor":"none"}/></button>}</div>}
          {footerInDetails && mediaFooter && <div className="artwork-modal-details-footer">{mediaFooter}</div>}
          {!readOnly && (shareControls || own) && <div className={shareControls && own ? "opened-artwork-action-grid has-owner-actions" : "opened-artwork-action-grid"}>
            {shareControls}
            {own && <OpenedArtworkOwnerActions workId={work.work_id} t={t}
              onAssign={own && hasPermission(session?.permissions ?? [], "exhibitions.participate") ? () => setAssigningWork(work.work_id) : undefined} />}
          </div>}
          {!readOnly && <div className="artwork-modal-management">
            {!readOnly && canReport && <button className="artwork-modal-report" type="button" onClick={()=>setReporting(true)}><Flag size={19}/><span>{t("reports.reportWork")}</span></button>}

          </div>}
          {removeError && <p className="error-message" role="alert">{t("works.changeFailed")}</p>}
        </div>
      </section>
      {own && assigningWork === work.work_id && <AssignExhibitionDialog workId={work.work_id} onClose={() => setAssigningWork(undefined)} />}
      <AnimatedPresence open={moderating}>{moderating&&<div className="moderation-dialog-backdrop" role="presentation" onMouseDown={event=>event.target===event.currentTarget&&!deleting&&setModerating(false)}><form className="moderation-dialog" role="alertdialog" aria-modal="true" aria-labelledby="moderation-title" onSubmit={submitModeration}><button className="moderation-dialog-close" type="button" disabled={deleting} aria-label={t("works.cancelModeration")} onClick={()=>setModerating(false)}><X size={19}/></button><span><ShieldAlert size={25}/></span><h2 id="moderation-title">{t("works.moderateDeleteTitle")}</h2><p>{t("works.moderateDeleteDescription")}</p><label>{t("works.deletionReason")}<textarea required minLength={10} maxLength={1000} value={reason} placeholder={t("works.deletionReasonPlaceholder")} onChange={event=>setReason(event.target.value)}/><small>{t("works.deletionReasonHint")}</small></label>{deleteError&&<p className="error-message" role="alert">{t("works.moderateDeleteFailed")}</p>}<div><button type="button" disabled={deleting} onClick={()=>setModerating(false)}>{t("works.cancelModeration")}</button><button className="danger-button" type="submit" disabled={deleting||reason.trim().length<10}>{t(deleting?"works.deletingModerated":"works.confirmModerateDelete")}</button></div></form></div>}</AnimatedPresence>
      <AnimatedPresence open={reporting}>{reporting&&<ReportDialog targetType="work" targetUserId={work.owner_user_id} targetWorkId={work.work_id} onClose={()=>setReporting(false)} t={t}/>}</AnimatedPresence>
    </div>
  );
}
