import { describeActionError } from "../../api/describeActionError";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, CircleAlert, CloudUpload, LoaderCircle, X } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useI18n } from "../../i18n/I18nProvider";
import { getEligibleExhibitions } from "../exhibitions/exhibitionApi";
import { encodeVideo, needsVideoEncoding, sendLocalVideo, type VideoUploadInput } from "./backgroundVideoUpload";
import { getWork, publishUploadedWork, uploadWork } from "./worksApi";
import { isMovSource } from "./videoSource";
import { WorkImageDimensionsError } from "./workImageDimensions";
import "./videoUploadToast.css";

export const VIDEO_ARTWORK_PUBLISHED = "inkfig:video-artwork-published";
export type VideoArtworkPublished = { ownerId: string; workId: string; exhibitionId?: string };

type Phase = "preparing" | "compressing" | "uploading" | "publishing" | "success" | "error";
const phaseLabel = {
  preparing: "works.backgroundPreparing", compressing: "works.backgroundCompressing",
  uploading: "works.backgroundUploading", publishing: "works.backgroundPublishing",
  success: "works.backgroundSuccess", error: "works.backgroundFailed",
} as const;
type ArtworkUploadInput = Omit<VideoUploadInput, "poster" | "width" | "height" | "duration" | "trim"> | VideoUploadInput;
const photoLabels = {
  ...phaseLabel, preparing: "works.photoPreparing", uploading: "works.photoUploading", error: "works.photoFailed",
} as const;
type Toast = { phase: Phase; photo?: boolean; progress?: number | null; error?: string; exhibition?: boolean };
type Job = {
  ownerId: string;
  key: string;
  input: ArtworkUploadInput;
  prepared?: File;
  draftId?: string;
  publishedId?: string;
  controller?: AbortController;
};

const localReview = import.meta.env.DEV && import.meta.env.MODE === "video-review";
const VideoUploadContext = createContext<{ locked: boolean; start: (input: ArtworkUploadInput) => boolean } | null>(null);

export function useVideoUpload() {
  return useContext(VideoUploadContext);
}

