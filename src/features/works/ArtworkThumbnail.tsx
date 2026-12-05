import { useLayoutEffect, useRef, useState } from "react";
import { artworkImageProtection } from "./artworkImageProtection";
import type { FeedWork } from "./worksApi";

type ThumbnailWork = Pick<FeedWork, "title" | "image_url" | "media">;
type ThumbnailProps = {
  work: ThumbnailWork;
  className: string;
  sizes: string;
  failureLabel: string;
  eager?: boolean;
  priority?: boolean;
  alt?: string;
  onSettled?: () => void;
};

export function ArtworkThumbnail(props: ThumbnailProps) {
  const { work } = props;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const constrained = connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "");
  const variants = work.media?.sizes ?? [];
  const smaller = constrained ? variants.filter(size => size.w <= 474) : variants;
  const candidates = smaller.length ? smaller : variants.slice(0, 1);
  const srcSet = candidates.map(size => `${size.url} ${size.w}w`).join(", ");
  const sourceKey = JSON.stringify([work.image_url, srcSet]);
  return <ThumbnailSource key={sourceKey} {...props} srcSet={srcSet} eager={props.priority || (props.eager && !constrained)} />;
}

function ThumbnailSource({ work, className, sizes, failureLabel, eager, priority, alt = work.title, onSettled, srcSet }: ThumbnailProps & { srcSet: string }) {
  const [attempt, setAttempt] = useState<"responsive" | "original" | "failed">(srcSet ? "responsive" : "original");
  const image = useRef<HTMLImageElement>(null);

  useLayoutEffect(() => {
    const current = image.current;
    if (current?.complete && current.naturalWidth) onSettled?.();
  }, [attempt, onSettled]);

  function handleFailure(current: HTMLImageElement) {
    // Use the delivered artwork URL, which may be a signed watermarked copy.
    if (attempt === "responsive" && current.currentSrc !== current.src) {
      setAttempt("original");
      return;
    }
    setAttempt("failed");
    onSettled?.();
  }

  if (attempt === "failed") {
    const { width, height } = work.media ?? {};
    return <span className={`${className} artwork-thumbnail-error`} style={{ aspectRatio: width && height ? `${width} / ${height}` : undefined }}
      role="img" aria-label={`${work.title}: ${failureLabel}`}>{failureLabel}</span>;
  }

  return <img {...artworkImageProtection} key={attempt} ref={image} className={className} src={work.image_url}
    srcSet={attempt === "responsive" ? srcSet : undefined} sizes={attempt === "responsive" ? sizes : undefined}
    width={work.media?.width} height={work.media?.height} alt={alt} loading={priority || eager ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : "auto"} decoding="async"
    onLoad={onSettled} onError={event => handleFailure(event.currentTarget)} />;
}
