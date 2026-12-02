import { compressReviewVideo } from "./compressReviewVideo";
import type { TrimRange } from "./videoTrim";

self.onmessage = async (event: MessageEvent<{ file: File; trim?: TrimRange }>) => {
  try {
    const video = await compressReviewVideo(event.data.file, event.data.trim);
    self.postMessage({ video });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : "Video processing failed." });
  }
};
