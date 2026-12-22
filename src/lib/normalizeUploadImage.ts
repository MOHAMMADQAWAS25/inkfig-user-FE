import { primaryJpeg } from "./primaryJpeg";

const convertibleExtension = /\.(?:heic|heif|avif|bmp|tiff?|jpe?g|png|webp|gif|ico|jxl)$/i;

export const IMAGE_PICKER_ACCEPT = "image/*,.heic,.heif,.avif,.tif,.tiff";

function isHeif(file: File) {
  return /^image\/hei[cf]$/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

export function isConvertibleImage(file: File): boolean {
  return file.type !== "image/svg+xml" && !/\.svgz?$/i.test(file.name)
    && (file.type.startsWith("image/") || (!file.type && convertibleExtension.test(file.name))
      || (file.type === "application/octet-stream" && isHeif(file)));
}

export class ImageConversionError extends Error {}

async function decodeHeif(file: File, signal?: AbortSignal): Promise<ImageBitmap> {
  signal?.throwIfAborted();
  // Bound the input copied into WASM independently of the final upload size.
  if (file.size > 32 * 1024 * 1024) throw new ImageConversionError();
  const worker = new Worker(new URL("./heif.worker.ts", import.meta.url), { type: "module" });
  let timer: number | undefined;
  let cancel: (() => void) | undefined;
  try {
    return await new Promise<ImageBitmap>((resolve, reject) => {
      cancel = () => reject(new ImageConversionError());
      signal?.addEventListener("abort", cancel, { once: true });
      timer = window.setTimeout(cancel, 45_000);
      worker.onerror = worker.onmessageerror = cancel;
      worker.onmessage = ({ data }) => data ? resolve(data) : reject(new ImageConversionError());
      worker.postMessage(file);
    });
  } finally {
    if (cancel) signal?.removeEventListener("abort", cancel);
    window.clearTimeout(timer);
    worker.terminate();
  }
}

export async function normalizeUploadImage(
  file: File,
  allowed: readonly string[],
  maxBytes: number,
  maxSide?: number,
  resizeOversized?: () => Promise<File>,
  signal?: AbortSignal,
): Promise<File> {
  if (allowed.includes(file.type)) return primaryJpeg(file, signal);
  if (!file.size || !isConvertibleImage(file)) throw new ImageConversionError();

  const url = URL.createObjectURL(file);
  let bitmap: ImageBitmap | undefined;
  try {
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
    } catch {
      if (!isHeif(file)) throw new ImageConversionError();
      bitmap = await decodeHeif(file, signal);
    }
    signal?.throwIfAborted();
    const width = bitmap?.width ?? image.naturalWidth;
    const height = bitmap?.height ?? image.naturalHeight;
    if (!bitmap && resizeOversized && (width * height > 25_000_000 || file.size > maxBytes)) return resizeOversized();
    if (!width || !height || width * height > 25_000_000) throw new ImageConversionError();
    const scale = maxSide ? Math.min(1, maxSide / Math.max(width, height)) : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new ImageConversionError();
    context.drawImage(bitmap ?? image, 0, 0, canvas.width, canvas.height);

    let mime = "image/jpeg";
    if (!allowed.includes(mime)) {
      mime = "image/png";
    } else {
      for (let y = 0; y < canvas.height; y += 64) {
        const pixels = context.getImageData(0, y, canvas.width, Math.min(64, canvas.height - y)).data;
        if (pixels.some((value, index) => (index & 3) === 3 && value < 255)) {
          mime = "image/png";
          break;
        }
      }
    }

    const encode = () => new Promise<Blob | null>(resolve => canvas.toBlob(resolve, mime, .9));
    let blob = await encode();
    if (blob && blob.size > maxBytes && allowed.includes("image/webp")) {
      mime = "image/webp";
      blob = await encode();
    }
    if (!blob || !allowed.includes(mime) || blob.type !== mime || !blob.size || blob.size > maxBytes) {
      throw new ImageConversionError();
    }
    const extension = mime === "image/jpeg" ? "jpg" : mime.split("/")[1];
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + extension, { type: mime });
  } catch {
    throw new ImageConversionError();
  } finally {
    bitmap?.close();
    URL.revokeObjectURL(url);
  }
}
