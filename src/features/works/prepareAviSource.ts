import { FFmpeg } from "@ffmpeg/ffmpeg";
import { MAX_VIDEO_SOURCE_SECONDS, MIN_TRIM_SECONDS } from "./videoTrim";

// The core exceeds the deployment's per-asset limit. Pin and verify the lazy download.
const coreBase = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm";
const coreIntegrity = "sha384-9KlAmgHu5wDqdgQvFhQGZOtKdCwGcMppDhM/kBkUpZ5LS7KGuAHbE+NgtJQEf84i";
const wasmIntegrity = "sha384-U1VDhkPYrM3wTCT4/vjSpSsKqG/UjljYrYCI4hBSJ02svbCkxuCi6U6u/peg5vpW";
export const MAX_AVI_SOURCE_BYTES = 64 * 1024 * 1024;
type AviStream = { codec_type?: string; codec_name?: string; pix_fmt?: string; width?: number; height?: number };

export class AviPreparationError extends Error {
  constructor(readonly reason: "size" | "duration" | "invalid") { super(reason); }
}

async function loadCoreAsset(name: string, integrity: string, mime: string, signal: AbortSignal) {
  const response = await fetch(coreBase + "/" + name, { integrity, signal, credentials: "omit" });
  if (!response.ok) throw new AviPreparationError("invalid");
  return new Blob([await response.arrayBuffer()], { type: mime });
}

export async function prepareAviSource(file: File, selectionSignal: AbortSignal): Promise<File> {
  if (!file.size || file.size > MAX_AVI_SOURCE_BYTES) throw new AviPreparationError("size");
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (String.fromCharCode(...header.slice(0, 4)) !== "RIFF" ||
      String.fromCharCode(...header.slice(8, 12)) !== "AVI ") throw new AviPreparationError("invalid");

  const ffmpeg = new FFmpeg();
  const signal = AbortSignal.any([selectionSignal, AbortSignal.timeout(120_000)]);
  signal.throwIfAborted();
  const stop = () => ffmpeg.terminate();
  signal.addEventListener("abort", stop, { once: true });
  const urls: string[] = [];
  try {
    const [core, wasm] = await Promise.all([
      loadCoreAsset("ffmpeg-core.js", coreIntegrity, "text/javascript", signal),
      loadCoreAsset("ffmpeg-core.wasm", wasmIntegrity, "application/wasm", signal),
    ]);
    urls.push(URL.createObjectURL(core), URL.createObjectURL(wasm));
    signal.throwIfAborted();
    await ffmpeg.load({ coreURL: urls[0], wasmURL: urls[1] }, { signal });
    const source = new Uint8Array(await file.arrayBuffer());
    signal.throwIfAborted();
    await ffmpeg.writeFile("input.avi", source, { signal });
    const input = ["-protocol_whitelist", "file", "-f", "avi", "-i", "input.avi"];
    // The WASM wrapper can report -1 even when ffprobe writes valid metadata.
    await ffmpeg.ffprobe(["-v", "error", ...input, "-show_entries",
      "format=duration:stream=codec_type,codec_name,pix_fmt,width,height", "-of", "json", "-o", "probe.json"], 10_000, { signal });
    const metadata = JSON.parse(String(await ffmpeg.readFile("probe.json", "utf8", { signal }))) as {
      format?: { duration?: string }; streams?: AviStream[];
    };
    const duration = Number(metadata.format?.duration);
    if (!Number.isFinite(duration) || duration < MIN_TRIM_SECONDS) throw new AviPreparationError("invalid");
    if (duration > MAX_VIDEO_SOURCE_SECONDS) throw new AviPreparationError("duration");
    const video = metadata.streams?.find(stream => stream.codec_type === "video");
    const audio = metadata.streams?.find(stream => stream.codec_type === "audio");
    if (!video?.width || !video.height || video.width * video.height > 3840 * 2160) {
      throw new AviPreparationError("invalid");
    }

    const args = ["-v", "error", ...input, "-map", "0:v:0", "-map", "0:a:0?", "-map_metadata", "-1"];
    const output = ["-movflags", "+faststart", "prepared.mp4"];
    const short = Math.min(video.width, video.height);
    const long = Math.max(video.width, video.height);
    const compatible = video.codec_name === "h264" && video.pix_fmt === "yuv420p" &&
      (!audio || audio.codec_name === "aac") && short <= 1080 && long <= 1920;
    let result = compatible ? await ffmpeg.exec([...args, "-c", "copy", ...output], 15_000, { signal }) : 1;
    if (result !== 0) {
      const width = video.width >= video.height ? 1280 : 720;
      const height = video.width >= video.height ? 720 : 1280;
      const scale = "scale='min(iw," + width + ")':'min(ih," + height + ")':force_original_aspect_ratio=decrease:force_divisible_by=2";
      result = await ffmpeg.exec([...args, "-vf", scale + ",fps=30", "-c:v", "libx264",
        "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-b:v", "1700k", "-maxrate", "1900k",
        "-bufsize", "1900k", "-threads", "1", "-c:a", "aac", "-b:a", "96k", ...output], 90_000, { signal });
    }
    if (result !== 0) throw new AviPreparationError("invalid");
    const bytes = await ffmpeg.readFile("prepared.mp4", undefined, { signal });
    if (typeof bytes === "string" || !bytes.length) throw new AviPreparationError("invalid");
    return new File([bytes.slice()], file.name.replace(/\.avi$/i, "") + ".mp4", { type: "video/mp4" });
  } finally {
    signal.removeEventListener("abort", stop);
    ffmpeg.terminate();
    urls.forEach(url => URL.revokeObjectURL(url));
  }
}
