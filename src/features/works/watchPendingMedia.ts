import { ApiError, mainApiBaseUrl, requestJson } from "../../api/httpClient";
import type { FeedWork } from "./worksApi";

type Listener = (work?: FeedWork) => void;
type Watch = { listeners: Set<Listener>; stop: () => void };
const watches = new Map<string, Watch>();

// A card and its popup share one request stream, scoped to the exact public URL.
export function watchPendingMedia(path: string, workId: string, listener: Listener) {
  let watch = watches.get(path);
  if (!watch) {
    const listeners = new Set<Listener>();
    const controller = new AbortController();
    let timer: number;
    let attempts = 0;
    const schedule = () => {
      timer = window.setTimeout(check, Math.min(3000 * 2 ** attempts, 15000));
    };
    function stop() {
      window.clearTimeout(timer);
      controller.abort();
      watches.delete(path);
    }
    function finish(work?: FeedWork) {
      stop();
      for (const notify of listeners) notify(work);
    }
    async function check() {
      if (document.hidden) return schedule();
      attempts++;
      try {
        const { data } = await requestJson<FeedWork>(mainApiBaseUrl, "GET", path, { signal: controller.signal });
        if (controller.signal.aborted) return;
        if (data.work_id !== workId) return finish();
        if (data.image_url && data.image_url !== "data:,") return finish(data);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) return finish();
      }
      if (attempts >= 14) return finish();
      schedule();
    }
    watch = { listeners, stop };
    watches.set(path, watch);
    schedule();
  }
  const current = watch;
  current.listeners.add(listener);
  return () => {
    current.listeners.delete(listener);
    if (!current.listeners.size && watches.get(path) === current) current.stop();
  };
}
