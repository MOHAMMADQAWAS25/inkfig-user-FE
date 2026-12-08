import { numberLocale } from "../../i18n/numberLocale";
import { Star } from "lucide-react";
import { formatArabicCount } from "../../i18n/formatArabicCount";
import { useI18n } from "../../i18n/I18nProvider";
import type { RatingTotals } from "./exhibitionRatingTypes";

export function RatingSummary({ rating, overlay = false, year }: { rating?: RatingTotals | null; overlay?: boolean; year?: number }) {
  const { language, t } = useI18n();
  if (!rating) return null;
  const count = new Intl.NumberFormat(numberLocale(language)).format(rating.vote_count);
  const score = rating.leaderboard_score == null ? "—" : new Intl.NumberFormat(numberLocale(language), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(rating.leaderboard_score);
  const result = language === "ar"
    ? `التقييم: ${score} من 5 · ${formatArabicCount("votes", rating.vote_count)}`
    : t("ratings.result").replace("{score}", score).replace("{count}", count);
  return <span className={`exhibition-rating-summary${overlay ? " exhibition-rating-overlay" : ""}`} title={year ? `${t("works.exhibitionBadge")} ${year}` : undefined}>
    <Star size={16} aria-hidden="true"/>
    <span>{rating.vote_count === 0 ? t("ratings.none") : result}</span>
    {year !== undefined && <span className="sr-only">{t("works.exhibitionBadge")} {year}</span>}
  </span>;
}
