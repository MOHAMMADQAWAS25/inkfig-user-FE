import { expect, it, vi } from "vitest";
import { prepareArtwork } from "../src/features/works/prepareArtwork";
import { normalizeUploadImage } from "../src/lib/normalizeUploadImage";
import { primaryJpeg } from "../src/lib/primaryJpeg";

const segment = (code: number, ...data: number[]) =>
  [255, code, (data.length + 2) >> 8, (data.length + 2) & 255, ...data];
const exif = segment(225, 69, 120, 105, 102, 0, 0, 255, 216, 255, 217);
const icc = segment(226, 73, 67, 67, 95, 80, 82, 79, 70, 73, 76, 69);
const mpf = segment(226, 77, 80, 70, 0, 73, 73, 42, 0);
const frame = segment(194, 8, 0x10, 0xbc, 0x16, 0x50, 1, 1, 17, 0);
const scan = segment(218, 1, 1, 0, 0, 63, 0);
const tail = [...frame, ...scan, 255, 0, 217, 255, 208, 3, ...segment(196, 4, 255, 217), ...scan, 5, 255, 217];
const main = [255, 216, ...icc, ...tail];
const paired = [255, 216, ...exif, ...mpf, ...icc, ...tail, 255, 216, 99, 255, 217];
const jpeg = (bytes: number[]) => new File([Uint8Array.from(bytes)], "IMG_1234.JPG", { type: "image/jpeg" });
const contents = async (file: File) => Array.from(new Uint8Array(await file.arrayBuffer()));

it("keeps original scans and ICC, excluding auxiliary bytes before checking the upload size", async () => {
  const file = jpeg(paired);
  const optimize = vi.fn();
  const out = await prepareArtwork(file, main.length, new AbortController().signal, optimize);
  expect(await contents(out)).toEqual(main);
  expect(out.name).toBe(file.name);
  expect(out.type).toBe("image/jpeg");
  expect(optimize).not.toHaveBeenCalled();
});

it.each([true, false])("retains orientation but omits GPS, thumbnail and XMP (little endian %s)", async little => {
  const tag = little ? [73,73,42,0,8,0,0,0,2,0,18,1,3,0,1,0,0,0,6,0,0,0]
    : [77,77,0,42,0,0,0,8,0,2,1,18,0,3,0,0,0,1,0,6,0,0];
  const data = segment(225,69,120,105,102,0,0,...tag,136,37,0,4,0,0,0,1,0,0,0,38,0,0,0,0,255,216,255,217);
  const expected = segment(225,69,120,105,102,0,0,77,77,0,42,0,0,0,8,0,1,1,18,0,3,0,0,0,1,0,6,0,0,0,0,0,0);
  const input = jpeg([255,216,...data,...segment(225,88,77,80),...mpf,...tail,255,216,255,217]);
  expect(await contents(await primaryJpeg(input))).toEqual([255,216,...expected,...tail]);
});

it("also normalizes JPEGs for avatar and banner previews", async () => {
  const result = await normalizeUploadImage(jpeg(paired), ["image/jpeg"], 1000);
  expect(await contents(result)).toEqual(main);
});

it("does not confuse embedded data or a plain iPhone JPEG with an MPO", async () => {
  const file = jpeg([255, 216, ...segment(225, ...mpf), ...main.slice(2)]);
  expect(await primaryJpeg(file)).toBe(file);
  const plain = jpeg(main);
  expect(await primaryJpeg(plain)).toBe(plain);
});

it("reads past a long APP header and handles an EOI crossing the prefix", async () => {
  const long = segment(237, ...new Array(65530).fill(4));
  const result = await primaryJpeg(jpeg([255, 216, ...long, ...paired.slice(2)]));
  expect((await contents(result)).slice(2 + long.length)).toEqual(main.slice(2));
  const before = [255, 216, ...mpf, ...frame, ...scan];
  const input = jpeg([...before, ...new Array(65535 - before.length).fill(4), 255, 217, 255, 216]);
  expect((await primaryJpeg(input)).size).toBe(65537 - mpf.length);
});

it("does not fabricate a JPEG from an incomplete or malformed stream", async () => {
  for (const bytes of [paired.slice(0, -7), [255, 216, ...mpf, 255, 225, 0, 1, ...tail]]) {
    const file = jpeg(bytes);
    expect(await primaryJpeg(file)).toBe(file);
  }
});

it("respects cancellation and retains pixel limits even after removing extra frames", async () => {
  const task = new AbortController();
  task.abort();
  await expect(primaryJpeg(jpeg(paired), task.signal)).rejects.toMatchObject({name:"AbortError"});
  const huge = jpeg([255,216,...mpf,...segment(192,8,40,0,40,0,1,1,17,0),...scan,5,255,217]);
  await expect(prepareArtwork(huge, 1024, new AbortController().signal, vi.fn()))
    .rejects.toMatchObject({issue:"resolution"});
});
