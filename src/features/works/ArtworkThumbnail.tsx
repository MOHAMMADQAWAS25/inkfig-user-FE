import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { artworkImageProtection } from "./artworkImageProtection";
import type { FeedWork } from "./worksApi";

type ThumbnailWork = Pick<FeedWork, "title" | "image_url" | "media">;
type ThumbnailVariant = { url: string; w: number };
type ThumbnailAttempt = { state: "initial" | "failed" } | { state: "fallback"; url: string };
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

const IMAGE_DEADLINE_MS = 10_000;
const visibleImages = new Map<HTMLImageElement, (visible: boolean) => void>();
let imageObserver: IntersectionObserver | undefined;

function watchVisibleImage(image: HTMLImageElement, notify: (visible: boolean) => void) {
  imageObserver ??= new IntersectionObserver(entries => {
    for (const entry of entries) visibleImages.get(entry.target as HTMLImageElement)?.(entry.isIntersecting);
  });
  visibleImages.set(image, notify);
  imageObserver.observe(image);
  return () => {
    visibleImages.delete(image);
    imageObserver?.unobserve(image);
    if (!visibleImages.size) {
      imageObserver?.disconnect();
      imageObserver = undefined;
    }
  };
}

export function ArtworkThumbnail(props: ThumbnailProps) {
  const { work } = props;
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  const constrained = connection?.saveData || /(^|-)2g$|^3g$/.test(connection?.effectiveType ?? "");
  const variants = work.media?.sizes ?? [];
  const smaller = constrained ? variants.filter(size => size.w <= 474) : variants;
  const candidates = smaller.length ? smaller : variants.slice(0, 1);
  const srcSet = candidates.map(size => `${size.url} ${size.w}w`).join(", ");
  const sourceKey = JSON.stringify([work.image_url, srcSet]);
  return <ThumbnailSource key={sourceKey} {...props} srcSet={srcSet} variants={candidates} eager={props.priority || (props.eager && !constrained)} />;
}

function ThumbnailSource({ work, className, sizes, failureLabel, eager, priority, alt = work.title, onSettled, srcSet, variants }: ThumbnailProps & { srcSet: string; variants: ThumbnailVariant[] }) {
  const [attempt, setAttempt] = useState<ThumbnailAttempt>({ state: "initial" });
  const image = useRef<HTMLImageElement>(null);
  const deadline = useRef<number | undefined>(undefined);
  const smaller = [...variants].sort((a, b) => a.w - b.w).slice(0, 2).map(variant => variant.url);
  const smallest = smaller[0];
  const nextSmallest = smaller[1];

  useLayoutEffect(() => {
    const current = image.current;
    if (current?.complete && current.naturalWidth) onSettled?.();
  }, [attempt, onSettled]);

  useEffect(() => {
    const current = image.current;
    if (!current || typeof IntersectionObserver === "undefined" || (current.complete && current.naturalWidth)) return;
    const stop = watchVisibleImage(current, visible => {
      window.clearTimeout(deadline.current);
      if (!visible || (current.complete && current.naturalWidth)) return;
      deadline.current = window.setTimeout(() => {
        if (current.complete && current.naturalWidth) return;
        if (attempt.state === "initial") {
          const selected = current.currentSrc;
          const compact = [smallest, nextSmallest].find(url => url && new URL(url, current.baseURI).href !== selected);
          setAttempt({ state: "fallback", url: compact ?? work.image_url });
        } else {
          setAttempt({ state: "failed" });
          onSettled?.();
        }
      }, IMAGE_DEADLINE_MS);
    });
    return () => { stop(); window.clearTimeout(deadline.current); };
  }, [attempt, smallest, nextSmallest, onSettled, work.image_url]);

  function handleFailure(current: HTMLImageElement) {
    window.clearTimeout(deadline.current);
    // Use the delivered artwork URL, which may be a signed watermarked copy.
    if (attempt.state === "initial" && srcSet && current.currentSrc !== current.src) {
      setAttempt({ state: "fallback", url: work.image_url });
      return;
    }
    setAttempt({ state: "failed" });
    onSettled?.();
  }

  if (attempt.state === "failed") {
    const { width, height } = work.media ?? {};
    return <span className={`${className} artwork-thumbnail-error`} style={{ aspectRatio: width && height ? `${width} / ${height}` : undefined }}
      role="img" aria-label={`${work.title}: ${failureLabel}`}>{failureLabel}</span>;
  }

  return <img {...artworkImageProtection} key={attempt.state} ref={image} className={className} src={attempt.state === "fallback" ? attempt.url : work.image_url}
    srcSet={attempt.state === "initial" && srcSet ? srcSet : undefined} sizes={attempt.state === "initial" && srcSet ? sizes : undefined}
    width={work.media?.width} height={work.media?.height} alt={alt} loading={priority || eager ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : "auto"} decoding="async"
    onLoad={() => { window.clearTimeout(deadline.current); onSettled?.(); }} onError={event => handleFailure(event.currentTarget)} />;
}
