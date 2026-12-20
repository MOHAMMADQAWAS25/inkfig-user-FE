import { fitArtwork, OptimizationError } from "./artworkSize";

// Refuse animation instead of silently replacing an artwork with its first frame.
async function animated(file: File) {
  if (file.type === "image/jpeg") return false;
  const v = new DataView(await file.arrayBuffer());
  if (v.getUint32(8) === 0x57454250) return v.getUint32(12) === 0x56503858 && Boolean(v.getUint8(20) & 2);
  if (v.getUint32(0) === 0x89504e47) {
    for (let i = 8; i + 8 <= v.byteLength; i += v.getUint32(i) + 12) {
      const tag = v.getUint32(i + 4);
      if (tag === 0x6163544c) return true; // acTL
      if (tag === 0x49444154) return false; // IDAT
    }
  }
  if (v.getUint16(0) === 0x4749) {
    const palette = (bits: number) => bits & 128 ? 6 << (bits & 7) : 0;
    let frames = 0, offset = 13 + palette(v.getUint8(10));
    while (offset < v.byteLength) {
      const token = v.getUint8(offset++);
      if (token === 0x3b) return false;
      if (token === 0x2c) {
        if (++frames > 1) return true;
        offset += 10 + palette(v.getUint8(offset + 8));
      } else if (token === 0x21) offset++;
      else throw new OptimizationError("failed");
      while (v.getUint8(offset)) offset += 1 + v.getUint8(offset);
      offset++;
    }
  }
  return false;
}

async function optimize(file: File, maxBytes: number): Promise<Blob> {
  if (await animated(file)) throw new OptimizationError("animated");
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    // For a byte-only overage, try encoding at full resolution first.
    const size = fitArtwork(image.width, image.height) ?? image;
    if (size.width < 200 || size.height < 300) throw new OptimizationError("resolution");
    const canvas = new OffscreenCanvas(size.width, size.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new OptimizationError("failed");
    for (let attempt = 0; attempt < 4; attempt++) {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const type = file.type === "image/jpeg" ? "image/jpeg" : "image/png";
      let blob = await canvas.convertToBlob({ type, quality: 0.95 });
      if (blob.size > maxBytes) {
        // WebP retains the alpha channel. Some browsers fall back to PNG.
        blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.93 });
      }
      if (blob.size > 0 && blob.size <= maxBytes) return blob;
      const scale = Math.min(0.9, Math.sqrt(maxBytes / blob.size) * 0.97);
      if (canvas.width * scale < 200 || canvas.height * scale < 300) break;
      canvas.width = Math.floor(canvas.width * scale);
      canvas.height = Math.floor(canvas.height * scale);
    }
    throw new OptimizationError("failed");
  } finally {
    image.close();
  }
}

self.onmessage = async ({ data }: MessageEvent<{ file: File; maxBytes: number }>) => {
  try {
    self.postMessage({ blob: await optimize(data.file, data.maxBytes) });
  } catch (error) {
    self.postMessage({ error: error instanceof OptimizationError ? error.issue : "failed" });
  }
};
