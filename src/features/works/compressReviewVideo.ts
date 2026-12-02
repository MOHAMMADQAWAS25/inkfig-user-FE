import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, WebMOutputFormat } from "mediabunny";
import { MAX_VIDEO_SECONDS, validTrim, type TrimRange } from "./videoTrim";

export async function compressReviewVideo(file: File, trim?: TrimRange): Promise<Blob> {
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
  try {
    const duration = await input.computeDuration();
    if (!Number.isFinite(duration) || duration <= 0 ||
        (trim ? !validTrim(trim, duration) : duration > MAX_VIDEO_SECONDS)) {
      throw new Error("Choose a video no longer than 20 seconds.");
    }
    const hasAudio = Boolean(await input.getPrimaryAudioTrack());
    for (const useWebM of [false, true]) {
      const result = await convert(input, useWebM, hasAudio, trim).catch(() => null);
      if (!result) continue;
      if (!trim || await outputFitsDuration(result)) return result;
      // An encoder can pad the last frame or audio packet. Leave room for that
      // padding at the end rather than publishing a clip over the limit.
      if (trim.end - trim.start > MAX_VIDEO_SECONDS - 0.08) {
        const retry = await convert(input, useWebM, hasAudio, { ...trim, end: trim.end - 0.08 }).catch(() => null);
        if (retry && await outputFitsDuration(retry)) return retry;
      }
    }
    throw new Error("This browser could not compress the clip with its audio. Try an MP4 or WebM already under 6 MiB.");
  } finally {
    input.dispose();
  }
}

async function outputFitsDuration(blob: Blob): Promise<boolean> {
  const output = new Input({ formats: ALL_FORMATS, source: new BlobSource(blob) });
  try {
    const duration = await output.computeDuration();
    return duration > 0 && duration <= MAX_VIDEO_SECONDS;
  } finally {
    output.dispose();
  }
}

async function convert(input: Input, useWebM: boolean, hasAudio: boolean, trim?: TrimRange): Promise<Blob | null> {
    const target = new BufferTarget();
    const format = useWebM ? new WebMOutputFormat() : new Mp4OutputFormat({ fastStart: "in-memory" });
    const output = new Output({ format, target });
    const conversion = await Conversion.init({
      input,
      output,
      ...(trim ? { trim, copy: false as const } : {}),
      video: async track => {
        const width = await track.getDisplayWidth();
        const height = await track.getDisplayHeight();
        const scale = Math.min(1, 1280 / Math.max(width, height), 720 / Math.min(width, height));
        return {
          width: Math.max(2, Math.floor(width * scale / 2) * 2),
          height: Math.max(2, Math.floor(height * scale / 2) * 2),
          fit: "contain",
          codec: useWebM ? "vp8" : "avc",
          bitrate: 1_700_000,
          frameRate: 30,
        };
      },
      audio: { codec: useWebM ? "opus" : "aac", bitrate: 96_000 },
      tracks: "primary",
    });
    if (!conversion.isValid ||
        (hasAudio && conversion.discardedTracks.some(({ track }) => track.isAudioTrack()))) return null;
    await conversion.execute();
    if (!target.buffer || target.buffer.byteLength > 6 * 1024 * 1024) {
      return null;
    }
    return new Blob([target.buffer], { type: useWebM ? "video/webm" : "video/mp4" });
}
