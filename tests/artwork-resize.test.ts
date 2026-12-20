import { afterEach, expect, it, vi } from "vitest";
import { fitArtwork, imageHeader, MAX_ARTWORK_PIXELS } from "../src/features/works/artworkSize";
import { prepareArtwork } from "../src/features/works/prepareArtwork";

afterEach(() => vi.unstubAllGlobals());

function png(width: number, height: number) {
  const header = new DataView(new ArrayBuffer(33));
  header.setUint32(0, 0x89504e47);
  header.setUint32(16, width);
  header.setUint32(20, height);
  return new File([header], "art.png", { type: "image/png" });
}

it.each([[4800,8534],[8534,4800],[8000,8000],[5000,5001]])("bounds %i by %i without cropping", (w,h) => {
  const size = fitArtwork(w,h)!;
  expect(size.width * size.height).toBeLessThanOrEqual(MAX_ARTWORK_PIXELS);
  expect(size.width / size.height).toBeCloseTo(w / h, 3);
});

it("detects JPEG frame dimensions following APP data", () => {
  const bytes = new Uint8Array(48);
  bytes.set([255,216,255,225,0,6,0,0,0,0,255,194,0,17,8,0x21,0x56,0x12,0xc0]);
  expect(imageHeader(new DataView(bytes.buffer))).toEqual({width:4800,height:8534});
});

it("keeps the actual original at exactly 25 MP without starting a worker", async () => {
  const file = png(5000,5000), start = vi.fn();
  expect(await prepareArtwork(file, 1024, new AbortController().signal, start)).toBe(file);
  expect(start).not.toHaveBeenCalled();
});

it.each([[4800,8534,1024],[1600,1200,32]])("optimizes %i by %i over the pixel or byte limit", async (width,height,limit) => {
  const terminate = vi.fn(), start = vi.fn();
  vi.stubGlobal("Worker", class {
    terminate = terminate;
    onmessage!: (event: object) => void;
    postMessage() { this.onmessage({data:{blob:new Blob(["smaller"],{type:"image/webp"})}}); }
  });
  const result = await prepareArtwork(png(width,height), limit, new AbortController().signal, start);
  expect(result.name).toBe("art.webp");
  expect(result.type).toBe("image/webp");
  expect(result.size).toBe(7);
  expect(start).toHaveBeenCalledOnce();
  expect(terminate).toHaveBeenCalledOnce();
});

it("cancels a pending resize when the file changes", async () => {
  const terminate = vi.fn(), task = new AbortController();
  vi.stubGlobal("Worker", class { terminate = terminate; postMessage() { task.abort(); } });
  await expect(prepareArtwork(png(4800,8534), 1024, task.signal, vi.fn())).rejects.toMatchObject({name:"AbortError"});
  expect(terminate).toHaveBeenCalledOnce();
});
