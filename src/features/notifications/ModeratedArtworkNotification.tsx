import { useI18n } from "../../i18n/I18nProvider";
import type { NotificationItem } from "./notificationApi";

export function ModeratedArtworkNotification({ item }: { item: NotificationItem }) {
  const { t } = useI18n();
  const explicit = item.decision_reason === "Your work was removed because it contained explicit content.";
  return <div className="notification-message">
    <strong>{t(explicit ? "contentReview.removedNotification" : "notifications.work_deleted")}</strong>
    <span className="notification-exhibition-details">
      {item.work_title && <span>{t("notifications.detailArtwork")} <bdi>{item.work_title}</bdi></span>}
      {item.decision_reason && !explicit && <span>{t("notifications.detailReason")} <bdi>{item.decision_reason}</bdi></span>}
    </span>
  </div>;
}
