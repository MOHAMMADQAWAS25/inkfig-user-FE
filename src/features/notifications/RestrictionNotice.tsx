import { useI18n } from "../../i18n/I18nProvider";
import { numberLocale } from "../../i18n/numberLocale";
import type { NotificationItem } from "./notificationApi";

export function RestrictionNotice({ item }: { item: NotificationItem }) {
  const { t, language } = useI18n();
  if (!item.restriction) return null;
  const { scope, level, remaining, expires_at, duration_hours, automatic } = item.restriction;
  const exhibition = scope === "participation" || scope === "single";
  return <div className="notification-message restriction-notice">
    <strong>{t(`blocks.${scope}`)}{item.exhibition_name && <> · <bdi>{item.exhibition_name}</bdi></>}</strong>
    <span>{level === "none" ? t(automatic === "true" ? "blocks.elapsed" : "blocks.lifted")
      : exhibition && level !== "blocked" ? t(`blocks.effect.${level}`)
      : scope === "account" ? t("blocks.accountEffect")
      : scope === "publishing" ? t("blocks.publishingHint") : t("blocks.reportingHint")}</span>
    {level !== "none" && <small>{duration_hours && expires_at
      ? <>{t(`blocks.hours.${duration_hours}`)} · {t("blocks.expires")} <time dateTime={expires_at}><bdi>{new Intl.DateTimeFormat(numberLocale(language), { dateStyle: "medium", timeStyle: "short" }).format(new Date(expires_at))}</bdi></time></>
      : t("blocks.permanent")}</small>}
    {item.decision_reason && <small>{t("notifications.detailReason")} <bdi>{item.decision_reason}</bdi></small>}
    {remaining && <small>{t(`blocks.remaining.${remaining}`)}</small>}
  </div>;
}
