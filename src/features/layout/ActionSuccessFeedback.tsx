import { CircleCheck } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./confirmation.css";

const ACTION_SUCCESS = "inkfig:action-success";

export function showActionSuccess(message: string) {
  window.dispatchEvent(new CustomEvent(ACTION_SUCCESS, { detail: message }));
}

export function ActionSuccessFeedback() {
  const [notice, setNotice] = useState<{ message: string } | null>(null);
  useEffect(() => {
    let timer: number | undefined;
    const show = (event: Event) => {
      window.clearTimeout(timer);
      setNotice({ message: (event as CustomEvent<string>).detail });
      timer = window.setTimeout(() => setNotice(null), 2000);
    };
    window.addEventListener(ACTION_SUCCESS, show);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(ACTION_SUCCESS, show);
    };
  }, []);

  const toast = useRef<HTMLDivElement>(null);
  const topLayer = typeof HTMLElement.prototype.showPopover === "function";
  useLayoutEffect(() => {
    if (notice && topLayer && !toast.current?.matches(":popover-open")) toast.current?.showPopover();
  }, [notice, topLayer]);

  if (!notice) return null;
  return createPortal(<div ref={toast} popover={topLayer ? "manual" : undefined} className="confirmation-success" role="status">
    <CircleCheck size={21} aria-hidden="true" />
    <span>{notice.message}</span>
  </div>, document.body);
}
