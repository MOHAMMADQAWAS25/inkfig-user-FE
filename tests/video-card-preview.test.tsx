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
  const { container, unmount } = render(<button><VideoCardPreview url="/clip.mp4" durationMs={20000} /></button>);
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
  expect(thumbnail.querySelector(".work-video-duration")?.textContent).toBe("00:20");
  expect(video.pause).toHaveBeenCalled();
  expect(video.load).toHaveBeenCalled();
  expect(video.hasAttribute("src")).toBe(false);
  expect(thumbnail.querySelector(".work-video-duration")?.getAttribute("data-counting")).toBe("false");
  unmount();
});

it("renders stored duration without creating even a detached video before hover", () => {
  const create = vi.spyOn(document, "createElement");
  const { container, rerender } = render(<button><VideoCardPreview url="/clip.mp4" durationMs={12001}/></button>);
  expect(container.querySelector(".work-video-duration")?.textContent).toBe("00:13");
  for (const durationMs of [undefined, null, NaN, Infinity, -1, 0]) {
    rerender(<button><VideoCardPreview url="/clip.mp4" durationMs={durationMs}/></button>);
    expect(container.querySelector(".work-video-duration")).toBeNull();
  }
  expect(create.mock.calls.filter(([tag]) => tag === "video")).toHaveLength(0);
});
