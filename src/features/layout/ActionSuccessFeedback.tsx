import { CircleAlert, CircleCheck } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./confirmation.css";

const ACTION_FEEDBACK = "inkfig:action-feedback";
type Notice = { message: string; kind: "success" | "error" };

export function showActionSuccess(message: string) {
  showFeedback({ message, kind: "success" });
}

export function showActionError(message: string) {
  showFeedback({ message, kind: "error" });
}

function showFeedback(notice: Notice) {
  window.dispatchEvent(new CustomEvent(ACTION_FEEDBACK, { detail: notice }));
}

export function ActionSuccessFeedback() {
  const [notice, setNotice] = useState<Notice | null>(null);
  useEffect(() => {
    let timer: number | undefined;
    const show = (event: Event) => {
      window.clearTimeout(timer);
      const next = (event as CustomEvent<Notice>).detail;
      setNotice(next);
      timer = window.setTimeout(() => setNotice(null), next.kind === "error" ? 6000 : 2000);
    };
    window.addEventListener(ACTION_FEEDBACK, show);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(ACTION_FEEDBACK, show);
    };
  }, []);

  const toast = useRef<HTMLDivElement>(null);
  const topLayer = typeof HTMLElement.prototype.showPopover === "function";
  useLayoutEffect(() => {
    if (notice && topLayer && !toast.current?.matches(":popover-open")) toast.current?.showPopover();
  }, [notice, topLayer]);

  if (!notice) return null;
  return createPortal(<div ref={toast} popover={topLayer ? "manual" : undefined} className="confirmation-success" data-kind={notice.kind} role={notice.kind === "error" ? "alert" : "status"}>
    {notice.kind === "error" ? <CircleAlert size={21} aria-hidden="true" /> : <CircleCheck size={21} aria-hidden="true" />}
    <span>{notice.message}</span>
  </div>, document.body);
}
