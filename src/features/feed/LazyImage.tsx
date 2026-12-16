import { useMediaRenewal } from "../works/useMediaRenewal";
import { artworkImageProtection } from "../works/artworkImageProtection";
import { useEffect, useRef, useState } from "react";
import type { FeedWork } from "../works/worksApi";
import { VideoCardPreview } from "../works/VideoCardPreview";

export function LazyImage({ work, width, priority = false, deferMedia = false, failureLabel }: { work: FeedWork; width: number; priority?: boolean; deferMedia?: boolean; failureLabel: string }) {
  const { fresh, retry, placeholder, stopped } = useMediaRenewal(work.image_url, { workId: work.work_id }, deferMedia ? undefined : "card");
  work = fresh ?? work;
  const [loaded, setLoaded] = useState(false);
  const [recovery, setRecovery] = useState<{ source: string; stage: "original" | "failed" }>();
  const ref = useRef<HTMLImageElement>(null);
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const constrained = connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "");
  const variants = work.media?.sizes ?? [];
  const selected = constrained ? variants.filter(size => size.w <= 474) : variants;
  const candidates = selected.length ? selected : variants.slice(0, 1);
  const fallback = candidates.find(size => size.w >= width) ?? candidates[candidates.length - 1];
  const original = recovery?.source === work.image_url && recovery.stage === "original";
  const preparing = work.image_url === "data:,";
  const failed = stopped || !work.image_url || (recovery?.source === work.image_url && recovery.stage === "failed");
  useEffect(() => {
    setLoaded(Boolean(ref.current?.complete && ref.current.naturalWidth));
  }, [work.image_url, deferMedia]);
  return <span ref={placeholder} aria-busy={preparing && !stopped || undefined} className={`feed-media ${loaded ? "is-loaded" : ""}`} style={{ position:"relative", backgroundColor: work.media?.dominantColor ?? "#85866b" }}>
    {!preparing && !failed && !deferMedia && <img {...artworkImageProtection} key={original ? "original" : "responsive"} ref={ref} className="artwork-image feed-image" src={original ? work.image_url : fallback?.url ?? work.image_url}
      srcSet={!original && candidates.length ? candidates.map(size => `${size.url} ${size.w}w`).join(", ") : undefined}
      sizes={`${Math.ceil(width)}px`} width={work.media?.width} height={work.media?.height}
      alt={work.title} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async"
      onLoad={() => setLoaded(true)} onError={() => {
        setLoaded(false);
        retry(() => setRecovery({ source: work.image_url, stage: !original && candidates.length ? "original" : "failed" }));
      }} />}
    {!deferMedia && work.video_url && <VideoCardPreview mediaRef={{ workId: work.work_id }} key={work.video_url} url={work.video_url} durationMs={work.video_duration_ms} />}
    {failed && <span className="feed-image-error" role="img" aria-label={`${work.title}: ${failureLabel}`}>{failureLabel}</span>}
  </span>;
}
