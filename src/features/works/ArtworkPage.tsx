import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Bookmark, Copy, Flag, Heart, Share2 } from "lucide-react";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { ApiError } from "../../api/httpClient";
import { useAuth } from "../auth/AuthContext";
import { useI18n } from "../../i18n/I18nProvider";
import { hasPermission } from "../../lib/permissions";
import { AppSidebar } from "../navigation/AppSidebar";
import { usePageScrollLock } from "../layout/usePageScrollLock";
import { AssignExhibitionDialog } from "../exhibitions/AssignExhibitionDialog";
import { OpenedArtworkOwnerActions, OpenedArtworkOwnerMenu } from "./OpenedArtworkOwnerActions";
import { ArtworkDisclosure } from "./ArtworkDisclosure";
import { ArtworkPageMedia } from "./ArtworkPageMedia";
import { ArtworkHeader } from "./ArtworkHeader";
import { WorkExhibitionBadge } from "./WorkExhibitionBadge";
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
import { relativeTime } from "../../lib/relativeTime";

export function ArtworkPage() {
  const { workId = "" } = useParams();
  const { session } = useAuth(); const { language, t } = useI18n();
  const location = useLocation(); const navigate = useNavigate(); const client = useQueryClient();
  const viewer = session?.userId ?? "guest";
  const query = useQuery({ queryKey: ["artwork-detail", viewer, workId], queryFn: ({ signal }) => getWork(workId, signal), retry: false, staleTime: 60_000 });
  const work = query.data;
  const source = profileArtworkSource(location.state, viewer);
  const related = useRelatedArtworks(workId, viewer, Boolean(work), source);
  const relatedLabel = t(source?.section === "posts" ? "artwork.profilePosts" : source?.section === "likes" ? "profile.likes" : source?.section === "saved" ? "profile.saved" : "artwork.related");
  const creator = useQuery({ queryKey: ["artwork-creator", viewer, work?.owner_user_id], enabled: Boolean(session && work),
    queryFn: () => getPublicProfile(work!.owner_user_id), retry: false });
  const [error, setError] = useState(""); const [notice, setNotice] = useState("");
  const [reporting, setReporting] = useState(false); const [moderating, setModerating] = useState(false);
  const [reason, setReason] = useState(""); const [deleting, setDeleting] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const requests = useRef(new Set<string>());
  const moderationForm = useRef<HTMLFormElement>(null);
  usePageScrollLock(moderating);
  useEffect(() => {
    if (!moderating) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    moderationForm.current?.querySelector("textarea")?.focus();
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !deleting) { event.preventDefault(); setModerating(false); }
      if (event.key !== "Tab") return;
      const controls = Array.from(moderationForm.current?.querySelectorAll<HTMLElement>("textarea:not(:disabled),button:not(:disabled)") ?? []);
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", keyboard);
    return () => { document.removeEventListener("keydown", keyboard); previous?.focus(); };
  }, [moderating, deleting]);
  useEffect(() => { setNotice(""); setError(""); setModerating(false); setReporting(false); }, [workId]);
  const can = (permission: string) => Boolean(session && hasPermission(session.permissions, permission));
  const [assigningWork, setAssigningWork] = useState<string>();
  const own = Boolean(work && session?.userId === work.owner_user_id);
  const returnTo = safeArtworkReturn(location.state?.returnTo, `/${language}`);
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [workId]);
  useEffect(() => { if (work) document.title = `${work.title} | InkFig`; }, [work?.title]);
  const openWork = useCallback((item: FeedWork) => navigate(artworkPath(language, item.work_id), { state: artworkNavigationState(location, source) }), [language, navigate, location, source]);
  const interact = useCallback(async (item: FeedWork, kind: "like" | "save") => {
    const permission = kind === "like" ? "works.like" : "works.save";
    const key = `${kind}:${item.work_id}`;
    if (!session || !hasPermission(session.permissions, permission) || requests.current.has(key)) return;
    requests.current.add(key); setError("");
    const next = kind === "like" ? !item.liked_by_me : !item.saved_by_me;
    const updated = kind === "like" ? { ...item, liked_by_me: next, like_count: Math.max(0, item.like_count + (next ? 1 : -1)) } : { ...item, saved_by_me: next };
    updateArtworkCache(client, updated, kind);
    try { if (kind === "like") await setWorkLike(item.work_id, next); else await setWorkSave(item.work_id, next); }
    catch { updateArtworkCache(client, item, kind); setError(t("artwork.actionFailed")); }
    finally { requests.current.delete(key); }
  }, [client, session, t]);
  const like = useCallback((item: FeedWork) => { void interact(item, "like"); }, [interact]);
  const save = useCallback((item: FeedWork) => { void interact(item, "save"); }, [interact]);
  const renderCard = useCallback((item: FeedWork, width: number, priority: boolean) => <PostCard work={item} width={width} priority={priority} onOpen={openWork} onLike={like} onSave={save} />, [openWork, like, save]);
  const loadMore = useCallback(() => { if (!related.isFetching && related.hasNextPage) void related.fetchNextPage(); }, [related.isFetching, related.hasNextPage, related.fetchNextPage]);
  async function follow() {
    if (!work || !creator.data || followBusy) return;
    setFollowBusy(true); setError("");
    try { await setProfileFollow(work.owner_user_id, !creator.data.is_following); await creator.refetch(); }
    catch { setError(t("artwork.actionFailed")); } finally { setFollowBusy(false); }
  }
  async function share(copyOnly = false) {
    if (!work) return;
    const url = new URL(artworkPath(language, work.work_id), window.location.origin).href;
    try {
      if (!copyOnly && navigator.share) await navigator.share({ title: work.title, url });
      else { await navigator.clipboard.writeText(url); setNotice(t("artwork.linkCopied")); }
    } catch (cause) { if (!(cause instanceof DOMException && cause.name === "AbortError")) setError(t("artwork.shareFailed")); }
  }
  async function remove(moderator = false) {
    if (!work || deleting || (moderator && reason.trim().length < 10)) return;
    if (!moderator && !window.confirm(t("works.deleteConfirm"))) return;
    setDeleting(true); setError("");
    try {
      if (moderator) await deleteWorkAsModerator(work.work_id, reason.trim()); else await deleteWork(work.work_id);
      updateArtworkCache(client, work, "remove"); navigate(returnTo, { replace: true });
    } catch { setError(t("artwork.actionFailed")); setDeleting(false); }
  }
  const back = () => location.state?.returnTo && returnTo === location.state.returnTo ? navigate(-1) : navigate(returnTo);
  const featuredContent = work ? <><article className="artwork-page-hero">
        <button className="artwork-page-back artwork-page-back-overlay" type="button" aria-label={t("artwork.back")} title={t("artwork.back")} onClick={back}><ArrowLeft size={21} /></button>
        <ArtworkPageMedia exhibitionWatermark={Boolean(work.has_exhibition || work.exhibitions?.length)} url={work.video_url ?? work.image_url} poster={work.video_url ? work.image_url : undefined} title={work.title} mimeType={work.mime_type} pendingLabel={t("artwork.exhibitionMediaPreparing")} failureLabel={t("feed.imageFailed")} dimensions={work.media ?? undefined} imageLabels={{expand:t("artwork.viewOriginal"),close:t("artwork.closeOriginal"),fit:t("artwork.fitImage"),actual:t("artwork.actualSize"),failed:t("feed.imageFailed")}} />
        <section className="artwork-page-info" aria-labelledby="artwork-title">
          <OpenedArtworkOwnerMenu t={t} busy={deleting}
              onEdit={own && can("works.upload") ? () => navigate(`/${language}/profile?edit=${encodeURIComponent(work.work_id)}`) : undefined}
              onDelete={own && can("works.upload") ? () => void remove() : undefined}
              onModerate={can("works.delete_any") ? () => setModerating(true) : undefined} />
          <div className="artwork-page-creator"><Link to={`/${language}/profile/${work.owner_user_id}`}>
            <ProfileAvatar name={work.artist_name} url={work.artist_avatar_url} language={language} className="artwork-creator-initial"/><span className="artwork-creator-identity"><strong>{work.artist_name}</strong><time className="artwork-relative-date" dateTime={work.created_at} title={new Date(work.created_at).toLocaleString(language)}>{relativeTime(work.created_at,language)}</time></span></Link>
            {!own && session && creator.data && <button disabled={followBusy} type="button" onClick={() => void follow()}>{t(creator.data.is_following ? "profile.unfollow" : "profile.follow")}</button>}
          </div>
          <h1 id="artwork-title">{work.title}</h1>
          <ArtworkDisclosure kind="tags"><div className="artwork-page-tags artwork-opened-tags"><span className="artwork-page-category">{language === "ar" ? work.type_name_ar : work.type_name_en}</span>
          <WorkExhibitionBadge exhibitions={work.exhibitions} compact/></div></ArtworkDisclosure>
          {work.description?.trim() && <ArtworkDisclosure key={work.work_id} kind="description" className="artwork-page-description"><p>{work.description}</p></ArtworkDisclosure>}
          {work.links.length > 0 && <div className="artwork-page-links">{work.links.map((link, index) => <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">{link.label || `${t("works.openLink")} ${index + 1}`}</a>)}</div>}
          <div className="artwork-page-actions"><button type="button" disabled={!can("works.like")} aria-label={likeCountLabel(work.like_count,t)} aria-pressed={work.liked_by_me} onClick={() => like(work)}><Heart size={22} fill={work.liked_by_me ? "currentColor" : "none"} />{work.like_count}</button><button className="artwork-save-icon" type="button" disabled={!can("works.save")} aria-label={t(work.saved_by_me ? "home.unsaveWork" : "home.saveWork")} aria-pressed={work.saved_by_me} onClick={() => save(work)}><Bookmark aria-hidden="true" size={22} fill={work.saved_by_me ? "currentColor" : "none"} /></button></div>
          <div className={own ? "opened-artwork-action-grid has-owner-actions" : "opened-artwork-action-grid"}>
          <div className="artwork-page-share"><button type="button" onClick={() => void share(true)}><Copy size={19} />{t("artwork.copyLink")}</button><button type="button" onClick={() => void share()}><Share2 size={19} />{t("artwork.share")}</button></div>
            {own && <OpenedArtworkOwnerActions workId={work.work_id} t={t}
              onAssign={can("exhibitions.participate") ? () => setAssigningWork(work.work_id) : undefined} />}
          </div>
          <div className="artwork-page-manage">
            {!own && can("reports.create") && <button type="button" onClick={() => setReporting(true)}><Flag size={16} />{t("reports.reportWork")}</button>}
          </div>
        </section>
      </article>{error && <p role="alert" className="error-message">{error}</p>}{notice && <p role="status">{notice}</p>}<h2 id="related-artworks-title" className="sr-only artwork-page-related-title">{relatedLabel}</h2></> : null;
  return <main className="artwork-page app-page-with-sidebar"><AppSidebar /><ArtworkHeader /><div className="artwork-page-shell">
    {!work && <button className="artwork-page-back" type="button" onClick={back}><ArrowLeft size={18} />{t("artwork.back")}</button>}
    {query.isPending ? <div className="artwork-page-skeleton" role="status">{t("works.loading")}</div> : !work || query.error ? <section className="artwork-page-unavailable" role="status"><h1>{t(query.error instanceof ApiError && query.error.status === 404 ? "artwork.unavailable" : "works.loadFailed")}</h1><button type="button" onClick={() => void query.refetch()}>{t("feed.retry")}</button><Link to={`/${language}`}>{t("artwork.home")}</Link></section> : <>
      <section className="artwork-page-related" aria-labelledby="related-artworks-title">
        <Feed key={workId} label={relatedLabel} featured={{ key: workId, content: featuredContent }} cacheKey={`related:${viewer}:${workId}:${source?.section ?? "similar"}:${source?.userId ?? ""}`} restoreScroll={false} items={related.items} loading={related.isPending} loadingMore={related.isFetchingNextPage} error={related.error} hasNextPage={Boolean(related.hasNextPage)} loadMore={loadMore} retry={() => { if (related.items.length) loadMore(); else void related.refetch(); }} emptyMessage={t(source ? "artwork.noProfileSuggestions" : "artwork.noRelated")} renderItem={renderCard} />
      </section>
      {own && assigningWork === work.work_id && <AssignExhibitionDialog workId={work.work_id} onClose={() => setAssigningWork(undefined)} />}
      {reporting && <ReportDialog targetType="work" targetUserId={work.owner_user_id} targetWorkId={work.work_id} onClose={() => setReporting(false)} t={t} />}
      {moderating && <div className="moderation-dialog-backdrop" onMouseDown={event => { if (event.target === event.currentTarget && !deleting) setModerating(false); }}><form ref={moderationForm} className="moderation-dialog" role="dialog" aria-modal="true" aria-label={t("works.moderateDelete")} onSubmit={event => { event.preventDefault(); void remove(true); }}><h2>{t("works.moderateDelete")}</h2><label>{t("works.deletionReason")}<textarea autoFocus required minLength={10} maxLength={1000} value={reason} onChange={event => setReason(event.target.value)} /></label><button type="button" disabled={deleting} onClick={() => setModerating(false)}>{t("works.cancelModeration")}</button><button type="submit" disabled={deleting || reason.trim().length < 10}>{t("works.confirmModerateDelete")}</button>{error && <p role="alert">{error}</p>}</form></div>}
    </>}
  </div></main>;
}
