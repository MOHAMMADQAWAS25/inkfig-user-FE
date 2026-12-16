import { MediaRetry } from "./MediaRetry";
import { useMediaRenewal, type MediaRef } from "./useMediaRenewal";
import { ImageOff, LoaderCircle } from "lucide-react";
import { VideoCardPreview } from "./VideoCardPreview";
import { useState, type CSSProperties, type ImgHTMLAttributes } from "react";
import { artworkImageProtection } from "./artworkImageProtection";

import { usePreviewImage, type PreviewSizes } from "./usePreviewImage";

type Props = {
  mediaRef?: MediaRef;
  variants?: PreviewSizes;
  sizes?: string;
  src: string;
  title: string;
  failureLabel: string;
  retryLabel?: string;
  className?: string;
  backdropClassName?: string;
  width?: number;
  height?: number;
  style?: CSSProperties;
  loading?: ImgHTMLAttributes<HTMLImageElement>["loading"];
  fetchPriority?: ImgHTMLAttributes<HTMLImageElement>["fetchPriority"];
  enabled?: boolean;
};

export function ArtworkThumbnail({
  src, variants, mediaRef, sizes, title, failureLabel, retryLabel, className, backdropClassName, width, height, style, loading = "lazy", fetchPriority, enabled = true,
}: Props) {
  const pendingSource = src === "data:,";
  const { fresh, retry, placeholder, stopped, restart } = useMediaRenewal(src, mediaRef, enabled ? "card" : undefined);
  if (fresh) { src = fresh.image_url; variants = fresh.media?.sizes; }
  const preview = usePreviewImage(src, variants, sizes);
  const [failedSource, setFailedSource] = useState<string>();
  const failed = !src || src === failedSource;

  if (enabled && src === "data:," && !stopped) {
    return <span ref={placeholder} className={`artwork-thumbnail-placeholder ${className ?? ""}`}
      style={style} aria-busy="true"><LoaderCircle size={22} aria-hidden="true" /></span>;
  }
  if (!enabled || failed || stopped) {
    return <span className={`artwork-thumbnail-placeholder ${className ?? ""}`}
      style={{ aspectRatio: width && height ? `${width} / ${height}` : undefined, ...style }}
      role={enabled ? "img" : undefined} aria-label={enabled ? failureLabel : undefined}
      aria-hidden={!enabled || undefined}>
      {enabled && retryLabel && <MediaRetry label={retryLabel} retry={() => {
        restart(); preview.reset(); setFailedSource(undefined);
      }} />}
      {enabled && <ImageOff size={22} aria-hidden="true" />}
    </span>;
  }

  return <>
    {backdropClassName && <img {...artworkImageProtection} className={backdropClassName} {...preview.attributes} alt="" aria-hidden="true" loading={loading} decoding="async" />}
    <img {...artworkImageProtection} className={className} fetchPriority={fetchPriority} {...preview.attributes} alt={title}
      width={width} height={height} style={style} loading={loading} decoding="async"
      onError={() => retry(() => preview.onFailure(setFailedSource))} />
    {pendingSource && fresh?.video_url && <VideoCardPreview mediaRef={mediaRef} key={fresh.video_url}
      url={fresh.video_url} durationMs={fresh.video_duration_ms} />}
  </>;
}
