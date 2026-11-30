import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { ApiError } from "../src/api/httpClient";
import { useInfiniteFeed } from "../src/features/feed/useInfiniteFeed";
import { getFeed, type FeedWork } from "../src/features/works/worksApi";

vi.mock("../src/features/works/worksApi", () => ({
  getFeed: vi.fn(),
  searchWorks: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

it("starts a fresh Home feed when the personalized cursor expires", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: 0 } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const oldWork = { work_id: "old" } as FeedWork;
  const freshWork = { work_id: "fresh" } as FeedWork;
  const fetchFeed = vi.mocked(getFeed);
  fetchFeed
    .mockResolvedValueOnce({ items: [oldWork], nextCursor: "personal.old.20", hasNextPage: true })
    .mockRejectedValueOnce(new ApiError(409, "Feed session expired."))
    .mockResolvedValueOnce({ items: [freshWork], nextCursor: null, hasNextPage: false });

  const { result } = renderHook(() => useInfiniteFeed({ viewer: "artist" }), { wrapper });
  await waitFor(() => expect(result.current.items).toEqual([oldWork]));
  act(() => result.current.loadMore());
  await waitFor(() => expect(result.current.items).toEqual([freshWork]));
  expect(fetchFeed.mock.calls.map(call => call[1])).toEqual([undefined, "personal.old.20", undefined]);
  expect(result.current.hasNextPage).toBe(false);
});
