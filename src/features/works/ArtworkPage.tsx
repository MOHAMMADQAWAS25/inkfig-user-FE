import { useFeedFeedback } from "../feed/FeedFeedback";
import { askGuest } from "../auth/GuestSignInDialog";
import { withInteractionFeedback } from "../layout/interactionFeedback";
import { LoadError } from "../layout/LoadError";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Bookmark, Copy, Flag, Heart, Share2 } from "lucide-react";
import { ApiError } from "../../api/httpClient";
import { useAuth } from "../auth/AuthContext";
import { useI18n } from "../../i18n/I18nProvider";
import { WorkEditDialog } from "./WorkEditDialog";
import { canEditWork } from "./workEditAccess";
import { hasPermission } from "../../lib/permissions";
import { AppSidebar } from "../navigation/AppSidebar";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { useConfirmAction } from "../layout/useConfirmAction";
import { describeActionError, isExhibitionDeletionBlocked } from "../../api/describeActionError";
import { showActionError, showActionSuccess } from "../layout/ActionSuccessFeedback";
import { OpenedArtworkOwnerActions, OpenedArtworkOwnerMenu } from "./OpenedArtworkOwnerActions";
import { OpenedArtworkMedia } from "./OpenedArtworkMedia";
import { OpenedArtworkDetails } from "./OpenedArtworkDetails";
import { ArtworkHeader } from "./ArtworkHeader";
import { Feed } from "../feed/Feed";
import { PostCard } from "../feed/PostCard";
import { ReportDialog } from "../reports/ReportDialog";
import { getPublicProfile, setProfileFollow } from "../profile/profileApi";
import { deleteWork, deleteWorkAsModerator, getWork, setWorkLike, setWorkSave, type FeedWork } from "./worksApi";
import { useRelatedArtworks } from "./useRelatedArtworks";
import { artworkNavigationState, artworkPath, profileArtworkSource, safeArtworkReturn } from "./artworkNavigation";
import { updateArtworkCache } from "./updateArtworkCache";
import "./artworkPage.css";
import { likeCountLabel } from "../../lib/likeCount";

