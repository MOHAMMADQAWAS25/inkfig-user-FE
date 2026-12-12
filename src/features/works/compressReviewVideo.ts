import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, MP4, WEBM, Mp4OutputFormat, Output, WebMOutputFormat } from "mediabunny";
import { MAX_VIDEO_SECONDS, MIN_TRIM_SECONDS, validTrim, type TrimRange } from "./videoTrim";
import { isMovSource } from "./videoSource";

export async function compressReviewVideo(file: File, trim?: TrimRange, allowPassthrough = false): Promise<Blob> {
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
  try {
    const duration = await input.computeDuration();
    if (!Number.isFinite(duration) || duration < MIN_TRIM_SECONDS ||
        (trim ? !validTrim(trim, duration) : duration > MAX_VIDEO_SECONDS)) {
      throw new Error("Choose a video or trim a clip to 1?20 seconds.");
    }
    const audio = await input.getPrimaryAudioTrack();
    const hasAudio = Boolean(audio);
    if (allowPassthrough && !trim && !isMovSource(file) && await validPlayback(input, file)) return file;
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
      if (await validOutput(result, hasAudio)) return result;
      // An encoder can pad the last frame or audio packet. Leave room for that
      // padding at the end rather than publishing a clip over the limit.
      const range = trim ?? { start: 0, end: duration };
      if (range.end - range.start > MAX_VIDEO_SECONDS - 0.08) {
        const retry = await convert(input, useWebM, hasAudio, mov, { ...range, end: range.end - 0.08 }).catch(() => null);
        if (retry && await validOutput(retry, hasAudio)) return retry;
      }
    }
    throw new Error("This browser could not compress the clip with its audio. Try an MP4 or WebM already under 6 MiB.");
  } finally {
    input.dispose();
  }
}

async function validPlayback(input: Input, blob: Blob, requireAudio = false): Promise<boolean> {
  const format = await input.getFormat();
  const video = await input.getPrimaryVideoTrack();
  if (!video || blob.size < 1 || blob.size > 6 * 1024 * 1024) return false;
  const codec = await video.getCodec();
  const mp4 = blob.type === "video/mp4" && format === MP4 && codec === "avc";
  const webm = blob.type === "video/webm" && format === WEBM && (codec === "vp8" || codec === "vp9" || codec === "av1");
  if (!mp4 && !webm) return false;
  const signature = new Uint8Array(await blob.slice(mp4 ? 4 : 0, mp4 ? 8 : 4).arrayBuffer());
  const expected = mp4 ? [0x66, 0x74, 0x79, 0x70] : [0x1a, 0x45, 0xdf, 0xa3];
  if (!expected.every((byte, index) => signature[index] === byte)) return false;
  const [width, height, duration] = await Promise.all([
    video.getCodedWidth(), video.getCodedHeight(), input.computeDuration(),
  ]);
  return duration >= MIN_TRIM_SECONDS && duration <= MAX_VIDEO_SECONDS
    && Math.min(width, height) >= 2 && Math.min(width, height) <= 1080 && Math.max(width, height) <= 1920
    && (!requireAudio || Boolean(await input.getPrimaryAudioTrack()));
}

async function validOutput(blob: Blob, requireAudio: boolean): Promise<boolean> {
  const output = new Input({ formats: ALL_FORMATS, source: new BlobSource(blob) });
  try {
    return await validPlayback(output, blob, requireAudio);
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
