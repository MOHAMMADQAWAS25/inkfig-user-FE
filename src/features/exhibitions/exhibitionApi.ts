import { mainApiBaseUrl, requestJson } from "../../api/httpClient";
import type { PreviewSizes } from "../works/usePreviewImage";
import type { FeedWork } from "../works/worksApi";
import type { RatingState } from "./exhibitionRatingTypes";

export type ExhibitionInput = {
  allowed_colleges?: string[] | null;
  name: string;
  description: string;
  event_at: string;
  event_ends_at?: string;
  participation_opens_at: string;
  participation_closes_at: string;
};
export type Exhibition = ExhibitionInput & {
  exhibition_id: string;
  creator_user_id: string;
  banner_url: string | null;
  banner_sizes?: PreviewSizes;
  logo_url?: string | null;
  participation_open: boolean;
  created_at: string;
};
export type SubmissionAttempt = {
  allow_resubmission: boolean;
  media_removed?: boolean;
  submission_id: string;
  attempt_number: number;
  resubmitted_from_id: string | null;
  next_submission_id: string | null;
  status: "pending" | "approved" | "rejected" | "removed";
  rejection_reason: string | null;
  reviewer_name: string | null;
  reviewed_at: string | null;
  created_at: string;
  media_replaced: boolean;
};

export async function getAttempts(id: string, source: string, scope: "mine" | "manage", signal?: AbortSignal) {
  const path = "/exhibitions/" + encodeURIComponent(id) + "/submissions/" + encodeURIComponent(source);
  return (await requestJson<SubmissionAttempt[]>(mainApiBaseUrl, "GET", path + "/attempts?scope=" + scope, { signal })).data;
}

export async function resubmitOriginal(id: string, source: string, body: {
  title: string; description: string; type_id: string; secondary_type_id?: string;
  links: {label: string | null; url: string}[];
}) {
  const path = "/exhibitions/" + encodeURIComponent(id) + "/submissions/" + encodeURIComponent(source);
  return (await requestJson<{submission_id: string}>(mainApiBaseUrl, "POST", path + "/resubmit", { body })).data;
}

