import { TransferInterrupted } from "./uploadTransport";
import { errorDuration, successDuration } from "../layout/FeedbackToast";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../../api/httpClient";
import { describeActionError } from "../../api/describeActionError";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, CircleAlert, CloudUpload, LoaderCircle, X } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { useI18n } from "../../i18n/I18nProvider";
import { getEligibleExhibitions } from "../exhibitions/exhibitionApi";
import { encodeVideo, needsVideoEncoding, sendLocalVideo, VideoPreparationError, type VideoUploadInput } from "./backgroundVideoUpload";
import { publishUploadedWork, uploadWork, waitForPublication } from "./worksApi";
import { isMovSource, isMkvSource } from "./videoSource";
import { INVALID_CLIP_DURATION } from "./videoTrim";
import { WorkImageDimensionsError } from "./workImageDimensions";
import { ContentReviewNotice } from "./ContentReviewNotice";
import "./videoUploadToast.css";

export const VIDEO_ARTWORK_PUBLISHED = "inkfig:video-artwork-published";
export type VideoArtworkPublished = { ownerId: string; workId: string; exhibitionId?: string };

type Phase = "queued" | "offline" | "reconnecting" | "preparing" | "compressing" | "uploading" | "publishing" | "success" | "error";
const phaseLabel = {
  queued: "media.queued", offline: "media.waitOnline", reconnecting: "media.retryTransfer",
  preparing: "works.backgroundPreparing", compressing: "works.backgroundCompressing",
  uploading: "works.backgroundUploading", publishing: "works.backgroundPublishing",
  success: "works.backgroundSuccess", error: "works.backgroundFailed",
} as const;
type PhotoUploadInput = Omit<VideoUploadInput, "poster" | "width" | "height" | "duration" | "trim">;
type PhotoDraft = Omit<PhotoUploadInput, "file">;
type ArtworkUploadInput = PhotoUploadInput | VideoUploadInput;
type Recovery = "retry" | "photo" | "exhibition" | "login" | "dismiss";
const photoLabels = {
  ...phaseLabel, preparing: "works.photoPreparing", uploading: "works.photoUploading", error: "works.photoFailed",
} as const;
type Toast = { phase: Phase; photo?: boolean; recovery?: Recovery; progress?: number | null; error?: string; exhibition?: boolean };
function draftFrom({ title, description, typeId, secondaryTypeId, links, exhibitionId, resubmittedFromId }: ArtworkUploadInput): PhotoDraft {
  return { title, description, typeId, secondaryTypeId, links, exhibitionId, resubmittedFromId };
}

type Job = {
  retries?: number;
  acknowledged?: "queued" | "processing";
  ownerId: string;
  key: string;
  input: ArtworkUploadInput;
  prepared?: File;
  draftId?: string;
  photoReconcile?: boolean;
  videoReconcile?: boolean;
  videoEligibilityChecked?: boolean;
  publishedId?: string;
  controller?: AbortController;
};

const localReview = import.meta.env.DEV && import.meta.env.MODE === "video-review";
const VideoUploadContext = createContext<{
  locked: boolean;
  hasPendingWork: () => boolean;
  start: (input: ArtworkUploadInput) => boolean;
  takePhotoDraft: (exhibitionId?: string, sourceId?: string) => PhotoDraft | undefined;
} | null>(null);

export function useVideoUpload() {
  return useContext(VideoUploadContext);
}

