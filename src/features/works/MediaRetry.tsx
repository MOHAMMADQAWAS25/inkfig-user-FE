import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RefreshCw } from "lucide-react";

// Render beside the card link/button so retry is independently keyboard accessible.
export function MediaRetry({ label, retry }: { label: string; retry: () => void }) {
  const marker = useRef<HTMLSpanElement>(null);
  const [host, setHost] = useState<Element | null>(null);
  useLayoutEffect(() => {
    setHost(marker.current?.closest(".artwork-pin-media, .exhibition-artwork-card") ?? null);
  }, []);
  useEffect(() => {
    window.addEventListener("online", retry, { once: true });
    return () => window.removeEventListener("online", retry);
  }, [retry]);
  return <><span hidden ref={marker} />
    {host && createPortal(<button type="button" className="media-retry-control" aria-label={label}
      onClick={event => { event.preventDefault(); event.stopPropagation(); retry(); }}>
      <RefreshCw size={17} aria-hidden="true" />{label}
    </button>, host)}
  </>;
}
