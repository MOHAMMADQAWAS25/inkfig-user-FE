import { useI18n } from "../../i18n/I18nProvider";
import type { NotificationItem } from "./notificationApi";

export function ModeratedArtworkNotification({ item }: { item: NotificationItem }) {
  const { t } = useI18n();
  return <div className="notification-message">
    <strong>{t("notifications.work_deleted")}</strong>
    <span className="notification-exhibition-details">
      {item.work_title && <span>{t("notifications.detailArtwork")} <bdi>{item.work_title}</bdi></span>}
      {item.decision_reason && <span>{t("notifications.detailReason")} <bdi>{item.decision_reason}</bdi></span>}
    </span>
  </div>;
}
