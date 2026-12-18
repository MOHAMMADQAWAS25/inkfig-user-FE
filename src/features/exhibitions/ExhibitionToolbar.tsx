import { askGuest, guestLink } from "../auth/GuestSignInDialog";
import { Link } from "react-router-dom";
import { Box, Pencil, Upload, Images, Trash2, Trophy, MoreHorizontal, Lock, ListChecks } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useDismissOnly } from "../layout/useDismissOnly";
import "./exhibitionToolbarMenu.css";
import { useI18n } from "../../i18n/I18nProvider";
import { ExhibitionBackButton } from "./ExhibitionBackButton";
import { ExhibitionNavbar } from "./ExhibitionNavbar";
import { useExhibitionCounts } from "./useExhibitionCounts";

export function ExhibitionToolbar({ id, manage, signedIn, canParticipate, showSubmissions = canParticipate, registrationOpen, available, started, busy, onEdit, onDelete, pendingDetails, mobileHeading, backToGallery = false }: {
  id: string; manage: boolean; signedIn: boolean; canParticipate?: boolean; showSubmissions?: boolean; registrationOpen?: boolean; available?: boolean;
  started: boolean; busy?: boolean; onEdit?: () => void; onDelete?: () => void; backToGallery?: boolean; pendingDetails?: boolean; mobileHeading?: ReactNode;
}) {
  const { language, t } = useI18n();
  const [open,setOpen]=useState(false);
  const menuId=useId();
  const root=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const menu=useRef<HTMLDivElement>(null);
  useDismissOnly(open,target=>Boolean(root.current?.contains(target)),()=>setOpen(false));
  useEffect(()=>{setOpen(false);},[id]);
  useEffect(()=>{if(open)menu.current?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus();},[open]);
  const counts=useExhibitionCounts()?.items.find(item=>item.exhibition_id===id);
  const pending=(counts?.submissions??0)+(counts?.withdrawals??0);
  const leaderboardLabel = <><Trophy size={17} aria-hidden="true"/>{t("exhibitions.leaderboard")}</>;
  const participateLabel = <><Upload size={17} aria-hidden="true"/>{t("exhibitions.participateAction")}</>;
  const options = onDelete && <div ref={root} className="exhibition-toolbar-options" onKeyDown={event=>{
      if(event.key==='Escape' && open){event.preventDefault();event.stopPropagation();setOpen(false);trigger.current?.focus();}
    }}>
      <button ref={trigger} type="button" className="exhibition-options-trigger" aria-label={language==='ar'?'خيارات المعرض':'Exhibition options'} aria-haspopup="menu" aria-expanded={open} aria-controls={menuId} disabled={busy} onClick={()=>setOpen(value=>!value)} onKeyDown={event=>{if(event.key==='ArrowDown'){event.preventDefault();setOpen(true);}}}><MoreHorizontal size={22} aria-hidden="true"/></button>
      {open && <div ref={menu} id={menuId} role="menu" aria-label={language==='ar'?'خيارات المعرض':'Exhibition options'} className="exhibition-options-menu" onBlur={event=>{if (event.relatedTarget && !root.current?.contains(event.relatedTarget)) setOpen(false);}} onKeyDown={event=>{
        if(!['ArrowDown','ArrowUp','Home','End'].includes(event.key))return;
        event.preventDefault();const items=Array.from(menu.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')??[]);
        const index=items.indexOf(document.activeElement as HTMLButtonElement);
        const next=event.key==='Home'?0:event.key==='End'?items.length-1:(index+(event.key==='ArrowDown'?1:-1)+items.length)%items.length;
        items[next]?.focus();
      }}>
        {manage && onEdit && <button type="button" role="menuitem" disabled={busy} onClick={()=>{setOpen(false);trigger.current?.focus();onEdit();}}><Pencil size={17} aria-hidden="true"/>{t('exhibitions.edit')}</button>}
        <button type="button" role="menuitem" className="exhibition-options-delete" disabled={busy} onClick={()=>{setOpen(false);trigger.current?.focus();onDelete();}}><Trash2 size={17} aria-hidden="true"/>{t('exhibitions.delete')}</button>
      </div>}
    </div>;
  return <ExhibitionNavbar pending={pendingDetails} label={t("exhibitions.actions")}>
    <ExhibitionBackButton to={`/${language}/exhibition${backToGallery ? `/${id}` : ""}`} label={backToGallery ? (language === "ar" ? "المعرض" : "Exhibition") : (language === "ar" ? "المعارض" : "Exhibitions")} showLabel/>
    {mobileHeading && <>{options}{mobileHeading}</>}
    {started
      ? <Link className="exhibition-leaderboard-link" to={`/${language}/exhibition/${id}/leaderboard`}>{leaderboardLabel}</Link>
      : <button type="button" className="exhibition-leaderboard-link" disabled>{leaderboardLabel}</button>}
    {started && !backToGallery && <a href={`/tour.html?event=${id}&lang=${language}`}>
      <Box size={17} aria-hidden="true"/>{language === "ar" ? "جولة افتراضية" : "Virtual tour"}
    </a>}
    {!backToGallery && <>
    {manage && <Link to={`/${language}/exhibition/${id}/review`}>{mobileHeading && <ListChecks size={17} aria-hidden="true"/>}{t("exhibitions.reviewQueue")}{pending>0&&<span className="exhibition-count">{pending>99?"99+":pending}</span>}</Link>}
    {(!signedIn || showSubmissions) && <>
    <Link onClick={signedIn ? undefined : guestLink("submissions")} to={signedIn ? `/${language}/exhibition/${id}/submissions` : `/${language}/login`}><Images size={17} aria-hidden="true"/>{t("exhibitions.mySubmissions")}</Link>
    </>}
    {!pendingDetails && (!registrationOpen
      ? <span className="exhibition-participation-status" role="status">{mobileHeading && <Lock size={15} aria-hidden="true"/>}{t("exhibitions.closed")}</span>
      : !signedIn
        ? <button className="primary-button" type="button" onClick={()=>askGuest("participate")}>{participateLabel}</button>
        : showSubmissions && !canParticipate
          ? <span className="exhibition-participation-status" role="status">{t("exhibitions.studentsOnly")}</span>
          : canParticipate && (available
          ? <Link className="primary-button" to={`/${language}/upload?exhibition=${id}`}>{participateLabel}</Link>
          : <button type="button" disabled>{participateLabel}</button>))}
    {!onDelete && manage && onEdit && <button className="primary-button" disabled={busy} onClick={onEdit}><Pencil size={17} aria-hidden="true"/>{t("exhibitions.edit")}</button>}
    {!mobileHeading && options}
    </>}
  </ExhibitionNavbar>;
}
