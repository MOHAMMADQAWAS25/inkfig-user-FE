import { useCallback, useEffect, useRef, useState } from "react";
import { getNotifications, getUnreadNotificationCount, markNotificationsRead, type NotificationItem } from "./notificationApi";

export function useNotificationInbox(userId: string | undefined, open: boolean) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [cursor, setCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [failure, setFailure] = useState<"list" | "more" | "read" | null>(null);
  const [revision, setRevision] = useState(0);
  const generation = useRef(0);
  const moreLock = useRef(false);

  useEffect(() => {
    const token = ++generation.current;
    let countTimer: number | undefined;
    let countRunning = false;
    let countDirty = false;
    let countVersion = 0;
    let panelWaiting = open;
    const valid = () => generation.current === token;
    setFailure(null);
    setItems([]);
    setCursor(null);
    setLoading(Boolean(open && userId));
    setLoadingMore(false);
    moreLock.current = false;
    if (!userId) { setUnread(0); return; }

    async function refreshCount() {
      if (!valid() || document.hidden || countRunning) return;
      countDirty = false;
      countRunning = true;
      const version = countVersion;
      try {
        const count = await getUnreadNotificationCount();
        if (valid() && version === countVersion) setUnread(count.unread_count);
      } catch {
        // The next signal or panel open can retry.
      } finally {
        countRunning = false;
        if (valid() && countDirty && !document.hidden) scheduleCount();
      }
    }

    function scheduleCount() {
      countDirty = true;
      window.clearTimeout(countTimer);
      if (!document.hidden) countTimer = window.setTimeout(() => void refreshCount(), 150);
    }

    async function loadPanel() {
      if (!valid() || !panelWaiting || document.hidden) return;
      panelWaiting = false;
      let markingRead = false;
      const version = countVersion;
      try {
        const page = await getNotifications();
        if (!valid()) return;
        if (document.hidden) { panelWaiting = true; return; }
        setItems(page.items);
        setCursor(page.next_cursor);
        if (version === countVersion) setUnread(page.unread_count);
        if (page.unread_count > 0) {
          markingRead = true;
          await markNotificationsRead();
          if (!valid()) return;
          countVersion += 1;
          setUnread(0);
        }
      } catch {
        if (valid()) setFailure(markingRead ? "read" : "list");
      } finally {
        if (valid() && !panelWaiting) setLoading(false);
      }
    }

    const visible = () => {
      if (document.hidden) return;
      if (panelWaiting) void loadPanel();
      if (countDirty) scheduleCount();
    };
    if (open) void loadPanel();
    else { countDirty = true; void refreshCount(); }
    window.addEventListener("inkfig:notifications-changed", scheduleCount);
    document.addEventListener("visibilitychange", visible);
    return () => {
      ++generation.current;
      window.clearTimeout(countTimer);
      window.removeEventListener("inkfig:notifications-changed", scheduleCount);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [userId, open, revision]);

  const more = useCallback(async () => {
    if (!userId || !open || cursor === null || moreLock.current) return;
    const token = generation.current;
    moreLock.current = true;
    setFailure(null);
    setLoadingMore(true);
    try {
      const page = await getNotifications(cursor);
      if (generation.current !== token) return;
      setItems(current => [...new Map([...current, ...page.items].map(item => [item.notification_id, item])).values()]);
      setCursor(page.next_cursor);
    } catch {
      if (generation.current === token) setFailure("more");
    } finally {
      if (generation.current === token) {
        moreLock.current = false;
        setLoadingMore(false);
      }
    }
  }, [userId, open, cursor]);

  return { items, unread, cursor, loading, loadingMore, more, failure,
    retry: () => failure === "more" ? void more() : setRevision(value => value + 1) };
}
