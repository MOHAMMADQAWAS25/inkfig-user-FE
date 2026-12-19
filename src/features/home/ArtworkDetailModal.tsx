import { Bookmark, Flag, Heart, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import type { Language, TranslationKey } from "../../i18n/resources";
import type { Work } from "../works/worksApi";
import { OpenedArtworkDetails } from "../works/OpenedArtworkDetails";
import { OpenedArtworkMedia } from "../works/OpenedArtworkMedia";
import { AnimatedPresence } from "../layout/AnimatedPresence";
import { ReportDialog } from "../reports/ReportDialog";
import { likeCountLabel } from "../../lib/likeCount";

type ArtworkDetailModalProps = {
  language: Language;
  work: Work;
  canLike: boolean;
  canSave: boolean;
  canReport?: boolean;
  onGuestReport?: () => void;
  onClose: () => void;
  onToggleLike: (work: Work) => void;
  onToggleSave: (work: Work) => void;
  creatorAction?: ReactNode;
  extraDetails?: ReactNode;
  mediaFooter?: ReactNode;
  shareControls?: ReactNode;
  footerInDetails?: boolean;
  readOnly?: boolean;
  showReactions?: boolean;
  containedInDialog?: boolean;
  historyPreview?: boolean;
  interactionBusy?: boolean;
  expandedFrom?: DOMRect;
  t: (key: TranslationKey) => string;
};

export function ArtworkDetailModal({ language, work, canLike, canSave, canReport=false, onGuestReport, onClose, onToggleLike, onToggleSave, creatorAction, extraDetails, mediaFooter, shareControls, footerInDetails=false, readOnly=false, showReactions=true, containedInDialog=false, historyPreview=containedInDialog, interactionBusy=false, expandedFrom, t }: ArtworkDetailModalProps) {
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
  const [reporting,setReporting]=useState(false);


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
      if (mobile && event.target instanceof Node && !dialogRef.current?.contains(event.target) && !document.querySelector('dialog[open], .report-dialog-backdrop, .profile-connections-backdrop')) closeButtonRef.current?.focus();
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

  function openCreator(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const destination = event.currentTarget.pathname;
    requestClose(() => navigate(destination, { replace: historyPreview }), !historyPreview);
  }
  const media = <OpenedArtworkMedia track={showReactions} work={work} t={t} variant="popup" readOnly={readOnly} />;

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
        {mediaFooter && !footerInDetails
          ? <div className="artwork-modal-media-column">{media}<div className="artwork-modal-media-footer">{mediaFooter}</div></div>
          : media}
        <div className="artwork-modal-content">
          <OpenedArtworkDetails work={work} language={language} creatorAction={creatorAction} showExhibitionTags={false} linkCreator={!readOnly} onCreatorClick={openCreator}
            title={<h2 dir="auto" data-user-text="" id="artwork-modal-title" className="opened-artwork-title">{work.title}</h2>} />
          {extraDetails}
          {!readOnly && showReactions && <div className="artwork-modal-actions"><button className={`artwork-modal-like ${work.liked_by_me ? "liked" : ""}`} disabled={!canLike||interactionBusy} aria-label={likeCountLabel(work.like_count,t)} aria-pressed={work.liked_by_me} type="button" onClick={() => onToggleLike(work)}><Heart size={20} fill={work.liked_by_me ? "currentColor" : "none"} /><span>{work.like_count}</span></button>{canSave&&<button className={`artwork-modal-save artwork-save-icon ${work.saved_by_me?"saved":""}`} type="button" aria-label={t(work.saved_by_me?"home.unsaveWork":"home.saveWork")} aria-pressed={work.saved_by_me} disabled={interactionBusy} onClick={()=>onToggleSave(work)}><Bookmark aria-hidden="true" size={20} fill={work.saved_by_me?"currentColor":"none"}/></button>}</div>}
          {footerInDetails && mediaFooter && <div className="artwork-modal-details-footer">{mediaFooter}</div>}
          {!readOnly && shareControls && <div className="opened-artwork-action-grid">{shareControls}</div>}
          {!readOnly && canReport && <div className="artwork-modal-management">
            <button className="artwork-modal-report" type="button" onClick={onGuestReport ?? (()=>setReporting(true))}><Flag size={19}/><span>{t("reports.reportWork")}</span></button>
          </div>}
        </div>
      </section>
      <AnimatedPresence open={reporting}>{reporting&&<ReportDialog targetType="work" targetUserId={work.owner_user_id} targetWorkId={work.work_id} onClose={()=>setReporting(false)} t={t}/>}</AnimatedPresence>
    </div>
  );
}
