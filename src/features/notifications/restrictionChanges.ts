import { useEffect, useState } from "react";
import type { NotificationItem } from "./notificationApi";

const eventName = "inkfig:restrictions-changed";

// A notice signals a potential change. Only the backend decides effective access,
// including any other block still in force.
export function notifyRestrictionChanges(items: NotificationItem[]) {
  const affected = new Set<string>();
  for (const item of items) {
    if (item.event_type !== "restriction") continue;
    const scope = item.restriction?.scope;
    if (scope === "single" && item.exhibition_id) affected.add(item.exhibition_id);
    if (scope === "participation" || scope === "reporting") affected.add(scope);
  }
  if (affected.size) window.dispatchEvent(new CustomEvent(eventName, {detail: affected}));
}

export function useRestrictionRevision(scope: "participation" | "reporting", exhibitionId?: string) {
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const refresh = (event: Event) => {
      const affected = (event as CustomEvent<Set<string>>).detail;
      if (affected.has(scope) || (exhibitionId && affected.has(exhibitionId))) {
        setRevision(value => value + 1);
      }
    };
    window.addEventListener(eventName, refresh);
    return () => window.removeEventListener(eventName, refresh);
  }, [scope, exhibitionId]);
  return revision;
}
