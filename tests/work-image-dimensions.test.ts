import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { validateWorkImageDimensions, WorkImageDimensionsError } from "../src/features/works/workImageDimensions";
import { publishUploadedWork, uploadWork, waitForPublication } from "../src/features/works/worksApi";
import { ApiError, requestJson } from "../src/api/httpClient";

vi.mock("../src/api/httpClient", async importOriginal => ({ ...await importOriginal<typeof import("../src/api/httpClient")>(), mainApiBaseUrl: "/api", requestJson: vi.fn() }));
let current: HTMLImageElement;
beforeEach(() => {
  vi.stubGlobal("Image", class {
    naturalWidth = 200; naturalHeight = 300;
    onload: (() => void) | null = null; onerror: (() => void) | null = null;
    src = "";
    removeAttribute() { this.src = ""; }
    constructor() { current = this as unknown as HTMLImageElement; }
  });
  Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:dimensions") });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
  vi.clearAllMocks();
});
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
it.each(["published", "pending_review"])("polls after a single publish until %s", async status => {
  vi.useFakeTimers();
  const onReview = vi.fn();
  vi.mocked(requestJson)
    .mockResolvedValueOnce({status:202, data:{status:"queued"}})
    .mockResolvedValueOnce({status:200, data:{status:"processing"}})
    .mockResolvedValueOnce({status:200, data:{status}});
  const onStage = vi.fn();
  const result = publishUploadedWork("work", undefined, "video", onReview, onStage);
  await vi.advanceTimersByTimeAsync(3999);
  expect(requestJson).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(1);
  expect(await result).toBe("work");
  expect(vi.mocked(requestJson).mock.calls.map(call => call.slice(1,3))).toEqual([
    ["POST", "/works/work/publish?background=true"],
    ["GET", "/works/work/publication"], ["GET", "/works/work/publication"],
  ]);
  expect(onStage.mock.calls).toEqual([["queued"], ["processing"]]);
  expect(onReview).toHaveBeenCalledTimes(status === "pending_review" ? 1 : 0);
  expect(vi.getTimerCount()).toBe(0);
});

it("checks every 2, 5 and 10 seconds as publication crosses 30 and 60 seconds", async () => {
  vi.useFakeTimers();
  const start = Date.now();
  const checks: number[] = [];
  vi.mocked(requestJson).mockImplementation(async () => {
    const elapsed = (Date.now() - start) / 1000;
    checks.push(elapsed);
    return { status: 200, data: { status: elapsed >= 80 ? "published" : "processing" } };
  });
  const result = waitForPublication("photo");
  await vi.advanceTimersByTimeAsync(90_000);
  await expect(result).resolves.toBe("published");
  expect(checks).toEqual([2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30,
    35, 40, 45, 50, 55, 60, 70, 80]);
  vi.mocked(requestJson).mockReset();
});

it("stops checking when the status request fails", async () => {
  vi.useFakeTimers();
  const error = new ApiError(422, "Publication failed");
  vi.mocked(requestJson).mockRejectedValueOnce(error);
  const failed = expect(waitForPublication("photo")).rejects.toBe(error);
  await vi.advanceTimersByTimeAsync(30_000);
  await failed;
  expect(requestJson).toHaveBeenCalledTimes(1);
});

it("cancels the next status check when the upload is aborted", async () => {
  vi.useFakeTimers();
  const controller = new AbortController();
  vi.mocked(requestJson).mockResolvedValueOnce({ status: 200, data: { status: "queued" } });
  const aborted = expect(waitForPublication("photo", controller.signal)).rejects.toMatchObject({ name: "AbortError" });
  await vi.advanceTimersByTimeAsync(2_000);
  controller.abort();
  await aborted;
  await vi.advanceTimersByTimeAsync(30_000);
  expect(requestJson).toHaveBeenCalledTimes(1);
});

const file = () => new File(["image"], "work.png", { type: "image/png" });

it.each([[200,300], [201,301], [500,300]])("accepts %i × %i including the exact minimum", async (width,height) => {
  const result = validateWorkImageDimensions(file());
  Object.assign(current, { naturalWidth: width, naturalHeight: height }); current.onload?.(new Event("load"));
  await expect(result).resolves.toBeUndefined();
  expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:dimensions");
});

it.each([[199,300], [200,299], [300,200], [1000,299]])("rejects %i × %i without silently swapping dimensions", async (width,height) => {
  const result = validateWorkImageDimensions(file());
  Object.assign(current, { naturalWidth: width, naturalHeight: height }); current.onload?.(new Event("load"));
  await expect(result).rejects.toMatchObject({ issue: "too-small" });
  expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
});

it("rejects an unreadable image and releases its URL", async () => {
  const result = validateWorkImageDimensions(file()); current.onerror?.(new Event("error"));
  await expect(result).rejects.toBeInstanceOf(WorkImageDimensionsError);
  expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
});

it("times out instead of leaving upload busy indefinitely", async () => {
  vi.useFakeTimers(); const result = validateWorkImageDimensions(file());
  const rejected = expect(result).rejects.toMatchObject({ issue: "invalid" });
  await vi.advanceTimersByTimeAsync(15_000); await rejected;
  expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
});

it("rejects undersized images before creating any backend draft", async () => {
  const result = uploadWork({ typeId:"type", title:"Test", description:"", links:[], file:file() });
  Object.assign(current, { naturalWidth:199 }); current.onload?.(new Event("load"));
  await expect(result).rejects.toMatchObject({ issue:"too-small" });
  expect(requestJson).not.toHaveBeenCalled();
});

