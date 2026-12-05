import { useEffect, useRef, useState } from "react";
import { VideoDurationBadge } from "./VideoDurationBadge";

const VIDEO_HOVER_DELAY_MS = 500;

export function VideoCardPreview({ url, metadataReady = true }: { url: string; metadataReady?: boolean }) {
  const overlay = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [remaining, setRemaining] = useState<number>();

  function resetPreview() {
    setHover(false);
    setPlaying(false);
    setRemaining(undefined);
  }

  useEffect(() => {
    const thumbnail = overlay.current?.parentElement;
    if (!thumbnail) return;
    let timer: number | undefined;
    function leave() {
      window.clearTimeout(timer);
      resetPreview();
    }
    function enter(event: PointerEvent) {
      const connection = (navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }).connection;
      if (event.pointerType !== "mouse" || connection?.saveData ||
          /(^|-)2g$/.test(connection?.effectiveType ?? "") ||
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setHover(true), VIDEO_HOVER_DELAY_MS);
    }
    thumbnail.addEventListener("pointerenter", enter);
    thumbnail.addEventListener("pointerleave", leave);
    thumbnail.addEventListener("pointercancel", leave);
    return () => {
      window.clearTimeout(timer);
      thumbnail.removeEventListener("pointerenter", enter);
      thumbnail.removeEventListener("pointerleave", leave);
      thumbnail.removeEventListener("pointercancel", leave);
    };
  }, []);

  function updateRemaining(video: HTMLVideoElement) {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      setRemaining(Math.max(0, Math.ceil(video.duration - video.currentTime)));
    }
  }

  return <span className="video-card-preview" ref={overlay} aria-hidden="true">
    {hover && <video src={url} autoPlay muted playsInline
      data-playing={playing}
      onPlaying={event => { setPlaying(true); updateRemaining(event.currentTarget); }}
      onTimeUpdate={event => updateRemaining(event.currentTarget)}
      onEnded={() => setRemaining(0)}
      onError={resetPreview} />}
    {metadataReady && <VideoDurationBadge url={url} remaining={playing ? remaining : undefined} />}
  </span>;
}
