import { useCallback, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { exhibitionScheduleChanged, getNextExhibitionStart } from "./exhibitionApi";

const scheduleKey = ["next-exhibition-start"] as const;

const publicArtworkQueries = new Set([
  "artwork-feed", "artwork-detail", "related-artworks", "home-wall-most-liked",
]);
const exhibitionArtworkQueries = new Set(["exhibition-public-works", "exhibition-leaderboard"]);

export function ArtworkVisibilityRefresh() {
  const client = useQueryClient();
  const schedule = useQuery({
    queryKey: scheduleKey,
    queryFn: ({ signal }) => getNextExhibitionStart(signal),
    staleTime: 60_000,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const refreshArtwork = useCallback((includeExhibitions = false) => {
    client.removeQueries({ queryKey: ["profile-gallery"] });
    void client.invalidateQueries({ predicate: query => {
      const key = String(query.queryKey[0]);
      return publicArtworkQueries.has(key) || (key === "work-types" && query.queryKey[1] === "feed") ||
        (includeExhibitions && exhibitionArtworkQueries.has(key));
    } });
    window.dispatchEvent(new Event("inkfig:artwork-visibility-changed"));
  }, [client]);

  useEffect(() => {
    let timer: number | undefined;
    const refreshSchedule = () => { void client.invalidateQueries({ queryKey: scheduleKey }); };
    const update = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        refreshArtwork(true);
        refreshSchedule();
      }, 200);
    };
    window.addEventListener("inkfig:exhibition-artwork-changed", update);
    window.addEventListener(exhibitionScheduleChanged, refreshSchedule);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("inkfig:exhibition-artwork-changed", update);
      window.removeEventListener(exhibitionScheduleChanged, refreshSchedule);
    };
  }, [client, refreshArtwork]);

  useEffect(() => {
    const start = schedule.data;
    if (!start) return;
    const deadline = Date.parse(start);
    if (!Number.isFinite(deadline)) return;
    let timer: number | undefined;
    let handled = false;
    const refreshAfterStart = () => {
      if (handled || document.hidden || Date.now() < deadline) return;
      handled = true;
      window.clearTimeout(timer);
      // The exhibition gallery's own clock enables its artwork query at the start.
      refreshArtwork();
      void client.invalidateQueries({ queryKey: scheduleKey });
    };
    const waitForStart = () => {
      const remaining = deadline - Date.now();
      if (remaining > 0) {
        timer = window.setTimeout(waitForStart, Math.min(remaining + 100, 2_147_483_647));
      } else {
        refreshAfterStart();
      }
    };
    timer = window.setTimeout(waitForStart, Math.min(Math.max(deadline - Date.now() + 100, 0), 2_147_483_647));
    document.addEventListener("visibilitychange", refreshAfterStart);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshAfterStart);
    };
  }, [schedule.data, client, refreshArtwork]);

  return null;
}
