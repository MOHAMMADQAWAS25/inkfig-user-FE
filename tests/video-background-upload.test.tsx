import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { VideoUploadProvider, useVideoUpload } from "../src/features/works/VideoUploadProvider";
import { encodeVideo } from "../src/features/works/backgroundVideoUpload";
import { getWork, publishUploadedWork, uploadWork } from "../src/features/works/worksApi";

vi.mock("../src/features/auth/AuthContext", () => ({ useAuth: () => ({ session: { userId: "owner" } }) }));
vi.mock("../src/features/works/worksApi", () => ({
  getWork: vi.fn(), publishUploadedWork: vi.fn(), uploadWork: vi.fn(),
}));
vi.mock("../src/features/works/backgroundVideoUpload", () => ({
  needsVideoEncoding: () => true, encodeVideo: vi.fn(), sendLocalVideo: vi.fn(),
}));

afterEach(() => vi.clearAllMocks());
const clip = new File(["clip"], "source.mp4", { type: "video/mp4" });

function Form() {
  const manager = useVideoUpload()!;
  const navigate = useNavigate();
  return <button onClick={() => {
    if (manager.start({ file: clip, poster: new Blob(["poster"]), duration: 10, width: 320,
      height: 180, title: "Clip", description: "", links: [], typeId: "video" })) navigate("/");
  }}>Publish clip</button>;
}

it("survives leaving the form and retries an uncertain publish without creating a second draft", async () => {
  let finishEncoding!: (value: File) => void;
  vi.mocked(encodeVideo).mockReturnValue(new Promise(resolve => { finishEncoding = resolve; }));
  vi.mocked(uploadWork).mockImplementationOnce(async input => {
    input.onProgress?.(57);
    input.onUploaded?.("already-staged");
    throw new Error("Connection lost after publish was sent.");
  });
  vi.mocked(getWork).mockResolvedValue({ work_id: "already-staged", video_url: "/video.mp4" } as Awaited<ReturnType<typeof getWork>>);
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
  await act(async () => finishEncoding(clip));
  expect((await screen.findByRole("alert")).textContent).toContain("Video publication failed");
  fireEvent.click(screen.getByRole("button", { name: /retry|try again/i }));
  expect(await screen.findByText("Artwork published successfully")).toBeTruthy();
  expect(screen.getByText("Your video is now live.")).toBeTruthy();
  await waitFor(() => expect(invalidate).toHaveBeenCalledWith({ queryKey: ["artwork-feed"] }));
  expect(uploadWork).toHaveBeenCalledTimes(1);
  expect(encodeVideo).toHaveBeenCalledTimes(1);
  expect(getWork).toHaveBeenCalledWith("already-staged", expect.any(AbortSignal));
  expect(publishUploadedWork).not.toHaveBeenCalled();
  unmount();
});
