import { useEffect, useRef, useState } from "react";

export function VideoDurationBadge({ url, remaining }: { url: string; remaining?: number }) {
  const badge = useRef<HTMLSpanElement>(null);
  const [duration, setDuration] = useState<{ url: string; seconds: number }>();

  useEffect(() => {
    const element = badge.current;
    if (!element) return;
    let video: HTMLVideoElement | undefined;
    const release = () => {
      if (!video) return;
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute("src");
      video.load();
      video = undefined;
    };
    const readMetadata = () => {
      observer?.disconnect();
      video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        const seconds = video?.duration;
        if (seconds !== undefined && Number.isFinite(seconds) && seconds > 0) {
          setDuration({ url, seconds });
        }
        release();
      };
      video.onerror = release;
      video.src = url;
    };
    const observer = typeof IntersectionObserver === "undefined" ? undefined :
      new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) readMetadata();
      });
    if (observer) observer.observe(element);
    else readMetadata();
    return () => { observer?.disconnect(); release(); };
  }, [url]);

  const seconds = remaining ?? (duration?.url === url ? Math.ceil(duration.seconds) : undefined);
  const label = seconds === undefined ? "" :
    `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  return <span className="work-video-duration" data-ready={Boolean(label)} data-counting={remaining !== undefined} ref={badge} dir="ltr">{label}</span>;
}
