import { useHiddenWorks } from "./FeedFeedback";
import { useCallback, useMemo, useRef } from "react";
import { ApiError } from "../../api/httpClient";
import { useInfiniteQuery, useQueryClient, type InfiniteData, type QueryClient } from "@tanstack/react-query";
import { getFeed, searchWorks, type FeedWork, type InfiniteFeedPage } from "../works/worksApi";

import type { AuthSession } from "../../shared/types";

export type FeedScope = { category?: string; ownerId?: string; search?: string; viewer: string };

export function feedViewer(session: AuthSession | null) {
  return session ? `${session.userId}:${session.role}:${session.permissions.join(",")}` : "guest";
}

function feedKey(scope: FeedScope) {
  return ["artwork-feed", scope.viewer, scope.category ?? "", scope.ownerId ?? "", scope.search ?? ""] as const;
}

// Only bootstrap a plain homepage. Search, artist and category URLs keep their own queries.
export function primeHomeFeed(client: QueryClient, session: AuthSession | null, url: URL) {
  if (!/^\/(?:en\/?|ar\/?)?$/.test(url.pathname) || url.search) return;
  // This one request belongs to the client, not a transient StrictMode observer.
  // Authentication changes clear the client, including any pending result.
  return client.prefetchInfiniteQuery({
    queryKey: feedKey({ viewer: feedViewer(session) }),
    initialPageParam: null,
    queryFn: () => getFeed(),
    retry: false,
    staleTime: 5 * 60_000,
    networkMode: "always",
  });
}

export function useInfiniteFeed(scope: FeedScope) {
  const hidden = useHiddenWorks();
  const client = useQueryClient();
  const queryKey = useMemo(() => feedKey(scope),
    [scope.viewer, scope.category, scope.ownerId, scope.search]);
  const requestLock = useRef<Promise<unknown> | null>(null);
  const query = useInfiniteQuery({
    queryKey,
    // An early failure must show Retry instead of silently sending a second request.
    retryOnMount: false,
    initialPageParam: null as string | number | null,
    queryFn: async ({ pageParam, signal }): Promise<InfiniteFeedPage> => {
      if (scope.search) {
        const page = await searchWorks(scope.search, scope.category, pageParam === null ? undefined : Number(pageParam), scope.ownerId, signal);
        return { items: page.items, searchReceipt: page.search_receipt, nextCursor: page.next_cursor, hasNextPage: page.next_cursor !== null };
      }
      return getFeed(scope.category, pageParam === null ? undefined : String(pageParam), scope.ownerId, signal);
    },
    getNextPageParam: (last, _pages, previous, params) => {
      if (!last.hasNextPage || last.nextCursor === null) return undefined;
      // A broken/repeated continuation must not create an endless request loop.
      return last.nextCursor === previous || params.includes(last.nextCursor) ? undefined : last.nextCursor;
    },
    retry: false,
    networkMode: "always",
    staleTime: 5 * 60_000,
    gcTime: 5 * 60_000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const items = useMemo(() => {
    const byId = new Map<string, FeedWork>();
    for (const page of query.data?.pages ?? []) {
      for (const item of page.items) if (!byId.has(item.work_id)) byId.set(item.work_id, item);
    }
    const works = [...byId.values()];
    return scope.ownerId || scope.search || !hidden.size ? works : works.filter(w => !hidden.has(w.work_id));
  }, [query.data, hidden, scope.ownerId, scope.search]);
  const loadMore = useCallback(() => {
    if (requestLock.current || query.isFetching || !query.hasNextPage) return;
    const request = query.fetchNextPage({ cancelRefetch: false });
    requestLock.current = request;
    void request.then(result => {
      if (result.error instanceof ApiError && result.error.status === 409 &&
          result.error.message === "Feed session expired.") {
        return client.resetQueries({ queryKey, exact: true });
      }
    }).finally(() => {
      if (requestLock.current === request) requestLock.current = null;
    });
  }, [client, queryKey, query.isFetching, query.hasNextPage, query.fetchNextPage]);
  const retry = useCallback(() => {
    if (items.length && query.hasNextPage) loadMore();
    else void query.refetch();
  }, [items.length, query.hasNextPage, loadMore, query.refetch]);
  const setItems = useCallback((update: (current: FeedWork[]) => FeedWork[]) => {
    client.setQueryData<InfiniteData<InfiniteFeedPage>>(queryKey, current => {
      if (!current) return current;
      const existing = [...new Map(current.pages.flatMap(page => page.items).map(item => [item.work_id, item])).values()];
      const updated = new Map(update(existing).map(item => [item.work_id, item]));
      return { ...current, pages: current.pages.map(page => ({ ...page,
        items: page.items.flatMap(item => { const next = updated.get(item.work_id); return next ? [next] : []; }),
      })) };
    });
  }, [client, queryKey]);
  return { items, setItems, searchReceipt: query.data?.pages[0]?.searchReceipt, loading: query.isPending, loadingMore: query.isFetchingNextPage,
    error: query.error, hasNextPage: query.hasNextPage, loadMore, retry, cacheKey: JSON.stringify(queryKey) };
}
