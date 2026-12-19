import { ApiError } from "../src/api/httpClient";
import { TransferInterrupted } from "../src/features/works/uploadTransport";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { VideoUploadProvider, useVideoUpload } from "../src/features/works/VideoUploadProvider";
import { getEligibleExhibitions } from "../src/features/exhibitions/exhibitionApi";
import { encodeVideo, VideoPreparationError } from "../src/features/works/backgroundVideoUpload";
import { getWork, publishUploadedWork, uploadWork, waitForPublication } from "../src/features/works/worksApi";

vi.mock("../src/features/auth/AuthContext", () => ({ useAuth: () => ({ session: { userId: "owner" } }) }));
vi.mock("../src/features/works/worksApi", () => ({
  getWork: vi.fn(), waitForPublication: vi.fn(), publishUploadedWork: vi.fn(), uploadWork: vi.fn(),
}));
vi.mock("../src/features/works/backgroundVideoUpload", async importOriginal => ({
  ...await importOriginal<typeof import("../src/features/works/backgroundVideoUpload")>(),
  encodeVideo: vi.fn(), sendLocalVideo: vi.fn(),
}));

vi.mock("../src/features/exhibitions/exhibitionApi", () => ({ getEligibleExhibitions: vi.fn() }));

afterEach(() => vi.clearAllMocks());
const clip = new File(["clip"], "source.mp4", { type: "video/mp4" });
const mov = new File(["mov"], "iphone.MOV");

function Form({ exhibitionId }: { exhibitionId?: string }) {
  const manager = useVideoUpload()!;
  const navigate = useNavigate();
  return <button onClick={() => {
    if (manager.start({ file: mov, poster: new Blob(["poster"]), duration: 10, width: 320,
      height: 180, title: "Clip", description: "", links: [], typeId: "video", exhibitionId })) navigate("/");
  }}>Publish clip</button>;
}

it("converts even a small untrimmed MOV and retries an uncertain publish without creating a second draft", async () => {
  let finishEncoding!: (value: File) => void;
  vi.mocked(encodeVideo).mockReturnValue(new Promise(resolve => { finishEncoding = resolve; }));
  vi.mocked(uploadWork).mockImplementationOnce(async input => {
    input.onProgress?.(57);
    input.onUploaded?.("already-staged");
    throw new Error("Connection lost after publish was sent.");
  });
  vi.mocked(publishUploadedWork).mockResolvedValueOnce("already-staged");
  const client = new QueryClient();
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const { unmount } = render(<MemoryRouter initialEntries={["/upload"]}><QueryClientProvider client={client}>
    <I18nProvider><VideoUploadProvider><Routes>
      <Route path="/upload" element={<Form/>}/>
      <Route path="/" element={<h1>Home gallery</h1>}/>
    </Routes></VideoUploadProvider></I18nProvider>
  </QueryClientProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Publish clip" }));
  expect(screen.getByRole("heading", { name: "Home gallery" })).toBeTruthy();
  expect(await screen.findByText("Trimming or compressing video…")).toBeTruthy();
  expect(encodeVideo).toHaveBeenCalledWith(expect.objectContaining({ file: mov }), expect.any(AbortSignal));
  expect(uploadWork).not.toHaveBeenCalled();
  await act(async () => finishEncoding(clip));
  expect((await screen.findByRole("alert")).textContent).toContain("Video publication failed");
  fireEvent.click(screen.getByRole("button", { name: /retry|try again/i }));
  expect(await screen.findByText("Artwork published successfully")).toBeTruthy();
  expect(screen.getByText("Your video is now live.")).toBeTruthy();
  await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ["artwork-feed"] }));
  expect(uploadWork).toHaveBeenCalledTimes(1);
  expect(uploadWork).toHaveBeenCalledWith(expect.objectContaining({ file: clip }));
  expect(encodeVideo).toHaveBeenCalledTimes(1);
  expect(getWork).not.toHaveBeenCalled();
  expect(publishUploadedWork).toHaveBeenCalledWith("already-staged", expect.any(AbortSignal), "video", expect.any(Function), expect.any(Function));
  unmount();
});

