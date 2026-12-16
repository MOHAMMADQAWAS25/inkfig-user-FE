import { useMediaRenewal, type MediaRef } from "./useMediaRenewal";
import { Expand, X } from "lucide-react";
import { createPortal } from "react-dom";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { usePageScrollLock } from "../layout/usePageScrollLock";
import { useMobileViewport } from "../../lib/useMobileViewport";
import { useArtworkImagePan } from "./useArtworkImagePan";
import { artworkImageProtection } from "./artworkImageProtection";

export type ArtworkImageLabels = { retryVideo?: string; retry?: string; expand: string; close: string; fit: string; actual: string; failed: string };

export function ArtworkImageExpand({ url, title, labels, mediaRef }: { mediaRef?: MediaRef; url: string; title: string; labels: ArtworkImageLabels }) {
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
    {(open || present) && <OriginalImage mediaRef={mediaRef} key={url} active={open} url={url} title={title} labels={labels} onClose={() => { if (open) navigate(-1); }}/>}</>;
}

function OriginalImage({ active, url, title, labels, onClose, mediaRef }: { mediaRef?: MediaRef; active: boolean; url: string; title: string; labels: ArtworkImageLabels; onClose: () => void }) {
  const { fresh, retry } = useMediaRenewal(url, mediaRef);
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [failed, setFailed] = useState(false);
  const mobile = useMobileViewport();
  const [actual, setActual] = useState(false);
  const [large, setLarge] = useState(false);
  const zoomed = !mobile && actual && large;
  const viewport = useRef<HTMLDivElement>(null);
  const pan = useArtworkImagePan();
  usePageScrollLock(true);
  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element || mobile || failed) return;
    function measure() {
      const image = pan.image.current;
      if (image && element) setLarge(image.naturalWidth > element.clientWidth || image.naturalHeight > element.clientHeight);
    }
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
    observer?.observe(element);
    return () => observer?.disconnect();
  }, [mobile, failed, pan.image]);
  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element || !zoomed) return;
    element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2;
    element.scrollTop = (element.scrollHeight - element.clientHeight) / 2;
    element.focus({ preventScroll: true });
  }, [zoomed]);
  useLayoutEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = dialog.current; node?.showModal(); close.current?.focus({ preventScroll: true });
    return () => { node?.close(); if (previous?.isConnected) previous.focus({ preventScroll: true }); };
  }, []);
  return createPortal(<dialog ref={dialog} className="artwork-original-dialog" data-closing={!active} aria-label={title} aria-modal="true" onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }} onTouchStart={event => event.stopPropagation()} onTouchEnd={event => event.stopPropagation()} onTouchCancel={event => event.stopPropagation()} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <button className="artwork-original-close" ref={close} type="button" aria-label={labels.close} title={labels.close} onClick={onClose}><X size={23}/></button>
    {!mobile && large && !failed && <button type="button" className="artwork-scale-toggle"
      onClick={() => setActual(value => !value)}>{zoomed ? labels.fit : labels.actual}</button>}
    <div className="artwork-original-viewport" ref={viewport} data-actual={zoomed || undefined}
      tabIndex={zoomed ? 0 : undefined} data-artwork-pan={mobile || undefined}
      onPointerDown={mobile ? pan.start : undefined} onPointerMove={mobile ? pan.move : undefined}
      onPointerUp={mobile ? pan.end : undefined} onPointerCancel={mobile ? pan.end : undefined}
      onLostPointerCapture={mobile ? pan.end : undefined}
      onClick={event => { if (event.target === event.currentTarget && (!mobile || !pan.dragged.current)) onClose(); }}>
      {failed ? <div role="status">{labels.failed}
        {labels.retry && <button type="button" className="text-button" onClick={() => setFailed(false)}>{labels.retry}</button>}
      </div> : <img {...artworkImageProtection} className="artwork-original-image" ref={pan.image}
        onLoad={event => {
          const image = event.currentTarget;
          if (viewport.current) setLarge(image.naturalWidth > viewport.current.clientWidth || image.naturalHeight > viewport.current.clientHeight);
        }}
        onClick={!mobile && large ? () => setActual(value => !value) : undefined}
        style={mobile && pan.view.scale > 1 ? { transform: `translate(${pan.view.x}px,${pan.view.y}px) scale(${pan.view.scale})` } : undefined} src={fresh?.image_url ?? url} alt={title} decoding="async" onError={() => retry(() => setFailed(true))}/>}
    </div>
  </dialog>, document.body);
}
