import { render, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";
import { ArtworkVisibilityRefresh } from "../src/features/exhibitions/ArtworkVisibilityRefresh";

vi.mock("../src/features/exhibitions/exhibitionApi", () => ({
  getNextExhibitionStart: vi.fn().mockResolvedValue(null),
}));

it("invalidates artwork caches and removes profile snapshots on exhibition changes", async () => {
  const client = new QueryClient();
  const feed = ["artwork-feed", "guest"];
  const profile = ["profile-gallery", "artist", "artist"];
  const other = ["work-types"];
  client.setQueryData(feed, []);
  client.setQueryData(profile, { posts: [] });
  client.setQueryData(other, []);
  const refresh = vi.fn();
  window.addEventListener("inkfig:artwork-visibility-changed", refresh);
  const view = render(<QueryClientProvider client={client}><ArtworkVisibilityRefresh /></QueryClientProvider>);
  try {
    window.dispatchEvent(new CustomEvent("inkfig:exhibitions-changed", { detail: { exhibition_id: "show" } }));
    await new Promise(resolve => setTimeout(resolve, 250));
    expect(refresh).not.toHaveBeenCalled();
    expect(client.getQueryState(feed)?.isInvalidated).toBe(false);
    window.dispatchEvent(new Event("inkfig:exhibition-artwork-changed"));
    await waitFor(() => expect(refresh).toHaveBeenCalledOnce());
    expect(client.getQueryState(feed)?.isInvalidated).toBe(true);
    expect(client.getQueryData(profile)).toBeUndefined();
    expect(client.getQueryState(other)?.isInvalidated).toBe(false);
  } finally {
    view.unmount();
    window.removeEventListener("inkfig:artwork-visibility-changed", refresh);
    client.clear();
  }
});