export function ArtworkPage() {
  const hide = useFeedFeedback();
  const { workId = "" } = useParams();
  const { session } = useAuth(); const { language, t } = useI18n();
  const location = useLocation(); const navigate = useNavigate(); const client = useQueryClient();
  const viewer = session?.userId ?? "guest";
  const query = useQuery({ queryKey: ["artwork-detail", viewer, workId], queryFn: ({ signal }) => getWork(workId, signal), retry: false, staleTime: 60_000 });
  const work = query.isError ? undefined : query.data;
  const source = profileArtworkSource(location.state, viewer);
  const related = useRelatedArtworks(workId, viewer, Boolean(work), source);
  const relatedLabel = t(source?.section === "posts" ? "artwork.profilePosts" : source?.section === "likes" ? "profile.likes" : source?.section === "saved" ? "profile.saved" : "artwork.related");
  const creator = useQuery({ queryKey: ["artwork-creator", viewer, work?.owner_user_id], enabled: Boolean(session?.permissions.includes("profile.read_own") && work && session.userId !== work.owner_user_id),
    queryFn: () => getPublicProfile(work!.owner_user_id), retry: false });

  const [editingId, setEditingId] = useState<string>();
  const [reporting, setReporting] = useState(false); const [moderating, setModerating] = useState(false);
  const [reason, setReason] = useState(""); const [deleting, setDeleting] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const requests = useRef(new Set<string>());
  const deleteConfirmation = useConfirmAction();
  const [moderationError, setModerationError] = useState("");
  useEffect(() => { setModerating(false); setReporting(false); }, [workId]);
  const can = (permission: string) => Boolean(session && hasPermission(session.permissions, permission));
  const own = Boolean(work && session?.userId === work.owner_user_id);
  const returnTo = safeArtworkReturn(location.state?.returnTo, `/${language}`);
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [workId]);
  useEffect(() => { if (work) document.title = `${work.title} | InkFig`; }, [work?.title]);
  const openWork = useCallback((item: FeedWork) => navigate(artworkPath(language, item.work_id), { state: artworkNavigationState(location, source) }), [language, navigate, location, source]);
  const interact = useCallback(async (item: FeedWork, kind: "like" | "save") => {
    const permission = kind === "like" ? "works.like" : "works.save";
    const key = `${kind}:${item.work_id}`;
    if (!session || !hasPermission(session.permissions, permission) || requests.current.has(key)) return;
    requests.current.add(key);
    const next = kind === "like" ? !item.liked_by_me : !item.saved_by_me;
    const updated = kind === "like" ? { ...item, liked_by_me: next, like_count: Math.max(0, item.like_count + (next ? 1 : -1)) } : { ...item, saved_by_me: next };
    updateArtworkCache(client, updated, kind);
    try {
      await withInteractionFeedback(t, kind, next, kind === "like"
        ? setWorkLike(item.work_id, next) : setWorkSave(item.work_id, next));
    }
    catch { updateArtworkCache(client, item, kind); }
    finally { requests.current.delete(key); }
  }, [client, session, t]);
  const like = useCallback((item: FeedWork) => { void interact(item, "like"); }, [interact]);
  const save = useCallback((item: FeedWork) => { void interact(item, "save"); }, [interact]);
  const renderCard = useCallback((item: FeedWork, width: number, priority: boolean) => <PostCard work={item} width={width} priority={priority} onOpen={openWork} onLike={like} onSave={save} />, [openWork, like, save]);
  const loadMore = useCallback(() => { if (!related.isFetching && related.hasNextPage) void related.fetchNextPage(); }, [related.isFetching, related.hasNextPage, related.fetchNextPage]);
  async function follow() {
    if (!work || !creator.data || followBusy) return;
    setFollowBusy(true);
    try { await withInteractionFeedback(t, "follow", !creator.data.is_following, setProfileFollow(work.owner_user_id, !creator.data.is_following)); await creator.refetch(); }
    catch { /* The shared action toast explains the failure. */ } finally { setFollowBusy(false); }
  }
  async function share(copyOnly = false) {
    if (!work) return;
    const url = new URL(artworkPath(language, work.work_id), window.location.origin).href;
    try {
      if (!copyOnly && navigator.share) await navigator.share({ title: work.title, url });
      else { await navigator.clipboard.writeText(url); showActionSuccess(t("artwork.linkCopied")); }
    } catch (cause) { if (!(cause instanceof DOMException && cause.name === "AbortError")) showActionError(t("artwork.shareFailed")); }
  }
  function requestDelete() {
    if (!work) return;
    deleteConfirmation.request({
      title: t("works.deletePost"), description: t("works.deleteConfirm"), subject: work.title,
      confirmLabel: t("works.deletePost"), danger: true, failure: t("artwork.actionFailed"), dismissOnFailure: isExhibitionDeletionBlocked,
      success: t("confirmation.artworkDeleted"),
      run: async () => {
        await deleteWork(work.work_id);
        updateArtworkCache(client, work, "remove");
        navigate(returnTo, { replace: true });
      },
    });
  }
  async function removeAsModerator() {
    if (!work || deleting || reason.trim().replace(/\s+/g, " ").length < 3) return;
    setDeleting(true); setModerationError("");
    try {
      await deleteWorkAsModerator(work.work_id, reason.trim());
      updateArtworkCache(client, work, "remove");
      showActionSuccess(t("confirmation.artworkDeleted"));
      navigate(returnTo, { replace: true });
    } catch (cause) {
      const message = describeActionError(cause, t, t("artwork.actionFailed"));
      if (isExhibitionDeletionBlocked(cause)) { setModerating(false); showActionError(message); }
      else setModerationError(message);
      setDeleting(false);
    }
  }
  const back = () => location.state?.returnTo && returnTo === location.state.returnTo ? navigate(-1) : navigate(returnTo);
  const featuredContent = work ? <><article className="artwork-page-hero">
        <button className="artwork-page-back artwork-page-back-overlay" type="button" aria-label={t("artwork.back")} title={t("artwork.back")} onClick={back}><ArrowLeft size={21} /></button>
        <OpenedArtworkMedia track work={work} t={t} />
        <section className="artwork-page-info" aria-labelledby="artwork-title">
          <OpenedArtworkDetails work={work} language={language} title={<h1 dir="auto" data-user-text="" id="artwork-title">{work.title}</h1>}
            creatorAction={<>
              {!session && <button type="button" onClick={()=>askGuest("follow")}>{t("profile.follow")}</button>}
              {!own && can("profile.read_own") && creator.data && <button disabled={followBusy} type="button" onClick={() => void follow()}>{t(creator.data.is_following ? "profile.unfollow" : "profile.follow")}</button>}
              <OpenedArtworkOwnerMenu onHide={session && !own && hide ? () => hide(work.work_id) : undefined} t={t} busy={deleting || deleteConfirmation.busy}
              onEdit={canEditWork(work, session) ? () => own && can("profile.read_own") ? navigate(`/${language}/profile?edit=${encodeURIComponent(work.work_id)}`) : setEditingId(work.work_id) : undefined}
              onDelete={own && can("works.delete_own") ? requestDelete : undefined}
              onModerate={!own && work.regular_work === true && can("works.delete_any") ? () => { setReason(""); setModerationError(""); setModerating(true); } : undefined} />
            </>} />
          <div className="artwork-page-actions"><button type="button" disabled={!!session && !can("works.like")} aria-label={likeCountLabel(work.like_count,t)} aria-pressed={work.liked_by_me} onClick={() => session ? like(work) : askGuest("like")}><Heart size={22} fill={work.liked_by_me ? "currentColor" : "none"} />{work.like_count}</button><button className="artwork-save-icon" type="button" disabled={!!session && !can("works.save")} aria-label={t(work.saved_by_me ? "home.unsaveWork" : "home.saveWork")} aria-pressed={work.saved_by_me} onClick={() => session ? save(work) : askGuest("save")}><Bookmark aria-hidden="true" size={22} fill={work.saved_by_me ? "currentColor" : "none"} /></button></div>
          <div className={own ? "opened-artwork-action-grid has-owner-actions" : "opened-artwork-action-grid"}>
          <div className="artwork-page-share"><button type="button" onClick={() => void share(true)}><Copy size={19} />{t("artwork.copyLink")}</button><button type="button" onClick={() => void share()}><Share2 size={19} />{t("artwork.share")}</button></div>
            {own && <OpenedArtworkOwnerActions workId={work.work_id} t={t} />}
          </div>
          {editingId === work.work_id && <WorkEditDialog editing={work} onClose={() => setEditingId(undefined)}/>}
          <div className="artwork-page-manage">
            {!own && (!session || can("reports.create")) && <button type="button" onClick={() => session ? setReporting(true) : askGuest("report")}><Flag size={16} />{t("reports.reportWork")}</button>}
          </div>
        </section>
      </article><h2 id="related-artworks-title" className="sr-only artwork-page-related-title">{relatedLabel}</h2></> : null;
  return <main className="artwork-page app-page-with-sidebar"><AppSidebar /><ArtworkHeader /><div className="artwork-page-shell">
    {!work && <button className="artwork-page-back" type="button" onClick={back}><ArrowLeft size={18} />{t("artwork.back")}</button>}
    {query.isPending ? <div className="artwork-page-skeleton" role="status">{t("works.loading")}</div> : !work || query.error ? <section className="artwork-page-unavailable"><LoadError heading message={t(query.error instanceof ApiError && query.error.status === 404 ? "artwork.unavailable" : "works.loadFailed")} retry={() => void query.refetch()} busy={query.isFetching}/><Link to={`/${language}`}>{t("artwork.home")}</Link></section> : <>
      <section className="artwork-page-related" aria-labelledby="related-artworks-title">
        <Feed key={workId} label={relatedLabel} featured={{ key: workId, content: featuredContent }} cacheKey={`related:${viewer}:${workId}:${source?.section ?? "similar"}:${source?.userId ?? ""}`} restoreScroll={false} items={related.items} loading={related.isPending} loadingMore={related.isFetchingNextPage} error={related.error} hasNextPage={Boolean(related.hasNextPage)} loadMore={loadMore} retry={() => { if (related.items.length) loadMore(); else void related.refetch(); }} emptyMessage={t(source ? "artwork.noProfileSuggestions" : "artwork.noRelated")} renderItem={renderCard} />
      </section>
      {reporting && <ReportDialog targetType="work" targetUserId={work.owner_user_id} targetWorkId={work.work_id} onClose={() => setReporting(false)} t={t} />}
      {deleteConfirmation.dialog}
      {moderating && <ConfirmationDialog title={t("works.moderateDelete")} subject={work.title} danger busy={deleting}
        confirmLabel={t("works.confirmModerateDelete")} confirmDisabled={reason.trim().replace(/\s+/g, " ").length < 3}
        onConfirm={() => void removeAsModerator()} onCancel={() => setModerating(false)} error={moderationError}>
        <label>{t("works.deletionReason")}<textarea dir="auto" data-user-text="" data-confirm-focus required minLength={3} maxLength={255}
          value={reason} disabled={deleting} onChange={event => setReason(event.target.value)} />
          <small>{t("works.deletionReasonRecipient")}</small></label>
      </ConfirmationDialog>}
    </>}
  </div></main>;
}
