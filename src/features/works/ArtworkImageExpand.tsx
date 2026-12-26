import { useMediaRenewal, type MediaRef } from "./useMediaRenewal";
import { Expand, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { usePageScrollLock } from "../layout/usePageScrollLock";
import { useMobileViewport } from "../../lib/useMobileViewport";
import { useArtworkImagePan } from "./useArtworkImagePan";
import { artworkImageProtection } from "./artworkImageProtection";

export type ArtworkImageLabels = { retryVideo?: string; retry?: string; expand: string; close: string; failed: string };

type ImageProps = {
  mediaRef?: MediaRef;
  url: string;
  title: string;
  labels: ArtworkImageLabels;
  preview?: { src: string; width: number; height: number };
};

export function ArtworkImageExpand(props: ImageProps) {
  const { url, labels } = props;
  const location = useLocation(), navigate = useNavigate();
  const open = location.state?.artworkOriginalImage?.url === url;
  const [present, setPresent] = useState(open);
  useEffect(() => {
    if (open) { setPresent(true); return; }
    const timer = window.setTimeout(() => setPresent(false), window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 180);
    return () => window.clearTimeout(timer);
  }, [open]);
  const show = () => navigate(`${location.pathname}${location.search}${location.hash}`, {
    state: { ...location.state, artworkOriginalImage: { url } }, replace: open, preventScrollReset: true,
  });
  return <><button type="button" className="artwork-image-expand" aria-label={labels.expand} title={labels.expand} aria-haspopup="dialog" onClick={show}><Expand size={21} aria-hidden="true"/></button>
    {(open || present) && <OriginalImage {...props} key={url} active={open} onClose={() => { if (open) navigate(-1); }}/>}</>;
}

function OriginalImage({ active, url, title, labels, onClose, mediaRef, preview }: ImageProps & { active: boolean; onClose: () => void }) {
  const { fresh, retry } = useMediaRenewal(url, mediaRef);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [failed, setFailed] = useState(false);
  const mobile = useMobileViewport();
  const pan = useArtworkImagePan();
  const source = fresh?.image_url ?? url;
  const [decoded, setDecoded] = useState<string>();
  const [showPreview, setShowPreview] = useState(Boolean(preview));
  const ready = decoded === source;
  const transform = mobile && pan.view.scale > 1
    ? `translate(${pan.view.x}px,${pan.view.y}px) scale(${pan.view.scale})` : undefined;

  // The loaded detail candidate stays over the full image until its pixels are ready.
  // A late decode must never reveal a replacement URL or a closed viewer.
  async function reveal(image: HTMLImageElement) {
    try {
      await image.decode?.();
    } catch {
      if (image === pan.image.current) setFailed(true);
      return;
    }
    if (image === pan.image.current) setDecoded(source);
  }

  useEffect(() => {
    if (!ready || !showPreview) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setShowPreview(false);
      return;
    }
    const timer = window.setTimeout(() => setShowPreview(false), 200);
    return () => window.clearTimeout(timer);
  }, [ready, showPreview]);
  usePageScrollLock(true);
  useLayoutEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current; node?.showModal(); close.current?.focus({ preventScroll: true });
    return () => { node?.close(); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return createPortal(<dialog ref={dialog} className="artwork-original-dialog" data-closing={!active} aria-label={title} aria-modal="true" onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }} onTouchStart={event => event.stopPropagation()} onTouchEnd={event => event.stopPropagation()} onTouchCancel={event => event.stopPropagation()} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <button className="artwork-original-close" ref={close} type="button" aria-label={labels.close} title={labels.close} onClick={onClose}><X size={23}/></button>
    <div className="artwork-original-viewport" data-artwork-pan={mobile || undefined}
      onPointerDown={mobile ? pan.start : undefined} onPointerMove={mobile ? pan.move : undefined}
      onPointerUp={mobile ? pan.end : undefined} onPointerCancel={mobile ? pan.end : undefined}
      onLostPointerCapture={mobile ? pan.end : undefined}
      onClick={event => { if (event.target === event.currentTarget && (!mobile || !pan.dragged.current)) onClose(); }}>
      {showPreview && preview && <img {...artworkImageProtection} className="artwork-original-preview"
        aria-hidden="true" alt="" src={preview.src} data-ready={ready}
        style={{ transform, width: preview.height > 0 ? `min(100%, ${preview.width}px, ${100 * preview.width / preview.height}cqh)` : undefined }}
        onError={() => setShowPreview(false)}/>}
      {failed ? <div className="artwork-original-failure" role="status">{labels.failed}
        {labels.retry && <button type="button" className="text-button" onClick={() => setFailed(false)}>{labels.retry}</button>}
      </div> : <img {...artworkImageProtection} className="artwork-original-image" ref={pan.image}
        key={source} data-ready={ready} style={{ transform }} src={source} alt={title} decoding="async"
        onLoad={event => void reveal(event.currentTarget)} onError={() => retry(() => setFailed(true))}/>}
    </div>
  </dialog>, document.body);
}
