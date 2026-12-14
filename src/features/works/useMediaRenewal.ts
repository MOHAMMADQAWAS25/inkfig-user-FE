import { useRef, useState } from "react";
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

// Retry the individual resource only on demand. Off-screen cards never poll.
export function useMediaRenewal(source: string, ref?: MediaRef) {
  const [replacement, setReplacement] = useState<{key: string; work: FeedWork}>();
  const last = useRef<{key: string; time: number} | null>(null);
  const path = ref ? endpoint(ref) : "";
  const key = path + "|" + source;
  function retry(failed: () => void) {
    if (!path || !/[?&](X-Amz-Signature|token)=/i.test(source)) return failed();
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
      if (work.work_id !== ref?.workId || !work.image_url || work.image_url === "data:,") return failed();
      setReplacement({ key, work });
    }).catch(failed);
  }
  return { fresh: replacement?.key === key ? replacement.work : undefined, retry };
}
