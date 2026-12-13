import { afterEach, expect, it, vi } from "vitest";
import { ImageConversionError, normalizeUploadImage } from "../src/lib/normalizeUploadImage";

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
