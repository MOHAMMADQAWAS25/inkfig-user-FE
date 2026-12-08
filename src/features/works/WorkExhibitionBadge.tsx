import { Star, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";
import type { WorkExhibition } from "./worksApi";

export function WorkExhibitionBadge({ exhibitions, compact = false, showVotingHint = true }: { exhibitions?: readonly WorkExhibition[]; compact?: boolean; showVotingHint?: boolean }) {
  const { language, t } = useI18n();
  const entries = Array.from(new Map((exhibitions ?? []).map(item => [item.exhibition_id, item])).values());
  if (!entries.length) return null;
  const label = t("works.exhibitionBadge");
  const scoreFormat = new Intl.NumberFormat(language === "ar" ? "ar-u-nu-arab" : language, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return <div className="work-exhibition-details work-exhibition-tags" aria-label={t("exhibitions.title")}>
    {entries.map(item => {
      const rating = item.rating?.vote_count ? item.rating.leaderboard_score : null;
      const score = rating == null ? "-" : scoreFormat.format(rating);
      const scoreText = `${score} / 5`;
      const name = item.name || label;
      return <div className={compact ? "work-exhibition-tag" : "work-exhibition-tag work-exhibition-entry"} key={item.exhibition_id}>
        <Link className="work-exhibition-badge work-exhibition-compact-link" to={`/${language}/exhibition/${item.exhibition_id}`}
          aria-label={`${label}: ${name}, ${scoreText}`} title={name}>
          <Trophy size={15} aria-hidden="true" />
          <span className="work-exhibition-tag-name" dir="auto">{name}</span>
          <span className="work-exhibition-tag-score">
            <Star size={13} aria-hidden="true" /><bdi dir="ltr">{scoreText}</bdi>
          </span>
        </Link>
        {!compact && item.rating && showVotingHint && <small className="exhibition-rating-readonly">{t("ratings.galleryOnly")}</small>}
      </div>;
    })}
  </div>;
}
