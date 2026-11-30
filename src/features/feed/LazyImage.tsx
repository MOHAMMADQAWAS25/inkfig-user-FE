import { artworkImageProtection } from "../works/artworkImageProtection";
import { useEffect, useRef, useState } from "react";
import type { FeedWork } from "../works/worksApi";
import { VideoDurationBadge } from "../works/VideoDurationBadge";

const VIDEO_HOVER_DELAY_MS = 1000;

export function LazyImage({ work, width, priority = false, failureLabel }: { work: FeedWork; width: number; priority?: boolean; failureLabel: string }) {
  const [hover, setHover] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [remaining, setRemaining] = useState<number>();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const hoverTimer = useRef<number | undefined>(undefined);
  const ref = useRef<HTMLImageElement>(null);
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const constrained = connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "");
  const variants = work.media?.sizes ?? [];
  const selected = constrained ? variants.filter(size => size.w <= 474) : variants;
  const candidates = selected.length ? selected : variants.slice(0, 1);
  const fallback = candidates.find(size => size.w >= width) ?? candidates[candidates.length - 1];
  useEffect(() => {
    setFailed(false);
    setLoaded(Boolean(ref.current?.complete && ref.current.naturalWidth));
  }, [work.image_url]);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), [work.video_url]);
  function startPreview(pointerType: string) {
    if (!work.video_url || pointerType !== "mouse" || constrained ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHover(true), VIDEO_HOVER_DELAY_MS);
  }
  function resetPreview() {
    window.clearTimeout(hoverTimer.current);
    setHover(false);
    setPlaying(false);
    setRemaining(undefined);
  }
  function updateRemaining(video: HTMLVideoElement) {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      setRemaining(Math.max(0, Math.ceil(video.duration - video.currentTime)));
    }
  }
  return <span onPointerEnter={event => startPreview(event.pointerType)} onPointerLeave={resetPreview} className={`feed-media ${loaded ? "is-loaded" : ""}`} style={{ position:"relative", backgroundColor: work.media?.dominantColor ?? "#85866b" }}>
    {!failed && <img {...artworkImageProtection} ref={ref} className="artwork-image feed-image" src={fallback?.url ?? work.image_url}
      srcSet={candidates.length ? candidates.map(size => `${size.url} ${size.w}w`).join(", ") : undefined}
      sizes={`${Math.ceil(width)}px`} width={work.media?.width} height={work.media?.height}
      alt={work.title} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} decoding="async"
      onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />}
    {hover && work.video_url && <video src={work.video_url} autoPlay muted playsInline aria-hidden="true"
      onPlaying={event => { setPlaying(true); updateRemaining(event.currentTarget); }}
      onTimeUpdate={event => updateRemaining(event.currentTarget)} onEnded={() => setRemaining(0)}
      onError={resetPreview}
      style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"contain",pointerEvents:"none",visibility:playing?"visible":"hidden"}} />}
    {work.video_url && <VideoDurationBadge url={work.video_url} remaining={playing ? remaining : undefined} />}
    {failed && <span className="feed-image-error" role="img" aria-label={`${work.title}: ${failureLabel}`}>{failureLabel}</span>}
  </span>;
}
