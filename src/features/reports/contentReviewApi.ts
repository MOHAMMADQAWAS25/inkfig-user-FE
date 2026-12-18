import { mainApiBaseUrl, requestJson } from "../../api/httpClient";

import type { PreviewSizes } from "../works/usePreviewImage";

export type ContentReviewStatus = "pending" | "approved" | "rejected";
export type ContentReviewItem = {
  work_id: string;
  owner_user_id?: string;
  title: string;
  artist_name: string;
  artist_avatar_url?: string | null;
  image_url: string | null;
  preview_sizes?: PreviewSizes;
  has_private_thumbnail?: boolean;
  video_url?: string | null;
  video_duration_ms?: number | null;
  is_video?: boolean;
  video_timestamp_ms?: number | null;
  status: ContentReviewStatus;
  created_at: string;
  reviewed_at?: string | null;
  reviewer_name?: string | null;
};
export function reviewThumbnailUrl(item: ContentReviewItem) {
  if (item.status !== "pending" || !item.has_private_thumbnail) return item.image_url;
  return `${mainApiBaseUrl.replace(/\/$/, "")}/works/content-review/${encodeURIComponent(item.work_id)}/thumbnail`;
}

type ContentReviewPage = { items: ContentReviewItem[]; next_cursor: number | null };

export async function getContentReview(status: ContentReviewStatus, cursor: number, signal?: AbortSignal): Promise<ContentReviewPage> {
  const query = new URLSearchParams({ status, cursor: String(cursor) });
  return (await requestJson<ContentReviewPage>(mainApiBaseUrl, "GET", "/works/content-review?" + query, { signal })).data;
}

export async function decideContentReview(id: string, status: Exclude<ContentReviewStatus, "pending">): Promise<void> {
  await requestJson<null>(mainApiBaseUrl, "PATCH", "/works/content-review/" + encodeURIComponent(id), { body: { status } });
}

export type ContentReviewCounts = Record<ContentReviewStatus, number>;

export async function getContentReviewCounts(signal?: AbortSignal): Promise<ContentReviewCounts> {
  const { data } = await requestJson<{ pending_count: number; approved_count: number; rejected_count: number }>(
    mainApiBaseUrl, "GET", "/works/content-review/pending-count", { signal },
  );
  return { pending: data.pending_count, approved: data.approved_count, rejected: data.rejected_count };
}
