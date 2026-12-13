import { mainApiBaseUrl, requestJson } from "../../api/httpClient";

export type ContentReviewStatus = "pending" | "approved" | "rejected";
export type ContentReviewItem = {
  work_id: string;
  owner_user_id?: string;
  title: string;
  artist_name: string;
  artist_avatar_url?: string | null;
  image_url: string | null;
  video_url?: string | null;
  is_video?: boolean;
  video_timestamp_ms?: number | null;
  status: ContentReviewStatus;
  created_at: string;
};
type ContentReviewPage = { items: ContentReviewItem[]; next_cursor: number | null };

export async function getContentReview(status: ContentReviewStatus, cursor: number, signal?: AbortSignal): Promise<ContentReviewPage> {
  const query = new URLSearchParams({ status, cursor: String(cursor) });
  return (await requestJson<ContentReviewPage>(mainApiBaseUrl, "GET", "/works/content-review?" + query, { signal })).data;
}

export async function decideContentReview(id: string, status: Exclude<ContentReviewStatus, "pending">): Promise<void> {
  await requestJson<null>(mainApiBaseUrl, "PATCH", "/works/content-review/" + encodeURIComponent(id), { body: { status } });
}
