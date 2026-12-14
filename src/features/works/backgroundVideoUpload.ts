import type { TrimRange } from "./videoTrim";
import { sendWithUploadProgress } from "./uploadTransport";
import { isMovSource, isMkvSource } from "./videoSource";

export type VideoUploadInput = {
  file: File;
  poster: Blob;
  trim?: TrimRange;
  duration: number;
  width: number;
  height: number;
  title: string;
  description: string;
  typeId: string;
  secondaryTypeId?: string;
  links: { label: string; url: string }[];
  exhibitionId?: string;
  resubmittedFromId?: string;
};

export function needsVideoEncoding(input: VideoUploadInput) {
  return isMovSource(input.file) || isMkvSource(input.file) || Boolean(input.trim) || input.file.size > 6 * 1024 * 1024 ||
    Math.max(input.width, input.height) > 1920 || Math.min(input.width, input.height) > 1080;
}

export class VideoPreparationError extends Error {}

export function encodeVideo(input: VideoUploadInput, signal: AbortSignal): Promise<File> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const worker = new Worker(new URL("./videoUpload.worker.ts", import.meta.url), { type: "module" });
    const dispose = () => {
      signal.removeEventListener("abort", abort);
      worker.terminate();
    };
    const abort = () => { dispose(); reject(signal.reason); };
    signal.addEventListener("abort", abort, { once: true });
    worker.onmessage = (event: MessageEvent<{ video?: Blob; passthrough?: boolean; error?: string }>) => {
      dispose();
      const { video, passthrough, error } = event.data;
      if (!video || (video.type !== "video/mp4" && video.type !== "video/webm")) {
        reject(new VideoPreparationError(error || "Video processing failed."));
        return;
      }
      if (passthrough) { resolve(input.file); return; }
      resolve(new File([video], video.type === "video/mp4" ? "video.mp4" : "video.webm", { type: video.type }));
    };
    worker.onerror = () => { dispose(); reject(new VideoPreparationError("Video processing failed.")); };
    try { worker.postMessage({ file: input.file, trim: input.trim, allowPassthrough: !needsVideoEncoding(input) }); }
    catch (error) { dispose(); reject(error); }
  });
}

function asBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function sendLocalVideo(input: VideoUploadInput, file: File, key: string, signal: AbortSignal,
  onProgress: (percent: number | null) => void, onSent: () => void): Promise<string> {
  if (!import.meta.env.DEV || import.meta.env.MODE !== "video-review") throw new Error("Local upload unavailable.");
  const [video, poster] = await Promise.all([asBase64(file), asBase64(input.poster)]);
  const response = await sendWithUploadProgress("/api/videos", {
    method: "POST", headers: { "Content-Type": "application/json" }, signal,
    body: JSON.stringify({ name: input.file.name, video, poster, duration: input.duration, typeId: input.typeId,
      secondaryTypeId: input.secondaryTypeId,
      title: input.title, description: input.description, links: input.links, client_upload_id: key }),
    onProgress: (loaded, total) => onProgress(total ? Math.min(100, Math.floor(loaded / total * 100)) : null),
    onSent,
  });
  return (JSON.parse(response) as { id: string }).id;
}
