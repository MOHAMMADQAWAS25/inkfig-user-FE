import { useMediaRenewal, type MediaRef } from "./useMediaRenewal";
import { useCallback, useEffect, useRef, useState } from "react";
import { VideoDurationBadge } from "./VideoDurationBadge";

import { useDataSaver } from "../../lib/mediaPreference";

const VIDEO_HOVER_DELAY_MS = 500;
let stopActive: (() => void) | undefined;

function releasePreview(video: HTMLVideoElement | null) {
  if (!video?.hasAttribute("src")) return;
  video.pause();
  video.removeAttribute("src");
  video.load();
}

export function VideoCardPreview({ url, durationMs, mediaRef }: { url: string; mediaRef?: MediaRef; durationMs?: number | null }) {
  const saving = useDataSaver();
  const { fresh, retry } = useMediaRenewal(url, mediaRef);
  url = fresh?.video_url ?? url;
  const overlay = useRef<HTMLSpanElement>(null);
  const player = useRef<HTMLVideoElement | null>(null);
  const bindPlayer = useCallback((video: HTMLVideoElement | null) => {
    player.current = video;
    if (!video) return;
    if (!video.hasAttribute("src")) video.src = url;
    return () => { releasePreview(video); player.current = null; };
  }, [url]);
  const [hover, setHover] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [remaining, setRemaining] = useState<number>();

  function resetPreview() {
    releasePreview(player.current);
    setHover(false);
    setPlaying(false);
    setRemaining(undefined);
  }

  useEffect(() => {
    const thumbnail = overlay.current?.parentElement;
    if (!thumbnail || saving) return;
    let observer: IntersectionObserver | undefined;
    let timer: number | undefined;
    function leave() {
      window.clearTimeout(timer);
      if (stopActive === leave) stopActive = undefined;
      observer?.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", leave);
      resetPreview();
    }
    function visibility() {
      if (document.hidden) leave();
    }
    function enter(event: PointerEvent) {
      if (event.pointerType !== "mouse" || document.hidden ||
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      stopActive?.();
      stopActive = leave;
      document.addEventListener("visibilitychange", visibility);
      window.addEventListener("pagehide", leave);
      if (typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(([entry]) => {
          if (entry && !entry.isIntersecting) leave();
        });
        observer.observe(event.currentTarget as Element);
      }
      timer = window.setTimeout(() => setHover(true), VIDEO_HOVER_DELAY_MS);
    }
    thumbnail.addEventListener("pointerenter", enter);
    thumbnail.addEventListener("pointerleave", leave);
    thumbnail.addEventListener("pointercancel", leave);
    return () => {
      if (stopActive === leave) leave();
      thumbnail.removeEventListener("pointerenter", enter);
      thumbnail.removeEventListener("pointerleave", leave);
      thumbnail.removeEventListener("pointercancel", leave);
    };
  }, [saving]);

  function updateRemaining(video: HTMLVideoElement) {
    if (Number.isFinite(video.duration) && video.duration > 0) {
      setRemaining(Math.max(0, Math.ceil(video.duration - video.currentTime)));
    }
  }

  return <span className="video-card-preview" ref={overlay} aria-hidden="true">
    {hover && !saving && <video ref={bindPlayer} src={url} autoPlay muted playsInline
      data-playing={playing}
      onPlaying={event => { setPlaying(true); updateRemaining(event.currentTarget); }}
      onTimeUpdate={event => updateRemaining(event.currentTarget)}
      onEnded={() => setRemaining(0)}
      onError={() => retry(resetPreview)} />}
    <VideoDurationBadge durationMs={durationMs} remaining={playing ? remaining : undefined} />
  </span>;
}
