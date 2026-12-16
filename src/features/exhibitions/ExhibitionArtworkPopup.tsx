import { askGuest } from "../auth/GuestSignInDialog";
import { withInteractionFeedback } from "../layout/interactionFeedback";
import { LoadError } from "../layout/LoadError";
import { showActionError, showActionSuccess } from "../layout/ActionSuccessFeedback";
import { useLayoutEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Share2, X } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import { hasPermission } from "../../lib/permissions";
import { ApiError } from "../../api/httpClient";
import { useAuth } from "../auth/AuthContext";
import { ArtworkDetailModal } from "../home/ArtworkDetailModal";
import { ExhibitionArtworkDialog } from "./ExhibitionArtworkDialog";
import { ExhibitionWorkMenu } from "./ExhibitionWorkMenu";
import { getWork, setWorkLike, setWorkSave, type Work } from "../works/worksApi";
import { updateArtworkCache } from "../works/updateArtworkCache";
import { ExhibitionRatingControls } from "./ExhibitionRatingControls";
import { getExhibitionRating } from "./exhibitionRatingsApi";
import type { RatingState } from "./exhibitionRatingTypes";
import "./exhibitionExpandedCard.css";

export function ExhibitionArtworkPopup({ workId, onClose, exhibitionId, rating, votingOpen = false, origin }: { workId: string; onClose: () => void; exhibitionId?: string; rating?: RatingState; votingOpen?: boolean; origin?: DOMRect }) {
  const { session } = useAuth(); const { language, t } = useI18n(); const client = useQueryClient();
  const active = useRef(true); const pending = useRef(false);
  const [busy, setBusy] = useState(false);

  async function share(copyOnly=false){
    if(!query.data)return;
    const url=`${window.location.origin}/${language}/artwork/${workId}`;
    try { if(!copyOnly && navigator.share) await navigator.share({title:query.data.title,url});
      else {await navigator.clipboard.writeText(url); if(active.current)showActionSuccess(t("artwork.linkCopied"));}
    } catch(failure) {if(active.current && !(failure instanceof DOMException && failure.name==="AbortError"))showActionError(t("artwork.shareFailed"));}
  }
  const query = useQuery({ queryKey: ["artwork-detail", session?.userId ?? "guest", workId, exhibitionId], queryFn: ({ signal }) => getWork(workId, signal, exhibitionId), staleTime: 60_000, retry: false });
  const ratingQuery = useQuery({
    queryKey: ["exhibition-artwork-rating", session?.userId ?? "guest", exhibitionId, workId],
    queryFn: ({ signal }) => getExhibitionRating(exhibitionId!, workId, signal),
    enabled: Boolean(exhibitionId && !rating), staleTime: 0, retry: false,
  });
  const currentRating = rating ?? (ratingQuery.isError ? undefined : ratingQuery.data);
  useLayoutEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  const can = (permission: string) => Boolean(session && hasPermission(session.permissions, permission));
  async function interact(work: Work, kind: "like" | "save") {
    if (pending.current || !can(kind === "like" ? "works.like" : "works.save")) return;
    pending.current = true; setBusy(true);
    const previous = query.data ?? work;
    const next = kind === "like"
      ? { ...previous, liked_by_me: !previous.liked_by_me, like_count: Math.max(0, previous.like_count + (previous.liked_by_me ? -1 : 1)) }
      : { ...previous, saved_by_me: !previous.saved_by_me };
    updateArtworkCache(client, next, kind);
    try {
      await withInteractionFeedback(t, kind, kind === "like" ? next.liked_by_me : next.saved_by_me,
        kind === "like" ? setWorkLike(work.work_id, next.liked_by_me) : setWorkSave(work.work_id, next.saved_by_me));
    } catch { updateArtworkCache(client, previous, kind); }
    finally { pending.current = false; if (active.current) setBusy(false); }
  }
  return <ExhibitionArtworkDialog title={query.data?.title ?? t("works.viewDetails")} expanded={Boolean(exhibitionId)} onClose={onClose}>
    {query.data && !query.isError ? <ArtworkDetailModal containedInDialog footerInDetails={Boolean(exhibitionId)} interactionBusy={busy} language={language} work={query.data} canLike={!session || can("works.like")} canSave={!session || can("works.save")}
      onGuestReport={!session ? () => askGuest("report") : undefined} canReport={(!session || can("reports.create")) && query.data.owner_user_id !== session?.userId} expandedFrom={exhibitionId ? origin : undefined} onClose={onClose} onToggleLike={work => session ? void interact(work,"like") : askGuest("like")} onToggleSave={work => session ? void interact(work,"save") : askGuest("save")} t={t}
      mediaFooter={exhibitionId ? <>{currentRating ? <ExhibitionRatingControls key={`${exhibitionId}:${workId}`} exhibitionId={exhibitionId} workId={workId} rating={currentRating} votingOpen={votingOpen} showPersonalScore={false}/> : ratingQuery.isError ? <LoadError message={t("works.loadFailed")} retry={() => void ratingQuery.refetch()} busy={ratingQuery.isFetching}/> : <p role="status">{t("works.loading")}</p>}</> : undefined}
      shareControls={exhibitionId ? <div className="exhibition-expanded-share"><button type="button" onClick={()=>void share(true)}><Copy size={17}/>{t("artwork.copyLink")}</button><button type="button" onClick={()=>void share()}><Share2 size={17}/>{t("artwork.share")}</button></div> : undefined}
      creatorAction={exhibitionId && query.data.exhibitions?.some(event => event.exhibition_id === exhibitionId) &&
        <ExhibitionWorkMenu exhibitionId={exhibitionId} item={query.data} artwork={query.data} onRemoved={onClose} />}
      /> :
      <div className="artwork-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
        <section className="artwork-modal exhibition-artwork-popup-state">
          <button className="artwork-modal-close" type="button" aria-label={t("works.closeDetails")} onClick={onClose}><X size={22}/></button>
          <h2>{t("works.viewDetails")}</h2>
          {query.isPending ? <p role="status">{t("works.loading")}</p> : <LoadError message={t(query.error instanceof ApiError && query.error.status === 404 ? "artwork.unavailable" : "works.loadFailed")} retry={() => void query.refetch()} busy={query.isFetching}/>}
        </section>
      </div>}
  </ExhibitionArtworkDialog>;
}
