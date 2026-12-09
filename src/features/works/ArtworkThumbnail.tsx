import { ImageOff } from "lucide-react";
import { useState, type CSSProperties, type ImgHTMLAttributes } from "react";
import { artworkImageProtection } from "./artworkImageProtection";

type Props = {
  src: string;
  title: string;
  failureLabel: string;
  className?: string;
  backdropClassName?: string;
  width?: number;
  height?: number;
  style?: CSSProperties;
  loading?: ImgHTMLAttributes<HTMLImageElement>["loading"];
  enabled?: boolean;
};

export function ArtworkThumbnail({
  src, title, failureLabel, className, backdropClassName, width, height, style, loading = "lazy", enabled = true,
}: Props) {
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
    {backdropClassName && <img {...artworkImageProtection} className={backdropClassName} src={src} alt="" aria-hidden="true" loading={loading} decoding="async" />}
    <img {...artworkImageProtection} className={className} src={src} alt={title}
      width={width} height={height} style={style} loading={loading} decoding="async"
      onError={() => setFailedSource(src)} />
  </>;
}
