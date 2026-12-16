import { useContentReviewCount } from "../reports/useContentReviewCount";
import { ApiError } from "../../api/httpClient";
import { DialogActionError } from "../layout/FeedbackToast";
import { LoadError } from "../layout/LoadError";
import { useMediaRenewal } from "../works/useMediaRenewal";
import { describeActionError } from "../../api/describeActionError";
import { useConfirmAction } from "../layout/useConfirmAction";
import { ContentReviewQueue } from "../reports/ContentReviewQueue";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { numberLocale } from "../../i18n/numberLocale";
import { OpenedArtworkDetails } from "../works/OpenedArtworkDetails";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { OpenedArtworkMedia } from "../works/OpenedArtworkMedia";
import { artworkImageProtection } from "../works/artworkImageProtection";
import { usePreviewImage, type PreviewSizes } from "../works/usePreviewImage";
import { VideoCardPreview } from "../works/VideoCardPreview";
import { CheckCircle2, Flag, ShieldBan, Trash2, UserRound, FileImage, ExternalLink, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Navigate, Link } from "react-router-dom";

import { useI18n } from "../../i18n/I18nProvider";
import type { TranslationKey } from "../../i18n/resources";
import { hasPermission } from "../../lib/permissions";
import { useAuth } from "../auth/AuthContext";
import { AppSidebar } from "../navigation/AppSidebar";
import { ReportDetailsDialog } from "../reports/ReportDetailsDialog";
import { reportFilterReasons } from "../reports/reportReasons";
import { deleteReportedArtwork, suspendReportedUser, getReports, reviewReport, setReporterRestriction, type ReportItem, type ReportStatus } from "../reports/reportsApi";
import { getWork, type Work } from "../works/worksApi";
import { getPublicProfile, type PublicProfile } from "../profile/profileApi";


type Filter="all"|ReportStatus;

function previewableWorkId(item: ReportItem | null): string | null {
 return item?.target_type === "work" && item.target_work_title && item.target_work_available !== false
  ? item.target_work_id : null;
}

