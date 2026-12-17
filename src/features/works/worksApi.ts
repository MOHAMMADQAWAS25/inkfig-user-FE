import { ApiError, mainApiBaseUrl, requestJson } from "../../api/httpClient";
import { validateWorkImageDimensions } from "./workImageDimensions";
import { isAvailableWorkType, sortWorkTypes } from "./workCategories";
import { cacheWorkTypes, readCachedWorkTypes } from "./workTypesCache";
import type { RatingTotals, WorkRatingSummary } from "../exhibitions/exhibitionRatingTypes";
import { sendWithUploadProgress } from "./uploadTransport";
export type WorkExhibition = { exhibition_id: string; name: string; year: number; rating?: RatingTotals };

export type WorkTypeGroup = { group_id: string; name_en: string; name_ar: string; position: number };
export type WorkType = {
  type_id: string;
  code: string;
  name_en: string;
  name_ar: string;
  group?: WorkTypeGroup;
  position?: number;
  direct_selection?: boolean;
};

const categoryIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function setCategoryFilter(query: URLSearchParams, category?: string) {
  if (category?.startsWith("group:")) {
    query.set("group_id", category.slice(6));
    return;
  }
  if (category) query.set(categoryIdPattern.test(category) ? "type_id" : "type_code", category);
}
export type WorkLink = { url: string; label: string | null };
export type ImageMedia = { url: string; width: number; height: number; dominantColor: string; sizes: { w: number; url: string }[] };
export type Work = { regular_work?: boolean | null; exhibition_rating?: WorkRatingSummary | null; has_exhibition?: boolean; exhibitions?: WorkExhibition[]; work_id: string; owner_user_id: string; artist_name: string; artist_avatar_url?: string | null; type_id: string; secondary_type_id?: string | null; secondary_type_name_en?: string | null; secondary_type_name_ar?: string | null; type_name_en: string; type_name_ar: string; title: string; description: string; links: WorkLink[]; image_url: string; video_url?: string; video_duration_ms?: number | null; mime_type: string; like_count: number; liked_by_me: boolean; saved_by_me: boolean; created_at: string; search_rank?: number | null; similarity_score?: number | null };
export type FeedWork = Work & { mediaRef?: import("./useMediaRenewal").MediaRef; media?: ImageMedia | null };
export type WorkPage = { search_receipt?: string | null; items: FeedWork[]; next_cursor: string | number | null };
export type InfiniteFeedPage = { searchReceipt?: string | null; items: FeedWork[]; nextCursor: string | number | null; hasNextPage: boolean };

export async function getFeed(typeCode?: string, cursor?: string, ownerUserId?: string, signal?: AbortSignal): Promise<InfiniteFeedPage> {
  const query = new URLSearchParams({ limit: "20" });
  setCategoryFilter(query, typeCode);
  if (cursor) query.set("cursor", cursor);
  if (ownerUserId) query.set("owner_user_id", ownerUserId);
  const page = (await requestJson<InfiniteFeedPage>(mainApiBaseUrl, "GET", `/feed?${query}`, { signal })).data;
  // Details are deliberately fetched only when opening a card.
  return { ...page, items: page.items.map(item => ({ ...item, description: "", links: [] })) };
}
export const MAX_WORK_FILE_SIZE = 10 * 1024 * 1024;
export const WORK_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

export type WorkFileError = "empty" | "too-large" | "unsupported";

export function validateWorkFile(file: Pick<File, "size" | "type">): WorkFileError | null {
  if (file.size <= 0) return "empty";
  if (file.size > MAX_WORK_FILE_SIZE) return "too-large";
  if (!WORK_IMAGE_TYPES.includes(file.type as (typeof WORK_IMAGE_TYPES)[number])) return "unsupported";
  return null;
}

