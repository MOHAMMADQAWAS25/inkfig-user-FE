export const MAX_ARTWORK_PIXELS = 25_000_000;
const MAX_SOURCE_PIXELS = 80_000_000;

export class OptimizationError extends Error {
  constructor(public readonly issue: "animated" | "resolution" | "failed") { super(issue); }
}

export function fitArtwork(width: number, height: number) {
  if (width * height <= MAX_ARTWORK_PIXELS) return null;
  const scale = Math.sqrt(MAX_ARTWORK_PIXELS / (width * height));
  const size = { width: Math.floor(width * scale), height: Math.floor(height * scale) };
  if (width * height > MAX_SOURCE_PIXELS || Math.min(size.width, size.height) < 200) {
    throw new OptimizationError("resolution");
  }
  return size;
}

// Read container dimensions before creating a preview. A PNG's compressed size
// can be tiny even when its decoded canvas would exhaust a phone's memory.
export function imageHeader(view: DataView) {
  const u8 = (i: number) => view.getUint8(i);
  if (view.byteLength < 30) return null;
  if (view.getUint32(0) === 0x89504e47) {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (view.getUint16(0) === 0x4749) {
    return { width: view.getUint16(6, true), height: view.getUint16(8, true) };
  }
  if (view.getUint32(8) === 0x57454250) {
    switch (view.getUint32(12)) {
      case 0x56503858: // VP8X
        return { width: 1 + (view.getUint32(23, true) >>> 8), height: 1 + (view.getUint32(26, true) >>> 8) };
      case 0x5650384c: { // VP8L
        const bits = view.getUint32(21, true);
        return { width: 1 + (bits & 16383), height: 1 + ((bits >>> 14) & 16383) };
      }
      case 0x56503820:
        return { width: view.getUint16(26, true) & 16383, height: view.getUint16(28, true) & 16383 };
    }
  }
  if (view.getUint16(0) === 0xffd8) {
    for (let i = 2; i + 9 <= view.byteLength && u8(i) === 255;) {
      const marker = u8(i + 1);
      if (marker === 255) { i++; continue; }
      if (marker >= 192 && marker <= 207 && ![196, 200, 204].includes(marker)) {
        return { width: view.getUint16(i + 7), height: view.getUint16(i + 5) };
      }
      if (marker === 218 || marker === 217) break;
      i += 2 + view.getUint16(i + 2);
    }
  }
  return null;
}
