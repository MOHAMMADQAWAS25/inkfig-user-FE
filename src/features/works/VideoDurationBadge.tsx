export function VideoDurationBadge({ durationMs, remaining }: {
  durationMs?: number | null;
  remaining?: number;
}) {
  if (!durationMs || !Number.isFinite(durationMs) || durationMs <= 0) return null;
  const seconds = remaining ?? Math.ceil(durationMs / 1000);
  const label = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return <span className="work-video-duration" data-ready="true" data-counting={remaining !== undefined} dir="ltr">{label}</span>;
}
