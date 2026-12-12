import { act, render, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, it, vi } from "vitest";
import { ArtworkVisibilityRefresh } from "../src/features/exhibitions/ArtworkVisibilityRefresh";
import { exhibitionScheduleChanged, getNextExhibitionStart } from "../src/features/exhibitions/exhibitionApi";

vi.mock("../src/features/exhibitions/exhibitionApi", () => ({
  exhibitionScheduleChanged: "inkfig:exhibition-schedule-changed",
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

it("ignores tab switches before the start and refreshes feed caches once if the start passed while hidden", async () => {
  vi.useFakeTimers();
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.mocked(getNextExhibitionStart).mockClear();
  const client = new QueryClient();
  const feed = ["artwork-feed", "guest"];
  const gallery = ["exhibition-public-works", "guest", "show"];
  const refresh = vi.fn();
  const showTab = (visible: boolean) => {
    hidden.mockReturnValue(!visible);
    document.dispatchEvent(new Event("visibilitychange"));
  };
  client.setQueryData(feed, []);
  client.setQueryData(gallery, []);
  client.setQueryData(["next-exhibition-start"], new Date(Date.now() + 2000).toISOString());
  window.addEventListener("inkfig:artwork-visibility-changed", refresh);
  const view = render(<QueryClientProvider client={client}><ArtworkVisibilityRefresh /></QueryClientProvider>);
  try {
    showTab(false);
    showTab(true);
    await act(async () => { await vi.advanceTimersByTimeAsync(400); });
    expect(getNextExhibitionStart).not.toHaveBeenCalled();
    expect(refresh).not.toHaveBeenCalled();

    showTab(false);
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(refresh).not.toHaveBeenCalled();
    await act(async () => { showTab(true); showTab(true); });
    expect(getNextExhibitionStart).toHaveBeenCalledOnce();
    expect(refresh).toHaveBeenCalledOnce();
    expect(client.getQueryState(feed)?.isInvalidated).toBe(true);
    expect(client.getQueryState(gallery)?.isInvalidated).toBe(false);
  } finally {
    view.unmount();
    client.clear();
    window.removeEventListener("inkfig:artwork-visibility-changed", refresh);
    hidden.mockRestore();
    vi.useRealTimers();
  }
});

it("checks the next start after an explicit schedule edit", async () => {
  const client = new QueryClient();
  const feed = ["artwork-feed", "guest"];
  client.setQueryData(feed, []);
  client.setQueryData(["next-exhibition-start"], null);
  vi.mocked(getNextExhibitionStart).mockClear();
  const view = render(<QueryClientProvider client={client}><ArtworkVisibilityRefresh /></QueryClientProvider>);
  try {
    act(() => window.dispatchEvent(new Event(exhibitionScheduleChanged)));
    await waitFor(() => expect(getNextExhibitionStart).toHaveBeenCalledOnce());
    expect(client.getQueryState(feed)?.isInvalidated).toBe(false);
  } finally {
    view.unmount();
    client.clear();
  }
});
