import { getExhibition, getSubmissions, type Submission } from "../exhibitionApi";
import { exhibitionEnd } from "../exhibitionPeriod";
import { changeExhibitionRating } from "../exhibitionRatingsApi";
import { getWork, setWorkLike } from "../../works/worksApi";
import { hasPermission } from "../../../lib/permissions";
import { loadStartupSession } from "../../auth/AuthContext";
import { constrained } from "../../../lib/mediaPreference";

const user = loadStartupSession();
export const signedIn = Boolean(user);
const pageSize = 50;
const pageUrl = new URL(location.href);
export const ar = pageUrl.searchParams.get("lang") === "ar";
export const tr = (en: string, arabic: string) => (ar ? arabic : en);
export const battery = pageUrl.searchParams.get("power") === "low";
const eventId = pageUrl.searchParams.get("event") ?? "";
export const galleryLink = "/" + (ar ? "ar" : "en") + "/exhibition";
const validId = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export function publicItems(items: Submission[]) {
  return items.filter(
    (item) =>
      item.status === "approved" &&
      !item.media_removed &&
      item.artwork_available !== false &&
      item.image_url &&
      validId.test(item.work_id),
  );
}

function media(item: Submission) {
  const sizes = [...(item.preview_sizes ?? [])].sort((a, b) => a.w - b.w);
  const low = constrained() || battery;
  const preview = sizes.find((s) => s.w >= (low ? 230 : 470)) ?? sizes.at(-1);
  return {
    image: preview?.url ?? item.image_url,
    large: (low ? preview : sizes.at(-1))?.url ?? item.image_url,
    video: item.video_url || null,
  };
}

async function exhibitionItems() {
  if (!validId.test(eventId)) throw Error("Invalid exhibition");
  const event = await getExhibition(eventId);
  if (!(Date.parse(event.event_at) <= Date.now())) throw Error("Not open");
  // API pages are transport batches. Rows and focused navigation span the whole exhibition.
  const items = new Map<string, Submission>();
  let cursor = 0;
  for (;;) {
    const result = await getSubmissions(eventId, "public", cursor, undefined, pageSize);
    for (const item of publicItems(result.items)) items.set(item.submission_id, item);
    const next = result.next_cursor;
    if (next == null) break;
    if (!Number.isSafeInteger(next) || next <= cursor || next > 100000) throw Error("Invalid tour cursor");
    cursor = next;
  }
  return { event, items };
}

export async function loadRoom() {
  const { event, items } = await exhibitionItems();
  const end = Date.parse(exhibitionEnd(event));
  return {
    works: Array.from(items.values(), (item) => ({
      id: item.submission_id,
      work: item.work_id,
      show: event.name,
      title: item.title,
      artist: item.artist_name,
      end,
      ...media(item),
      rating: item.rating?.leaderboard_score ?? null,
      votes: item.rating?.vote_count ?? 0,
      mine: item.rating?.my_rating ?? 0,
      canRate: !!item.rating?.can_rate,
      canLike: !!user && hasPermission(user.permissions, "works.like"),
      liked: false,
      likes: null as number | null,
      busy: false,
      pending: false,
    })),
  };
}
export type TourWork = Awaited<ReturnType<typeof loadRoom>>["works"][number];

// Renew through the same public, exhibition-scoped endpoint as the initial room.
export async function renew(works: TourWork[]) {
  const { items } = await exhibitionItems();
  for (const w of works) {
    const item = items.get(w.id);
    if (!item || item.work_id !== w.work) throw Error("Artwork no longer available");
    Object.assign(w, media(item));
    if (!w.busy) w.canRate = !!item.rating?.can_rate;
  }
}
export async function counts(w: TourWork) {
  const detail = await getWork(w.work, undefined, eventId);
  w.likes = detail.like_count;
  w.liked = detail.liked_by_me;
}
export async function change(w: TourWork, action: "like" | "rating", value: number) {
  if (!user || w.busy) return false;
  w.busy = true;
  try {
    if (action === "like") {
      if (!w.canLike) return false;
      if (w.likes === null) await counts(w);
      const next = !w.liked;
      await setWorkLike(w.work, next);
      w.liked = next;
      w.likes = Math.max(0, (w.likes ?? 0) + (next ? 1 : -1));
    } else {
      if (!w.canRate || Date.now() >= w.end || !Number.isInteger(value) || value < 0 || value > 5)
        return false;
      const result = await changeExhibitionRating(eventId, w.work, value || null);
      w.mine = result.my_rating ?? 0;
      w.votes = result.vote_count;
      w.rating = result.leaderboard_score ?? null;
      w.canRate = result.can_rate;
    }
    return true;
  } finally {
    w.busy = false;
  }
}
