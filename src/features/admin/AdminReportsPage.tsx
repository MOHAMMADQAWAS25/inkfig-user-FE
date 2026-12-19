import { useReportSummary } from "../reports/useReportCount";
import { isolateText } from "../../i18n/isolateText";
import "./reportHistory.css";
import { useContentReviewCount } from "../reports/useContentReviewCount";
import { ApiError } from "../../api/httpClient";
import { DialogActionError } from "../layout/FeedbackToast";
import { LoadError } from "../layout/LoadError";
import { useMediaRenewal } from "../works/useMediaRenewal";
import { describeActionError } from "../../api/describeActionError";
import { useConfirmAction } from "../layout/useConfirmAction";
import { ContentReviewQueue } from "../reports/ContentReviewQueue";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { ReportDate } from "../reports/ReportDate";
import { OpenedArtworkDetails } from "../works/OpenedArtworkDetails";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { OpenedArtworkMedia } from "../works/OpenedArtworkMedia";
import { artworkImageProtection } from "../works/artworkImageProtection";
import { usePreviewImage, type PreviewSizes } from "../works/usePreviewImage";
import { VideoCardPreview } from "../works/VideoCardPreview";
import { CalendarDays, Flag, ShieldBan, Trash2, UserRound, FileImage, ExternalLink, X } from "lucide-react";
import { Fragment, useEffect, useRef, useState } from "react";
import { Navigate, Link } from "react-router-dom";

import { useI18n } from "../../i18n/I18nProvider";
import type { TranslationKey } from "../../i18n/resources";
import { hasPermission } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import { AppSidebar } from "../navigation/AppSidebar";
import { ReportDetailsDialog } from "../reports/ReportDetailsDialog";
import { reportFilterReasons } from "../reports/reportReasons";
import { deleteReportedArtwork, suspendReportedUser, getReports, reviewReport, setReporterRestriction, type ReportItem, removeReportedExhibitionWork, type ReportAction } from "../reports/reportsApi";
import { getWork, type Work } from "../works/worksApi";
import { getPublicProfile, type PublicProfile } from "../profile/profileApi";


// Earlier review markers belong to the timeline, not the outcome filter.
const accountOutcomes = ["suspended", "dismissed"] as const;
const allOutcomes = [
 ...accountOutcomes, "post_deleted", "exhibition_removed", "related", "unavailable",
] as const satisfies readonly ReportAction[];
type Outcome = typeof allOutcomes[number];

function ReportBadges({item}: {item: ReportItem}) {
 const {t}=useI18n();
 if(item.status==="pending"){
  return <span className="report-status pending">{t("reports.status.pending")}</span>;
 }
 if(item.status==="dismissed"){
  return <span className="report-outcomes">
   <span className="report-status dismissed">{t("reports.status.dismissed")}</span>
  </span>;
 }
 const decisions = new Set(item.history?.map(event=>event.action));
 const outcomes = allOutcomes.filter(value=>value!=="dismissed" && decisions.has(value));
 return <span className="report-outcomes">
  {outcomes.length ? outcomes.map(value=>
   <span className={`report-status outcome-${value}`} key={value}>{t(`reports.outcome.${value}`)}</span>
  ) : <span className="report-status outcome-legacy">{t("reports.event.legacy_action")}</span>}
 </span>;
}

type Queue="user"|"work"|"history";
type Target="all"|"user"|"work";

function previewableWorkId(item: ReportItem | null): string | null {
 return item?.target_type === "work" && item.target_work_title && item.target_work_available !== false
  ? item.target_work_id : null;
}

