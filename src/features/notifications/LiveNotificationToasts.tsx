import { notifyRestrictionChanges } from "./restrictionChanges";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { useI18n } from "../../i18n/I18nProvider";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import { ArtworkDisclosure } from "../works/ArtworkDisclosure";
import { RestrictionNotice } from "../notifications/RestrictionNotice";
import { ModeratedArtworkNotification } from "./ModeratedArtworkNotification";
import { ExhibitionDeleteNotificationDetails } from "./ExhibitionDeleteNotificationDetails";
import { getNotifications, notificationTarget, type NotificationItem } from "./notificationApi";

const LIMIT = 5;
const DISMISS_MS = 15_000;
const DEBOUNCE_MS = 150;

export const notificationReceived = "inkfig:notification-received";

export function LiveNotificationToasts() {
  const { language, t } = useI18n();
  const [toasts, setToasts] = useState<NotificationItem[]>([]);

  const expiry = useRef(new Map<string, number>());

  function scheduleDismissal(id: string) {
    window.clearTimeout(expiry.current.get(id));
    expiry.current.set(id, window.setTimeout(() => dismiss(id), DISMISS_MS));
  }

  function dismiss(id: string) {
    window.clearTimeout(expiry.current.get(id));
    expiry.current.delete(id);
    setToasts(current => current.filter(item => item.notification_id !== id));
  }

  useEffect(() => {
    const seen = new Set<string>();
    const timers = expiry.current;
    let active = true;
    let initialized = false;
    let running = false;
    let pending = false;
    let debounce = 0;

    async function refresh() {
      if (!active || running || document.hidden) return;
      running = true;
      const announce = initialized && pending;
      pending = false;
      try {
        const { items } = await getNotifications(undefined, LIMIT);
        if (!active) return;
        const updates = announce ? items.filter(item => !seen.has(item.notification_id)) : [];
        notifyRestrictionChanges(updates);
        const fresh = updates.filter(item => !item.read).reverse();
        for (const item of items) seen.add(item.notification_id);
        while (seen.size > 50) seen.delete(seen.values().next().value!);
        initialized = true;
        if (fresh.length && !document.hidden) {
          setToasts(current => [...current, ...fresh].slice(-LIMIT));
          for (const item of fresh) scheduleDismissal(item.notification_id);
        }
      } catch {
        // The saved inbox remains available if a toast refresh fails.
      } finally {
        running = false;
        if (active && pending) schedule();
      }
    }

    function schedule() {
      window.clearTimeout(debounce);
      if (!document.hidden) debounce = window.setTimeout(() => void refresh(), DEBOUNCE_MS);
    }

    function received() {
      pending = true;
      schedule();
    }

    function visible() {
      if (pending || !initialized) schedule();
    }

    queueMicrotask(() => void refresh());
    window.addEventListener(notificationReceived, received);
    document.addEventListener("visibilitychange", visible);
    return () => {
      active = false;
      window.clearTimeout(debounce);
      for (const timer of timers.values()) window.clearTimeout(timer);
      window.removeEventListener(notificationReceived, received);
      document.removeEventListener("visibilitychange", visible);
    };
  }, []);

  return toasts.length > 0 && createPortal(
    <section className="live-notification-stack" aria-live="polite" aria-label={t("nav.notifications")}>
      {toasts.map(item => <article className="live-notification-toast" key={item.notification_id}>
        <Link className="notification-avatar" to={`/${language}/profile/${item.actor_user_id}`} aria-label={item.actor_name} onClick={() => dismiss(item.notification_id)}>
          <ProfileAvatar name={item.actor_name} url={item.actor_avatar_url} language={language} className=""/>
        </Link>
        <ArtworkDisclosure kind="notification" className="live-notification-content" onExpandedChange={expanded => {
          const id = item.notification_id;
          if (expanded) {
            window.clearTimeout(expiry.current.get(id));
            expiry.current.delete(id);
          } else {
            scheduleDismissal(id);
          }
        }}>{item.event_type === "restriction" ? <RestrictionNotice item={item}/> : item.event_type === "work_deleted" ? <ModeratedArtworkNotification item={item}/> : <Link className="notification-message" to={notificationTarget(item, language)} onClick={() => dismiss(item.notification_id)}>
          <strong>{item.actor_name}</strong> {t(`notifications.${item.event_type}`)}
          {item.event_type === "withdrawal_rejected" ? <ExhibitionDeleteNotificationDetails item={item}/> : (item.work_title || item.exhibition_name) && <b>{item.work_title || item.exhibition_name}</b>}
        </Link>}</ArtworkDisclosure>
        <button type="button" aria-label={t("notifications.close")} onClick={() => dismiss(item.notification_id)}><X aria-hidden="true" size={16}/></button>
      </article>)}
    </section>, document.body
  );
}
