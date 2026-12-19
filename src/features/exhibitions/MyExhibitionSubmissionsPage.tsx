import { isStudent } from "../auth/universityEmail";
import { useRestrictionRevision } from "../notifications/restrictionChanges";
import { BlockDuration, Deadline, type Duration } from "../admin/BlockDuration";
import { WebMatchBadge, WebMatchDetails } from "./WebMatch";
import { BlockLevelPicker, RestrictionBadge, type BlockChoice } from "./ExhibitionRestriction";
import { withInteractionFeedback } from "../layout/interactionFeedback";
import { LoadError } from "../layout/LoadError";
import { describeActionError } from "../../api/describeActionError";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { Upload, Check, X, Trash2, Ban, Clock3, Copy, History, RotateCcw, ArrowRight, LockKeyhole } from "lucide-react";
import { ThemedSelect } from "../../components/ThemedSelect";
import { useAuth } from "../auth/AuthContext";
import { getPublicProfile } from "../profile/profileApi";
import { AppSidebar } from "../navigation/AppSidebar";
import { useI18n } from "../../i18n/I18nProvider";
import { hasPermission } from "../../lib/permissions";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { useWheelGlide } from "../layout/useWheelGlide";
import { ArtworkDetailModal } from "../home/ArtworkDetailModal";
import { ContentReviewHint } from "../works/ContentReviewHint";
import { ContentReviewTimestamp } from "../works/ContentReviewTimestamp";
import { ExhibitionArtworkDialog } from "./ExhibitionArtworkDialog";
import { VIDEO_ARTWORK_PUBLISHED, type VideoArtworkPublished } from "../works/VideoUploadProvider";
import { getWork, setWorkLike, setWorkSave, type Work } from "../works/worksApi";
import { ExhibitionBackButton } from "./ExhibitionBackButton";
import { ExhibitionNavbar } from "./ExhibitionNavbar";
import { ArtworkDisclosure } from "../works/ArtworkDisclosure";
import { numberLocale } from "../../i18n/numberLocale";
import "./mySubmissionRows.css";
import { SubmissionAttempts } from "./SubmissionAttempts";
import { useExhibitionArtworkNavigation } from "./useExhibitionArtworkNavigation";
import { SubmissionArtist, SubmissionThumbnail } from "./SubmissionIdentity";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { WorkTypeLabel } from "../works/WorkTypeLabel";
import "./mySubmissionPopup.css";
import { getEligibleExhibitions, getExhibition, getSubmissionArtwork, getSubmissions, reviewSubmission, withdrawSubmission, reviewWithdrawal, blockParticipant, getBlocks, unblockParticipant, type Block, type Exhibition, type Submission } from "./exhibitionApi";

import { ExhibitionWorkMenu } from "./ExhibitionWorkMenu";
import { reviewActions, type ReviewAction, type ReviewCounts } from "./exhibitionApi";

type Status = "all" | "approved" | "pending" | "withdrawal_pending" | ReviewAction;
type Section = "pending" | "withdrawals" | "history";
const recordKey = (item: Submission) => item.history_id == null ? item.submission_id : "history:" + item.history_id;
type Action = { item: Submission; kind: "withdraw" | "pendingWithdraw" | "reject" | "block" | "unblock" | "approveWithdrawal" | "rejectWithdrawal" };

function BlockedParticipantIdentity({ item, language }: { item: Block; language: string }) {
  const {session} = useAuth();
  const { data } = useQuery({
    enabled: Boolean(session?.permissions.includes("profile.read_own")),
    queryKey: ["blocked-participant-profile", item.user_id],
    queryFn: () => getPublicProfile(item.user_id),
    staleTime: 60_000,
  });
  return <SubmissionArtist name={item.full_name} avatar={data?.avatar_url} language={language} userId={item.user_id}/>;
}