export function VideoUploadProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const { t } = useI18n();
  const client = useQueryClient();
  const ownerId = session?.userId;
  const current = useRef<Job | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const [toast, setToast] = useState<Toast | null>(null);

  useLayoutEffect(() => {
    if (current.current && current.current.ownerId !== ownerId) {
      current.current.controller?.abort();
      current.current = null;
    }
    window.clearTimeout(timer.current);
    setToast(null);
  }, [ownerId]);
  useEffect(() => () => {
    current.current?.controller?.abort();
    current.current = null;
    window.clearTimeout(timer.current);
  }, []);

  async function run(job: Job) {
    if (job.controller || current.current !== job) return;
    const controller = new AbortController();
    job.controller = controller;
    const { signal } = controller;
    const videoInput = "poster" in job.input ? job.input : null;
    const show = (value: Toast) => {
      value = { ...value, photo: !videoInput };
      if (current.current !== job || signal.aborted) return;
      setToast(previous => previous?.phase === value.phase && previous.progress === value.progress &&
        previous.photo === value.photo && previous.error === value.error && previous.exhibition === value.exhibition ? previous : value);
    };
    show({ phase: "preparing" });
    try {
      await new Promise<void>(resolve => window.setTimeout(resolve, 0));
      signal.throwIfAborted();
      if (job.input.exhibitionId && !job.draftId) {
        const eligible = await getEligibleExhibitions(0, job.input.exhibitionId, signal);
        if (!eligible.items.length) throw new Error(t("exhibitions.notAvailable"));
      }
      if (!job.prepared) {
        if (videoInput && needsVideoEncoding(videoInput)) {
          show({ phase: "compressing" });
          try {
            job.prepared = await encodeVideo(videoInput, signal);
          } catch (error) {
            if (isMovSource(job.input.file) && !signal.aborted) throw new Error(t("works.movProcessingFailed"));
            throw error;
          }
        } else {
          job.prepared = job.input.file;
        }
      }
      signal.throwIfAborted();
      const onProgress = (progress: number | null) => show({ phase: "uploading", progress });
      if (!job.publishedId) {
        if (job.draftId) {
          show({ phase: "publishing" });
          const existing = job.input.exhibitionId ? null : await getWork(job.draftId, signal).catch(() => null);
          signal.throwIfAborted();
          job.publishedId = existing && (!videoInput || existing.video_url) ? existing.work_id : await publishUploadedWork(job.draftId, signal);
        } else {
          show({ phase: "uploading", progress: null });
          job.publishedId = videoInput && localReview && !job.input.exhibitionId
            ? await sendLocalVideo(videoInput, job.prepared, job.key, signal, onProgress, () => show({ phase: "publishing" }))
            : await uploadWork({ ...job.input, file: job.prepared, signal, onProgress, onUploaded: id => {
                job.draftId = id;
                show({ phase: "publishing" });
              } });
        }
      }
      signal.throwIfAborted();
      void client.invalidateQueries({ queryKey: ["artwork-feed"] });
      void client.invalidateQueries({ queryKey: ["related-artworks"] });
      client.removeQueries({ queryKey: ["profile-gallery", job.ownerId, job.ownerId], exact: true });
      if (job.input.exhibitionId) {
        void client.invalidateQueries({ queryKey: ["exhibition-public-works", job.ownerId, job.input.exhibitionId] });
      }
      window.dispatchEvent(new CustomEvent<VideoArtworkPublished>(VIDEO_ARTWORK_PUBLISHED, {
        detail: { ownerId: job.ownerId, workId: job.publishedId, exhibitionId: job.input.exhibitionId },
      }));
      show({ phase: "success", exhibition: Boolean(job.input.exhibitionId) });
      current.current = null;
      timer.current = window.setTimeout(() => setToast(null), 3000);
    } catch (error) {
      if (!signal.aborted && current.current === job) {
        show({ phase: "error", error: navigator.onLine
          ? error instanceof WorkImageDimensionsError
            ? t(error.issue === "too-small" ? "works.imageTooSmall" : "works.invalidImage")
            : describeActionError(error, t, error instanceof Error ? error.message : t(videoInput ? "works.backgroundFailed" : "works.photoFailed"))
          : t("works.backgroundOffline") });
      }
      controller.abort();
    } finally {
      job.controller = undefined;
    }
  }

  function start(input: ArtworkUploadInput) {
    if (!ownerId || current.current) return false;
    window.clearTimeout(timer.current);
    const job = { ownerId, key: crypto.randomUUID(), input };
    current.current = job;
    void run(job);
    return true;
  }

  function dismiss() {
    window.clearTimeout(timer.current);
    current.current = null;
    setToast(null);
  }

  const locked = Boolean(toast && toast.phase !== "success");
  const context = useMemo(() => ({ locked, start }), [locked, ownerId]);
  const labels = toast?.photo ? photoLabels : phaseLabel;
  const title = toast && t(toast.phase === "success" && toast.exhibition ? "exhibitions.submitted" : labels[toast.phase]);

  return <VideoUploadContext.Provider value={context}>
    {children}
    {toast && <div className="video-upload-toast-layer">
      <aside className="video-upload-toast" data-phase={toast.phase} aria-label={t(labels.uploading)}>
        <span className="video-upload-toast-icon" aria-hidden="true">
          {toast.phase === "success" ? <Check size={20}/> : toast.phase === "error" ? <CircleAlert size={20}/> :
            toast.phase === "uploading" ? <CloudUpload size={20}/> : <LoaderCircle size={20}/>}
        </span>
        <div className="video-upload-toast-content">
          <div role={toast.phase === "error" ? "alert" : "status"}>
            <strong>{title}</strong>
            {toast.phase === "success" && !toast.exhibition && <p>{t(toast.photo ? "works.photoLive" : "works.backgroundLive")}</p>}
            {toast.phase === "error" && toast.error && <p>{toast.error}</p>}
          </div>
          {toast.phase === "uploading" && <div className="video-upload-toast-progress">
            <progress max={100} value={toast.progress ?? undefined} aria-label={t(labels.uploading)}/>
            {toast.progress != null && <span>{toast.progress}%</span>}
          </div>}
          {toast.phase === "error" && <button type="button" className="text-button" onClick={() => {
            if (current.current) void run(current.current);
          }}>{t("feed.retry")}</button>}
        </div>
        {(toast.phase === "success" || toast.phase === "error") && <button type="button" className="icon-button"
          aria-label={t("works.backgroundDismiss")} onClick={dismiss}><X size={17}/></button>}
      </aside>
    </div>}
  </VideoUploadContext.Provider>;
}
