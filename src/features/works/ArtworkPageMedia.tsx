import { useEngagement } from "../feed/EngagementProvider";
import { useDataSaver } from "../../lib/mediaPreference";
import { usePreviewImage, type PreviewSizes } from "./usePreviewImage";
import { useLayoutEffect, useRef, useState } from "react";
import { artworkImageProtection } from "./artworkImageProtection";
import { useMobileViewport } from "../../lib/useMobileViewport";
import { ArtworkImageExpand, type ArtworkImageLabels } from "./ArtworkImageExpand";
import "./artworkViewer.css";
import inkfigLogo from "../../assets/inkfig-logo.svg";

type ArtworkPageMediaProps = {
  track?: { work_id: string; owner_user_id: string };
  mediaRef?: import("./useMediaRenewal").MediaRef;
  renew?: (failed: () => void) => void;
  poster?: string;
  url: string;
  title: string;
  mimeType: string;
  failureLabel: string;
  pendingLabel?: string;
  dimensions?: { width: number; height: number; sizes?: PreviewSizes; dominantColor?: string };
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

function ArtworkPageMediaSource({ track, mediaRef, renew = failed => failed(), url, title, mimeType, failureLabel, pendingLabel, dimensions, onDimensions, variant = "page", readOnly = false, imageLabels, poster, exhibitionWatermark }: ArtworkPageMediaProps) {
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [natural, setNatural] = useState(dimensions);
  const [fitting, setFitting] = useState<{ width: number; height: number; gaps: boolean }>();
  const mobile = useMobileViewport();
  const frame = useRef<HTMLDivElement>(null);
  const tracker = useEngagement();
  const trackedId = track && tracker && track.owner_user_id !== tracker.viewer ? track.work_id : undefined;
  useLayoutEffect(() => {
    if (!trackedId || failed || !ready || !tracker) return;
    const media = frame.current?.querySelector<HTMLImageElement | HTMLVideoElement>(".artwork-page-media-original");
    if (media) return tracker.detail(media, trackedId);
  }, [trackedId, ready, tracker, failed]);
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
      // Small landscapes and squares enlarge only when there is space on all four sides.
      // Both axes constrain the scale, even in a short, wide dialog.
      const fit = Math.min(width / natural.width, height / natural.height);
      const canEnlarge = isVideo || natural.height > natural.width ||
        (width - natural.width > 2 && height - natural.height > 2);
      const scale = canEnlarge ? fit : Math.min(fit, 1);
      const fittedWidth = natural.width * scale;
      const fittedHeight = natural.height * scale;
      const gaps = width - fittedWidth > 2 || height - fittedHeight > 2;
      setFitting(previous => previous && Math.abs(previous.width - fittedWidth) < .5 &&
        Math.abs(previous.height - fittedHeight) < .5 && previous.gaps === gaps
        ? previous : { width: fittedWidth, height: fittedHeight, gaps });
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
  const saving = useDataSaver();
  const [displayed, setDisplayed] = useState<string>();
  const preview = usePreviewImage(url, isVideo ? null : dimensions?.sizes,
    "(max-width: 760px) 100vw, min(58vw, 820px)");
  // Reuse the candidate actually loaded by the browser for the blurred gutters.
  const blurSource = isVideo ? poster : displayed;
  const [placeholder] = useState(() => {
    if (isVideo || !dimensions?.sizes || !performance.getEntriesByName) return;
    // Reuse a recently viewed card from this exact set. Never construct a storage URL.
    return dimensions.sizes.find(size => !size.url.includes("?") && performance.getEntriesByName(size.url, "resource").length)?.url;
  });
  const imageClass = `artwork-page-media-original${variant === "popup" ? " artwork-media-original artwork-fixed-media-original" : ""}`;
  if (url === "data:,") {
    return <div className={variant === "popup" ? "artwork-page-media artwork-modal-media artwork-fixed-media" : "artwork-page-media"}>
      <p className="artwork-page-media-error" role="status">{pendingLabel ?? failureLabel}</p>
    </div>;
  }
  return <div className={`artwork-page-media${variant === "popup" ? " artwork-modal-media artwork-fixed-media" : ""}`} data-ready={ready || failed} ref={frame}
    style={!ready && !failed ? { backgroundColor: dimensions?.dominantColor } : undefined}>
    {!failed && !ready && placeholder && <img aria-hidden="true" alt="" className="media-cached-placeholder"
      src={placeholder} decoding="async" draggable={false} />}
    {!failed && ready && fitting?.gaps && blurSource && (
      <div className={isVideo ? "artwork-video-gutters" : "artwork-image-backdrop"} aria-hidden="true"
        style={videoSize ? { clipPath: videoGutterClip(videoSize.width, videoSize.height) } : undefined}>
        <div className="artwork-frame-color" style={{ backgroundImage: `url(${JSON.stringify(blurSource)})` }} />
      </div>
    )}
    {failed ? <div className="artwork-page-media-error" role="status">{failureLabel}
        {imageLabels?.retry && <button type="button" className="text-button" onClick={() => {
          preview.reset(); setFailed(false); setReady(false);
        }}>{isVideo ? imageLabels.retryVideo ?? imageLabels.retry : imageLabels.retry}</button>}
      </div>
      : mimeType.startsWith("video/")
        ? <video className={imageClass} style={videoSize} src={url} poster={poster} aria-label={title} controls autoPlay={!readOnly && !saving} playsInline preload={readOnly || saving ? "none" : "auto"} onLoadedMetadata={event => { const { videoWidth, videoHeight } = event.currentTarget; setReady(true); setNatural({width:videoWidth,height:videoHeight}); onDimensions?.(videoWidth,videoHeight); }} onError={() => renew(() => setFailed(true))} />
        : <img {...artworkImageProtection} className={imageClass} style={fitting ? { width: fitting.width, height: fitting.height } : undefined} {...preview.attributes} alt={title} width={dimensions?.width} height={dimensions?.height} decoding="async" onLoad={event => {
            const image = event.currentTarget;
            const size = dimensions ?? { width: image.naturalWidth, height: image.naturalHeight };
            setDisplayed(image.currentSrc || url);
            setReady(true);
            setNatural(size);
            onDimensions?.(size.width, size.height);
          }} onError={() => renew(() => preview.onFailure(() => setFailed(true)))} />}
    {exhibitionWatermark && !url.includes("/exhibition-media/") && !failed && (ready || (poster && mimeType.startsWith("video/"))) &&
      <span className="artwork-exhibition-watermark" aria-hidden="true" data-video-controls={isVideo}>
        <span style={{ maskImage: `url(${JSON.stringify(inkfigLogo)})` }} />
      </span>}
    {!failed && ready && !isVideo && imageLabels && <ArtworkImageExpand mediaRef={mediaRef} url={url} title={title} labels={imageLabels}
      preview={displayed && displayed !== url && natural ? { src: displayed, width: natural.width, height: natural.height } : undefined}/>}
  </div>;
}
