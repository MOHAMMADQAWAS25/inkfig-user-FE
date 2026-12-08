import { numberLocale } from "../../i18n/numberLocale";
import { Star } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import type { RatingTotals } from "./exhibitionRatingTypes";

export function RatingSummary({ rating, overlay = false, year }: { rating?: RatingTotals | null; overlay?: boolean; year?: number }) {
  const { language, t } = useI18n();
  if (!rating) return null;
  const count = new Intl.NumberFormat(numberLocale(language)).format(rating.vote_count);
  const score = rating.leaderboard_score == null ? "—" : new Intl.NumberFormat(numberLocale(language), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(rating.leaderboard_score);
  const voteLabel = t(rating.vote_count === 1 ? "ratings.vote" : "ratings.votes");
  return <span className={`exhibition-rating-summary${overlay ? " exhibition-rating-overlay" : ""}`}
    dir={rating.vote_count > 0 ? "ltr" : undefined} title={year ? `${t("works.exhibitionBadge")} ${year}` : undefined}>
    {rating.vote_count === 0 ? <>
      <Star size={16} aria-hidden="true" />
      <span>{t("ratings.none")}</span>
    </> : <>
      <span className="exhibition-rating-count">{count} {voteLabel}</span>
      <span className="exhibition-rating-divider" aria-hidden="true">|</span>
      <strong className="exhibition-rating-score"><Star size={16} aria-hidden="true" /><span>{score} / 5</span></strong>
    </>}
    {year !== undefined && <span className="sr-only">{t("works.exhibitionBadge")} {year}</span>}
  </span>;
}
