import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useRelatedArtworks } from "../src/features/works/useRelatedArtworks";
import { profileArtworkSource } from "../src/features/works/artworkNavigation";

const requests = vi.hoisted(() => ({
  posts: vi.fn(), likes: vi.fn(), saved: vi.fn(), similar: vi.fn(),
}));
vi.mock("../src/features/works/worksApi", () => ({
  getUserWorks: requests.posts, getLikedWorks: requests.likes, getSavedWorks: requests.saved,
}));
vi.mock("../src/features/works/relatedArtworksApi", () => ({ getRelatedArtworks: requests.similar }));

afterEach(() => { cleanup(); vi.resetAllMocks(); });

it.each([
  ["posts", "viewer", "posts"],
  ["posts", "other", "posts"],
  ["likes", "viewer", "likes"],
  ["saved", "viewer", "saved"],
  [undefined, undefined, "similar"],
] as const)("uses the %s collection for profile %s", async (section, userId, endpoint) => {
  const page = { items: ["open", "suggested"].map(work_id => ({ work_id, liked_by_me: true, saved_by_me: true })), next_cursor: "next" };
  requests[endpoint].mockResolvedValueOnce(page).mockResolvedValueOnce({ items: [], next_cursor: null });
  const client = new QueryClient();
  const source = section && userId ? { section, userId } : undefined;
  const { result } = renderHook(() => useRelatedArtworks("open", "viewer", true, source), {
    wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });
  await waitFor(() => expect(result.current.items.map(work => work.work_id)).toEqual(["suggested"]));
  await result.current.fetchNextPage();
  const expected = endpoint === "posts" ? [userId, "next"] : endpoint === "similar" ? ["open", "next", expect.anything()] : ["next"];
  expect(requests[endpoint]).toHaveBeenLastCalledWith(...expected);
  for (const key of Object.keys(requests) as (keyof typeof requests)[]) {
    if (key !== endpoint) expect(requests[key]).not.toHaveBeenCalled();
  }
});

it("rejects a private collection from a different viewer's navigation state", () => {
  expect(profileArtworkSource({ profileArtworkSource: { section: "saved", userId: "other" } }, "viewer")).toBeUndefined();
});
