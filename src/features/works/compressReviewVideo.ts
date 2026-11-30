import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, WebMOutputFormat } from "mediabunny";

export async function compressReviewVideo(file: File): Promise<Blob> {
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
  try {
    const duration = await input.computeDuration();
    if (!Number.isFinite(duration) || duration <= 0 || duration > 20) {
      throw new Error("Choose a video no longer than 20 seconds.");
    }
    const hasAudio = Boolean(await input.getPrimaryAudioTrack());
    for (const useWebM of [false, true]) {
      const result = await convert(input, useWebM, hasAudio).catch(() => null);
      if (result) return result;
    }
    throw new Error("This browser could not compress the clip with its audio. Try an MP4 or WebM already under 6 MiB.");
  } finally {
    input.dispose();
  }
}

async function convert(input: Input, useWebM: boolean, hasAudio: boolean): Promise<Blob | null> {
    const target = new BufferTarget();
    const format = useWebM ? new WebMOutputFormat() : new Mp4OutputFormat({ fastStart: "in-memory" });
    const output = new Output({ format, target });
    const conversion = await Conversion.init({
      input,
      output,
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