export function isValidWorkUrl(value: string): boolean {
  if (value.trim() === "") return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
export type GalleryWallWork = {
  work_id: string;
  title: string;
  artist_name: string;
  width: number;
  height: number;
  sizes: ImageMedia["sizes"];
  like_count: number;
};

export async function getGalleryWallWorks(signal: AbortSignal): Promise<GalleryWallWork[]> {
  return (await requestJson<GalleryWallWork[]>(mainApiBaseUrl, "GET", "/works/most-liked", { signal })).data;
}

export async function getWorks(typeCode?: string, cursor?: string, ownerUserId?: string): Promise<WorkPage> {
  const query = new URLSearchParams();
  setCategoryFilter(query, typeCode);
  if (cursor) query.set("before", cursor);
  if (ownerUserId) query.set("owner_user_id", ownerUserId);
  const suffix=query.size?`?${query.toString()}`:"";
  return (await requestJson<WorkPage>(mainApiBaseUrl, "GET", `/works${suffix}`)).data;
}
export async function getWork(id: string, signal?: AbortSignal, exhibitionId?: string): Promise<FeedWork> {
  const context = exhibitionId ? `?exhibition_id=${encodeURIComponent(exhibitionId)}` : "";
  const result = (await requestJson<FeedWork>(mainApiBaseUrl, "GET", `/works/${id}${context}`, { signal })).data;
  return exhibitionId ? { ...result, mediaRef: { workId: id, exhibitionId } } : result;
}
export async function searchWorks(queryText: string, typeCode?: string, cursor?: number, ownerUserId?: string, signal?:AbortSignal): Promise<WorkPage> {
  const query = new URLSearchParams({ query: queryText });
  setCategoryFilter(query, typeCode);
  if (cursor !== undefined) query.set("cursor", String(cursor));
  if (ownerUserId) query.set("owner_user_id", ownerUserId);
  const page = (await requestJson<WorkPage>(mainApiBaseUrl, "GET", `/works/search?${query.toString()}`, {signal})).data;
  return {...page,items:[...page.items].sort((left, right) => (left.search_rank ?? Number.MAX_SAFE_INTEGER) - (right.search_rank ?? Number.MAX_SAFE_INTEGER))};
}
function cursorSuffix(cursor?:string){return cursor?`?before=${encodeURIComponent(cursor)}`:"";}
export async function getMyWorks(cursor?:string): Promise<WorkPage> { return (await requestJson<WorkPage>(mainApiBaseUrl,"GET",`/works/me${cursorSuffix(cursor)}`)).data; }
export async function getUserWorks(userId:string,cursor?:string): Promise<WorkPage> { return (await requestJson<WorkPage>(mainApiBaseUrl,"GET",`/works/users/${userId}${cursorSuffix(cursor)}`)).data; }
export async function getLikedWorks(cursor?:string): Promise<WorkPage> { return (await requestJson<WorkPage>(mainApiBaseUrl,"GET",`/works/likes${cursorSuffix(cursor)}`)).data; }
export async function getSavedWorks(cursor?:string): Promise<WorkPage> { return (await requestJson<WorkPage>(mainApiBaseUrl,"GET",`/works/saves${cursorSuffix(cursor)}`)).data; }
let pendingWorkTypes: Promise<WorkType[]> | null = null;
export async function deleteWorkType(typeId: string): Promise<void> {
  await requestJson<null>(mainApiBaseUrl, "DELETE", `/works/types/${encodeURIComponent(typeId)}`);
  await pendingWorkTypes?.catch(() => undefined);
  const cached = readCachedWorkTypes();
  if (cached) cacheWorkTypes(cached.filter(type => type.type_id !== typeId));
}
export async function createWorkType(nameEn: string, nameAr: string, groupId: string): Promise<WorkType> {
  return saveWorkType(nameEn, nameAr, groupId);
}

export async function editWorkType(typeId: string, nameEn: string, nameAr: string, groupId: string): Promise<WorkType> {
  return saveWorkType(nameEn, nameAr, groupId, typeId);
}

async function saveWorkType(nameEn: string, nameAr: string, groupId: string, typeId?: string): Promise<WorkType> {
  const path = typeId ? `/works/types/${encodeURIComponent(typeId)}` : "/works/types";
  const { data } = await requestJson<WorkType>(mainApiBaseUrl, typeId ? "PATCH" : "POST", path, {
    body: { name_en: nameEn, name_ar: nameAr, group_id: groupId },
  });
  // Finish any earlier read before publishing the updated catalog to the cache.
  await pendingWorkTypes?.catch(() => undefined);
  const cached = readCachedWorkTypes();
  if (cached) cacheWorkTypes(sortWorkTypes([...cached.filter(type => type.type_id !== data.type_id), data]));
  return data;
}

export async function getWorkTypeGroups(): Promise<WorkTypeGroup[]> {
  return (await requestJson<WorkTypeGroup[]>(mainApiBaseUrl, "GET", "/works/types/groups")).data;
}

export async function deleteWorkTypeGroup(groupId: string): Promise<void> {
  await requestJson<null>(mainApiBaseUrl, "DELETE", `/works/types/groups/${encodeURIComponent(groupId)}`);
}

export async function saveWorkTypeGroup(group: Omit<WorkTypeGroup, "group_id">, groupId?: string): Promise<WorkTypeGroup> {
  const path = groupId ? `/works/types/groups/${encodeURIComponent(groupId)}` : "/works/types/groups";
  const { data } = await requestJson<WorkTypeGroup>(mainApiBaseUrl, groupId ? "PATCH" : "POST", path, { body: group });
  await pendingWorkTypes?.catch(() => undefined);
  const cached = readCachedWorkTypes();
  if (cached) cacheWorkTypes(sortWorkTypes(cached.map(type => type.group?.group_id === data.group_id ? { ...type, group: data } : type)));
  return data;
}

export async function getFeedWorkTypes(): Promise<WorkType[]> {
  // Upload and administration use the full catalog in session storage.
  const { data } = await requestJson<WorkType[]>(mainApiBaseUrl, "GET", "/works/types?feed_only=true");
  return sortWorkTypes(data.filter(isAvailableWorkType));
}

export function getWorkTypes(): Promise<WorkType[]> {
  const cached = readCachedWorkTypes();
  return cached ? Promise.resolve(cached) : refreshWorkTypes();
}

export function refreshWorkTypes(): Promise<WorkType[]> {
  if (!pendingWorkTypes) pendingWorkTypes = requestJson<WorkType[]>(mainApiBaseUrl, "GET", "/works/types")
    .then(({ data }) => {
      const types = sortWorkTypes(data.filter(isAvailableWorkType));
      cacheWorkTypes(types);
      return types;
    })
    .finally(() => { pendingWorkTypes = null; });
  return pendingWorkTypes;
}
export async function getOriginalDownload(workId: string): Promise<string> {
  const result = await requestJson<{ download_url: string }>(
    mainApiBaseUrl, "GET", `/works/${encodeURIComponent(workId)}/original-download`,
  );
  return result.data.download_url;
}

const validatedPhotos = new WeakSet<File>();

export async function uploadWork(input: {typeId:string; secondaryTypeId?:string; title:string; description:string; links:{label:string;url:string}[]; file:File; poster?:Blob; exhibitionId?:string; resubmittedFromId?:string; videoUploadKey?:string; onVideoPrepared?:(id:string)=>void; photoUploadKey?:string; photoDraftId?:string; onPhotoPrepared?:(id:string)=>void; onUploaded?:(id:string)=>void; onStage?:PublicationStageHandler; onReview?:()=>void; onProgress?:(percent:number|null)=>void; signal?:AbortSignal}): Promise<string> {
  if (input.poster) {
    if (!["video/mp4","video/webm"].includes(input.file.type) || input.file.size < 1 || input.file.size > 6*1024*1024) {
      throw new Error("The compressed video must fit within 6 MiB.");
    }
  } else {
    if (validateWorkFile(input.file) !== null) throw new Error("Invalid work file");
    if (!input.photoUploadKey || !validatedPhotos.has(input.file)) {
      await validateWorkImageDimensions(input.file, input.signal);
      if (input.photoUploadKey) validatedPhotos.add(input.file);
    }
  }
  const links=input.links.filter(link=>link.url.trim()).map(link=>({url:link.url.trim(),label:link.label.trim()||null}));
  if(links.length>10||links.some(link=>!isValidWorkUrl(link.url))||new Set(links.map(link=>link.url)).size!==links.length)throw new Error("Invalid work links");
  input.signal?.throwIfAborted();
  const prepared = (await requestJson<{work_id:string; upload_url:string; poster_upload_url?:string|null; photo_state?:"uploaded"|"published"|"pending_review"|null; video_state?:"published"|"pending_review"|null; upload_format?:"raw"|"multipart"}>(mainApiBaseUrl, "POST", "/works/uploads", {signal:input.signal,body:{type_id:input.typeId,secondary_type_id:input.secondaryTypeId,title:input.title,description:input.description,links,file_name:input.file.name,mime_type:input.file.type,file_size:input.file.size,poster_size:input.poster?.size,exhibition_id:input.exhibitionId,resubmitted_from_id:input.resubmittedFromId,video_upload_key:input.videoUploadKey,photo_upload_key:input.photoUploadKey,photo_draft_id:input.photoDraftId}})).data;
  if (input.videoUploadKey) input.onVideoPrepared?.(prepared.work_id);
  if (input.videoUploadKey && prepared.video_state) {
    if (prepared.video_state === "pending_review") input.onReview?.();
    return prepared.work_id;
  }
  if (input.photoUploadKey) input.onPhotoPrepared?.(prepared.work_id);
  if (input.photoUploadKey && prepared.photo_state) {
    input.onUploaded?.(prepared.work_id);
    if (prepared.photo_state === "pending_review") input.onReview?.();
    if (prepared.photo_state === "uploaded") await publishUploadedWork(prepared.work_id, input.signal, true, input.onReview, input.onStage);
    return prepared.work_id;
  }
  if (input.poster && !input.videoUploadKey && !prepared.poster_upload_url) throw new Error("Video upload is temporarily unavailable.");
  const objects = input.videoUploadKey && !prepared.upload_url ? [] : [{ url: prepared.upload_url, file: input.file as Blob }];
  if (input.poster && prepared.poster_upload_url) objects.push({ url: prepared.poster_upload_url, file: input.poster });
  const transfers = objects.map(({file}) => ({ loaded: 0, total: prepared.upload_format === "raw" ? file.size : null }));
  await Promise.all(objects.map(({ url, file }, index) => uploadWorkObject(url, file, prepared.upload_format,
    input.onProgress ? (loaded, total) => {
      transfers[index] = { loaded, total: total ?? transfers[index].total };
      const expected = transfers.reduce((sum, transfer) => sum + (transfer.total ?? 0), 0);
      const received = transfers.reduce((sum, transfer) => sum + transfer.loaded, 0);
      input.onProgress?.(expected && transfers.every(transfer => transfer.total !== null)
        ? Math.max(0, Math.min(100, Math.floor(100 * received / expected))) : null);
    } : undefined, input.signal)));
  input.onUploaded?.(prepared.work_id);
  await publishUploadedWork(prepared.work_id, input.signal, input.videoUploadKey ? "video" : Boolean(input.photoUploadKey), input.onReview, input.onStage);
  return prepared.work_id;
}

async function uploadWorkObject(url:string, file:Blob, format?: "raw" | "multipart",
  onProgress?: (loaded:number, total:number|null)=>void, signal?: AbortSignal):Promise<void> {
  if (format === "raw") {
    if (onProgress) {
      await sendWithUploadProgress(url, { method:"PUT", headers:{"Content-Type":file.type}, body:file, signal, onProgress });
      onProgress(file.size, file.size);
      return;
    }
    const response = await fetch(url, { method:"PUT", headers:{"Content-Type":file.type}, body:file });
    if (!response.ok) throw new Error("Upload failed");
    return;
  }
  const body = new FormData();
  body.append("cacheControl", "0");
  body.append("", file);
  if (onProgress) {
    await sendWithUploadProgress(url, { method:"PUT", headers:{"x-upsert":"false"}, body, signal, onProgress });
    return;
  }
  const response = await fetch(url, { method:"PUT", headers:{"x-upsert":"false"}, body });
  if (!response.ok) throw new Error("Upload failed");
}

type PublicationStageHandler = (stage: "queued" | "processing") => void;
type PublicationState = { status: "queued" | "processing" | "pending_review" | "published" };

export async function waitForPublication(id: string, signal?: AbortSignal, onStage?: PublicationStageHandler): Promise<PublicationState["status"]> {
  const startedAt = Date.now();
  const deadline = startedAt + 50 * 60_000;
  while (Date.now() < deadline) {
    const elapsed = Date.now() - startedAt;
    const delay = elapsed < 30_000 ? 2_000 : elapsed < 60_000 ? 5_000 : 10_000;
    await waitForPhotoPublication(delay, signal);
    signal?.throwIfAborted();
    if (Date.now() >= deadline) break;
    const { data } = await requestJson<PublicationState>(mainApiBaseUrl, "GET",
      `/works/${encodeURIComponent(id)}/publication`, { signal });
    if (data?.status === "pending_review" || data?.status === "published") return data.status;
    if (data?.status !== "queued" && data?.status !== "processing") break;
    onStage?.(data.status);
  }
  throw new ApiError(503, "Could not confirm publication. Please retry.");
}

export async function publishUploadedWork(id:string, signal?:AbortSignal, recoverPhoto: boolean | "video" = false, onReview?: () => void, onStage?: PublicationStageHandler):Promise<string> {
  const path = `/works/${encodeURIComponent(id)}/publish?background=true`;
  async function publish(): Promise<void> {
    const result = signal
      ? await requestJson<PublicationState | null>(mainApiBaseUrl, "POST", path, { signal })
      : await requestJson<PublicationState | null>(mainApiBaseUrl, "POST", path);
    if (result.status !== 202) return;
    const status = result.data?.status;
    if (status === "pending_review") onReview?.();
    else if (status === "queued" || status === "processing") {
      onStage?.(status);
      if (await waitForPublication(id, signal, onStage) === "pending_review") onReview?.();
    } else throw new ApiError(503, "Could not confirm publication. Please retry.");
  }
  if (recoverPhoto) {
    const busy = recoverPhoto === "video" ? "Video publication is in progress." : "Photo publication is in progress.";
    for (const delay of [1000, 2000, 4000, 8000, 0]) {
      try {
        await publish();
        return id;
      } catch (error) {
        if (!delay || !(error instanceof ApiError) || error.status !== 409 ||
            error.message !== busy) throw error;
        await waitForPhotoPublication(delay, signal);
      }
    }
  }
  try {
    await publish();
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 404) throw error;
    const published = await getWork(id, signal).catch(() => null);
    if (!published?.video_url) throw error;
  }
  return id;
}
function waitForPhotoPublication(delay: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const abort = () => {
      window.clearTimeout(timer);
      reject(signal?.reason);
    };
    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", abort);
      resolve();
    }, delay);
    signal?.addEventListener("abort", abort, {once:true});
  });
}

