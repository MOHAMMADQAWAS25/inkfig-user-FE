import { ShieldAlert } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import "./contentReview.css";

export function ContentReviewHint() {
  const { t } = useI18n();
  return <span className="content-review-hint"><ShieldAlert aria-hidden="true" size={15}/>{t("contentReview.hint")}</span>;
}