function ReportThumbnail({item}:{item:ReportItem}){
 const [media,setMedia]=useState<{imageUrl:string|null;videoUrl?:string;durationMs?:number|null;variants?:PreviewSizes}|null>(null);
 const workId=previewableWorkId(item);
 const {session}=useAuth();
 const userId=session?.permissions.includes("profile.read_own") && item.target_type==="user"?item.target_user_id:null;
 useEffect(()=>{
  setMedia(null);
  if(!workId&&!userId)return;
  let active=true;
  const request=workId
    ? getWork(workId).then(work=>({imageUrl:work.image_url,videoUrl:work.video_url,durationMs:work.video_duration_ms,variants:work.media?.sizes}))
    : getPublicProfile(userId!).then(profile=>({imageUrl:profile.avatar_url}));
  request.then(value=>{if(active)setMedia(value);}).catch(()=>undefined);
  return()=>{active=false;};
 },[workId,userId]);
 const mediaRef=workId?{workId}:undefined;
 const {fresh,retry}=useMediaRenewal(media?.imageUrl ?? "",mediaRef);
 const preview=usePreviewImage(fresh?.image_url ?? media?.imageUrl ?? "",fresh ? fresh.media?.sizes : media?.variants,"60px");
 return media?.imageUrl?<><img {...(item.target_type === "work" ? artworkImageProtection : {})} {...preview.attributes} alt="" loading="lazy" decoding="async" onError={()=>retry(()=>preview.onFailure(()=>setMedia(null)))}/>{media.videoUrl&&<VideoCardPreview mediaRef={mediaRef} key={media.videoUrl} url={media.videoUrl} durationMs={media.durationMs}/>}</>:item.target_type==="work"?<FileImage size={26}/>:<UserRound size={26}/>;
}
export function AdminReportsPage(){
 const reviewCounts = useContentReviewCount();
 const pendingContent = reviewCounts?.pending;
 const summary = useReportSummary();
 const {session}=useAuth();const {language,t}=useI18n();
 const [loadFailure,setLoadFailure]=useState<"first"|"more"|null>(null);
 const [items,setItems]=useState<ReportItem[]>([]);const [cursor,setCursor]=useState<number|null>(null);const [loading,setLoading]=useState(true);const [loadingMore,setLoadingMore]=useState(false);const [busy,setBusy]=useState<string|null>(null);const [error,setError]=useState("");
 const confirmation = useConfirmAction();
 const canManage=Boolean(session&&hasPermission(session.permissions,"reports.manage"));
 const [section,setSection]=useState<"reports"|"content">("reports");
 const [queue,setQueue]=useState<Queue>("user");
 const [historyType,setHistoryType]=useState<Target>("all");
 const [action,setAction]=useState<Outcome|"all">("all");
 const type=queue==="history"?historyType:queue;
 const [reason,setReason]=useState("all");const [oldest,setOldest]=useState(false);
 const reasons=reportFilterReasons(type);
 function changeType(value:Queue){
  setQueue(value);
  setHistoryType("all");
  setAction("all");
  if(!reportFilterReasons(value==="history"?"all":value).some(item=>item===reason))setReason("all");
 }
 const [selectedId,setSelectedId]=useState<string|null>(null);const [preview,setPreview]=useState<Work|PublicProfile|null>(null);const [previewLoading,setPreviewLoading]=useState(false);

 const visible=items;
 const [total,setTotal]=useState(0);
 const [counts,setCounts]=useState<{user:number;work:number;history:number}>();
 const selected=visible.find(item=>item.report_id===selectedId)??null;
 const [previewFailed,setPreviewFailed]=useState(false);
 const [previewRetry,setPreviewRetry]=useState(0);
 const selectedWorkId=previewableWorkId(selected);
 const selectedProfileId=session?.permissions.includes("profile.read_own") && selected?.target_type==="user"?selected.target_user_id:null;
 useEffect(()=>{
  setPreview(null);setPreviewFailed(false);
  if(!selectedWorkId&&!selectedProfileId){setPreviewLoading(false);return;}
  let active=true;
  setPreviewLoading(true);
  const request=selectedWorkId?getWork(selectedWorkId):getPublicProfile(selectedProfileId!);
  request.then(value=>{if(active)setPreview(value);}).catch(()=>{if(active)setPreviewFailed(true);}).finally(()=>{if(active)setPreviewLoading(false);});
  return()=>{active=false;};
 },[selectedWorkId,selectedProfileId,previewRetry]);
 const generation=useRef(0);
 async function load(append=false){
  const next=append?cursor:undefined;if(append&&next===null)return;
  const request=++generation.current;
  setLoadingMore(append);setLoading(!append);setError("");setLoadFailure(null);
  try{
   const offset=next??0;
   const page=await getReports(queue==="history"?"history":"pending",offset,{
    targetType:type==="all"?undefined:type,reasonCode:reason==="all"?undefined:reason,
    ...(queue==="history"&&action!=="all"?{action}:{}),sort:oldest?"oldest":"newest"
   });
   if(request!==generation.current)return;
   setTotal(page.total??0);setCounts(page.queue_counts);
   setItems(current=>Array.from(new Map([...(append?current:[]),...page.items].map(item=>[item.report_id,item])).values()));
   setCursor(page.next_cursor!==null&&page.next_cursor>offset?page.next_cursor:null);
  }catch{if(request===generation.current)setLoadFailure(append?"more":"first");}
  finally{if(request===generation.current){setLoading(false);setLoadingMore(false);}}
 }
 useEffect(()=>{setSelectedId(null);setItems([]);setCursor(null);setTotal(0);if(canManage&&section==="reports")void load();return()=>{generation.current++;};},[canManage,queue,action,type,reason,oldest,session?.userId,section]);
 if(!session)return <Navigate replace to={`/${language}/login`}/>;if(!canManage)return <Navigate replace to={`/${language}`}/>;
 function refreshQueue() {
  setSelectedId(null);
  setItems([]);
  setCursor(null);
  void load();
 }
 async function dismiss(item:ReportItem){
  setBusy(item.report_id);setError("");
  try {
   await reviewReport(item.report_id,"dismissed");
   refreshQueue();
   showActionSuccess(t("reports.result.dismissed"));
  } catch(cause) { setError(reportActionError(cause)); }
  finally { setBusy(null); }
 }
 function reportActionError(cause: unknown) {
  if (cause instanceof ApiError && cause.status === 409 && cause.message === "This report has changed. Refresh and try again.") {
   void load();
   return t("reports.actionConflict");
  }
  return describeActionError(cause, t, t("reports.actionFailed"));
 }
 function removeWork(item: ReportItem, exhibitionId?:string) {
  if (!item.target_work_id) return;
  confirmation.request({
   title: t(exhibitionId?"reports.removeExhibition":"reports.deleteWork"), subject: item.target_work_title ?? undefined, description: t(exhibitionId?"reports.removePrompt":"reports.confirmDeleteWork"),
   confirmLabel: t(exhibitionId?"reports.removeExhibition":"reports.deleteWork"), danger: true, failure: reportActionError, success: t(exhibitionId?"reports.removed":"reports.workDeleted"),
   requireDeletionReason: true,
   run: async reason => {
    if(exhibitionId) await removeReportedExhibitionWork(item.report_id,exhibitionId,reason);
    else await deleteReportedArtwork(item.report_id, reason);
    refreshQueue();


   },
  });
 }
 function suspendUser(item: ReportItem) {

  confirmation.request({
   title: t("reports.suspendUser"), description: t("reports.confirmSuspendUser").replace("{name}", isolateText(item.target_user_name)),
   confirmLabel: t("reports.suspendUser"), danger: true, failure: reportActionError, success: t("reports.userSuspended"),
   requireBlockReason: true,
   run: async (reason, duration) => {
    await suspendReportedUser(item.report_id, reason, duration);
    refreshQueue();
   },
  });
 }
 function restrictReporter(item: ReportItem) {
  const blocked = !item.reporter_reporting_blocked;
  const label = t(blocked ? "reports.blockReporter" : "reports.unblockReporter");
  confirmation.request({
   title: label, confirmLabel: label, danger: blocked, failure: t("reports.actionFailed"), success: t(blocked ? "blocks.reportingBlocked" : "blocks.reportingRestored"),
   description: t(blocked ? "reports.confirmBlockReporter" : "reports.confirmUnblockReporter").replace("{name}", isolateText(item.reporter_name)),
   requireBlockReason: blocked,
   keepActionsInline: blocked,
   run: async (reason, duration) => {
    await setReporterRestriction(item.reporter_user_id, blocked, blocked ? reason : undefined, duration);
    setItems(current => current.map(report => report.reporter_user_id === item.reporter_user_id
     ? { ...report, reporter_reporting_blocked: blocked } : report));
   },
  });
 }
 const workPreview=preview&&"work_id" in preview?preview:null;
 const profilePreview=preview&&"avatar_url" in preview?preview:null;
 const events=selected?.history??[];
 const has=(kind:ReportAction)=>events.some(event=>event.action===kind);
 const locked=selected?.status==="dismissed"||has("related")||has("unavailable")||has("legacy_action");
 const canRemove=selected?.target_work_id&&!has("post_deleted")&&!has("exhibition_removed");
 const canDelete=canRemove&&selected?.regular_work&&selected.target_work_published!==false&&hasPermission(session.permissions,"works.delete_any");
 const entries=canRemove&&hasPermission(session.permissions,"exhibitions.remove_work")?selected?.exhibitions??[]:[];
 const canSuspend=!has("suspended")&&selected?.target_user_active!==false&&hasPermission(session.permissions,"users.status.manage");
 const pending=summary?.pending_count??(counts&&counts.user+counts.work);
 return <main className="admin-page reports-admin-page app-page-with-sidebar"><AppSidebar/><section className="admin-shell">
 <div className="moderation-tabs content-review-tabs" role="group" aria-label={t("nav.reports")}>
  <button type="button" className={section==="reports"?"active":""} aria-pressed={section==="reports"} onClick={()=>setSection("reports")}>{t("nav.reports")}{pending!==undefined&&<span>{pending}</span>}</button>
  <button type="button" className={section==="content"?"active":""} aria-pressed={section==="content"} onClick={()=>setSection("content")}>{t("contentReview.title")}{pendingContent !== undefined && <span>{pendingContent}</span>}</button>
 </div>
 {section==="content" ? <ContentReviewQueue reviewerId={session.userId} counts={reviewCounts} canManagePublishing={hasPermission(session.permissions,"users.status.manage")}/> : <section className="moderation-dashboard report-queues" data-queue={queue} aria-label={t("reports.queue")}>
 <div className="moderation-toolbar">
  <div className="moderation-tabs report-queue-tabs" role="group" aria-label={t("reports.filterType")}>
   {(["user","work","history"] as const).map(value=>{
    const count=value==="history"?counts?.history:summary?.[value]??counts?.[value];
    return <button key={value} type="button" className={queue===value?"active":""}
      aria-pressed={queue===value} onClick={()=>changeType(value)}>
      {t(value==="history"?"reports.history":`reports.type.${value}`)}{count!==undefined&&<span>{count}</span>}
    </button>;
   })}
  </div>
  <div className="moderation-filters">
   {queue==="history"&&<>
    <select aria-label={t("reports.typeLabel")} value={historyType} onChange={event=>{
     const next=event.target.value as Target;
     setHistoryType(next);
     setReason("all");
     if(next==="user"&&!accountOutcomes.some(value=>value===action))setAction("all");
    }}>
     {(["all","work","user"] as const).map(value=><option key={value} value={value}>{t(`reports.type.${value}`)}</option>)}
    </select>
    <select aria-label={t("reports.actions")} value={action} onChange={event=>setAction(event.target.value as Outcome|"all")}>
     <option value="all">{t("reports.allActions")}</option>
     {(historyType==="user"?accountOutcomes:allOutcomes).map(value=><option key={value} value={value}>{t(`reports.outcome.${value}`)}</option>)}
    </select>
   </>}
   <select aria-label={t("reports.reason")} value={reason} onChange={event=>setReason(event.target.value)}><option value="all">{t("reports.allReasons")}</option>{reasons.map(value=><option key={value} value={value}>{t(`reports.reason.${value}` as TranslationKey)}</option>)}</select>
   <select aria-label={t("reports.sort")} value={oldest?"oldest":"newest"} onChange={event=>setOldest(event.target.value==="oldest")}><option value="newest">{t("reports.newest")}</option><option value="oldest">{t("reports.oldest")}</option></select></div></div>
 {loadFailure&&<LoadError message={t("reports.loadFailed")} retry={()=>void load(loadFailure==="more")}/>}
 {!selected&&error&&!busy&&<DialogActionError message={error}/>}
 <div className="moderation-layout"><div className="moderation-table-panel">
 {loading?<p className="reports-state" role="status">{t("reports.loading")}</p>:loadFailure&&visible.length===0?null:visible.length===0?<div className="admin-empty"><Flag size={34}/><h3>{t("reports.empty")}</h3><p>{t("reports.emptyDescription")}</p></div>:<div className="moderation-table-scroll"><table className="moderation-table"><thead><tr><th>{t("reports.report")}</th><th>{t("reports.typeLabel")}</th><th>{t("reports.reason")}</th><th>{t("reports.reporter")}</th><th>{t(queue==="history"?"reports.decisionDate":"reports.date")}</th><th>{t("reports.statusLabel")}</th></tr></thead><tbody>{visible.map((item, index) => {
  const decisionDate = item.reviewed_at ?? item.created_at;
  const previous = visible[index - 1];
  const startsDay = queue === "history" && (!previous || new Date(decisionDate).toDateString()
    !== new Date(previous.reviewed_at ?? previous.created_at).toDateString());
  return <Fragment key={item.report_id}>
    {startsDay && <tr className="report-history-day"><th colSpan={6}>
      <CalendarDays size={17} aria-hidden="true" />
      <ReportDate value={decisionDate} language={language} dateOnly />
    </th></tr>}
    <tr className={selectedId===item.report_id?"selected":""} onClick={event=>{event.currentTarget.querySelector<HTMLButtonElement>(".moderation-target")?.focus({preventScroll:true});setSelectedId(item.report_id);}}><td><button type="button" className="moderation-target" aria-haspopup="dialog" aria-pressed={selectedId===item.report_id} onClick={()=>setSelectedId(item.report_id)}><span className={`moderation-target-icon ${item.target_type}`}><ReportThumbnail item={item}/></span><span><strong dir="auto">{item.target_type==="work"?item.target_work_title??t("reports.unavailable"):item.target_user_name}</strong><small dir="auto">{item.target_type==="work"?item.target_user_name:t("reports.reportedUser")}</small></span></button></td><td><span className={`moderation-type ${item.target_type}`}>{item.target_type==="work"?<FileImage size={18}/>:<UserRound size={18}/>}<small>{t(`reports.typeLabel.${item.target_type}`)}</small></span></td><td><span className={`moderation-reason ${item.reason_code}`}>{t(`reports.reason.${item.reason_code}` as TranslationKey)}</span>{item.details&&<p dir="auto" data-user-text="" className="moderation-excerpt">{item.details}</p>}</td><td data-label={t("reports.reporter")}><Link onClick={event=>event.stopPropagation()} className="moderation-reporter" to={`/${language}/profile/${item.reporter_user_id}`}><ProfileAvatar className="moderation-reporter-avatar" name={item.reporter_name} url={item.reporter_avatar_url} language={language} /><bdi>{item.reporter_name}</bdi></Link></td><td><span className="report-date-full"><ReportDate value={queue === "history" ? decisionDate : item.created_at} language={language} /></span>
      {queue === "history" && <span className="report-history-time"><ReportDate value={decisionDate} language={language} timeOnly /></span>}
    </td><td><ReportBadges item={item}/></td></tr>
  </Fragment>;
 })}</tbody></table></div>}
 <footer className="moderation-table-footer"><small>{t("reports.loadedCount").replace("{count}",String(visible.length)).replace("{total}",String(total))}</small>{!loadFailure&&cursor!==null&&<button className="pagination-load-more" type="button" disabled={loadingMore||loading} onClick={()=>void load(true)}>{t(loadingMore?"reports.loading":"reports.loadMore")}</button>}</footer></div>
 {selected&&<ReportDetailsDialog title={t("reports.detailsTitle")} closeLabel={t("reports.closeDetails")} busy={!!busy || confirmation.busy} onClose={()=>setSelectedId(null)}>
 <div className="moderation-detail-columns"><div className="moderation-detail-media" dir={language==="ar"?"rtl":"ltr"}>
 {previewLoading ? <p role="status">{t("reports.previewLoading")}</p>
   : previewFailed ? <LoadError message={t("reports.loadFailed")} retry={()=>setPreviewRetry(n=>n+1)}/>
   : workPreview ? <OpenedArtworkMedia work={workPreview} t={t} readOnly />
   : profilePreview?.avatar_url ? <ProfileAvatar className="moderation-profile-preview" name={selected.target_user_name} url={profilePreview.avatar_url} language={language} alt={selected.target_user_name}/>
   : <div className="moderation-preview-placeholder">{selected.target_type==="work"?<FileImage size={44}/>:<UserRound size={44}/>}</div>}
 </div><div className="moderation-detail-content" dir={language==="ar"?"rtl":"ltr"}>
 {error&&!busy&&<DialogActionError message={error}/>}
 {workPreview
   ? <OpenedArtworkDetails work={workPreview} language={language} title={<h2 dir="auto" data-user-text="" className="opened-artwork-title">{workPreview.title}</h2>} />
   : <><h2 dir="auto" data-user-text="">{selected.target_type==="work"?selected.target_work_title??t("reports.unavailable"):selected.target_user_name}</h2><Link className="moderation-owner" to={`/${language}/profile/${selected.target_user_id}`}><bdi>{selected.target_user_name}</bdi><ExternalLink size={14}/></Link></>}
 <section className="moderation-detail-box"><h3>{t("reports.detailsTitle")}</h3><dl><div><dt>{t("reports.reason")}</dt><dd><span className={`moderation-reason ${selected.reason_code}`}>{t(`reports.reason.${selected.reason_code}` as TranslationKey)}</span></dd></div><div><dt>{t("reports.reporter")}</dt><dd dir="auto" data-user-text="">{selected.reporter_name}</dd></div><div><dt>{t("reports.date")}</dt><dd><ReportDate value={selected.created_at} language={language} /></dd></div><div><dt>{t("reports.statusLabel")}</dt><dd><ReportBadges item={selected}/></dd></div></dl><h4>{t("reports.message")}</h4><p dir="auto" data-user-text="" className="moderation-message">{selected.details??t("reports.noMessage")}</p>{events.length===0&&selected.reviewer_notes&&<p dir="auto" data-user-text="">{selected.reviewer_notes}</p>}</section>
 {events.length>0&&<section className="moderation-detail-box">
  <h3>{t("reports.timeline")}</h3>
  <ol className="report-timeline">{events.map(event=><li key={event.action}>
   <strong>{t(`reports.event.${event.action}`)}<bdi>{event.exhibition_name&&" · "+event.exhibition_name}</bdi></strong>
   <span className="report-timeline-meta">
    <bdi>{event.actor_name??t(event.action==="related"||event.action==="unavailable"?"reports.system":"reports.unknownActor")}</bdi>
    {" · "}
    <ReportDate value={event.occurred_at} language={language} />
   </span>
   {event.action==="suspended"&&<span>{event.duration_hours?t(`blocks.hours.${event.duration_hours}` as TranslationKey):t("reports.permanent")}</span>}
   {event.reason&&<p data-user-text="" dir="auto">{event.reason}</p>}
   {event.source_report_id&&<small>{t("reports.source")} <bdi>{event.source_report_id}</bdi></small>}
  </li>)}</ol>
 </section>}
 <div className="moderation-view-links">{selectedWorkId&&<Link to={`/${language}?work=${selectedWorkId}`}><ExternalLink size={15}/>{t("reports.viewPost")}</Link>}<Link to={`/${language}/profile/${selected.target_user_id}`}><UserRound size={15}/>{t("reports.viewProfile")}</Link></div>
 {selected.reporter_can_be_restricted&&selected.reporter_user_id!==session.userId&&<section className="moderation-detail-box"><h3>{t("reports.reporter")}: <bdi>{selected.reporter_name}</bdi></h3><div className="moderation-actions"><button type="button" className={selected.reporter_reporting_blocked?undefined:"danger"} disabled={!!busy} onClick={()=>void restrictReporter(selected)}><ShieldBan size={16}/>{t(selected.reporter_reporting_blocked?"reports.unblockReporter":"reports.blockReporter")}</button></div></section>}
 {!locked&&(selected.status==="pending"||canDelete||canSuspend||entries.length>0)&&<section className="moderation-detail-box">
  <h3>{t("reports.actions")}</h3>
  <div className="moderation-actions">
   {selected.status==="pending"&&<button type="button" disabled={!!busy} onClick={()=>void dismiss(selected)}><X size={16}/>{t("reports.dismiss")}</button>}
   {canDelete&&<button type="button" className="danger" disabled={!!busy} onClick={()=>removeWork(selected)}><Trash2 size={16}/>{t("reports.deleteWork")}</button>}
   {entries.map(entry=><button key={entry.exhibition_id} type="button" className="danger" disabled={!!busy} onClick={()=>removeWork(selected,entry.exhibition_id)}>
    <Trash2 size={16}/>{t("reports.removeExhibition")} · <bdi>{entry.name}</bdi>
   </button>)}
   {canSuspend&&<button type="button" className="danger" disabled={!!busy} onClick={()=>suspendUser(selected)}><ShieldBan size={16}/>{t("reports.suspendUser")}</button>}
  </div>
 </section>}
 </div></div></ReportDetailsDialog>}</div><p className="moderation-scope-note">{t("reports.loadedScope")}</p></section>}</section>{confirmation.dialog}</main>;
}
