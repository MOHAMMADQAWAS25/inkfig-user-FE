import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { VideoCardPreview } from "../src/features/works/VideoCardPreview";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it("waits for sustained mouse hover and resets a running preview on exit", () => {
  vi.useFakeTimers();
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const { container, unmount } = render(<button><VideoCardPreview url="/clip.mp4" /></button>);
  const thumbnail = container.querySelector("button")!;
  const pointer = (type: string, pointerType: string) =>
    fireEvent(thumbnail, Object.assign(new Event(type), { pointerType }));
  const tick = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  pointer("pointerenter", "touch");
  tick(500);
  expect(thumbnail.querySelector("video")).toBeNull();
  pointer("pointerenter", "mouse");
  tick(499);
  expect(thumbnail.querySelector("video")).toBeNull();
  pointer("pointerleave", "mouse");
  tick(500);
  expect(thumbnail.querySelector("video")).toBeNull();

  pointer("pointerenter", "mouse");
  tick(500);
  const video = thumbnail.querySelector("video")!;
  expect(video.muted).toBe(true);
  expect(video.dataset.playing).toBe("false");
  Object.defineProperty(video, "duration", { value: 20 });
  video.currentTime = 3;
  fireEvent.playing(video);
  expect(video.dataset.playing).toBe("true");
  expect(thumbnail.querySelector(".work-video-duration")?.textContent).toBe("00:17");
  pointer("pointerleave", "mouse");
  expect(thumbnail.querySelector("video")).toBeNull();
  expect(video.pause).toHaveBeenCalled();
  expect(video.load).toHaveBeenCalled();
  expect(video.hasAttribute("src")).toBe(false);
  expect(thumbnail.querySelector(".work-video-duration")?.getAttribute("data-counting")).toBe("false");
  unmount();
});
