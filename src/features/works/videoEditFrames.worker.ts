import { ALL_FORMATS, BlobSource, CanvasSink, Input } from "mediabunny";
import { MAX_VIDEO_SECONDS, MAX_VIDEO_SOURCE_SECONDS } from "./videoTrim";

type Request = { kind: "init"; file: File } | { kind: "frame"; time: number; id: number; cover: boolean };
export type VideoEditFrameMessage =
  | { kind: "ready"; duration: number; width: number; height: number; time: number; image: string }
  | { kind: "strip"; index: number; image: string }
  | { kind: "frame"; id: number; time: number; cover: boolean; image: string }
  | { kind: "frame-error"; id: number }
  | { kind: "source-too-long" }
  | { kind: "error" };

function send(message: VideoEditFrameMessage) {
  self.postMessage(message);
}
let sink: CanvasSink | undefined;
let queued: Extract<Request, { kind: "frame" }> | undefined;
let running = false;
let firstFrameTime = 0;

async function jpeg(canvas: HTMLCanvasElement | OffscreenCanvas, quality: number) {
  if (!(canvas instanceof OffscreenCanvas)) throw new Error("Worker canvas unavailable.");
  const blob = await canvas.convertToBlob({type: "image/jpeg", quality});
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function drain() {
  if (running || !sink) return;
  running = true;
  try {
    while (queued) {
      const request = queued;
      queued = undefined;
      try {
        const frame = await sink.getCanvas(Math.max(firstFrameTime, request.time));
        if (!frame) throw new Error("No frame at the selected time.");
        send({...request, image: await jpeg(frame.canvas, .84)});
      } catch {
        send({kind: "frame-error", id: request.id});
      }
    }
  } finally {
    running = false;
  }
}

async function initialize(file: File) {
  const input = new Input({formats: ALL_FORMATS, source: new BlobSource(file)});
  try {
    const duration = await input.computeDuration();
    if (!Number.isFinite(duration) || duration <= 0) throw new Error("Invalid video duration.");
    if (duration > MAX_VIDEO_SOURCE_SECONDS) {
      input.dispose();
      send({kind: "source-too-long"});
      return;
    }
    const video = await input.getPrimaryVideoTrack();
    if (!video || !await video.canDecode()) {
      throw new Error("Source video codec cannot be decoded on this device.");
    }
    const first = await video.getFirstTimestamp();
    firstFrameTime = first;
    const width = await video.getDisplayWidth(), height = await video.getDisplayHeight();
    const scale = Math.min(1, 720 / Math.max(width, height));
    sink = new CanvasSink(video, {width: Math.round(width * scale), height: Math.round(height * scale), fit:"contain", poolSize: 2});
    const initial = await sink.getCanvas(first);
    if (!initial) throw new Error("No initial video frame.");
    send({kind:"ready", duration, width, height, time:Math.max(0,first), image:await jpeg(initial.canvas,.84)});
    if (duration > MAX_VIDEO_SECONDS) {
      const strip = new CanvasSink(video, {width:120, height:68, fit:"cover", poolSize:2});
      for (let index = 0; index < 8; index++) {
        try {
          const frame = await strip.getCanvas(Math.max(first,(index + .5) / 8 * duration));
          if (frame) send({kind:"strip", index, image:await jpeg(frame.canvas,.7)});
        } catch {
          // Independent cover and publishing remain available if a strip sample fails.
        }
      }
    }
  } catch {
    input.dispose();
    send({kind:"error"});
  }
}

self.onmessage = ({data}: MessageEvent<Request>) => {
  if (data.kind === "init") void initialize(data.file);
  else { queued = data; void drain(); }
};
