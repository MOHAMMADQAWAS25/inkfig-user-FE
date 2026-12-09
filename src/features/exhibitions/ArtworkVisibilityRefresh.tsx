import { useCallback, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getNextExhibitionStart } from "./exhibitionApi";

const publicArtworkQueries = new Set([
  "artwork-feed", "artwork-detail", "related-artworks", "exhibition-public-works", "exhibition-leaderboard",
]);

export function ArtworkVisibilityRefresh() {
  const client = useQueryClient();
  const schedule = useQuery({
    queryKey: ["next-exhibition-start"],
    queryFn: ({ signal }) => getNextExhibitionStart(signal),
    staleTime: 60_000,
    retry: false,
  });
  const refreshArtwork = useCallback(() => {
    client.removeQueries({ queryKey: ["profile-gallery"] });
    void client.invalidateQueries({ predicate: query => publicArtworkQueries.has(String(query.queryKey[0])) });
    window.dispatchEvent(new Event("inkfig:artwork-visibility-changed"));
  }, [client]);

  useEffect(() => {
    let timer: number | undefined;
    const update = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        refreshArtwork();
        void client.invalidateQueries({ queryKey: ["next-exhibition-start"] });
      }, 200);
    };
    const visible = () => { if (!document.hidden) update(); };
    window.addEventListener("inkfig:exhibition-artwork-changed", update);
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("inkfig:exhibition-artwork-changed", update);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [client, refreshArtwork]);

  useEffect(() => {
    const start = schedule.data;
    if (!start) return;
    const deadline = Date.parse(start);
    if (!Number.isFinite(deadline)) return;
    let timer: number | undefined;
    const check = () => {
      const remaining = deadline - Date.now();
      if (remaining > 0) {
        timer = window.setTimeout(check, Math.min(remaining + 100, 2_147_483_647));
      } else {
        refreshArtwork();
        void client.invalidateQueries({ queryKey: ["next-exhibition-start"] });
      }
    };
    timer = window.setTimeout(check, Math.min(Math.max(deadline - Date.now() + 100, 1000), 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [schedule.data, client, refreshArtwork]);

  return null;
}
