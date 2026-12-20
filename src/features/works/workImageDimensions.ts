import { MAX_ARTWORK_PIXELS } from "./artworkSize";

export const MIN_WORK_IMAGE_WIDTH = 200;
export const MIN_WORK_IMAGE_HEIGHT = 300;

export class WorkImageDimensionsError extends Error {
  constructor(public readonly issue: "too-small" | "invalid" | "too-large") {
    super(issue === "too-small"
      ? "Artwork images must be at least 200 pixels wide and 300 pixels tall."
      : "The image could not be read. Choose a valid image.");
  }
}

/** Decode actual dimensions before creating a draft or uploading to storage. */
export function validateWorkImageDimensions(file: File, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const url = URL.createObjectURL(file);
    const image = new Image();
    let finished = false;
    const finish = (error?: unknown) => {
      if (finished) return;
      finished = true;
      window.clearTimeout(timer);
      image.onload = null; image.onerror = null;
      signal?.removeEventListener("abort", abort);
      image.removeAttribute("src");
      URL.revokeObjectURL(url);
      if (error) reject(error); else resolve();
    };
    const abort = () => finish(signal?.reason ?? new DOMException("Aborted", "AbortError"));
    const invalid = () => finish(new WorkImageDimensionsError("invalid"));
    const timer = window.setTimeout(invalid, 15_000);
    signal?.addEventListener("abort", abort, { once: true });
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) invalid();
      else if (image.naturalWidth * image.naturalHeight > MAX_ARTWORK_PIXELS) finish(new WorkImageDimensionsError("too-large"));
      else finish(image.naturalWidth < MIN_WORK_IMAGE_WIDTH || image.naturalHeight < MIN_WORK_IMAGE_HEIGHT ? new WorkImageDimensionsError("too-small") : undefined);
    };
    image.onerror = invalid;
    image.src = url;
  });
}