export function VideoUploadProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const { language, t } = useI18n();
  const navigate = useNavigate();
  const client = useQueryClient();
  const ownerId = session?.userId;
  const current = useRef<Job | null>(null);
  const photoDraft = useRef<{ ownerId: string; draft: PhotoDraft } | null>(null);
  const recoveryDraft = useRef<PhotoDraft | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const [toast, setToast] = useState<Toast | null>(null);
  const [reviewNotice, setReviewNotice] = useState(false);

  useLayoutEffect(() => {
    if (current.current && current.current.ownerId !== ownerId) {
      current.current.controller?.abort();
      current.current = null;
    }
    photoDraft.current = null;
    recoveryDraft.current = null;
    window.clearTimeout(timer.current);
    setToast(null);
    setReviewNotice(false);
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
        previous.photo === value.photo && previous.recovery === value.recovery && previous.error === value.error && previous.exhibition === value.exhibition ? previous : value);
    };
    show({ phase: "preparing" });
    try {
      await new Promise<void>(resolve => window.setTimeout(resolve, 0));
      signal.throwIfAborted();
      if (videoInput?.exhibitionId && !job.draftId && !job.videoEligibilityChecked) {
        const eligible = await getEligibleExhibitions(0, job.input.exhibitionId, signal);
        if (!eligible.items.length) throw new Error(t(eligible.college_mismatch ? "exhibitions.collegeMismatch" : "exhibitions.notAvailable"));
        job.videoEligibilityChecked = true;
      }
      if (!job.prepared) {
        if (videoInput) {
          if (needsVideoEncoding(videoInput)) show({ phase: "compressing" });
          if (videoInput.poster.size > 512 * 1024) throw new VideoPreparationError(t("works.videoCoverTooLarge"));
          try {
            job.prepared = await encodeVideo(videoInput, signal);
          } catch (error) {
            if (error instanceof VideoPreparationError && error.message === INVALID_CLIP_DURATION) {
              throw new VideoPreparationError(t(INVALID_CLIP_DURATION));
            }
            if (isMkvSource(job.input.file) && !signal.aborted) throw new VideoPreparationError(t("works.mkvProcessingFailed"));
            if (isMovSource(job.input.file) && !signal.aborted) throw new VideoPreparationError(t("works.movProcessingFailed"));
            throw error;
          }
        } else {
          job.prepared = job.input.file;
        }
      }
      signal.throwIfAborted();
      const onProgress = (progress: number | null) => show({ phase: "uploading", progress });
      let pendingReview = false;
      const onReview = () => { pendingReview = true; };
      const onStage = (stage: "queued" | "processing") => {
        if (job.acknowledged === stage) return;
        job.acknowledged = stage;
        show({ phase: stage === "queued" ? "queued" : "publishing" });
      };
      if (!job.publishedId) {
        if (job.draftId && job.acknowledged) {
          // An accepted job needs only a status check after a connection drop.
          show({ phase: job.acknowledged === "queued" ? "queued" : "publishing" });
          const status = await waitForPublication(job.draftId, signal, onStage);
          if (status === "pending_review" && !job.input.exhibitionId) onReview();
          job.publishedId = job.draftId;
        } else if (job.draftId && (videoInput ? !job.videoReconcile : !job.photoReconcile)) {
          show({ phase: "publishing" });
          job.publishedId = await publishUploadedWork(job.draftId, signal, videoInput ? "video" : true,
            job.input.exhibitionId ? undefined : onReview, onStage);
        } else {
          show({ phase: "uploading", progress: null });
          job.publishedId = videoInput && localReview && !job.input.exhibitionId
            ? await sendLocalVideo(videoInput, job.prepared, job.key, signal, onProgress, () => show({ phase: "publishing" }))
            : await uploadWork({ ...job.input, file: job.prepared, signal, onProgress, onReview, onStage, videoUploadKey: videoInput ? job.key : undefined, onVideoPrepared: id => {
                job.draftId = id;
                job.videoReconcile = true;
              }, photoUploadKey: videoInput ? undefined : job.key, photoDraftId: videoInput ? undefined : job.draftId, onPhotoPrepared: id => {
                job.draftId = id;
                job.photoReconcile = true;
              }, onUploaded: id => {
                job.draftId = id;
                job.photoReconcile = false;
                job.videoReconcile = false;
                show({ phase: "publishing" });
              } });
        }
      }
      signal.throwIfAborted();
      if (pendingReview) {
        current.current = null;
        setToast(null);
        if (!job.input.exhibitionId) setReviewNotice(true);
        return;
      }
      void client.invalidateQueries({ queryKey: ["artwork-feed"] });
      void client.invalidateQueries({ queryKey: ["work-types", "feed"] });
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
      timer.current = window.setTimeout(() => setToast(null), successDuration);
    } catch (error) {
      if (!signal.aborted && current.current === job) {
        // Replay the same logical upload. The server reconciles its draft and storage state.
        const interrupted = error instanceof TransferInterrupted || (error instanceof ApiError && error.status === 0);
        if (interrupted && (job.retries ?? 0) < 2) {
          job.retries = (job.retries ?? 0) + 1;
          show({ phase: navigator.onLine ? "reconnecting" : "offline" });
          controller.abort();
          return;
        }
        if (error instanceof ApiError && error.status !== 0) job.acknowledged = undefined;
        let recovery: Recovery = "retry";
        let message = describeActionError(error, t, error instanceof Error ? error.message :
          t(videoInput ? "works.backgroundFailed" : "works.photoFailed"));
        if (!videoInput) {
          if (error instanceof WorkImageDimensionsError) {
            recovery = "photo";
            message = t(error.issue === "too-small" ? "works.imageTooSmall" : error.issue === "too-large" ? "works.resizeFailed" : "works.invalidImage");
          } else if (error instanceof ApiError) {
            if (error.status === 401) recovery = "login";
            else if (job.input.exhibitionId && (error.status === 403 ||
              (error.status === 409 && error.message !== "Photo publication is in progress.") ||
              (error.status === 404 && error.message === "Exhibition not found."))) {
              recovery = "exhibition";
              message = t("exhibitions.notAvailable");
            } else if (error.status === 403) recovery = "dismiss";
            else if ([400, 413, 415, 422].includes(error.status)) recovery = "photo";
            else if (error.status === 404 && job.draftId && !job.photoReconcile) job.photoReconcile = true;
            else if (error.status === 404) recovery = job.input.exhibitionId ? "exhibition" : "photo";
          }
          if (recovery === "photo" || recovery === "exhibition") recoveryDraft.current = draftFrom(job.input);
        }
        if (videoInput) {
          if (error instanceof VideoPreparationError || (error instanceof ApiError && [413, 415, 422].includes(error.status))) {
            recovery = "photo";
            recoveryDraft.current = draftFrom(job.input);
          } else if (error instanceof ApiError && error.status === 401) {
            recovery = "login";
          } else if (error instanceof ApiError && job.draftId && error.status === 404 &&
              error.message === "Work not found.") {
            job.videoReconcile = true;
          }
        }
        if (job.input.resubmittedFromId && error instanceof ApiError && [403,404,409].includes(error.status)
          && !error.message.includes("publication is in progress")) {
          recovery = "exhibition";
          recoveryDraft.current = draftFrom(job.input);
          message = error.message === "Only the latest rejected attempt can be resubmitted."
            ? t("attempts.retryUnavailable") : t("exhibitions.notAvailable");
        }
        if (error instanceof ApiError && error.status === 403 &&
            ["Public publishing is blocked for this account.", "Participation in all exhibitions is blocked for this account."].includes(error.message)) {
          recovery = "dismiss";
          message = describeActionError(error, t, message);
        }
        if (error instanceof ApiError && error.status === 409 &&
            error.message === "Resubmission is not allowed for this entry.") {
          message = t("attempts.notAllowed");
        }
        show({ phase: "error", recovery, error: recovery === "retry" && !navigator.onLine
          ? t("works.backgroundOffline") : message });
        if (recovery !== "retry") current.current = null;
      }
      controller.abort();
    } finally {
      job.controller = undefined;
    }
  }

  useEffect(() => {
    if (toast?.phase !== "offline" && toast?.phase !== "reconnecting") return;
    const job = current.current;
    if (!job || job.ownerId !== ownerId) return;
    function resume() {
      if (!job || current.current !== job) return;
      if (navigator.onLine) void run(job);
      else setToast({ ...toast, phase: "offline" });
    }
    const delay = job.retries === 1 ? 1200 : 4000;
    const timeout = navigator.onLine ? window.setTimeout(resume, delay) : undefined;
    window.addEventListener("online", resume);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("online", resume);
    };
  }, [toast, ownerId]);

  function start(input: ArtworkUploadInput) {
    if (!ownerId || current.current) return false;
    window.clearTimeout(timer.current);
    recoveryDraft.current = null;
    const job = { ownerId, key: crypto.randomUUID(), input };
    current.current = job;
    void run(job);
    return true;
  }

  function dismiss() {
    window.clearTimeout(timer.current);
    current.current?.controller?.abort();
    current.current = null;
    recoveryDraft.current = null;
    setToast(null);
  }

  function takePhotoDraft(exhibitionId?: string, sourceId?: string) {
    const saved = photoDraft.current;
    if (!saved || saved.ownerId !== ownerId || saved.draft.exhibitionId !== exhibitionId || saved.draft.resubmittedFromId !== sourceId) return;
    photoDraft.current = null;
    return saved.draft;
  }

  function recover(action: Recovery) {
    if (action === "retry") {
      if (current.current) void run(current.current);
      return;
    }
    const draft = recoveryDraft.current ?? (current.current && draftFrom(current.current.input));
    dismiss();
    if (action === "photo" && draft && ownerId) {
      photoDraft.current = { ownerId, draft };
      const query = draft.exhibitionId ? "?exhibition=" + encodeURIComponent(draft.exhibitionId) + (draft.resubmittedFromId ? "&resubmit=" + encodeURIComponent(draft.resubmittedFromId) : "") : "";
      navigate("/" + language + "/upload" + query);
    } else if (action === "exhibition" && draft?.exhibitionId) {
      navigate("/" + language + "/exhibition/" + draft.exhibitionId);
    } else if (action === "login") navigate("/" + language + "/login");
  }

  useEffect(() => {
    // Never expire a retry button or discard an upload draft on a timer.
    if (toast?.phase !== "error" || toast.recovery !== "dismiss") return;
    const timeout = window.setTimeout(() => setToast(null), errorDuration);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const locked = Boolean(toast && (toast.phase === "error" ? toast.recovery === "retry" : toast.phase !== "success"));
  const context = useMemo(() => ({
    locked, start, takePhotoDraft,
    hasPendingWork: () => Boolean(current.current || photoDraft.current || recoveryDraft.current),
  }), [locked, ownerId, t]);
  const recovery = toast?.recovery;
  const recoveryLabel = { retry: "feed.retry", photo: "works.chooseAnotherFile", exhibition: "exhibitions.backToExhibition", login: "auth.signIn" } as const;
  const labels = toast?.photo ? photoLabels : phaseLabel;
  const title = toast && t(toast.phase === "success" && toast.exhibition ? "exhibitions.submitted" : labels[toast.phase]);

  return <VideoUploadContext.Provider value={context}>
    {children}
    {reviewNotice ? <ContentReviewNotice onClose={() => setReviewNotice(false)}/> : null}
    {toast && <div className="video-upload-toast-layer">
      <aside className="video-upload-toast" data-phase={toast.phase} aria-label={t(labels.uploading)}>
        <span className="video-upload-toast-icon" aria-hidden="true">
          {toast.phase === "success" ? <Check size={20}/> : toast.phase === "error" ? <CircleAlert size={20}/> :
            toast.phase === "uploading" ? <CloudUpload size={20}/> : <LoaderCircle size={20}/>}
        </span>
        <div className="video-upload-toast-content">
          <div role={toast.phase === "error" ? "alert" : "status"}>
            <strong dir="auto">{title}</strong>
            {toast.phase === "publishing" && !localReview ? <p>{t(toast.photo ? "media.checking" : "contentReview.checkingVideo")}</p> : null}
            {toast.phase === "success" && !toast.exhibition && <p>{t(toast.photo ? "works.photoLive" : "works.backgroundLive")}</p>}
            {toast.phase === "error" && toast.error && <p>{toast.error}</p>}
          </div>
          {toast.phase === "uploading" && <div className="video-upload-toast-progress">
            <progress max={100} value={toast.progress ?? undefined} aria-label={t(labels.uploading)}/>
            {toast.progress != null && <span>{toast.progress}%</span>}
          </div>}
          {toast.phase === "error" && recovery && recovery !== "dismiss" &&
            <button type="button" className="text-button" onClick={() => recover(recovery)}>{t(recoveryLabel[recovery])}</button>}
          {(recovery === "retry" || toast.phase === "offline") && !current.current?.draftId &&
            <button type="button" className="text-button" onClick={() => recover("photo")}>{t("media.restoreDraft")}</button>}
        </div>
        {(toast.phase === "success" || toast.phase === "error" || toast.phase === "offline" || toast.phase === "reconnecting") && <button type="button" className="icon-button"
          aria-label={t("works.backgroundDismiss")} onClick={dismiss}><X size={17}/></button>}
      </aside>
    </div>}
  </VideoUploadContext.Provider>;
}
