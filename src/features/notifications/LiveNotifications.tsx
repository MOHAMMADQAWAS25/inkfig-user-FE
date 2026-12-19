import { createPortal } from "react-dom";
import { DataSaverNotice } from "./DataSaverNotice";
import { useEffect } from "react";
import { useAuth } from "../auth/AuthContext";
import { getWebSocketTicket } from "./notificationApi";
import { LiveNotificationToasts, notificationReceived } from "./LiveNotificationToasts";

export function LiveNotifications() {
  const { session } = useAuth();
  const userId = session?.permissions.includes("profile.read_own") ? session.userId : undefined;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    let socket: WebSocket | undefined;
    let retry: number | undefined;
    let attempts = 0;
    let hasOpened = false;

    function reconnect() {
      if (!active) return;
      attempts += 1;
      retry = window.setTimeout(() => void connect(), Math.min(30000, 1000 * 2 ** Math.min(attempts, 5)));
    }

    async function connect() {
      if (!active) return;
      try {
        const access = await getWebSocketTicket();
        if (!active) return;
        socket = new WebSocket(`${access.websocket_url}?ticket=${encodeURIComponent(access.ticket)}`);
        socket.onopen = () => {
          if (!active) return;
          attempts = 0;
          window.dispatchEvent(new Event("inkfig:access-changed"));
          if (!hasOpened) {
            hasOpened = true;
            return;
          }
          window.dispatchEvent(new Event("inkfig:notifications-changed"));
          window.dispatchEvent(new CustomEvent("inkfig:exhibitions-changed"));
          window.dispatchEvent(new Event("inkfig:reports-changed"));
        };
        socket.onmessage = event => {
          if (!active) return;
          try {
            const data = JSON.parse(String(event.data));
            if (data.type === "access.changed") {
              window.dispatchEvent(new Event("inkfig:access-changed"));
              return;
            }
            if (data.type === "session.revoked") {
              active = false;
              window.clearTimeout(retry);
              socket?.close();
              window.dispatchEvent(new CustomEvent("inkfig:auth-expired", { detail: "revoked" }));
              return;
            }
            if (data.type === "notifications.changed") {
              window.dispatchEvent(new Event("inkfig:notifications-changed"));
              window.dispatchEvent(new Event(notificationReceived));
            } else if (data.type === "notifications.unread-changed") {
              window.dispatchEvent(new Event("inkfig:notifications-changed"));
            } else if (data.type === "reports.changed") {
              window.dispatchEvent(new Event("inkfig:reports-changed"));
            } else if (data.type === "exhibitions.changed") {
              window.dispatchEvent(new CustomEvent("inkfig:exhibitions-changed", { detail: { exhibition_id: data.exhibition_id } }));
            }
          } catch {
            // Ignore malformed signals.
          }
        };
        socket.onclose = reconnect;
      } catch (error) {
        if (active && error && typeof error === "object" && "status" in error && error.status===403) {
          window.dispatchEvent(new Event("inkfig:access-changed"));
          return;
        }
        reconnect();
      }
    }

    // Skip ticket requests from an effect cleaned up before its initial connection.
    queueMicrotask(() => void connect());
    return () => {
      active = false;
      window.clearTimeout(retry);
      socket?.close();
    };
  }, [userId]);

  return createPortal(
    <div className="live-notification-stack">
      {userId && <LiveNotificationToasts key={userId} />}
      <DataSaverNotice />
    </div>, document.body,
  );
}
