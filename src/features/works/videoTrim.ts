export const MAX_VIDEO_SECONDS = 20;
export const MAX_VIDEO_SOURCE_SECONDS = 120;
export const MIN_TRIM_SECONDS = 1;
export const INVALID_CLIP_DURATION = "works.invalidClipDuration";
export type TrimRange = { start: number; end: number };
export type TrimHandle = "start" | "end" | "window";

export function moveTrim(range: TrimRange, handle: TrimHandle, delta: number, duration: number): TrimRange {
  const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
  if (handle === "start") {
    return { ...range, start: clamp(range.start + delta, Math.max(0, range.end - MAX_VIDEO_SECONDS), range.end - MIN_TRIM_SECONDS) };
  }
  if (handle === "end") {
    return { ...range, end: clamp(range.end + delta, range.start + MIN_TRIM_SECONDS, Math.min(duration, range.start + MAX_VIDEO_SECONDS)) };
  }
  const length = range.end - range.start;
  const start = clamp(range.start + delta, 0, duration - length);
  return { start, end: start + length };
}

export function validTrim(range: TrimRange, duration: number): boolean {
  const length = range.end - range.start;
  return Number.isFinite(range.start) && Number.isFinite(range.end) &&
    range.start >= 0 && range.end <= duration && length >= MIN_TRIM_SECONDS - 1e-8 &&
    length <= MAX_VIDEO_SECONDS + 1e-8;
}