it("PUTs video and poster bytes to R2 before publishing", async () => {
  const video = new File(["clip"], "clip.mp4", { type: "video/mp4" });
  const poster = new Blob(["poster"], { type: "image/jpeg" });
  const send = vi.fn().mockResolvedValue({ ok: true });
  vi.stubGlobal("fetch", send);
  vi.mocked(requestJson)
    .mockResolvedValueOnce({ status: 201, data: {
      work_id: "clip", upload_url: "https://r2.test/clip", poster_upload_url: "https://r2.test/poster",
      upload_format: "raw",
    } })
    .mockResolvedValueOnce({ status: 204, data: null });

  await expect(uploadWork({ typeId:"type", title:"Clip", description:"", links:[], file:video, poster }))
    .resolves.toBe("clip");
  expect(send).toHaveBeenCalledWith("https://r2.test/clip", { method:"PUT", headers:{"Content-Type":"video/mp4"}, body:video });
  expect(send).toHaveBeenCalledWith("https://r2.test/poster", { method:"PUT", headers:{"Content-Type":"image/jpeg"}, body:poster });
  expect(requestJson).toHaveBeenLastCalledWith("/api", "POST", "/works/clip/publish?background=true");
});


it("aborts an image decode and releases its URL and handlers before sending any API request", async () => {
  vi.useFakeTimers();
  const controller = new AbortController();
  const result = uploadWork({typeId:"type", title:"Test", description:"", links:[], file:file(), signal:controller.signal});
  expect(current.src).toBe("blob:dimensions");
  controller.abort();
  await expect(result).rejects.toMatchObject({name:"AbortError"});
  expect(current.src).toBe("");
  expect(current.onload).toBeNull();
  expect(current.onerror).toBeNull();
  expect(URL.revokeObjectURL).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(0);
  expect(requestJson).not.toHaveBeenCalled();
});

it.each(["uploaded", "published"] as const)("recovers a photo already %s without a second PUT", async state => {
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  vi.mocked(requestJson).mockResolvedValueOnce({status:201, data:{work_id:"same", photo_state:state}});
  if (state === "uploaded") vi.mocked(requestJson).mockResolvedValueOnce({status:204, data:null});
  const onPhotoPrepared = vi.fn();
  const result = uploadWork({typeId:"type", title:"Test", description:"", links:[], file:file(), photoUploadKey:"stable", onPhotoPrepared});
  current.onload?.(new Event("load"));
  await expect(result).resolves.toBe("same");
  expect(onPhotoPrepared).toHaveBeenCalledExactlyOnceWith("same");
  expect(send).not.toHaveBeenCalled();
  expect(requestJson).toHaveBeenCalledTimes(state === "uploaded" ? 2 : 1);
});


it("waits for overlapping photo publication, then retries only the publish call", async () => {
  vi.useFakeTimers();
  vi.mocked(requestJson)
    .mockRejectedValueOnce(new ApiError(409, "Photo publication is in progress."))
    .mockResolvedValueOnce({status:204, data:null});
  const result = publishUploadedWork("photo", undefined, true);
  await vi.advanceTimersByTimeAsync(1000);
  await expect(result).resolves.toBe("photo");
  expect(requestJson).toHaveBeenCalledTimes(2);
  expect(vi.mocked(requestJson).mock.calls.every(([, method, path]) =>
    method === "POST" && path === "/works/photo/publish?background=true")).toBe(true);
});

it("cancels a pending publication check without another request", async () => {
  vi.useFakeTimers();
  const controller = new AbortController();
  vi.mocked(requestJson).mockRejectedValueOnce(new ApiError(409, "Photo publication is in progress."));
  const result = publishUploadedWork("photo", controller.signal, true);
  const aborted = expect(result).rejects.toMatchObject({name:"AbortError"});
  await vi.advanceTimersByTimeAsync(1);
  controller.abort();
  await aborted;
  expect(requestJson).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(0);
});


it("reuses a validated photo after a lost preparation response", async () => {
  vi.mocked(requestJson)
    .mockRejectedValueOnce(new ApiError(0, ""))
    .mockResolvedValueOnce({status:201, data:{work_id:"same", photo_state:"published"}});
  const input = {typeId:"type", title:"Test", description:"", links:[], file:file(), photoUploadKey:"stable"};
  const original = uploadWork(input);
  current.onload?.(new Event("load"));
  await expect(original).rejects.toMatchObject({status:0});
  await expect(uploadWork(input)).resolves.toBe("same");
  expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
  expect(requestJson).toHaveBeenCalledTimes(2);
});


it("reconciles the same video draft without retransferring the stored clip", async () => {
  const clip = new File(["clip"], "clip.mp4", { type: "video/mp4" });
  const poster = new Blob(["poster"], { type: "image/jpeg" });
  const send = vi.fn().mockResolvedValue({ ok: true });
  vi.stubGlobal("fetch", send);
  vi.mocked(requestJson)
    .mockResolvedValueOnce({status:201,data:{work_id:"same", upload_url:"",
      poster_upload_url:"https://r2.test/missing-cover",upload_format:"raw"}})
    .mockResolvedValueOnce({status:204,data:null});
  const onVideoPrepared = vi.fn();
  await expect(uploadWork({typeId:"type",title:"Video",description:"",links:[],file:clip,poster,
    videoUploadKey:"stable",onVideoPrepared})).resolves.toBe("same");
  expect(onVideoPrepared).toHaveBeenCalledExactlyOnceWith("same");
  expect(send).toHaveBeenCalledExactlyOnceWith("https://r2.test/missing-cover",{
    method:"PUT",headers:{"Content-Type":"image/jpeg"},body:poster,
  });
  expect(requestJson).toHaveBeenCalledTimes(2);
});
