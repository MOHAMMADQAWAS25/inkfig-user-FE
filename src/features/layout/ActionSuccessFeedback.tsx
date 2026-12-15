import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { errorDuration, FeedbackToast, successDuration, type Notice } from "./FeedbackToast";

const ACTION_FEEDBACK = "inkfig:action-feedback";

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
      timer = window.setTimeout(() => setNotice(null), next.kind === "error" ? errorDuration : successDuration);
    };
    window.addEventListener(ACTION_FEEDBACK, show);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(ACTION_FEEDBACK, show);
    };
  }, []);

  return notice ? createPortal(<FeedbackToast {...notice}/>, document.body) : null;
}
