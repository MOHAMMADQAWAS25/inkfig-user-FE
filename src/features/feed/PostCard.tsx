import { useCardView } from "./EngagementProvider";
import { FeedbackMenu } from "./FeedFeedback";
import { askGuest } from "../auth/GuestSignInDialog";
import { WorkTypeLabel } from "../works/WorkTypeLabel";
import { Bookmark, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import type { FeedWork } from "../works/worksApi";
import { workTypeTone } from "../works/workTypePresentation";
import { useI18n } from "../../i18n/I18nProvider";
import { useAuth } from "../auth/AuthContext";
import { hasPermission } from "../../lib/permissions";
import { LazyImage } from "./LazyImage";
import { CardMedia } from "./CardMedia";
import { memo, useState } from "react";
import { artworkPath } from "../works/artworkNavigation";
import { likeCountLabel } from "../../lib/likeCount";

export const PostCard = memo(function PostCard({ feedback, work, width, priority, deferMedia = false, onOpen, onLike, onSave }: {
  feedback?: boolean; work: FeedWork; width: number; priority: boolean; deferMedia?: boolean;
  onOpen: (work: FeedWork) => void; onLike: (work: FeedWork) => void; onSave: (work: FeedWork) => void;
}) {
  const { session } = useAuth();
  const { language, t } = useI18n();
  const [failedAvatar,setFailedAvatar]=useState<string|null>(null);
  const observe = useCardView(work.work_id, work.owner_user_id);
  const profileHref=`/${language}/profile/${work.owner_user_id}`;
  return <div className="feed-post-card"><CardMedia>
    <Link ref={observe} className="artwork-image-button" to={artworkPath(language, work.work_id)} data-work-id={work.work_id}
      aria-label={`${t("works.viewDetails")}: ${work.title}`} onClick={event => { if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) { event.preventDefault(); onOpen(work); } }}>
      <LazyImage deferMedia={deferMedia} work={work} width={width} priority={priority} failureLabel={t("feed.imageFailed")} retryLabel={t("media.retryImage")} />
    </Link>
    <span className={`artwork-type-tag artwork-card-type-tag artwork-type-tag--${workTypeTone(work)}`}><WorkTypeLabel nameEn={work.type_name_en} label={language === "ar" ? work.type_name_ar : work.type_name_en} /></span>
    {(!session || hasPermission(session.permissions, "works.save")) && <button className={`artwork-pin-save ${work.saved_by_me ? "saved" : ""}`}
      aria-label={t(work.saved_by_me ? "home.unsaveWork" : "home.saveWork")} aria-pressed={work.saved_by_me} type="button" onClick={() => session ? onSave(work) : askGuest("save")}>
      <Bookmark aria-hidden="true" size={21} fill={work.saved_by_me ? "currentColor" : "none"} />
    </button>}
  </CardMedia><div className="feed-card-footer"><Link className="feed-creator" to={profileHref} state={session ? undefined : { artist: { id: work.owner_user_id, name: work.artist_name } }} aria-label={work.artist_name}>
    {!deferMedia&&work.artist_avatar_url&&failedAvatar!==work.artist_avatar_url?<img src={work.artist_avatar_url} alt="" width={28} height={28} loading="lazy" decoding="async" onError={()=>setFailedAvatar(work.artist_avatar_url??null)}/>:<span dir="auto" className="feed-creator-initial" aria-hidden="true">{work.artist_name.trim().charAt(0).toLocaleUpperCase(language)||"I"}</span>}
    <span className="feed-creator-name" dir="auto">{work.artist_name}</span>
  </Link><button className={`feed-card-like${work.liked_by_me ? " liked" : ""}`} disabled={!!session && !hasPermission(session.permissions, "works.like")} aria-label={likeCountLabel(work.like_count,t)} aria-pressed={work.liked_by_me} type="button" onClick={() => session ? onLike(work) : askGuest("like")}><Heart aria-hidden="true" size={20} fill={work.liked_by_me ? "currentColor" : "none"}/><span>{work.like_count}</span></button>
    {feedback && session && session.userId !== work.owner_user_id && <FeedbackMenu id={work.work_id} />}
  </div></div>;
});