function ReportThumbnail({item}:{item:ReportItem}){
 const [media,setMedia]=useState<{imageUrl:string|null;videoUrl?:string;durationMs?:number|null;variants?:PreviewSizes}|null>(null);
 const workId=previewableWorkId(item);
 const userId=item.target_type==="user"?item.target_user_id:null;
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
 const pendingContent = useContentReviewCount();
 const {session}=useAuth();const {language,t}=useI18n();
 const [loadFailure,setLoadFailure]=useState<"first"|"more"|null>(null);
 const [items,setItems]=useState<ReportItem[]>([]);const [filter,setFilter]=useState<Filter>("pending");const [cursor,setCursor]=useState<number|null>(null);const [loading,setLoading]=useState(true);const [loadingMore,setLoadingMore]=useState(false);const [busy,setBusy]=useState<string|null>(null);const [error,setError]=useState("");
 const confirmation = useConfirmAction();
 const canManage=Boolean(session&&hasPermission(session.permissions,"reports.manage"));
 const [section,setSection]=useState<"reports"|"content">("reports");
 const [type,setType]=useState<"all"|"work"|"user">("all");const [reason,setReason]=useState("all");const [oldest,setOldest]=useState(false);
 const reasons=reportFilterReasons(type);
 function changeType(value:"all"|"work"|"user"){
  setType(value);
  if(!reportFilterReasons(value).some(item=>item===reason))setReason("all");
 }
 const [selectedId,setSelectedId]=useState<string|null>(null);const [preview,setPreview]=useState<Work|PublicProfile|null>(null);const [previewLoading,setPreviewLoading]=useState(false);
 // Status recheck only removes a just-reviewed row immediately; query filtering/order is server-side.
 const visible=items.filter(item=>filter==="all"||item.status===filter);
 const [total,setTotal]=useState(0);const [typeCounts,setTypeCounts]=useState({all:0,work:0,user:0});
 const selected=visible.find(item=>item.report_id===selectedId)??null;
 const [previewFailed,setPreviewFailed]=useState(false);
 const [previewRetry,setPreviewRetry]=useState(0);
 const selectedWorkId=previewableWorkId(selected);
 const selectedProfileId=selected?.target_type==="user"?selected.target_user_id:null;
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
   const page=await getReports(filter==="all"?undefined:filter,offset,{targetType:type==="all"?undefined:type,reasonCode:reason==="all"?undefined:reason,sort:oldest?"oldest":"newest"});
   if(request!==generation.current)return;
   setTotal(page.total??0);if(page.type_counts)setTypeCounts(page.type_counts);
   setItems(current=>Array.from(new Map([...(append?current:[]),...page.items].map(item=>[item.report_id,item])).values()));
   setCursor(page.next_cursor!==null&&page.next_cursor>offset?page.next_cursor:null);
  }catch{if(request===generation.current)setLoadFailure(append?"more":"first");}
  finally{if(request===generation.current){setLoading(false);setLoadingMore(false);}}
 }
 useEffect(()=>{setSelectedId(null);setItems([]);setCursor(null);setTotal(0);setTypeCounts({all:0,work:0,user:0});if(canManage&&section==="reports")void load();return()=>{generation.current++;};},[canManage,filter,type,reason,oldest,session?.userId,section]);
 if(!session)return <Navigate replace to={`/${language}/login`}/>;if(!canManage)return <Navigate replace to={`/${language}`}/>;
 async function update(item:ReportItem,status:"reviewed"|"dismissed"){setBusy(item.report_id);setError("");try{await reviewReport(item.report_id,status);setItems(current=>current.map(entry=>entry.report_id===item.report_id?{...entry,status}:entry));showActionSuccess(t(`reports.result.${status}`));}catch(cause){setError(reportActionError(cause));}finally{setBusy(null)}}
 function reportActionError(cause: unknown) {
  if (cause instanceof ApiError && cause.status === 409 && cause.message === "This report has changed. Refresh and try again.") {
   void load();
   return t("reports.actionConflict");
  }
  return describeActionError(cause, t, t("reports.actionFailed"));
 }
 function removeWork(item: ReportItem) {
  if (!item.target_work_id) return;
  confirmation.request({
   title: t("reports.deleteWork"), subject: item.target_work_title ?? undefined, description: t("reports.confirmDeleteWork"),
   confirmLabel: t("reports.deleteWork"), danger: true, failure: reportActionError, success: t("reports.workDeleted"),
   requireDeletionReason: true,
   run: async reason => {
    await deleteReportedArtwork(item.report_id, reason);
    setItems(current => current.map(entry => entry.report_id === item.report_id
     ? { ...entry, status: "actioned", target_work_available: false, target_work_published: false } : entry));
   },
  });
 }
 function suspendUser(item: ReportItem) {

  confirmation.request({
   title: t("reports.suspendUser"), description: t("reports.confirmSuspendUser").replace("{name}", item.target_user_name),
   confirmLabel: t("reports.suspendUser"), danger: true, failure: reportActionError, success: t("reports.userSuspended"),
   requireBlockReason: true,
   run: async (reason, duration) => {
    await suspendReportedUser(item.report_id, reason, duration);
    setItems(current => current.map(entry => entry.report_id === item.report_id ? { ...entry, status: "actioned", target_user_active: false } : entry));
   },
  });
 }
 function restrictReporter(item: ReportItem) {
  const blocked = !item.reporter_reporting_blocked;
  const label = t(blocked ? "reports.blockReporter" : "reports.unblockReporter");
  confirmation.request({
   title: label, confirmLabel: label, danger: blocked, failure: t("reports.actionFailed"), success: t(blocked ? "blocks.reportingBlocked" : "blocks.reportingRestored"),
   description: t(blocked ? "reports.confirmBlockReporter" : "reports.confirmUnblockReporter").replace("{name}", item.reporter_name),
   requireBlockReason: blocked,
   run: async (reason, duration) => {
    await setReporterRestriction(item.reporter_user_id, blocked, blocked ? reason : undefined, duration);
    setItems(current => current.map(report => report.reporter_user_id === item.reporter_user_id
     ? { ...report, reporter_reporting_blocked: blocked } : report));
   },
  });
 }
 const date=(value:string)=>new Intl.DateTimeFormat(numberLocale(language),{dateStyle:"medium",timeStyle:"short"}).format(new Date(value));
 const workPreview=preview&&"work_id" in preview?preview:null;
 const profilePreview=preview&&"avatar_url" in preview?preview:null;
 return <main className="admin-page reports-admin-page app-page-with-sidebar"><AppSidebar/><section className="admin-shell">
 <div className="moderation-tabs content-review-tabs" role="group" aria-label={t("nav.reports")}>
  <button type="button" className={section==="reports"?"active":""} aria-pressed={section==="reports"} onClick={()=>setSection("reports")}>{t("nav.reports")}</button>
  <button type="button" className={section==="content"?"active":""} aria-pressed={section==="content"} onClick={()=>setSection("content")}>{t("contentReview.title")}{pendingContent !== undefined && <span>{pendingContent}</span>}</button>
 </div>
 {section==="content" ? <ContentReviewQueue reviewerId={session.userId}/> : <section className="moderation-dashboard" aria-label={t("reports.queue")}>
 <div className="moderation-toolbar"><div className="moderation-tabs" role="group" aria-label={t("reports.filterType")}>{(["all","work","user"] as const).map(value=><button key={value} type="button" className={type===value?"active":""} aria-pressed={type===value} onClick={()=>changeType(value)}>{t(`reports.type.${value}`)}<span>{typeCounts[value]}</span></button>)}</div><div className="moderation-filters"><select aria-label={t("reports.reason")} value={reason} onChange={event=>setReason(event.target.value)}><option value="all">{t("reports.allReasons")}</option>{reasons.map(value=><option key={value} value={value}>{t(`reports.reason.${value}` as TranslationKey)}</option>)}</select><select aria-label={t("reports.filterStatus")} value={filter} onChange={event=>setFilter(event.target.value as Filter)}><option value="all">{t("reports.status.all")}</option>{(["pending","reviewed","dismissed","actioned"] as ReportStatus[]).map(value=><option key={value} value={value}>{t(`reports.status.${value}` as TranslationKey)}</option>)}</select><select aria-label={t("reports.sort")} value={oldest?"oldest":"newest"} onChange={event=>setOldest(event.target.value==="oldest")}><option value="newest">{t("reports.newest")}</option><option value="oldest">{t("reports.oldest")}</option></select></div></div>
 {loadFailure&&<LoadError message={t("reports.loadFailed")} retry={()=>void load(loadFailure==="more")}/>}
 {!selected&&error&&!busy&&<DialogActionError message={error}/>}
 <div className="moderation-layout"><div className="moderation-table-panel">
 {loading?<p className="reports-state" role="status">{t("reports.loading")}</p>:loadFailure&&visible.length===0?null:visible.length===0?<div className="admin-empty"><Flag size={34}/><h3>{t("reports.empty")}</h3><p>{t("reports.emptyDescription")}</p></div>:<div className="moderation-table-scroll"><table className="moderation-table"><thead><tr><th>{t("reports.report")}</th><th>{t("reports.typeLabel")}</th><th>{t("reports.reason")}</th><th>{t("reports.reporter")}</th><th>{t("reports.date")}</th><th>{t("reports.statusLabel")}</th></tr></thead><tbody>{visible.map(item=><tr key={item.report_id} className={selectedId===item.report_id?"selected":""} onClick={event=>{event.currentTarget.querySelector<HTMLButtonElement>(".moderation-target")?.focus({preventScroll:true});setSelectedId(item.report_id);}}><td><button type="button" className="moderation-target" aria-haspopup="dialog" aria-pressed={selectedId===item.report_id} onClick={()=>setSelectedId(item.report_id)}><span className={`moderation-target-icon ${item.target_type}`}><ReportThumbnail item={item}/></span><span><strong>{item.target_type==="work"?item.target_work_title??t("reports.unavailable"):item.target_user_name}</strong><small>{item.target_type==="work"?item.target_user_name:t("reports.reportedUser")}</small></span></button></td><td><span className={`moderation-type ${item.target_type}`}>{item.target_type==="work"?<FileImage size={18}/>:<UserRound size={18}/>}<small>{t(`reports.typeLabel.${item.target_type}`)}</small></span></td><td><span className={`moderation-reason ${item.reason_code}`}>{t(`reports.reason.${item.reason_code}` as TranslationKey)}</span>{item.details&&<p className="moderation-excerpt">{item.details}</p>}</td><td data-label={t("reports.reporter")}><Link onClick={event=>event.stopPropagation()} className="moderation-reporter" to={`/${language}/profile/${item.reporter_user_id}`}><ProfileAvatar className="moderation-reporter-avatar" name={item.reporter_name} url={item.reporter_avatar_url} language={language} />{item.reporter_name}</Link></td><td><time>{date(item.created_at)}</time></td><td><span className={`report-status ${item.status}`}>{t(`reports.status.${item.status}` as TranslationKey)}</span></td></tr>)}</tbody></table></div>}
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
   ? <OpenedArtworkDetails work={workPreview} language={language} title={<h2 className="opened-artwork-title">{workPreview.title}</h2>} />
   : <><h2>{selected.target_type==="work"?selected.target_work_title??t("reports.unavailable"):selected.target_user_name}</h2><Link className="moderation-owner" to={`/${language}/profile/${selected.target_user_id}`}>{selected.target_user_name}<ExternalLink size={14}/></Link></>}
 <section className="moderation-detail-box"><h3>{t("reports.detailsTitle")}</h3><dl><div><dt>{t("reports.reason")}</dt><dd><span className={`moderation-reason ${selected.reason_code}`}>{t(`reports.reason.${selected.reason_code}` as TranslationKey)}</span></dd></div><div><dt>{t("reports.reporter")}</dt><dd>{selected.reporter_name}</dd></div><div><dt>{t("reports.date")}</dt><dd>{date(selected.created_at)}</dd></div><div><dt>{t("reports.statusLabel")}</dt><dd><span className={`report-status ${selected.status}`}>{t(`reports.status.${selected.status}` as TranslationKey)}</span></dd></div></dl><h4>{t("reports.message")}</h4><p className="moderation-message">{selected.details??t("reports.noMessage")}</p>{selected.reviewer_notes&&<p>{selected.reviewer_notes}</p>}</section>
 <div className="moderation-view-links">{selectedWorkId&&<Link to={`/${language}?work=${selectedWorkId}`}><ExternalLink size={15}/>{t("reports.viewPost")}</Link>}<Link to={`/${language}/profile/${selected.target_user_id}`}><UserRound size={15}/>{t("reports.viewProfile")}</Link></div>
 {selected.reporter_can_be_restricted&&selected.reporter_user_id!==session.userId&&<section className="moderation-detail-box"><h3>{t("reports.reporter")}: {selected.reporter_name}</h3><div className="moderation-actions"><button type="button" className={selected.reporter_reporting_blocked?undefined:"danger"} disabled={!!busy} onClick={()=>void restrictReporter(selected)}><ShieldBan size={16}/>{t(selected.reporter_reporting_blocked?"reports.unblockReporter":"reports.blockReporter")}</button></div></section>}
 {selected.status!=="dismissed"&&<section className="moderation-detail-box"><h3>{t("reports.actions")}</h3><div className="moderation-actions">{selected.status==="pending"&&<button type="button" disabled={!!busy} onClick={()=>void update(selected,"reviewed")}><CheckCircle2 size={16}/>{t("reports.markReviewed")}</button>}{selected.status!=="actioned"&&<button type="button" disabled={!!busy} onClick={()=>void update(selected,"dismissed")}><X size={16}/>{t("reports.dismiss")}</button>}{selected.target_work_id&&selected.target_work_title&&selected.target_work_published!==false&&hasPermission(session.permissions,"works.delete_any")&&<button type="button" className="danger" disabled={!!busy} onClick={()=>void removeWork(selected)}><Trash2 size={16}/>{t("reports.deleteWork")}</button>}{selected.target_user_active!==false&&hasPermission(session.permissions,"users.status.manage")&&<button type="button" className="danger" disabled={!!busy} onClick={()=>void suspendUser(selected)}><ShieldBan size={16}/>{t("reports.suspendUser")}</button>}</div></section>}
 </div></div></ReportDetailsDialog>}</div><p className="moderation-scope-note">{t("reports.loadedScope")}</p></section>}</section>{confirmation.dialog}</main>;
}
