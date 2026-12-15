import { CircleAlert, CircleCheck } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./confirmation.css";

export const successDuration = 2000;
export const errorDuration = 6000;
export type Notice = { message: string; kind: "success" | "error" };

export function FeedbackToast({ message, kind }: Notice) {
  const toast = useRef<HTMLDivElement>(null);
  const topLayer = typeof HTMLElement.prototype.showPopover === "function";
  useLayoutEffect(() => {
    if (topLayer && !toast.current?.matches(":popover-open")) toast.current?.showPopover();
  }, [topLayer, message, kind]);

  return <div ref={toast} popover={topLayer ? "manual" : undefined} className="confirmation-success"
    data-kind={kind} role={kind === "error" ? "alert" : "status"}>
    {kind === "error" ? <CircleAlert size={21} aria-hidden="true"/> : <CircleCheck size={21} aria-hidden="true"/>}
    <span>{message}</span>
  </div>;
}

// Keep a failed action accessible inside its modal while the user retries.
export function DialogActionError({ message }: { message: string }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), errorDuration);
    return () => window.clearTimeout(timer);
  }, [message]);
  return visible ? <FeedbackToast kind="error" message={message}/> : null;
}
