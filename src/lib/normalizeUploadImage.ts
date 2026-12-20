const convertibleExtension = /\.(?:heic|heif|avif|bmp|tiff?|jpe?g|png|webp|gif|ico|jxl)$/i;

export const IMAGE_PICKER_ACCEPT = "image/*,.heic,.heif,.avif,.tif,.tiff";

export function isConvertibleImage(file: File): boolean {
  return file.type !== "image/svg+xml" && !/\.svgz?$/i.test(file.name)
    && (file.type.startsWith("image/") || (!file.type && convertibleExtension.test(file.name)));
}

export class ImageConversionError extends Error {}

export async function normalizeUploadImage(
  file: File,
  allowed: readonly string[],
  maxBytes: number,
  maxSide?: number,
  resizeOversized?: () => Promise<File>,
): Promise<File> {
  if (allowed.includes(file.type)) return file;
  if (!file.size || !isConvertibleImage(file)) throw new ImageConversionError();

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    if (resizeOversized && (width * height > 25_000_000 || file.size > maxBytes)) return resizeOversized();
    if (!width || !height || width * height > 25_000_000) throw new ImageConversionError();
    const scale = maxSide ? Math.min(1, maxSide / Math.max(width, height)) : 1;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new ImageConversionError();
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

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

    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, mime, .9));
    if (!blob || blob.type !== mime || !blob.size || blob.size > maxBytes) {
      throw new ImageConversionError();
    }
    const extension = mime === "image/png" ? "png" : "jpg";
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + extension, { type: mime });
  } catch {
    throw new ImageConversionError();
  } finally {
    URL.revokeObjectURL(url);
  }
}