it("keeps the progress state during moderation and shows review instead of publishing a held video", async () => {
  vi.mocked(encodeVideo).mockResolvedValueOnce(clip);
  let complete!: () => void;
  vi.mocked(uploadWork).mockImplementationOnce(async input => {
    input.onUploaded?.("review-draft");
    await new Promise<void>(resolve => { complete = resolve; });
    input.onReview?.();
    return "review-draft";
  });
  const client = new QueryClient();
  const invalidate = vi.spyOn(client, "invalidateQueries");
  const { unmount } = render(<MemoryRouter><QueryClientProvider client={client}>
    <I18nProvider><VideoUploadProvider><Form /></VideoUploadProvider></I18nProvider>
  </QueryClientProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Publish clip" }));
  expect(await screen.findByText("Checking video content…")).toBeTruthy();
  expect(screen.queryByText("Your video is now live.")).toBeNull();
  await act(async () => complete());
  expect(await screen.findByRole("alertdialog", { name: "Your work is under review" })).toBeTruthy();
  expect(screen.queryByText("Checking video content…")).toBeNull();
  expect(invalidate).not.toHaveBeenCalled();
  unmount();
});

it.each([
  ["/en", "Choose or trim a video to 1–20 seconds."],
  ["/ar", "اختر فيديو أو قصّه لتصبح مدته بين ثانية واحدة و20 ثانية."],
])("shows the clip duration error before MOV codec advice in %s", async (path, message) => {
  vi.mocked(encodeVideo).mockRejectedValueOnce(new VideoPreparationError("works.invalidClipDuration"));
  const { unmount } = render(<MemoryRouter initialEntries={[path]}><QueryClientProvider client={new QueryClient()}>
    <I18nProvider><VideoUploadProvider><Form /></VideoUploadProvider></I18nProvider>
  </QueryClientProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Publish clip" }));
  expect((await screen.findByRole("alert")).textContent).toContain(message);
  expect(uploadWork).not.toHaveBeenCalled();
  unmount();
});

it("reports a device-incompatible MOV without uploading it", async () => {
  vi.mocked(encodeVideo).mockRejectedValueOnce(new Error("Codec unsupported"));
  const client = new QueryClient();
  const { unmount } = render(<MemoryRouter><QueryClientProvider client={client}>
    <I18nProvider><VideoUploadProvider><Form /></VideoUploadProvider></I18nProvider>
  </QueryClientProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Publish clip" }));
  expect((await screen.findByRole("alert")).textContent).toContain("H.264 MP4");
  expect(uploadWork).not.toHaveBeenCalled();
  unmount();
});

it("sends the exhibition with a new video and retries the same upload", async () => {
  vi.mocked(encodeVideo).mockResolvedValueOnce(clip);
  vi.mocked(getEligibleExhibitions).mockResolvedValueOnce({
    items: [{ exhibition_id: "event" } as Awaited<ReturnType<typeof getEligibleExhibitions>>["items"][number]],
    next_cursor: null,
  });
  vi.mocked(uploadWork).mockImplementationOnce(async input => {
    input.onUploaded?.("exhibition-draft");
    throw new Error("Connection lost");
  });
  vi.mocked(publishUploadedWork).mockResolvedValueOnce("exhibition-draft");
  const client = new QueryClient();
  const { unmount } = render(<MemoryRouter><QueryClientProvider client={client}>
    <I18nProvider><VideoUploadProvider><Form exhibitionId="event" /></VideoUploadProvider></I18nProvider>
  </QueryClientProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Publish clip" }));
  await screen.findByRole("alert");
  expect(uploadWork).toHaveBeenCalledWith(expect.objectContaining({ exhibitionId: "event", file: clip }));
  fireEvent.click(screen.getByRole("button", { name: /retry|try again/i }));
  expect(await screen.findByText("Your work was submitted and is pending review.")).toBeTruthy();
  expect(screen.queryByText("Your video is now live.")).toBeNull();
  expect(getEligibleExhibitions).toHaveBeenCalledTimes(1);
  expect(uploadWork).toHaveBeenCalledTimes(1);
  expect(getWork).not.toHaveBeenCalled();
  expect(publishUploadedWork).toHaveBeenCalledWith("exhibition-draft", expect.any(AbortSignal), "video", undefined, expect.any(Function));
  unmount();
});


it("keeps the encoded clip and upload key when retrying a partial transfer", async () => {
  vi.mocked(encodeVideo).mockResolvedValueOnce(clip);
  vi.mocked(uploadWork)
    .mockImplementationOnce(async input => {
      input.onVideoPrepared?.("recovered-draft");
      throw new Error("The cover transfer did not finish.");
    })
    .mockImplementationOnce(async input => {
      input.onVideoPrepared?.("recovered-draft");
      input.onUploaded?.("recovered-draft");
      return "recovered-draft";
    });
  const client = new QueryClient();
  const { unmount } = render(<MemoryRouter><QueryClientProvider client={client}>
    <I18nProvider><VideoUploadProvider><Form /></VideoUploadProvider></I18nProvider>
  </QueryClientProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Publish clip" }));
  await screen.findByRole("alert");
  fireEvent.click(screen.getByRole("button", { name: /retry|try again/i }));
  await screen.findByText("Your video is now live.");
  const [first, retry] = vi.mocked(uploadWork).mock.calls;
  expect(first[0].videoUploadKey).toBeTruthy();
  expect(retry[0].videoUploadKey).toBe(first[0].videoUploadKey);
  expect(retry[0].file).toBe(clip);
  expect(encodeVideo).toHaveBeenCalledTimes(1);
  expect(getWork).not.toHaveBeenCalled();
  unmount();
});

it("waits for connectivity then resumes once with the same file and key", async () => {
  let online = false;
  const connection = vi.spyOn(navigator, "onLine", "get").mockImplementation(() => online);
  vi.mocked(encodeVideo).mockResolvedValueOnce(clip);
  vi.mocked(uploadWork).mockRejectedValueOnce(new TransferInterrupted()).mockResolvedValueOnce("id");
  const { unmount } = render(<MemoryRouter><QueryClientProvider client={new QueryClient()}>
    <I18nProvider><VideoUploadProvider><Form /></VideoUploadProvider></I18nProvider>
  </QueryClientProvider></MemoryRouter>);
  try {
    fireEvent.click(screen.getByText("Publish clip"));
    await screen.findByText(/offline.*keep this tab open/i);
    expect(uploadWork).toHaveBeenCalledTimes(1);
    online = true;
    act(() => { window.dispatchEvent(new Event("online")); window.dispatchEvent(new Event("online")); });
    await screen.findByText("Your video is now live.");
    expect(encodeVideo).toHaveBeenCalledTimes(1);
    expect(uploadWork).toHaveBeenCalledTimes(2);
    const [[first], [second]] = vi.mocked(uploadWork).mock.calls;
    expect(second.videoUploadKey).toBe(first.videoUploadKey);
    expect(second.file).toBe(first.file);
    expect(first.signal?.aborted).toBe(true);
  } finally { connection.mockRestore(); unmount(); }
});

it("bounds automatic photo retries and restores draft text without retaining the file", async () => {
  vi.useFakeTimers();
  const request = vi.mocked(uploadWork);
  for (let i = 0; i < 3; i++) request.mockRejectedValueOnce(new TransferInterrupted());
  let manager!: NonNullable<ReturnType<typeof useVideoUpload>>;
  function Capture() { manager = useVideoUpload()!; return null; }
  const { unmount } = render(<MemoryRouter><QueryClientProvider client={new QueryClient()}>
    <I18nProvider><VideoUploadProvider><Capture /></VideoUploadProvider></I18nProvider>
  </QueryClientProvider></MemoryRouter>);
  try {
    const input = { file: new File(["1"], "a.jpg"), title: "Title", description: "Draft", typeId: "abc",
      links: [], exhibitionId: "show", resubmittedFromId: "prev" };
    act(() => { expect(manager.start(input)).toBe(true); expect(manager.start(input)).toBe(false); });
    for (const ms of [10, 1300, 4100, 10000]) await act(async () => { await vi.advanceTimersByTimeAsync(ms); });
    expect(request).toHaveBeenCalledTimes(3);
    expect(new Set(request.mock.calls.map(([arg]) => arg.photoUploadKey)).size).toBe(1);
    fireEvent.click(screen.getByText("Restore draft"));
    expect(manager.takePhotoDraft()).toBeUndefined();
    expect(manager.takePhotoDraft("show", "wrong")).toBeUndefined();
    const restored = manager.takePhotoDraft("show", "prev");
    expect(restored?.description).toBe("Draft");
    expect(restored).not.toHaveProperty("file");
    expect(manager.takePhotoDraft("show", "prev")).toBeUndefined();
  } finally { unmount(); vi.useRealTimers(); }
});

it("only checks status after an accepted upload loses its connection", async () => {
  vi.mocked(encodeVideo).mockResolvedValueOnce(clip);
  vi.mocked(uploadWork).mockImplementationOnce(async input => {
    input.onUploaded?.("accepted");
    input.onStage?.("queued");
    throw new ApiError(0, "");
  });
  vi.mocked(waitForPublication).mockResolvedValueOnce("published");
  const { unmount } = render(<MemoryRouter><QueryClientProvider client={new QueryClient()}>
    <I18nProvider><VideoUploadProvider><Form /></VideoUploadProvider></I18nProvider>
  </QueryClientProvider></MemoryRouter>);
  fireEvent.click(screen.getByText("Publish clip"));
  await screen.findByText(/Connection interrupted/);
  fireEvent(window, new Event("online"));
  await screen.findByText("Your video is now live.");
  expect(uploadWork).toHaveBeenCalledTimes(1);
  expect(publishUploadedWork).not.toHaveBeenCalled();
  expect(waitForPublication).toHaveBeenCalledWith("accepted", expect.any(AbortSignal), expect.any(Function));
  unmount();
});
