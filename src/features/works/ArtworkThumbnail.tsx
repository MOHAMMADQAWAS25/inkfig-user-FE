import { useMediaRenewal, type MediaRef } from "./useMediaRenewal";
import { ImageOff } from "lucide-react";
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
  src, variants, mediaRef, sizes, title, failureLabel, className, backdropClassName, width, height, style, loading = "lazy", fetchPriority, enabled = true,
}: Props) {
  const { fresh, retry } = useMediaRenewal(src, mediaRef);
  if (fresh) { src = fresh.image_url; variants = fresh.media?.sizes; }
  const preview = usePreviewImage(src, variants, sizes);
  const [failedSource, setFailedSource] = useState<string>();
  const failed = !src || src === failedSource;

  if (!enabled || failed) {
    return <span className={`artwork-thumbnail-placeholder ${className ?? ""}`}
      style={{ aspectRatio: width && height ? `${width} / ${height}` : undefined, ...style }}
      role={enabled ? "img" : undefined} aria-label={enabled ? failureLabel : undefined}
      aria-hidden={!enabled || undefined}>
      {enabled && <ImageOff size={22} aria-hidden="true" />}
    </span>;
  }

  return <>
    {backdropClassName && <img {...artworkImageProtection} className={backdropClassName} {...preview.attributes} alt="" aria-hidden="true" loading={loading} decoding="async" />}
    <img {...artworkImageProtection} className={className} fetchPriority={fetchPriority} {...preview.attributes} alt={title}
      width={width} height={height} style={style} loading={loading} decoding="async"
      onError={() => retry(() => preview.onFailure(setFailedSource))} />
  </>;
}