export async function setWorkLike(id:string, liked:boolean):Promise<void> { await requestJson<null>(mainApiBaseUrl, liked ? "PUT" : "DELETE", `/works/${id}/like`); }
export async function setWorkSave(id:string, saved:boolean):Promise<void> { await requestJson<null>(mainApiBaseUrl, saved ? "PUT" : "DELETE", `/works/${id}/save`); }
export async function updateWork(id:string,input:{pendingSubmissionId?:string;typeId:string;secondaryTypeId?:string|null;title:string;description:string;links:WorkLink[]}):Promise<void>{
  const links=input.links.filter(link=>link.url.trim()).map(link=>({url:link.url.trim(),label:link.label?.trim()||null}));
  if(links.length>10||links.some(link=>!isValidWorkUrl(link.url))||new Set(links.map(link=>link.url)).size!==links.length)throw new Error("Invalid work links");
  const scope = input.pendingSubmissionId ? `?pending_submission_id=${encodeURIComponent(input.pendingSubmissionId)}` : "";
  await requestJson<null>(mainApiBaseUrl,"PATCH",`/works/${id}` + scope,{body:{type_id:input.typeId,secondary_type_id:input.secondaryTypeId,title:input.title.trim(),description:input.description.trim(),links}});
}
export async function deleteWork(id:string):Promise<void>{await requestJson<null>(mainApiBaseUrl,"DELETE",`/works/${id}`);}
export async function deleteWorkAsModerator(id:string,reason:string):Promise<void>{await requestJson<null>(mainApiBaseUrl,"DELETE",`/works/${id}/moderation`,{body:{reason:reason.trim()}});}