function SubmissionRecordsPage({ manage = false }: { manage?: boolean }) {
  const { session } = useAuth();
  const { language, t } = useI18n();
  const { exhibitionId = "" } = useParams();
  const [exhibition, setExhibition] = useState<Exhibition | null>(null);
  const [items, setItems] = useState<Submission[]>([]);
  const [compare,setCompare] = useState<string>();
  const [section, setSection] = useState<Section>("pending");
  const [params, setParams] = useSearchParams();
  const personalHistory = !manage && params.get("tab") === "history";
  const history = manage ? section === "history" : personalHistory;
  const queue = manage ? (section === "pending" ? "manage" : section) : personalHistory ? "my_history" : "current";
  function photoCheck(item: Submission) {
    if (queue !== "manage" || item.status !== "pending" || item.video_url || item.video_duration_ms ||
        item.artwork_available === false || item.media_removed) return undefined;
    return item.web_check;
  }
  const [selection,setSelection] = useState<{queue:string;value:Status}>();
  const filter = selection?.queue === queue ? selection.value : "all";
  const [counts, setCounts] = useState<ReviewCounts>();
  const [cursor, setCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listError, setListError] = useState("");
  const [pageError, setPageError] = useState("");
  const [listRetry, setListRetry] = useState(0);
  const [revision, setRevision] = useState(0);
  const artworkPopup = useExhibitionArtworkNavigation(JSON.stringify([exhibitionId, session?.userId ?? "guest", queue, filter]));
  const previewMatch = manage && artworkPopup.workId?.startsWith("duplicate:");
  const selected = items.find(item => previewMatch
    ? item.possible_duplicate && `duplicate:${item.submission_id}:${item.possible_duplicate.submission_id}` === artworkPopup.workId
    : recordKey(item) === artworkPopup.workId) ?? null;
  const selectedCheck = selected && photoCheck(selected);
  const withdrawalDecision = selected?.action === "withdrawal_approved" ? "approved"
    : selected?.action === "withdrawal_rejected" ? "rejected"
    : selected?.withdrawal_status === "pending" || selected?.withdrawal_status === "rejected" ? selected.withdrawal_status
    : selected?.status === "deleted" && !selected.removal_reason && selected.action !== "work_removed" ? "approved"
    : null;
  const hasWithdrawal = Boolean(withdrawalDecision || selected?.withdrawal_reason);
  const match = previewMatch ? selected?.possible_duplicate : null;
  const previewExhibition = match?.exhibition_id ?? exhibitionId;
  const previewSubmission = match?.submission_id ?? selected?.submission_id;
  const [work, setWork] = useState<Work | null>(null);
  const [previewError, setPreviewError] = useState("");
  const [previewRetry, setPreviewRetry] = useState(0);
  const [blockPageError, setBlockPageError] = useState("");
  const [workLoading, setWorkLoading] = useState(false);
  const [action, setAction] = useState<Action | null>(null);
  const [duration,setDuration] = useState<Duration>();
  const [changingBlock,setChangingBlock] = useState<Block>();
  const [level, setLevel] = useState<BlockChoice>("full");
  const [reason, setReason] = useState("");
  const [allowResubmission, setAllowResubmission] = useState<boolean | null>(null);
  const [deleteMedia, setDeleteMedia] = useState(false);
  const canDeleteMedia = manage && action?.kind === "reject" && action.item.status === "pending"
    && action.item.exhibition_upload && action.item.possible_explicit_content;
  const deletingFiles = Boolean(canDeleteMedia && deleteMedia);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [blockCursor, setBlockCursor] = useState<number | null>(null);
  const generation = useRef(0);
  const canManage = Boolean(session && session.permissions.includes("exhibitions.manage"));
  const [eligibility, setEligibility] = useState<"eligible" | "college" | "unavailable" | "failed">("unavailable");
  const [eligibilityRetry, setEligibilityRetry] = useState(0);
  const authorized = Boolean(session && (manage ? canManage : hasPermission(session.permissions, "exhibitions.participate")));
  const submissionsSurface = useRef<HTMLElement>(null);
  useWheelGlide(submissionsSurface, { enabled: authorized && !artworkPopup.workId && !action && !compare });
  const scope = manage ? "manage" : "mine";
  const status = manage && section === "pending" ? "pending" : filter === "all" ? undefined : filter;
  const tabs = {pending:t("exhibitions.status.pending"),withdrawals:t("exhibitions.withdrawals"),history:t("exhibitions.history")};
  const restricting = action?.kind === "block" || action?.kind === "unblock";
  const requiredReason = action && (restricting ? level !== "none" : ["withdraw", "reject", "rejectWithdrawal"].includes(action.kind));
  const [uploadRevision,setUploadRevision]=useState(0);
  const refreshAfterClose = useRef(false);
  useEffect(() => {
    // Wait for history navigation before reloading the row, or its new status reopens the preview request.
    if (!artworkPopup.workId && refreshAfterClose.current) {
      refreshAfterClose.current = false;
      setUploadRevision(value => value + 1);
    }
  }, [artworkPopup.workId]);
  const restrictionRevision = useRestrictionRevision("participation", exhibitionId);
  const personalRevision = manage ? 0 : restrictionRevision;
  const lastList = useRef("");
  const listKey = JSON.stringify([exhibitionId, session?.userId, queue, filter, language]);
  const student = isStudent(session);
  const checkParticipation = authorized && student && !manage && exhibition?.exhibition_id === exhibitionId
    && exhibition.participation_open;
  useEffect(() => {
    setEligibility("unavailable");
    if (!checkParticipation) return;
    const controller = new AbortController();
    getEligibleExhibitions(0, exhibitionId, controller.signal).then(page => {
      if (controller.signal.aborted) return;
      const available = page.items.some(item => item.exhibition_id === exhibitionId);
      setEligibility(available ? "eligible" : page.college_mismatch ? "college" : "unavailable");
    }).catch(() => {
      if (!controller.signal.aborted) setEligibility("failed");
    });
    return () => controller.abort();
  }, [checkParticipation, exhibitionId, session?.userId, revision, uploadRevision, eligibilityRetry, personalRevision]);
  useEffect(() => {
    if (!authorized) return;
    const refresh = (event: Event) => {
      if ((event as CustomEvent<VideoArtworkPublished>).detail.exhibitionId === exhibitionId) {
        setUploadRevision(value => value + 1);
      }
    };
    window.addEventListener(VIDEO_ARTWORK_PUBLISHED, refresh);
    return () => window.removeEventListener(VIDEO_ARTWORK_PUBLISHED, refresh);
  }, [exhibitionId, authorized]);
  const label = (status: string) => t(status === "approved" ? "exhibitions.status.approved" : status === "rejected" ? "exhibitions.status.rejected" : "exhibitions.status.pending");
  function pendingEditor(item: Submission, artwork?: Work) {
    if (queue !== "current" || item.status !== "pending" || item.suspended || !item.exhibition_upload ||
        item.artwork_available === false || item.media_removed || item.user_id !== session?.userId) return null;
    return <ExhibitionWorkMenu exhibitionId={exhibitionId} item={item} disabled={busy} approved={false}
      artwork={artwork} pendingSubmissionId={item.submission_id}
      onEditClosed={() => {
        if (artwork) {
          refreshAfterClose.current = true;
          artworkPopup.close();
        } else setUploadRevision(value => value + 1);
      }}
      onEdited={updated => {
        if (artwork) setWork(updated);
        setItems(rows => rows.map(row => row.submission_id === item.submission_id ? {
          ...row, title: updated.title, description: updated.description,
          type_name_en: updated.type_name_en, type_name_ar: updated.type_name_ar,
        } : row));
      }}/>;
  }
  const personalStatus = (item: Submission) => {
    if (!item.action && item.suspended && (item.status === "pending" || item.withdrawal_status === "pending"))
      return <span className="exhibition-status pending">{t("blocks.suspended")}</span>;
    if (item.action) {
      const tone = item.action === "withdrawn" || item.action === "expired" || item.action === "work_removed" || item.action === "withdrawal_approved" ? "deleted"
        : item.action.endsWith("rejected") ? "rejected" : "approved";
      return <span className={`exhibition-status ${tone}`}>{t(`exhibitions.${item.action}`)}</span>;
    }
    const tone = item.status === "deleted" ? "deleted" : item.withdrawal_status === "pending" ? "deletion-pending" : item.status;
    const text = tone === "deleted" ? t("exhibitions.status.deleted") : tone === "deletion-pending" ? t("exhibitions.status.deletionPending") : label(item.status);
    return <span dir="auto" className={`exhibition-status ${tone}`}>{text}</span>;
  };
  const submissionDate = new Intl.DateTimeFormat(numberLocale(language), { dateStyle: "medium", timeStyle: "short" });
  const submittedAt = (item: Submission) => <time className="submission-record-date" dateTime={item.created_at}>{submissionDate.format(new Date(item.created_at))}</time>;
  const message = (cause: unknown) => describeActionError(cause, t, t("exhibitions.failed"));
  useEffect(() => {
    if (!authorized) return;
    let active = true;
    getExhibition(exhibitionId).then(item => { if (active) setExhibition(item); }).catch(cause => { if (active) setError(message(cause)); });
    return () => { active = false; };
  }, [exhibitionId, authorized, language, listRetry]);
  useEffect(() => {
    if (!authorized) return;
    let active = true;
    generation.current += 1;
    const refresh = !manage && (uploadRevision > 0 || personalRevision > 0) && lastList.current === listKey;
    lastList.current = listKey;
    setListError(""); setPageError("");
    if(!refresh){setLoading(true);setItems([]);setCursor(null);} setError("");
    const pages=refresh?Math.max(1,Math.ceil(items.length/20)):1;
    const load=async()=>{
      let next:number|null=0;const loaded:Submission[]=[];
      for(let index=0;index<pages&&next!==null;index++){
        const page=await getSubmissions(exhibitionId,queue,next,status);
        if(!active)return null;
        if (index === 0) setCounts(page.counts);
        loaded.push(...page.items);next=page.next_cursor;
      }
      return {items:[...new Map(loaded.map(item=>[recordKey(item),item])).values()],next_cursor:next};
    };
    load().then(page => {
      if(!page)return;
      if (active) { setItems(page.items); setCursor(page.next_cursor); }
    }).catch(cause => { if (active) setListError(message(cause)); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; generation.current += 1; };
  }, [exhibitionId, queue, status, manage, revision, authorized, language, uploadRevision, listKey, listRetry, personalRevision]);
  useEffect(() => {
    if (!manage || !authorized) return;
    let active = true;
    getBlocks(exhibitionId).then(page => { if (active) { setBlocks(page.items); setBlockCursor(page.next_cursor); } }).catch(cause => { if (active) setError(message(cause)); });
    return () => { active = false; };
  }, [exhibitionId, manage, authorized, revision, listRetry]);
  useEffect(() => {
    setWork(null); setPreviewError("");
    if (!selected || !previewSubmission || selected.artwork_available === false) { setWorkLoading(false); return; }
    const controller = new AbortController();
    let active = true; setWorkLoading(true);
    const request = selected.status === "deleted" && !selected.archived_preview
      ? getWork(selected.work_id, controller.signal)
      : getSubmissionArtwork(previewExhibition, previewSubmission, scope, controller.signal);
    request.then(value => { if (active) setWork(value); }).catch(cause => { if (active) { setPreviewError(message(cause)); } }).finally(() => { if (active) setWorkLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [previewExhibition, previewSubmission, selected?.status, selected?.artwork_available, scope, previewRetry]);
  async function run(success: string, task: () => Promise<void>) {
    if (busy) return;
    setBusy(true); setError("");
    try { await task(); setChangingBlock(undefined); setAction(null); setReason(""); setRevision(value => value + 1); window.dispatchEvent(new Event("inkfig:exhibition-artwork-changed")); showActionSuccess(success); }
    catch (cause) { setError(message(cause)); }
    finally { setBusy(false); }
  }
  async function more() {
    if (cursor === null || busy || loading) return;
    const current = generation.current;
    setBusy(true); setPageError("");
    try {
      const page = await getSubmissions(exhibitionId, queue, cursor, status);
      if (current !== generation.current) return;
      setItems(previous => [...new Map([...previous, ...page.items].map(item => [recordKey(item), item])).values()]); setCursor(page.next_cursor);
    } catch (cause) { if (current === generation.current) setPageError(message(cause)); }
    finally { setBusy(false); }
  }
  function ask(item: Submission, kind: Action["kind"]) { setDuration(undefined); setLevel(kind === "unblock" ? "none" : "full"); setDeleteMedia(false); setAllowResubmission(null); setReason(""); setError(""); setAction({ item, kind }); }
  async function moreBlocks() {
    if (blockCursor === null || busy) return;
    setBusy(true); setBlockPageError("");
    try { const page = await getBlocks(exhibitionId, blockCursor); setBlocks(previous => [...new Map([...previous, ...page.items].map(item => [item.user_id, item])).values()]); setBlockCursor(page.next_cursor); }
    catch (cause) { setBlockPageError(message(cause)); }
    finally { setBusy(false); }
  }
  async function perform() {
    if (!action) return;
    const { item, kind } = action;
    if (kind === "reject" && allowResubmission === null) return;
    const success = kind === "block" || kind === "unblock"
      ? t(`blocks.single.${level}`)
      : kind === "reject"
        ? t(deletingFiles ? "confirmation.rejectedAndRemoved" : "confirmation.submissionRejected")
        : t(`confirmation.${kind}`);
    await run(success, async () => {
      if (kind === "withdraw" || kind === "pendingWithdraw") await withdrawSubmission(exhibitionId, item.submission_id, reason.trim() || undefined);
      else if (kind === "reject") {
        await reviewSubmission(exhibitionId, item.submission_id, "rejected", reason.trim(), {
          allow_resubmission: allowResubmission === true, delete_media: deletingFiles,
        });
      }
      else if (kind === "block" || kind === "unblock") {
        if (level === "none") await unblockParticipant(exhibitionId, item.user_id);
        else await blockParticipant(exhibitionId, item.user_id, reason.trim(), level, duration);
      }
      else await reviewWithdrawal(exhibitionId, item.submission_id, kind === "approveWithdrawal" ? "approved" : "rejected", reason.trim() || undefined);
    });
  }
  function decisionLabel(item: Submission) {
    if (!item.action && item.suspended && (item.status === "pending" || item.withdrawal_status === "pending")) return t("blocks.suspended");
    if (item.action) return t(`exhibitions.${item.action}`);
    if (item.status === "removed") return t("exhibitions.work_removed");
    return label(item.status);
  }
  function reasonPreview(item: Submission) {
    const content = item.removal_reason || item.rejection_reason || item.withdrawal_review_reason || item.withdrawal_reason;
    if (!content) return null;
    const caption = item.removal_reason ? "exhibitions.removalReason" : item.rejection_reason ? "exhibitions.rejectionReason"
      : item.withdrawal_review_reason ? "exhibitions.withdrawalDecisionReason" : "exhibitions.deletionReason";
    return <div className="submission-record-reason"><strong>{t(caption)}</strong><p dir="auto">{content}</p>{reviewerDecision(item)}</div>;
  }
  function attemptBadge(item: Submission) {
    if (!item.resubmitted_from_id || (item.artwork_available === false && !item.media_removed)) return null;
    return <button type="button" className="attempt-badge" aria-haspopup="dialog" title={t("attempts.compare")}
      onClick={()=>setCompare(item.submission_id)}>
      <History size={14} aria-hidden="true"/>{t("attempts.retryTag")} #{item.attempt_number}
    </button>;
  }
  function reviewerDecision(item: Submission) {
    if (!manage || item.action !== "submission_rejected" || typeof item.allow_resubmission !== "boolean") return null;
    return <small className="attempt-decision">{t(item.allow_resubmission ? "attempts.allowed" : "attempts.notAllowed")}</small>;
  }
  function retryAction(item: Submission, inPopup = false) {
    if (!personalHistory || item.action !== "submission_rejected" || item.status !== "rejected" || (item.artwork_available === false && !item.media_removed)) return null;
    if (item.next_submission_id) return <button type="button" className={inPopup ? "attempt-newer" : undefined} aria-haspopup="dialog"
      onClick={()=>setCompare(item.next_submission_id)}>{t("attempts.later")}{inPopup && <ArrowRight size={17} aria-hidden="true"/>}</button>;
    if (item.allow_resubmission !== true) return <span className="attempt-locked">
      <LockKeyhole size={16} aria-hidden="true"/>{t("attempts.notAllowed")}
    </span>;
    if (!checkParticipation || eligibility !== "eligible" || !session || !hasPermission(session.permissions,"works.upload")) return null;
    return <Link className="primary-button attempt-resubmit" to={`/${language}/upload?exhibition=${exhibitionId}&resubmit=${item.submission_id}`}>
      <RotateCcw size={16} aria-hidden="true"/>{t("attempts.resubmit")}
    </Link>;
  }
  function duplicateBadge(item: Submission) {
    const earlier = item.possible_duplicate;
    if (!manage || !earlier || item.artwork_available === false) return null;
    return <button type="button" className="submission-duplicate" aria-haspopup="dialog"
      aria-label={`${t("exhibitions.possibleDuplicate")} · ${item.title}`}
      onClick={() => {
        setError("");
        // Back returns to whichever view opened the earlier artwork.
        artworkPopup.open(`duplicate:${item.submission_id}:${earlier.submission_id}`, undefined, "push");
      }}>
      <Copy aria-hidden="true" size={14}/>{t("exhibitions.possibleDuplicate")}
    </button>;
  }
  async function toggleLike(target: Work) {
    const next = !target.liked_by_me;
    setWork({ ...target, liked_by_me: next, like_count: target.like_count + (next ? 1 : -1) });
    try { await withInteractionFeedback(t, "like", next, setWorkLike(target.work_id, next)); } catch { setWork(target); }
  }
  async function toggleSave(target: Work) {
    setWork({ ...target, saved_by_me: !target.saved_by_me });
    try { await withInteractionFeedback(t, "save", !target.saved_by_me, setWorkSave(target.work_id, !target.saved_by_me)); } catch { setWork(target); }
  }
  if (!session) return <Navigate replace to={`/${language}/login`}/>;
  if (!authorized) return <Navigate replace to={`/${language}/exhibition/${exhibitionId}`}/>;
  return <main ref={submissionsSurface} className={`exhibitions-page app-page-with-sidebar exhibition-records-page${manage ? " exhibition-review-page" : " exhibition-my-submissions-page"}`}><AppSidebar/><div className="exhibitions-shell">
    <ExhibitionNavbar label={t("exhibitions.actions")}><ExhibitionBackButton to={`/${language}/exhibition/${exhibitionId}`} label={t("exhibitions.backToExhibition")} mobileLabel={language === "ar" ? "المعرض" : "Exhibition"}/><strong>{t(manage ? "exhibitions.reviewQueue" : "exhibitions.mySubmissions")}</strong>
      {!manage && student && (checkParticipation && eligibility === "eligible"
        ? <Link className="primary-button" to={`/${language}/upload?exhibition=${exhibitionId}`}><Upload size={17} aria-hidden="true"/>{t("exhibitions.participateAction")}</Link>
        : <button type="button" disabled><Upload size={17} aria-hidden="true"/>{t("exhibitions.participateAction")}</button>)}
    </ExhibitionNavbar>
    <header className="exhibition-records-heading"><div><h1>{t(manage ? "exhibitions.reviewQueue" : "exhibitions.mySubmissions")}</h1>{exhibition && <p dir="auto" data-user-text="">{exhibition.name}</p>}</div>
      {(!manage || history) && <ThemedSelect label={t(history ? "exhibitions.allActions" : "exhibitions.filterStatus")}
        value={filter} disabled={busy} onChange={value => { setSelection({queue,value:value as Status}); artworkPopup.close(); }}
        options={history ? [{value:"all",label:t("exhibitions.allActions")}, ...reviewActions.map(action => ({value:action,label:t(`exhibitions.${action}`)}))]
          : (["all","approved","pending","withdrawal_pending"] as const).map(value => ({value,label:value === "all" ? t("exhibitions.allStatuses") : value === "withdrawal_pending" ? t("exhibitions.status.deletionPending") : label(value)}))}/>}
    </header>
    {manage ? <nav className="review-queues" aria-label={t("exhibitions.reviewQueue")}>
      {(["pending","withdrawals","history"] as const).map(tab =>
        <button key={tab} type="button" aria-pressed={section === tab} disabled={busy}
          onClick={() => { if (section !== tab) { setItems([]); setLoading(true); setSelection(undefined); setSection(tab); } }}>
          {tabs[tab]}{counts && <span>{counts[tab]}</span>}
        </button>)}
    </nav> : <nav className="review-queues personal-queues" aria-label={t("exhibitions.mySubmissions")}>
      {(["current","history"] as const).map(tab =>
        <button key={tab} type="button" aria-pressed={tab === "history" ? personalHistory : !personalHistory} disabled={busy}
          onClick={() => {
            if ((tab === "history") === personalHistory) return;
            setSelection(undefined); setItems([]); setCursor(null); setLoading(true);
            setParams(tab === "history" ? {tab:"history"} : {}, {preventScrollReset:true});
          }}>
          {t(tab === "history" ? "exhibitions.history" : "exhibitions.currentSubmissions")}
          {counts?.[tab] != null && <span>{counts[tab]}</span>}
        </button>)}
    </nav>}
    {checkParticipation && eligibility === "college" && <p role="status">{t("exhibitions.collegeMismatch")}</p>}
    {checkParticipation && eligibility === "failed" && (
      <LoadError message={t("exhibitions.eligibilityFailed")} retry={() => setEligibilityRetry(value => value + 1)} />
    )}
    {(listError || (error && !action)) && <LoadError message={listError || error} retry={() => setListRetry(n => n+1)} busy={busy || loading}/>}
    {loading ? <p role="status">{t("exhibitions.loading")}</p> : <section className="exhibition-record-list" data-review={manage} aria-label={t(manage ? "exhibitions.reviewQueue" : "exhibitions.mySubmissions")}>
      {!items.length && !error && !listError && <p className="exhibition-section-empty">{t(history ? "exhibitions.noHistory" : !manage ? "exhibitions.noSubmissions" : section === "withdrawals" ? "exhibitions.noRequests" : "exhibitions.noPending")}</p>}
      {items.map(item => <article className="exhibition-submission-record" data-review={manage} data-personal={!manage} data-queue={queue} key={recordKey(item)} onClick={event => {
        if (event.defaultPrevented || !(event.target instanceof Element)) return;
        const trigger = event.currentTarget.querySelector<HTMLButtonElement>(".exhibition-record-open");
        const control = event.target.closest("button, a");
        if (control && control !== trigger) return;
        trigger?.focus({ preventScroll: true });
        artworkPopup.open(recordKey(item));
        setError("");
      }}>
        <div className="exhibition-record-summary">
          <button className="exhibition-record-open" type="button" aria-haspopup="dialog" aria-label={`${t("works.viewDetails")}: ${item.title}`}>
            {item.media_removed
              ? <span className="exhibition-record-thumbnail" title={t("exhibitions.mediaRemoved")}><Trash2 aria-hidden="true" size={22}/></span>
              : <SubmissionThumbnail mediaRef={{ workId: item.work_id, exhibitionId, submissionId: item.submission_id, scope }} url={item.image_url} variants={item.preview_sizes} videoUrl={item.video_url} durationMs={item.video_duration_ms}/>}
          </button>
          {manage ? <div className="exhibition-record-info">
            <strong dir="auto" title={item.title}>{item.title}</strong>
            <div className="review-identity">
              <SubmissionArtist name={item.artist_name} avatar={item.artist_avatar_url} language={language} userId={item.user_id}/>
              <RestrictionBadge item={item}/>
            </div>
            <div className="content-review-row-status">
              <div className="review-statuses">
                <span className={`exhibition-status ${item.action === "withdrawn" || item.action === "expired" ? "deleted" : item.action?.endsWith("rejected") ? "rejected" : item.action?.endsWith("approved") ? "approved" : item.status}`}>{decisionLabel(item)}</span>
                {queue === "manage" && attemptBadge(item)}
                {item.action && <div className="review-byline"><span><span className="review-byline-label">{t("exhibitions.decidedBy")} </span><bdi>{item.actor_name}</bdi></span>{submittedAt(item)}</div>}
                {item.withdrawal_status === "pending" && <small className="exhibition-withdrawal-badge"><Clock3 size={14}/>{t("exhibitions.status.deletionPending")}</small>}
              </div>
              <div className="review-warnings">
                {queue !== "manage" && reasonPreview(item)}
                {queue !== "manage" && attemptBadge(item)}
                {item.possible_explicit_content ? <ContentReviewHint/> : null}
                {photoCheck(item)?.status === "matched" &&
                  <WebMatchBadge onClick={() => artworkPopup.open(recordKey(item))}/>}
                {duplicateBadge(item)}
              </div>
            </div>
          </div> : <>
            <strong dir="auto" className="submission-row-title" title={item.title}>{item.title}</strong>
            <div className="submission-row-timestamp">{submittedAt(item)}</div>
            <div className="submission-row-status">{personalStatus(item)}{attemptBadge(item)}</div>
          </>}
        </div>
        <div className="exhibition-record-actions">
          {manage ? <>
            {!history && !item.suspended && item.status === "pending" && <>
              <button className="review-approve" disabled={busy} onClick={() => void run(t("confirmation.submissionApproved"), () => reviewSubmission(exhibitionId,item.submission_id,"approved"))}><Check size={16}/>{t("exhibitions.approve")}</button>
              <button className="review-reject" disabled={busy} onClick={() => ask(item,"reject")}><X size={16}/>{t("exhibitions.reject")}</button>
            </>}
            {!history && !item.suspended && item.withdrawal_status === "pending" && <>
              <button className="danger review-approve-deletion" disabled={busy} onClick={() => ask(item,"approveWithdrawal")}><Trash2 size={16}/>{t("exhibitions.approveDeletion")}</button>
              <button className="review-reject-deletion" disabled={busy} onClick={() => ask(item,"rejectWithdrawal")}>{t("exhibitions.rejectDeletion")}</button>
            </>}
            <ExhibitionWorkMenu exhibitionId={exhibitionId} item={item} disabled={busy} approved={item.status === "approved"}
              reviewSubmissionId={item.status === "pending" || item.status === "approved" ? item.submission_id : undefined}
              onEdited={() => setRevision(value => value + 1)}
              onRestricted={() => setRevision(value => value + 1)}
              block={item.user_id === session.userId ? undefined : () => ask(item, item.blocked_in_exhibition ? "unblock" : "block")} onRemoved={() => setRevision(value => value + 1)}/>
          </> : <>
            {reasonPreview(item)}
            {retryAction(item)}
            {!history && !item.suspended && item.status === "pending" && <button className="danger" disabled={busy} onClick={() => ask(item,"pendingWithdraw")}><Trash2 size={16}/>{t("exhibitions.removeSubmission")}</button>}
            {!history && !item.suspended && item.status === "approved" && item.withdrawal_status !== "pending" && <button disabled={busy} onClick={() => ask(item,"withdraw")}><Trash2 size={16}/>{t("exhibitions.requestDeletion")}</button>}
            {pendingEditor(item)}
          </>}
        </div>
      </article>)}
      {pageError ? <LoadError message={pageError} busy={busy} retry={() => void more()}/> : cursor !== null && <button className="pagination-load-more" disabled={busy} onClick={() => void more()}>{t("exhibitions.more")}</button>}
    </section>}
    {manage && <section className="exhibition-record-list" aria-labelledby="exhibition-blocked-heading">
      <h2 id="exhibition-blocked-heading">{t("exhibitions.blocked")}</h2>
      {blocks.map(item => <article className="exhibition-submission-record exhibition-blocked-record" key={item.user_id}>
        <div className="exhibition-record-summary exhibition-blocked-summary">
          <BlockedParticipantIdentity item={item} language={language}/>
          <div className="block-summary">
            <Deadline until={item.expires_at}/>
            <ArtworkDisclosure className="exhibition-blocked-reason" kind="description">
              <p>{t(`blocks.level.${item.level ?? "full"}`)} · <bdi>{item.reason}</bdi></p>
            </ArtworkDisclosure>
          </div>
        </div>
        <div className="exhibition-record-actions">
          <button className="review-approve" type="button" disabled={busy}
            onClick={() => { setChangingBlock(item); setLevel("none"); setDuration(undefined); setReason(""); setError(""); }}>
            <Check size={16} aria-hidden="true"/>{t("blocks.change")}
          </button>
        </div>
      </article>)}
      {!blocks.length && <p className="exhibition-section-empty">{t("exhibitions.noBlocks")}</p>}
      {blockPageError ? <LoadError message={blockPageError} busy={busy} retry={() => void moreBlocks()}/> : blockCursor !== null && <button className="pagination-load-more" type="button" disabled={busy}
        onClick={() => void moreBlocks()}>{t("exhibitions.more")}</button>}
    </section>}
    {previewError && selected && <ExhibitionArtworkDialog title={selected.title} onClose={artworkPopup.close}>
      <div className="artwork-modal exhibition-artwork-popup-state">
        <button type="button" onClick={artworkPopup.close}>{t("works.closeDetails")}</button>
        <LoadError message={previewError} retry={() => setPreviewRetry(value => value + 1)}/>
      </div>
    </ExhibitionArtworkDialog>}
    {workLoading && <p role="status">{t("exhibitions.loading")}</p>}
    {selected?.artwork_available === false && <ExhibitionArtworkDialog personalSubmission={!manage} reviewSubmission={manage} title={selected.title} onClose={artworkPopup.close}>
      <div className="artwork-modal-backdrop" onMouseDown={event => {
        if (event.target === event.currentTarget) artworkPopup.close();
      }}>
      <div className="artwork-modal artwork-fixed-viewer">
        <button className="artwork-modal-close" type="button" aria-label={t("works.closeDetails")} onClick={artworkPopup.close}><X/></button>
        <div className="submission-unavailable-preview">
          {selected.media_removed && <Trash2 aria-hidden="true" size={32}/>}
          <p>{t(selected.media_removed ? "exhibitions.mediaRemovedByAdmin" : "artwork.unavailable")}</p>
        </div>
        <div className="artwork-modal-content">
        <div className="artwork-page-creator">
          <div className="artwork-creator-static">
            <ProfileAvatar name={selected.artist_name} url={selected.artist_avatar_url} language={language} className="artwork-creator-initial"/>
            <span className="artwork-creator-identity"><strong dir="auto">{selected.artist_name}</strong></span>
          </div>
        </div>
        <h2 data-user-text="" className="opened-artwork-title" dir="auto">{selected.title}</h2>
        {selected.type_name_en && <div className="artwork-page-tags artwork-opened-tags">
          <span className="artwork-page-category"><WorkTypeLabel nameEn={selected.type_name_en}
            label={language === "ar" ? selected.type_name_ar ?? selected.type_name_en : selected.type_name_en}/></span>
        </div>}
      <section className="exhibition-submission-context">
        <span className={`exhibition-status ${selected.status}`}>{decisionLabel(selected)}</span>
        <div className="submission-popup-date">
          <strong dir="auto">{t(selected.actor_name ? "exhibitions.decidedBy" : "exhibitions.decisionDate")}</strong>
          {selected.actor_name && <bdi>{selected.actor_name}</bdi>}
          {submittedAt(selected)}
        </div>
        {selected.withdrawal_reason && <div className="submission-decision-reason">
          <h3>{t("exhibitions.deletionReason")}</h3><p data-user-text="" dir="auto">{selected.withdrawal_reason}</p>
        </div>}
        {(selected.removal_reason || selected.rejection_reason || selected.withdrawal_review_reason) && <div className="submission-decision-reason">
          <h3 dir="auto" data-user-text="">{t(selected.removal_reason ? "exhibitions.removalReason" : selected.rejection_reason ? "exhibitions.rejectionReason" : "exhibitions.withdrawalDecisionReason")}</h3>
          <p data-user-text="" dir="auto">{selected.removal_reason || selected.rejection_reason || selected.withdrawal_review_reason}</p>
        </div>}
        {reviewerDecision(selected)}
        {selected.media_removed && retryAction(selected, true)}
      </section>
        </div>
      </div>
      </div>
    </ExhibitionArtworkDialog>}
    {selected && selected.artwork_available !== false && work && work.work_id === (match?.work_id ?? selected.work_id) && <ExhibitionArtworkDialog personalSubmission={!manage} reviewSubmission={manage} title={work.title} onClose={artworkPopup.close}>
      <ArtworkDetailModal containedInDialog historyPreview readOnly={manage || history} showReactions={false}
        creatorAction={!manage ? pendingEditor(selected, work) : !match && (selected.status === "approved" || selected.status === "pending") &&
          <ExhibitionWorkMenu exhibitionId={exhibitionId} item={selected} disabled={busy} artwork={work}
            approved={selected.status === "approved"} reviewSubmissionId={selected.submission_id}
            onEdited={updated => { setWork(updated); setRevision(value => value + 1); }}
            onRemoved={() => { artworkPopup.close(); setRevision(value => value + 1); }} />}
        language={language} work={work} canLike={hasPermission(session.permissions,"works.like")}
        canSave={hasPermission(session.permissions,"works.save")} onClose={artworkPopup.close}
        onToggleLike={toggleLike} onToggleSave={toggleSave} t={t} extraDetails={
          match ? <section className="exhibition-submission-context submission-match">
            <strong>{t("exhibitions.possibleDuplicate")}</strong>
            <div>{t("exhibitions.matchedExhibition")} <bdi>{match.exhibition_name}</bdi></div>
            <div>{t("exhibitions.similarity")} <bdi dir="ltr">{(match.similarity * 100).toFixed(2)}%</bdi></div>
          </section> : <section className="exhibition-submission-context" data-withdrawal={hasWithdrawal}>
            {manage && <RestrictionBadge item={selected} expanded/>}
            {manage ? <div className="content-review-row-status">
              {(!hasWithdrawal || (selected.action && selected.action !== "withdrawal_approved" && selected.action !== "withdrawal_rejected")) &&
                <span className={`exhibition-status ${selected.status}`}>{decisionLabel(selected)}</span>}
              {selected.possible_explicit_content && <>
                <ContentReviewHint/>
                {work.video_url && <ContentReviewTimestamp timestampMs={selected.content_flag_timestamp_ms}/>}
              </>}
              {duplicateBadge(selected)}
              {attemptBadge(selected)}
            </div> : (!hasWithdrawal || personalHistory) && personalStatus(selected)}
            {selectedCheck && !work.video_url && <WebMatchDetails check={selectedCheck}/>}
            {reviewerDecision(selected)}
            {!manage && <>{attemptBadge(selected)}{retryAction(selected, true)}</>}
            {manage && selected.action && <div className="submission-popup-date">
              <strong>{t("exhibitions.decidedBy")}</strong> <bdi>{selected.actor_name ?? "—"}</bdi>{submittedAt(selected)}
            </div>}
            {selected.removal_reason && <div className="submission-decision-reason">
              <h3>{t("exhibitions.removalReason")}</h3><ArtworkDisclosure kind="description"><p dir="auto" data-user-text="">{selected.removal_reason}</p></ArtworkDisclosure>
            </div>}
            {!manage && <div className="submission-popup-date"><strong>{t(personalHistory ? "exhibitions.decisionDate" : selected.status === "deleted" && !selected.archived_preview ? "exhibitions.deletedAt" : "exhibitions.submittedAt")}</strong>{submittedAt(selected)}</div>}
            {selected.rejection_reason && <div className="submission-decision-reason">
              <h3>{t("exhibitions.rejectionReason")}</h3>
              {manage ? <p dir="auto" data-user-text="">{selected.rejection_reason}</p> : <ArtworkDisclosure kind="description"><p dir="auto" data-user-text="">{selected.rejection_reason}</p></ArtworkDisclosure>}
            </div>}
            {hasWithdrawal && (
              <section className="submission-withdrawal-record">
                <header>
                  <h3><span className="submission-withdrawal-icon"><Trash2 size={18} aria-hidden="true"/></span>{t("exhibitions.withdrawalDetails")}</h3>
                  {withdrawalDecision && <span className="submission-withdrawal-status" data-decision={withdrawalDecision}>
                    {withdrawalDecision === "approved" ? <Check size={14} aria-hidden="true"/> : withdrawalDecision === "rejected" ? <X size={14} aria-hidden="true"/> : <Clock3 size={14} aria-hidden="true"/>}
                    {t(withdrawalDecision === "approved" ? "exhibitions.withdrawal_approved" : withdrawalDecision === "rejected" ? "exhibitions.deletionRejected" : "exhibitions.status.deletionPending")}
                  </span>}
                </header>
                {withdrawalDecision === "approved" && !selected.exhibition_upload && <p>{t("exhibitions.withdrawalApprovedDetails")}</p>}
                {!manage && withdrawalDecision === "rejected" && <p>{t("exhibitions.withdrawalRejectedDetails")}</p>}
                <dl>
                  {selected.withdrawal_reason && <div>
                    <dt>{t("exhibitions.deletionReason")}</dt>
                    <dd><ArtworkDisclosure kind="description"><p dir="auto" data-user-text=""><bdi>{selected.withdrawal_reason}</bdi></p></ArtworkDisclosure></dd>
                  </div>}
                  {selected.withdrawal_review_reason && <div>
                    <dt>{t("exhibitions.withdrawalDecisionReason")}</dt>
                    <dd><ArtworkDisclosure kind="description"><p dir="auto" data-user-text=""><bdi>{selected.withdrawal_review_reason}</bdi></p></ArtworkDisclosure></dd>
                  </div>}
                </dl>
                {manage && !selected.suspended && selected.history_id == null && selected.withdrawal_status === "pending" && (
                  <footer className="exhibition-record-actions submission-withdrawal-actions">
                    <button className="danger" type="button" disabled={busy} onClick={() => ask(selected, "approveWithdrawal")}>
                      <Trash2 size={16} aria-hidden="true"/>{t("exhibitions.approveDeletion")}
                    </button>
                    <button type="button" disabled={busy} onClick={() => ask(selected, "rejectWithdrawal")}>
                      <X size={16} aria-hidden="true"/>{t("exhibitions.rejectDeletion")}
                    </button>
                  </footer>
                )}
              </section>
            )}
          </section>
        } />
    </ExhibitionArtworkDialog>}
    {changingBlock && <ConfirmationDialog title={t("blocks.change")} subject={changingBlock.full_name}
      danger={level !== "none"} busy={busy} error={error}
      confirmDisabled={level !== "none" && reason.trim().length < 3}
      confirmLabel={t(level === "none" ? "blocks.restore" : "blocks.change")}
      onCancel={() => { setChangingBlock(undefined); setError(""); }}
      onConfirm={() => void run(t(`blocks.single.${level}`), () => level === "none"
        ? unblockParticipant(exhibitionId, changingBlock.user_id)
        : blockParticipant(exhibitionId, changingBlock.user_id, reason.trim(), level, duration))}>
      <BlockLevelPicker current={changingBlock.level ?? "full"} value={level} onChange={setLevel}/>
      <Deadline until={changingBlock.expires_at}/>
      {level !== "none" && <>
        <BlockDuration value={duration} onChange={setDuration}/>
        <label>{t("exhibitions.reason")}<textarea dir="auto" data-user-text="" required minLength={3} maxLength={255} value={reason}
          disabled={busy} onChange={event => setReason(event.target.value)}/></label>
        <small>{t("blocks.shared")}</small>
      </>}
    </ConfirmationDialog>}
    {action && <ConfirmationDialog
      title={t(action.kind === "withdraw" ? "exhibitions.requestDeletion" : action.kind === "pendingWithdraw" ? "exhibitions.removeSubmission" : action.kind === "approveWithdrawal" ? "exhibitions.approveDeletion" : action.kind === "rejectWithdrawal" ? "exhibitions.rejectDeletion" : action.kind === "unblock" ? "blocks.unblockOne" : action.kind === "block" ? "exhibitions.block" : "attempts.reject")}
      subject={action.kind === "unblock" ? action.item.artist_name || action.item.title : action.item.title} description={
        action.kind === "pendingWithdraw" ? t("confirmation.withdrawPendingDescription")
          : action.kind === "withdraw" || action.kind === "approveWithdrawal"
            ? t(action.item.exhibition_upload ? "exhibitions.exhibitionUploadRemoval" : "exhibitions.membershipOnly")
            : undefined
      }
      danger={restricting ? level !== "none" : action.kind !== "rejectWithdrawal"} busy={busy} error={error} confirmLabel={t(restricting && level === "none" ? "blocks.restore" : deletingFiles ? "exhibitions.rejectAndDelete" : action.kind === "reject" ? "attempts.reject" : "exhibitions.confirm")}
      confirmDisabled={(action.kind === "reject" && allowResubmission === null) || Boolean(requiredReason && (reason.trim().length < 3 || reason.trim().length > 255))} onConfirm={() => void perform()} onCancel={() => { setAction(null); setError(""); }}>
      {restricting && <BlockLevelPicker current={action.item.blocked_in_exhibition
        ? action.item.restrictions?.find(item => item.scope === "single")?.level ?? "full" : undefined}
        value={level} onChange={next => { setLevel(next); setReason(""); }}/>}
      {restricting && action.item.blocked_in_exhibition &&
        <Deadline until={action.item.restrictions?.find(item => item.scope === "single")?.expires_at}/>}
      {restricting && level !== "none" && <BlockDuration value={duration} onChange={setDuration}/>}
      {action.kind === "approveWithdrawal" && <blockquote dir="auto" data-user-text="">{action.item.withdrawal_reason}</blockquote>}
      {requiredReason && <label>{t("exhibitions.reason")}<textarea dir="auto" data-user-text="" data-confirm-focus required minLength={3} maxLength={255} value={reason}
        disabled={busy} onChange={event => setReason(event.target.value)} /></label>}
      {restricting && requiredReason && <small>{t("blocks.shared")}</small>}
      {action.kind === "reject" && <fieldset className="retry-choice" aria-describedby="retry-hint" disabled={busy}>
        <legend>{t("attempts.allowQuestion")} <span>{t("attempts.required")}</span></legend>
        <div className="retry-options">
          {[true, false].map(value => <label key={String(value)}>
            <input type="radio" name="allow_resubmission" value={String(value)} required
              checked={allowResubmission === value} onChange={() => setAllowResubmission(value)}/>
            {t(value ? "attempts.yes" : "attempts.no")}
          </label>)}
        </div>
        <p id="retry-hint">{t(allowResubmission === null ? "attempts.choose" : !allowResubmission
          ? "attempts.denyHint" : deletingFiles ? "attempts.replaceHint" : "attempts.allowHint")}</p>
      </fieldset>}
      {canDeleteMedia && <div className="rejection-delete-media">
        <label>
          <input type="checkbox" checked={deleteMedia} disabled={busy} aria-describedby="delete-media-warning"
            onChange={event => setDeleteMedia(event.currentTarget.checked)}/>
          {t("exhibitions.deleteMedia")}
        </label>
        <small id="delete-media-warning">{t("exhibitions.deleteMediaWarning")}</small>
      </div>}
    </ConfirmationDialog>}
    {compare && <SubmissionAttempts key={compare} id={exhibitionId} source={compare} scope={scope} onClose={()=>setCompare(undefined)}/>}
  </div></main>;
}
export function MyExhibitionSubmissionsPage() { return <SubmissionRecordsPage/>; }
export function ReviewExhibitionSubmissionsPage() { return <SubmissionRecordsPage manage/>; }