export type Submission = {
  allow_resubmission?: boolean;
  web_check?: {
    status: "matched" | "clear" | "pending" | "retrying" | "unavailable";
    sources: {kind: "full" | "partial"; url: string; image_url?: string | null}[];
  };
  resubmitted_from_id?: string;
  next_submission_id?: string;
  attempt_number?: number;
  history_id?: number;
  action?: ReviewAction;
  actor_name?: string | null;
  removal_reason?: string | null;
  archived_preview?: boolean;
  possible_duplicate?: {
    exhibition_id: string;
    exhibition_name: string;
    submission_id: string;
    work_id: string;
    similarity: number;
  } | null;
  possible_explicit_content?: boolean;
  content_flag_timestamp_ms?: number | null;
  artwork_available?: boolean;
  media_removed?: boolean;
  exhibition_upload?: boolean;
  blocked_in_exhibition?: boolean;
  suspended?: boolean;
  restrictions?: {scope: "single" | "participation"; level: "full" | "participation";
    actor: string | null; reason: string | null; created_at: string | null; expires_at?: string | null}[];
  rating?: RatingState;
  submission_id: string;
  work_id: string;
  user_id: string;
  artist_name: string;
  artist_avatar_url?: string | null;
  title: string;
  description?: string;
  type_name_en?: string;
  type_name_ar?: string;
  image_url: string;
  preview_sizes?: PreviewSizes;
  video_url?: string | null;
  video_duration_ms?: number | null;
  status: string;
  rejection_reason: string | null;
  withdrawal_status?: "pending" | "rejected" | null;
  withdrawal_reason?: string | null;
  withdrawal_review_reason?: string | null;
  created_at: string;
};
export type Block = { user_id: string; full_name: string; reason: string; level?: "full" | "participation"; expires_at?: string | null };
export type Page<T> = { items: T[]; next_cursor: number | null };
export type ExhibitionCounts={total:number;items:{exhibition_id:string;submissions:number;withdrawals:number}[]};
export async function getExhibitionCounts(){return (await requestJson<ExhibitionCounts>(mainApiBaseUrl,"GET","/exhibitions/pending-counts")).data;}
export const exhibitionScheduleChanged = "inkfig:exhibition-schedule-changed";
export async function getNextExhibitionStart(signal?: AbortSignal): Promise<string | null> {
  const { data } = await requestJson<Page<Exhibition>>(
    mainApiBaseUrl, "GET", "/exhibitions?period=upcoming&limit=1", { signal },
  );
  return data.items[0]?.event_at ?? null;
}
export async function getSubmissionArtwork(exhibitionId: string, submissionId: string, scope: "mine" | "manage", signal?: AbortSignal): Promise<FeedWork> {
  const path = "/exhibitions/" + encodeURIComponent(exhibitionId) + "/submissions/" + encodeURIComponent(submissionId) + "/artwork?scope=" + scope;
  const work = (await requestJson<FeedWork>(mainApiBaseUrl, "GET", path, { signal })).data;
  return { ...work, mediaRef: { workId: work.work_id, exhibitionId, submissionId, scope } };
}
export async function listExhibitions(
  cursor = 0,
  period: "all" | "current" | "upcoming" | "past" | "featured" = "all",
  signal?: AbortSignal,
) {
  return (
    await requestJson<Page<Exhibition>>(
      mainApiBaseUrl,
      "GET",
      `/exhibitions?cursor=${cursor}&period=${period}`,
      { signal },
    )
  ).data;
}
export async function getExhibition(id: string) {
  return (
    await requestJson<Exhibition>(mainApiBaseUrl, "GET", `/exhibitions/${id}`)
  ).data;
}
export async function deleteExhibition(id: string) {
  await requestJson(mainApiBaseUrl, "DELETE", `/exhibitions/${id}`);
  window.dispatchEvent(new Event(exhibitionScheduleChanged));
}
export async function saveExhibition(data: ExhibitionInput & { logo_object_path?: string }, id?: string) {
  const { data: exhibition } = await requestJson<Exhibition>(
    mainApiBaseUrl,
    id ? "PUT" : "POST",
    `/exhibitions${id ? `/${id}` : ""}`,
    { body: data },
  );
  window.dispatchEvent(new Event(exhibitionScheduleChanged));
  return exhibition;
}
type EligiblePage = Page<Exhibition> & { college_mismatch?: boolean };
export async function getEligibleExhibitions(cursor = 0, exhibitionId?: string, signal?: AbortSignal) {
  const query = new URLSearchParams({ cursor: String(cursor) });
  if (exhibitionId) query.set("exhibition_id", exhibitionId);
  const path = `/exhibitions/eligible?${query}`;
  return (await (signal ? requestJson<EligiblePage>(mainApiBaseUrl, "GET", path, { signal })
    : requestJson<EligiblePage>(mainApiBaseUrl, "GET", path))).data;
}
export const reviewActions = ["submission_approved","submission_rejected","withdrawal_approved","withdrawal_rejected","work_removed","expired","withdrawn"] as const;
export type ReviewAction = typeof reviewActions[number];
export type ReviewCounts = { pending?: number; withdrawals?: number; current?: number; history: number };
export async function removeExhibitionWork(id: string, workId: string, reason: string) {
  await requestJson(mainApiBaseUrl, "POST", `/exhibitions/${id}/works/${workId}/remove`, { body: { reason } });
}
export async function getSubmissions(id: string, scope: string, cursor = 0, status?: "approved" | "pending" | "rejected" | "removed" | "withdrawal_pending" | ReviewAction, limit?: number) {
  return (
    await requestJson<Page<Submission> & {counts?: ReviewCounts}>(
      mainApiBaseUrl,
      "GET",
      `/exhibitions/${id}/submissions?scope=${scope}&cursor=${cursor}${limit ? `&limit=${limit}` : ""}${status ? `&status=${status}` : ""}`,
    )
  ).data;
}
export async function withdrawSubmission(id: string, submissionId: string, reason?: string) {
  await requestJson(mainApiBaseUrl, "POST", `/exhibitions/${id}/submissions/${submissionId}/withdrawal`, { body: { reason } });
}
export async function reviewWithdrawal(id: string, submissionId: string, status: "approved" | "rejected", reason?: string) {
  await requestJson(mainApiBaseUrl, "PATCH", `/exhibitions/${id}/submissions/${submissionId}/withdrawal`, { body: { status, reason } });
}
export async function reviewSubmission(
  id: string,
  submissionId: string,
  ...decision: [status: "approved"] | [status: "rejected", reason: string, options: {allow_resubmission: boolean; delete_media: boolean}]
) {
  await requestJson(
    mainApiBaseUrl,
    "PATCH",
    `/exhibitions/${id}/submissions/${submissionId}`,
    { body: decision[0] === "approved" ? {status: "approved"} :
      {status: "rejected", reason: decision[1], ...decision[2]} },
  );
}
type ExhibitionBlockOption = Pick<Exhibition, "exhibition_id" | "name" | "event_at"> & { reason: string | null; level?: "full" | "participation"; expires_at?: string | null };
export async function getParticipantBlocks(userId: string, cursor: number, signal: AbortSignal) {
  return (await requestJson<Page<ExhibitionBlockOption>>(mainApiBaseUrl, "GET",
    `/exhibitions/participant-blocks/${userId}?cursor=${cursor}`, { signal })).data;
}

