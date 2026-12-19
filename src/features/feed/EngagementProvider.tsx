import { useCallback, createContext, useContext, useLayoutEffect, useMemo, type ReactNode } from "react";
import { EngagementTracker } from "./engagement";

const Tracking = createContext<EngagementTracker | null>(null);

export function EngagementProvider({ viewer, children }: { viewer?: string; children: ReactNode }) {
  const tracker = useMemo(() => viewer ? new EngagementTracker(viewer) : null, [viewer]);
  useLayoutEffect(() => tracker?.start(), [tracker]);
  return <Tracking.Provider value={tracker}>{children}</Tracking.Provider>;
}

export function useEngagement() { return useContext(Tracking); }

export function useCardView(id: string, owner: string) {
  const tracker = useEngagement();
  return useCallback((node: Element | null) => {
    if (node) return tracker?.card(node, id, owner);
  }, [tracker, id, owner]);
}
