import React from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { EngagementTracker, PlayedRanges } from "../src/features/feed/engagement";
import { FeedbackProvider, useFeedFeedback, useHiddenWorks } from "../src/features/feed/FeedFeedback";

import { OpenedArtworkOwnerMenu } from "../src/features/works/OpenedArtworkOwnerActions";

vi.mock("../src/i18n/I18nProvider", () => ({ useI18n: () => ({ t: (k: string) => k }) }));
let notify: (entries: unknown[]) => void;
const send = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", send.mockReset().mockResolvedValue(new Response(null, { status: 204 })));
  vi.spyOn(document, "hasFocus").mockReturnValue(true);
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: typeof notify) { notify = callback; }
    observe() {}
    unobserve() {}
    disconnect() {}
  });
});
afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("counts unique played intervals, including overlaps but never skipped time", () => {
  const played = new PlayedRanges();
  played.add(0, 20);
  played.add(40, 50);
  played.add(0, 10);
  expect(played.milliseconds).toBe(30000);
  played.add(10, 45);
  expect(played.milliseconds).toBe(50000);
});

function show(target: Element, ratio: number) {
  notify([{ target, intersectionRatio: ratio, isIntersecting: ratio > 0 }]);
}

it("requires two continuous seconds, ignores self and flushes one batch", () => {
  vi.useFakeTimers();
  const tracker = new EngagementTracker("viewer");
  const stop = tracker.start();
  const card = document.createElement("a");
  const image = document.createElement("img");
  Object.defineProperty(image, "naturalWidth", { value: 200 });
  card.append(image);
  document.body.append(card);
  expect(tracker.card(card, "mine", "viewer")).toBeUndefined();
  const release = tracker.card(card, "other", "artist");
  show(card, 0.5);
  vi.advanceTimersByTime(1900);
  show(card, 0.49);
  vi.advanceTimersByTime(1000);
  window.dispatchEvent(new Event("pagehide"));
  expect(send).not.toHaveBeenCalled();
  show(card, 0.8);
  vi.advanceTimersByTime(2100);
  expect(send).not.toHaveBeenCalled();
  window.dispatchEvent(new Event("pagehide"));
  expect(send).toHaveBeenCalledTimes(1);
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({ viewer_id: "viewer",
    events: [{work_id: "other", kind: "seen", duration_ms: 0}] });
  release?.();
  stop();
});

it("only measures active photo time and discards a pending queue on sign out", () => {
  vi.useFakeTimers();
  const tracker = new EngagementTracker("viewer");
  const stop = tracker.start();
  const img = document.createElement("img");
  const release = tracker.detail(img, "test");
  show(img, 1);
  vi.advanceTimersByTime(2000);
  show(img, 0);
  vi.advanceTimersByTime(12000);
  show(img, 1);
  vi.advanceTimersByTime(3000);
  release();
  vi.advanceTimersByTime(13000);
  expect(JSON.parse(send.mock.calls[0][1].body).events[0].duration_ms).toBe(5000);
  const end = tracker.detail(img, "other");
  show(img, 1);
  vi.advanceTimersByTime(4000);
  end();
  stop();
  vi.advanceTimersByTime(30000);
  expect(send).toHaveBeenCalledTimes(1);
});

it("hides a work from the details menu after successful feedback and allows undo", async () => {
  function Details() {
    const hide = useFeedFeedback();
    const hidden = useHiddenWorks();
    return hidden.has("work") ? null : (
      <OpenedArtworkOwnerMenu t={key => key} onHide={hide ? () => hide("work") : undefined} />
    );
  }
  render(<FeedbackProvider viewer="me"><Details/></FeedbackProvider>);
  fireEvent.click(screen.getByRole("button", { name: "works.managePost" }));
  fireEvent.click(screen.getByRole("button", { name: "feed.notInterested" }));
  const undo = await screen.findByRole("button", { name: "feed.undoHide" });
  expect(screen.queryByRole("button", { name: "works.managePost" })).toBeNull();
  fireEvent.click(undo);
  await waitFor(() => expect(screen.getByRole("button", { name: "works.managePost" })).toBeTruthy());
  expect(send.mock.calls.map(([, req]) => JSON.parse(req.body).hidden)).toEqual([true,false]);
});

it("skips seeking, background playback, replays and buffering in the detailed player", () => {
  vi.useFakeTimers();
  const tracker = new EngagementTracker("viewer");
  const stop = tracker.start();
  const video = document.createElement("video");
  Object.defineProperties(video, { paused: { value: false }, readyState: { value: 4 } });
  const release = tracker.detail(video, "video");
  show(video, 1);
  const playTo = (time: number, ms: number) => {
    vi.advanceTimersByTime(ms);
    video.currentTime = time;
    video.dispatchEvent(new Event("timeupdate"));
  };
  playTo(4, 4000);
  video.dispatchEvent(new Event("seeking"));
  video.currentTime = 20;
  video.dispatchEvent(new Event("seeked"));
  playTo(23, 3000);
  show(video, 0);
  playTo(27, 4000);
  show(video, 1);
  video.dispatchEvent(new Event("waiting"));
  vi.advanceTimersByTime(1500);
  video.currentTime = 0;
  video.dispatchEvent(new Event("playing"));
  playTo(3, 3000);
  release();
  window.dispatchEvent(new Event("pagehide"));
  expect(JSON.parse(send.mock.calls[0][1].body).events).toEqual([
    { work_id: "video", kind: "video", duration_ms: 7000 },
  ]);
  stop();
});