export async function blockParticipant(
  id: string,
  userId: string,
  reason: string,
  level: "full" | "participation" = "full",
  duration_hours?: number,
) {
  await requestJson(
    mainApiBaseUrl,
    "PUT",
    `/exhibitions/${id}/blocks/${userId}`,
    { body: { reason, level, duration_hours: duration_hours ?? null } },
  );
}
export async function unblockParticipant(id: string, userId: string) {
  await requestJson(
    mainApiBaseUrl,
    "DELETE",
    `/exhibitions/${id}/blocks/${userId}`,
  );
}
export async function getBlocks(id: string, cursor = 0) {
  return (
    await requestJson<Page<Block>>(
      mainApiBaseUrl,
      "GET",
      `/exhibitions/${id}/blocks?cursor=${cursor}`,
    )
  ).data;
}
export async function prepareExhibitionLogo(file: File) {
  return uploadExhibitionImage("/exhibitions/logo-uploads", file, true);
}

export async function uploadBanner(id: string, file: File, kind: "banner" | "logo" = "banner") {
  const path = `/exhibitions/${id}/${kind}-uploads`;
  const objectPath = await uploadExhibitionImage(path, file, kind === "logo");
  await requestJson(mainApiBaseUrl, "POST", `${path}/complete`, { body: { object_path: objectPath } });
}

async function uploadExhibitionImage(path: string, file: File, isLogo: boolean) {
  if (
    !["image/png", "image/webp", ...(isLogo ? [] : ["image/jpeg"])].includes(file.type) ||
    file.size <= 0 ||
    file.size > (isLogo ? 2 : 10) * 1024 * 1024
  )
    throw new Error(isLogo ? "Select a PNG or WebP logo up to 2 MB." : "Select a JPEG, PNG or WebP image up to 10 MB.");
  const signed = (
    await requestJson<{ object_path: string; upload_url: string }>(
      mainApiBaseUrl,
      "POST",
      path,
      { body: { mime_type: file.type, file_size: file.size } },
    )
  ).data;
  const raw = new URL(signed.upload_url, window.location.origin).searchParams.has("X-Amz-Signature");
  const body = new FormData();
  if (!raw) body.append("", file);
  const response = await fetch(signed.upload_url, {
    method: "PUT",
    headers: raw ? { "Content-Type": file.type } : { "x-upsert": "false" },
    body: raw ? file : body,
  });
  if (!response.ok) throw new Error("Banner upload failed.");
  return signed.object_path;
}
