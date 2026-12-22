import { primaryJpeg } from "../../lib/primaryJpeg";
import { fitArtwork, imageHeader, OptimizationError } from "./artworkSize";

export async function prepareArtwork(file: File, maxBytes: number, signal: AbortSignal, optimizing: () => void) {
  if (file.size < 30) return file; // Unreadable files use the existing validation message.
  const header = new DataView(await file.slice(0, 65536).arrayBuffer());
  signal.throwIfAborted();
  const primary = await primaryJpeg(file, signal, header);
  let size = imageHeader(header);
  if (!size && file.type === "image/jpeg") {
    // JPEG metadata can span several APP segments before the frame header.
    size = imageHeader(new DataView(await primary.slice(0, maxBytes).arrayBuffer()));
    signal.throwIfAborted();
  }
  if (!size || (!fitArtwork(size.width, size.height) && primary.size <= maxBytes)) return primary;
  return resizeArtwork(primary, maxBytes, signal, optimizing);
}

export async function resizeArtwork(file: File, maxBytes: number, signal: AbortSignal, optimizing: () => void): Promise<File> {
  signal.throwIfAborted();
  optimizing();
  try {
    const worker = new Worker(new URL("./artworkResize.worker.ts", import.meta.url), { type: "module" });
    let timer: number | undefined;
    let cancel: (() => void) | undefined;
    try {
      return await new Promise<File>((resolve, reject) => {
        cancel = () => reject(signal.reason);
        signal.addEventListener("abort", cancel, { once: true });
        timer = window.setTimeout(() => reject(new OptimizationError("failed")), 45_000);
        worker.onerror = worker.onmessageerror = () => reject(new OptimizationError("failed"));
        worker.onmessage = ({ data }) => {
          if (data.error) return reject(new OptimizationError(data.error));
          const blob: Blob = data.blob;
          if (!blob?.size || blob.size > maxBytes) return reject(new OptimizationError("failed"));
          const ext = blob.type === "image/jpeg" ? "jpg" : blob.type.split("/")[1];
          resolve(new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + ext, { type: blob.type }));
        };
        worker.postMessage({ file, maxBytes });
      });
    } finally {
      window.clearTimeout(timer);
      if (cancel) signal.removeEventListener("abort", cancel);
      worker.terminate();
    }
  } catch (error) {
    signal.throwIfAborted();
    throw error instanceof OptimizationError ? error : new OptimizationError("failed");
  }
}
