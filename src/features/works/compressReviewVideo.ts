import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, WebMOutputFormat } from "mediabunny";
import { MAX_VIDEO_SECONDS, MIN_TRIM_SECONDS, validTrim, type TrimRange } from "./videoTrim";
import { isMovSource } from "./videoSource";

export async function compressReviewVideo(file: File, trim?: TrimRange): Promise<Blob> {
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
  try {
    const duration = await input.computeDuration();
    if (!Number.isFinite(duration) || duration < MIN_TRIM_SECONDS ||
        (trim ? !validTrim(trim, duration) : duration > MAX_VIDEO_SECONDS)) {
      throw new Error("Choose a video or trim a clip to 1?20 seconds.");
    }
    const audio = await input.getPrimaryAudioTrack();
    const hasAudio = Boolean(audio);
    const mov = isMovSource(file);
    if (mov) {
      const video = await input.getPrimaryVideoTrack();
      if (!video || !await video.canDecode() || (audio && !await audio.canDecode())) {
        throw new Error("The MOV video or audio codec cannot be decoded on this device.");
      }
    }
    for (const useWebM of [false, true]) {
      const result = await convert(input, useWebM, hasAudio, mov, trim).catch(() => null);
      if (!result) continue;
      if ((!trim && !mov) || await outputFitsDuration(result)) return result;
      // An encoder can pad the last frame or audio packet. Leave room for that
      // padding at the end rather than publishing a clip over the limit.
      const range = trim ?? { start: 0, end: duration };
      if (range.end - range.start > MAX_VIDEO_SECONDS - 0.08) {
        const retry = await convert(input, useWebM, hasAudio, mov, { ...range, end: range.end - 0.08 }).catch(() => null);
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
    return duration >= MIN_TRIM_SECONDS && duration <= MAX_VIDEO_SECONDS;
  } finally {
    output.dispose();
  }
}

async function convert(input: Input, useWebM: boolean, hasAudio: boolean, mov: boolean, trim?: TrimRange): Promise<Blob | null> {
    const target = new BufferTarget();
    const format = useWebM ? new WebMOutputFormat() : new Mp4OutputFormat({ fastStart: "in-memory" });
    const output = new Output({ format, target });
    const conversion = await Conversion.init({
      input,
      output,
      trim,
      copy: trim || mov ? false : undefined,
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
    if (!conversion.isValid || (mov && !conversion.utilizedTracks.some(track => track.isVideoTrack())) ||
        (hasAudio && conversion.discardedTracks.some(({ track }) => track.isAudioTrack()))) return null;
    await conversion.execute();
    if (!target.buffer || target.buffer.byteLength > 6 * 1024 * 1024) {
      return null;
    }
    return new Blob([target.buffer], { type: useWebM ? "video/webm" : "video/mp4" });
}
