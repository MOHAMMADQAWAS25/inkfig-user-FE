import { afterEach, expect, it, vi } from "vitest";
import { ImageConversionError, isConvertibleImage, normalizeUploadImage } from "../src/lib/normalizeUploadImage";

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

function mockDecoder(alpha: number) {
  vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:fixture");
  const revoke = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  vi.stubGlobal("Image", class { naturalWidth = 1000; naturalHeight = 2500; async decode() {} });
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage: vi.fn(),
    getImageData: () => ({ data: Uint8ClampedArray.of(32, 32, 32, alpha) }),
  } as unknown as CanvasRenderingContext2D);
  const encode = vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
    this: HTMLCanvasElement, callback, mime,
  ) {
    callback(new Blob([String(this.height)], { type: mime }));
  });
  return { encode, revoke };
}

it("leaves a natively supported upload untouched", async () => {
  const source = new File(["original"], "work.gif", { type: "image/gif" });
  await expect(normalizeUploadImage(source, ["image/gif"], 100)).resolves.toBe(source);
});

function withoutHeifCodec() {
  mockDecoder(255);
  vi.stubGlobal("Image", class { async decode() { throw new Error("Unsupported"); } });
  const bitmap = { width: 1459, height: 1945, close: vi.fn() };
  const terminate = vi.fn();
  const send = vi.fn();
  vi.stubGlobal("Worker", class {
    terminate = terminate;
    onmessage!: (event: { data: typeof bitmap | null }) => void;
    postMessage(file: File) {
      send(file);
      if (file.name !== "slow.heic") this.onmessage({ data: file.name === "bad.heic" ? null : bitmap });
    }
  });
  return { bitmap, terminate, send };
}

it.each([["photo.HEIC", ""], ["camera.heif", "application/octet-stream"], ["photo", "image/heic"]])(
  "decodes %s in a disposable worker when native decoding fails", async (name, type) => {
    const { bitmap, terminate, send } = withoutHeifCodec();
    const file = new File(["sample"], name, { type });
    const result = await normalizeUploadImage(file, ["image/jpeg", "image/png"], 100);
    expect(result.type).toBe("image/jpeg");
    expect(result.name).toMatch(/\.jpg$/);
    expect(send).toHaveBeenCalledWith(file);
    expect(bitmap.close).toHaveBeenCalledOnce();
    expect(terminate).toHaveBeenCalledOnce();
  },
);

it("prefers native HEIC support and never passes SVG to the worker", async () => {
  mockDecoder(255);
  const worker = vi.fn();
  vi.stubGlobal("Worker", worker);
  const file = new File(["sample"], "a.heic", { type: "image/heic" });
  expect((await normalizeUploadImage(file, ["image/jpeg"], 100)).type).toBe("image/jpeg");
  expect(isConvertibleImage(new File(["sample"], "x.heic", { type: "image/svg+xml" }))).toBe(false);
  expect(worker).not.toHaveBeenCalled();
});

it("rejects corrupt HEIC and cancels an in-progress decode when replaced", async () => {
  const { terminate, send } = withoutHeifCodec();
  const convert = (name: string, signal?: AbortSignal) =>
    normalizeUploadImage(new File(["sample"], name), ["image/jpeg"], 100, undefined, undefined, signal);
  await expect(convert("bad.heic")).rejects.toBeInstanceOf(ImageConversionError);
  const controller = new AbortController();
  const pending = convert("slow.heic", controller.signal);
  await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2));
  controller.abort();
  await expect(pending).rejects.toBeInstanceOf(ImageConversionError);
  expect(terminate).toHaveBeenCalledTimes(2);
});

it.each([["image/jpeg", 255], ["image/png", 100]] as const)("chooses %s based on transparency", async (mime, alpha) => {
  const { revoke } = mockDecoder(alpha);
  const source = new File(["source"], "work.avif", { type: "image/avif" });
  const result = await normalizeUploadImage(source, ["image/jpeg", "image/png"], 100);
  expect(result.type).toBe(mime);
  expect(revoke).toHaveBeenCalledWith("blob:fixture");
});

it("converts a JPEG watermark to PNG and caps its longest side", async () => {
  const { encode } = mockDecoder(255);
  const logo = new File(["jpeg"], "IMG_7747.jpeg", { type: "image/jpeg" });
  const result = await normalizeUploadImage(logo, ["image/png", "image/webp"], 100, 2048);
  expect(result.name).toBe("IMG_7747.png");
  expect(encode.mock.contexts[0]).toMatchObject({ width: 819, height: 2048 });
  await expect(normalizeUploadImage(logo, ["image/png"], 1)).rejects.toBeInstanceOf(ImageConversionError);
});

it("uses WebP if a lossless logo exceeds the upload limit and WebP is allowed", async () => {
  const { encode } = mockDecoder(255);
  encode.mockImplementation((callback, type) => callback(new Blob([type === "image/png" ? "too large" : "ok"], { type })));
  const source = new File(["logo"], "logo.heif", { type: "image/heif" });
  const file = await normalizeUploadImage(source, ["image/png", "image/webp"], 3, 2048);
  expect(file.name).toBe("logo.webp");
  expect(file.type).toBe("image/webp");
});
