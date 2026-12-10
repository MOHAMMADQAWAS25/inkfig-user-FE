import { compressReviewVideo } from "./compressReviewVideo";
import type { TrimRange } from "./videoTrim";

self.onmessage = async (event: MessageEvent<{ file: File; trim?: TrimRange; allowPassthrough?: boolean }>) => {
  try {
    const video = await compressReviewVideo(event.data.file, event.data.trim, event.data.allowPassthrough);
    self.postMessage({ video, passthrough: video === event.data.file });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : "Video processing failed." });
  }
};
