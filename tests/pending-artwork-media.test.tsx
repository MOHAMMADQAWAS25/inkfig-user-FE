import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ApiError, requestJson } from "../src/api/httpClient";
import { ArtworkThumbnail } from "../src/features/works/ArtworkThumbnail";
import { OpenedArtworkMedia } from "../src/features/works/OpenedArtworkMedia";
import type { FeedWork } from "../src/features/works/worksApi";

vi.mock("../src/api/httpClient", async original => ({
  ...await original<typeof import("../src/api/httpClient")>(), requestJson: vi.fn(),
}));
const ref = { workId: "art", exhibitionId: "ex" };
const work = { work_id: "art", title: "Clip", image_url: "data:,", mime_type: "video/mp4", mediaRef: ref } as FeedWork;
const ready = { ...work, image_url: "/marked.webp", video_url: "/marked.mp4" };
const opened = <OpenedArtworkMedia work={work} t={key => key}/>;
const thumbnail = <ArtworkThumbnail src="data:," title="Thumb" failureLabel="Unavailable" mediaRef={ref}/>;
const advance = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms); });

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IntersectionObserver", undefined);
  vi.mocked(requestJson).mockReset();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("shares pending requests for one exhibition and replaces only that card and popup", async () => {
  vi.mocked(requestJson).mockResolvedValueOnce({ data: work, status: 200 })
    .mockResolvedValueOnce({ data: ready, status: 200 });
  const { container } = render(<>{opened}{thumbnail}</>);
  expect(screen.getByRole("status").textContent).toBe("artwork.exhibitionMediaPreparing");
  expect(container.querySelector('[src="data:,"]')).toBeNull();
  await advance(3000);
  expect(requestJson).toHaveBeenCalledOnce();
  expect(vi.mocked(requestJson).mock.calls[0][2]).toBe("/works/art?exhibition_id=ex");
  await advance(6000);
  expect(container.querySelector('video[src="/marked.mp4"]')).toBeTruthy();
  expect(screen.getByAltText("Thumb").getAttribute("src")).toBe("/marked.webp");
  await advance(120000);
  expect(requestJson).toHaveBeenCalledTimes(2);
});

it("ignores ready and private media, and suspends offscreen and hidden cards", async () => {
  let visible!: (on: boolean) => void;
  vi.stubGlobal("IntersectionObserver", class {
    constructor(cb: (entries: {isIntersecting: boolean}[]) => void) {
      visible = on => cb([{isIntersecting: on}]);
    }
    observe() {}
    disconnect() {}
  });
  vi.mocked(requestJson).mockResolvedValue({data:work,status:200});
  const hidden = vi.spyOn(document,"hidden","get").mockReturnValue(true);
  render(<>{thumbnail}
    <ArtworkThumbnail src="/ready.webp" title="Ready" failureLabel="Unavailable" mediaRef={ref}/>
    <ArtworkThumbnail src="data:," title="Private" failureLabel="Unavailable"
      mediaRef={{...ref, submissionId:"private", scope:"mine"}}/>
  </>);
  visible(true);
  await advance(3000);
  hidden.mockReturnValue(false);
  visible(false);
  await advance(20000);
  expect(requestJson).not.toHaveBeenCalled();
  visible(true);
  await advance(3000);
  expect(requestJson).toHaveBeenCalledOnce();
  visible(false);
  await advance(30000);
  expect(requestJson).toHaveBeenCalledOnce();
});

it("stops when access is revoked and limits retries when a job stays pending", async () => {
  vi.mocked(requestJson).mockRejectedValueOnce(new ApiError(403, "Forbidden"));
  const first = render(opened);
  await advance(120000);
  expect(requestJson).toHaveBeenCalledOnce();
  expect(screen.getByRole("status").textContent).toBe("artwork.exhibitionMediaDelayed");
  first.unmount();
  vi.mocked(requestJson).mockResolvedValue({data:work,status:200});
  render(opened);
  await advance(600000);
  expect(requestJson).toHaveBeenCalledTimes(15);
  expect(screen.getByRole("status").textContent).toBe("artwork.exhibitionMediaDelayed");
});

it("cancels an outstanding check on close", async () => {
  vi.mocked(requestJson).mockReturnValueOnce(new Promise(() => {}));
  const { unmount } = render(opened);
  await advance(3000);
  const signal = vi.mocked(requestJson).mock.calls[0][3]?.signal;
  expect(signal?.aborted).toBe(false);
  unmount();
  expect(signal?.aborted).toBe(true);
});
