import { useInfiniteQuery } from "@tanstack/react-query";
import type { ProfileArtworkSource } from "./artworkNavigation";
import { getLikedWorks, getSavedWorks, getUserWorks } from "./worksApi";
import { getRelatedArtworks } from "./relatedArtworksApi";

export function useRelatedArtworks(id: string, viewer: string, enabled: boolean, source?: ProfileArtworkSource) {
  const query = useInfiniteQuery({
    queryKey: ["related-artworks", viewer, id, source?.section ?? "similar", source?.userId], enabled,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) => {
      if (source?.section === "posts") return getUserWorks(source.userId, pageParam);
      if (source?.section === "likes") return getLikedWorks(pageParam);
      if (source?.section === "saved") return getSavedWorks(pageParam);
      return getRelatedArtworks(id, pageParam, signal);
    },
    getNextPageParam: (page, _pages, _previous, params) => {
      const cursor = page.next_cursor == null ? undefined : String(page.next_cursor);
      return cursor && !params.includes(cursor) ? cursor : undefined;
    },
    staleTime: 300_000, gcTime: 300_000, retry: false, refetchOnWindowFocus: false,
  });
  const items = [...new Map((query.data?.pages ?? []).flatMap(page => page.items).filter(item => item.work_id !== id
    && (source?.section !== "likes" || item.liked_by_me)
    && (source?.section !== "saved" || item.saved_by_me)).map(item => [item.work_id, item])).values()];
  return { ...query, items };
}
