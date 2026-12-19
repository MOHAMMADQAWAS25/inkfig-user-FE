import { useCardView } from "../feed/EngagementProvider";
import { WorkTypeLabel } from "../works/WorkTypeLabel";
import { VideoCardPreview } from "../works/VideoCardPreview";
import { ExhibitionWorkMenu } from "./ExhibitionWorkMenu";
import { memo, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { ArtworkThumbnail } from "../works/ArtworkThumbnail";
import type { Submission } from "./exhibitionApi";
import { ExhibitionRatingControls } from "./ExhibitionRatingControls";

export const ExhibitionArtworkCard = memo(function ExhibitionArtworkCard({ item, exhibitionId, votingOpen = false, onOpen, details, showRating = true, className = "" }: { item: Submission; exhibitionId: string; votingOpen?: boolean; onOpen: (workId: string, origin?: DOMRect) => void; details?: ReactNode; showRating?: boolean; className?: string }) {
  const { language, t } = useI18n();
  const observe = useCardView(item.work_id, item.user_id);
  const card = useRef<HTMLElement>(null);
  const open = () => onOpen(item.work_id, card.current?.getBoundingClientRect());
  return <article className={`exhibition-artwork-card${className ? ` ${className}` : ""}`} ref={card} onClick={event => {
    if (event.target instanceof Element && !event.target.closest("button,a,input,label,form,.exhibition-rating-controls")) open();
  }}>
    <button ref={observe} type="button" className="exhibition-artwork-media" onClick={open} aria-haspopup="dialog" aria-label={`${t("works.viewDetails")}: ${item.title}`}><ArtworkThumbnail mediaRef={{ workId: item.work_id, exhibitionId }} src={item.image_url} variants={item.preview_sizes} sizes="auto, (max-width: 1100px) 96vw, min(46vw, 640px)" title="" failureLabel={t("feed.imageFailed")} retryLabel={t("media.retryImage")} className="exhibition-artwork-original" backdropClassName="exhibition-artwork-blur"/>{item.video_url && <VideoCardPreview mediaRef={{ workId: item.work_id, exhibitionId }} key={item.video_url} url={item.video_url} durationMs={item.video_duration_ms} />}</button>
    <div className="exhibition-artwork-details">
      <ExhibitionWorkMenu exhibitionId={exhibitionId} item={item}/>
      {(item.type_name_en || item.type_name_ar) && <span className="exhibition-artwork-type"><WorkTypeLabel nameEn={item.type_name_en} label={language === "ar" ? item.type_name_ar : item.type_name_en} /></span>}
      <h3><button dir="auto" type="button" className="exhibition-artwork-title" aria-haspopup="dialog" onClick={open}>{item.title}</button></h3>
      <Link className="exhibition-artwork-artist" to={`/${language}/profile/${item.user_id}`}><ProfileAvatar name={item.artist_name} url={item.artist_avatar_url} language={language}/><span dir="auto">{item.artist_name}</span></Link>
      {details}
      {showRating && <ExhibitionRatingControls key={`${exhibitionId}:${item.work_id}`} exhibitionId={exhibitionId} workId={item.work_id} rating={item.rating} votingOpen={votingOpen} showPersonalScore={false}/>}
    </div>
  </article>;
});
