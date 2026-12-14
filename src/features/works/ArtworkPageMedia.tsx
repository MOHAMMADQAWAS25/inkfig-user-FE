import { useLayoutEffect, useRef, useState } from "react";
import { artworkImageProtection } from "./artworkImageProtection";
import { useMobileViewport } from "../../lib/useMobileViewport";
import { ArtworkImageExpand, type ArtworkImageLabels } from "./ArtworkImageExpand";
import "./artworkViewer.css";
import inkfigLogo from "../../assets/inkfig-logo.svg";

type ArtworkPageMediaProps = {
  mediaRef?: import("./useMediaRenewal").MediaRef;
  renew?: (failed: () => void) => void;
  poster?: string;
  url: string;
  title: string;
  mimeType: string;
  failureLabel: string;
  pendingLabel?: string;
  dimensions?: { width: number; height: number };
  onDimensions?: (width: number, height: number) => void;
  variant?: "page" | "popup";
  readOnly?: boolean;
  imageLabels?: ArtworkImageLabels;
  exhibitionWatermark?: boolean;
};

function videoGutterClip(width: number, height: number) {
  const left = `calc(50% - ${width / 2}px)`;
  const right = `calc(50% + ${width / 2}px)`;
  const top = `calc(50% - ${height / 2}px)`;
  const bottom = `calc(50% + ${height / 2}px)`;
  // Trace the frame, then cut out the centered video rectangle.
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${left} ${top}, ${left} ${bottom}, ${right} ${bottom}, ${right} ${top}, ${left} ${top}, 0 0)`;
}

/** Centered media shared by adaptive detail frames and artwork popups. */
export function ArtworkPageMedia(props: ArtworkPageMediaProps) {
  // Remount on source changes so a failed image cannot hide the next artwork.
  return <ArtworkPageMediaSource key={props.url} {...props} />;
}

function ArtworkPageMediaSource({ mediaRef, renew = failed => failed(), url, title, mimeType, failureLabel, pendingLabel, dimensions, onDimensions, variant = "page", readOnly = false, imageLabels, poster, exhibitionWatermark }: ArtworkPageMediaProps) {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [natural, setNatural] = useState(dimensions);
  const [fitting, setFitting] = useState<{ width: number; height: number; gaps: boolean; fourSideFill: boolean }>();
  const mobile = useMobileViewport();
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const element = frame.current;
    const owner = element?.closest<HTMLElement>(".artwork-page-hero,.artwork-fixed-viewer");
    if (!element || !owner || !natural?.width || !natural.height || natural.width <= natural.height || mimeType.startsWith("video/")) return;
    const info = owner.querySelector<HTMLElement>(".artwork-page-info,.artwork-modal-content");
    owner.dataset.wideArtwork = "true";
    const measure = () => {
      if (!element.clientWidth) return;
      const imageHeight = Math.min(natural.height, element.clientWidth * natural.height / natural.width);
      const detailsHeight = info ? Math.max(0,...Array.from(info.children, child => {
        const item = child as HTMLElement;
        return item.offsetTop + item.offsetHeight;
      })) + parseFloat(getComputedStyle(info).paddingBottom || "0") : 0;
      const height = Math.ceil(Math.max(420, Math.min(680, Math.max(imageHeight + 32, detailsHeight + 2))));
      owner.style.setProperty("--artwork-wide-height", `${height}px`);
      owner.style.setProperty("--artwork-wide-media-height", `${Math.ceil(Math.max(160,imageHeight+24))}px`);
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(element);
    if (info) { observer?.observe(info); Array.from(info.children).forEach(child => observer?.observe(child)); }
    window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize",measure); delete owner.dataset.wideArtwork; owner.style.removeProperty("--artwork-wide-height"); owner.style.removeProperty("--artwork-wide-media-height"); };
  }, [natural, mimeType]);
  useLayoutEffect(() => {
    const element = frame.current;
    if (!element || !natural?.width || !natural.height) return;
    const measure = () => {
      // Layout dimensions exclude the parent card's temporary opening scale.
      const width = element.clientWidth, height = element.clientHeight;
      if (!width || !height) return;
      const isVideo = mimeType.startsWith("video/");
      const baselineScale = isVideo ? Math.min(width / natural.width, height / natural.height)
        : natural.height > natural.width ? Math.min(width / natural.width, height / natural.height)
        : Math.min(width / natural.width, height / natural.height, 1);
      // Qualify using the unchanged baseline, never the already-enlarged result.
      const fourSideFill = !isVideo && width - natural.width * baselineScale > 2 && height - natural.height * baselineScale > 2;
      const scale = fourSideFill ? width / natural.width : baselineScale;
      const next = { width: natural.width * scale, height: natural.height * scale,
        gaps: width - natural.width * scale > 2 || height - natural.height * scale > 2, fourSideFill };
      setFitting(previous => previous && Math.abs(previous.width-next.width)<.5 && Math.abs(previous.height-next.height)<.5 && previous.gaps===next.gaps && previous.fourSideFill===next.fourSideFill ? previous : next);
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(element); window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); };
  }, [natural, mimeType]);
  useLayoutEffect(() => {
    const element = frame.current;
    if (!mobile || !element) return;
    let width = -1;
    const measure = () => {
      const nextWidth = element.getBoundingClientRect().width;
      if (!nextWidth || Math.abs(nextWidth - width) < 1) return;
      width = nextWidth;
      // iOS browsers can change even svh while animating their browser chrome.
      // Re-measure only for a real width change, never a height-only scroll resize.
      const limit = Math.min(560, Math.max(180, window.innerHeight * .5));
      element.style.setProperty("--artwork-mobile-media-limit", `${limit}px`);
      const owner = element.closest<HTMLElement>(".artwork-page-hero,.artwork-fixed-viewer");
      owner?.style.setProperty("--artwork-mobile-details-limit", `${Math.min(600, Math.max(320, window.innerHeight * .65))}px`);
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(element);
    window.addEventListener("resize", measure);
    return () => { observer?.disconnect(); window.removeEventListener("resize", measure); element.style.removeProperty("--artwork-mobile-media-limit"); element.closest<HTMLElement>(".artwork-page-hero,.artwork-fixed-viewer")?.style.removeProperty("--artwork-mobile-details-limit"); };
  }, [mobile]);
  const isVideo = mimeType.startsWith("video/");
  const videoSize = isVideo && fitting ? { width: fitting.width, height: fitting.height } : undefined;
  const blurSource = isVideo ? poster : url;
  const imageClass = `artwork-page-media-original${variant === "popup" ? " artwork-media-original artwork-fixed-media-original" : ""}`;
  if (url === "data:,") {
    return <div className={variant === "popup" ? "artwork-page-media artwork-modal-media artwork-fixed-media" : "artwork-page-media"}>
      <p className="artwork-page-media-error" role="status">{pendingLabel ?? failureLabel}</p>
    </div>;
  }
  return <div className={`artwork-page-media${variant === "popup" ? " artwork-modal-media artwork-fixed-media" : ""}`} data-ready={ready || failed} ref={frame}>
    {!failed && ready && fitting?.gaps && blurSource && (
      <div className={isVideo ? "artwork-video-gutters" : "artwork-image-backdrop"} aria-hidden="true"
        style={videoSize ? { clipPath: videoGutterClip(videoSize.width, videoSize.height) } : undefined}>
        <div className="artwork-frame-color" style={{ backgroundImage: `url(${JSON.stringify(blurSource)})` }} />
      </div>
    )}
    {failed ? <p className="artwork-page-media-error" role="status">{failureLabel}</p>
      : mimeType.startsWith("video/")
        ? <video className={imageClass} style={videoSize} src={url} poster={poster} aria-label={title} controls autoPlay={!readOnly} playsInline preload={readOnly ? "none" : "auto"} onLoadedMetadata={event => { const { videoWidth, videoHeight } = event.currentTarget; setReady(true); setNatural({width:videoWidth,height:videoHeight}); onDimensions?.(videoWidth,videoHeight); }} onError={() => renew(() => setFailed(true))} />
        : <img {...artworkImageProtection} className={imageClass} style={fitting ? { width: fitting.width, height: fitting.height, ...(fitting.fourSideFill ? {maxHeight:"none"} : {}) } : undefined} src={url} alt={title} width={dimensions?.width} height={dimensions?.height} decoding="async" onLoad={event => { setReady(true); setNatural({width:event.currentTarget.naturalWidth,height:event.currentTarget.naturalHeight}); onDimensions?.(event.currentTarget.naturalWidth,event.currentTarget.naturalHeight); }} onError={() => renew(() => setFailed(true))} />}
    {exhibitionWatermark && !url.includes("/exhibition-media/") && !failed && (ready || (poster && mimeType.startsWith("video/"))) &&
      <span className="artwork-exhibition-watermark" aria-hidden="true" data-video-controls={isVideo}>
        <span style={{ maskImage: `url(${JSON.stringify(inkfigLogo)})` }} />
      </span>}
    {!failed && ready && !mimeType.startsWith("video/") && imageLabels && <ArtworkImageExpand mediaRef={mediaRef} url={url} title={title} labels={imageLabels}/>}
  </div>;
}
