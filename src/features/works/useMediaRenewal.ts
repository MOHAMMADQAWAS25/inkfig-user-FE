import { useEffect, useRef, useState } from "react";
import { watchPendingMedia } from "./watchPendingMedia";
import { mainApiBaseUrl, requestJson } from "../../api/httpClient";
import type { FeedWork } from "./worksApi";

export type MediaRef = { workId: string; exhibitionId?: string; submissionId?: string; scope?: "mine" | "manage" };

function endpoint(ref: MediaRef) {
  if (ref.submissionId && ref.exhibitionId && ref.scope) {
    return "/exhibitions/" + encodeURIComponent(ref.exhibitionId) + "/submissions/" +
      encodeURIComponent(ref.submissionId) + "/artwork?scope=" + ref.scope;
  }
  return "/works/" + encodeURIComponent(ref.workId) +
    (ref.exhibitionId ? "?exhibition_id=" + encodeURIComponent(ref.exhibitionId) : "");
}

const pending = new Map<string, Promise<FeedWork>>();

export function useMediaRenewal(source: string, ref?: MediaRef, watch?: "card" | "open") {
  const [replacement, setReplacement] = useState<{key: string; work: FeedWork}>();
  const last = useRef<{key: string; time: number} | null>(null);
  const path = ref ? endpoint(ref) : "";
  const key = path + "|" + source;
  const fresh = replacement?.key === key ? replacement.work : undefined;
  const [stopped, setStopped] = useState<string>();
  const placeholder = useRef<HTMLSpanElement>(null);
  const workId = ref?.workId;
  const preparing = source === "data:," && !fresh && !ref?.submissionId && !ref?.scope;
  useEffect(() => {
    if (!watch || !preparing || !workId || stopped === key) return;
    const start = () => watchPendingMedia(path, workId, work => {
      if (work) setReplacement({ key, work });
      else setStopped(key);
    });
    if (watch === "open" || typeof IntersectionObserver === "undefined") return start();
    const element = placeholder.current;
    if (!element) return;
    let end: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) end ??= start();
      else { end?.(); end = undefined; }
    });
    observer.observe(element);
    return () => { observer.disconnect(); end?.(); };
  }, [watch, preparing, workId, path, key, stopped]);
  function retry(failed: () => void) {
    if (!path || !/[?&](X-Amz-Signature|token)=/i.test(fresh?.image_url ?? source)) return failed();
    if (last.current?.key === key && Date.now() - last.current.time < 10_000) {
      if (!pending.has(key)) failed();
      return;
    }
    last.current = { key, time: Date.now() };
    let next = pending.get(key);
    if (!next) {
      next = requestJson<FeedWork>(mainApiBaseUrl, "GET", path)
        .then(({ data }) => data)
        .finally(() => pending.delete(key));
      pending.set(key, next);
    }
    void next.then(work => {
      if (last.current?.key !== key) return;
      if (work.work_id !== ref?.workId || !work.image_url || work.image_url === "data:,"
        || (work.image_url === (fresh?.image_url ?? source) && !work.video_url && !work.media?.sizes?.length)) return failed();
      setReplacement({ key, work });
    }).catch(failed);
  }
  return { fresh, retry, placeholder, stopped: stopped === key, restart: () => setStopped(undefined) };
}
