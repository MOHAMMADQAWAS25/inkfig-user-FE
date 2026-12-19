// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { createMonitor } from "../src/features/exhibitions/tour/performance";
import { publicItems, loadRoom, renew, change, type TourWork } from "../src/features/exhibitions/tour/gallery";
import { getSubmissions, type Submission } from "../src/features/exhibitions/exhibitionApi";
import { changeExhibitionRating } from "../src/features/exhibitions/exhibitionRatingsApi";
import { setWorkLike } from "../src/features/works/worksApi";

vi.hoisted(() => history.replaceState(null, "", "/tour.html?event=12345678-abcd-1234-abcd-123456789012&cursor=6"));
vi.mock("../src/features/exhibitions/exhibitionApi", () => ({
  getExhibition: async () => ({ name: "Show", event_at: "2020-01-01T00:00:00Z" }),
  getSubmissions: vi.fn(),
}));
vi.mock("../src/features/auth/AuthContext", () => ({ loadStartupSession: () => ({ userId: "test", permissions: [] }) }));
vi.mock("../src/features/exhibitions/exhibitionRatingsApi", () => ({ changeExhibitionRating: vi.fn() }));
vi.mock("../src/features/works/worksApi", () => ({ setWorkLike: vi.fn() }));

it("uses only public approved media", () => {
  const ok = {
    work_id: "12345678-abcd-1234-abcd-123456789012",
    status: "approved",
    image_url: "published",
  } as Submission;
  expect(
    publicItems([
      ok,
      { ...ok, status: "pending" },
      { ...ok, status: "rejected" },
      { ...ok, media_removed: true },
      { ...ok, artwork_available: false },
      { ...ok, image_url: "" },
    ]),
  ).toEqual([ok]);
});

it("joins all public pages in order and renews later signed URLs even from a legacy room link", async () => {
  const entries = Array.from({ length: 54 }, (_, i) => ({
    work_id: "12345678-abcd-1234-abcd-" + String(i).padStart(12, "0"),
    submission_id: String(i), status: "approved", image_url: "preview-" + i,
  } as Submission));
  let generation = 0;
  vi.mocked(getSubmissions).mockImplementation(async (_id, scope, cursor, _, limit) => {
    expect(scope).toBe("public");
    expect(limit).toBe(50);
    const items = cursor === 0 ? entries.slice(0, 50) : entries.slice(49);
    return { items: items.map(w => ({...w, image_url: w.image_url + "-" + generation})),
      next_cursor: cursor === 0 ? 50 : null };
  });
  const { works } = await loadRoom();
  expect(works.map(w => w.id)).toEqual(entries.map(e => e.submission_id));
  generation++;
  await renew(works);
  expect(works[53].image).toBe("preview-53-1");
  expect(vi.mocked(getSubmissions).mock.calls.map(args => args[2])).toEqual([0, 50, 0, 50]);
});

it("stops a non-advancing cursor instead of looping or showing a partial gallery", async () => {
  vi.mocked(getSubmissions).mockResolvedValueOnce({ items: [], next_cursor: 0 });
  await expect(loadRoom()).rejects.toThrow("Invalid tour cursor");
});
it("offers a lighter view once for sustained slow rendering and ignores idle gaps", () => {
  const offer = vi.fn(() => true),
    sample = createMonitor(offer);
  let time = 0;
  for (let i = 0; i < 400; i++) sample((time += 17));
  for (let i = 0; i < 10; i++) sample((time += 2000));
  for (let i = 0; i < 36; i++) sample((time += 60));
  expect(offer).not.toHaveBeenCalled();
  for (let i = 0; i < 190; i++) sample((time += 60));
  expect(offer).toHaveBeenCalledTimes(1);
});
it("respects permission, pending actions and closed voting, and uses the server score", async () => {
  const w = { work: "w", end: 0, canRate: true, canLike: false, mine: 0 } as TourWork;
  expect(await change(w, "rating", 4)).toBe(false);
  expect(await change(w, "like", 1)).toBe(false);
  w.end = Date.now() + 60000;
  w.canRate = false;
  expect(await change(w, "rating", 3)).toBe(false);
  expect(setWorkLike).not.toHaveBeenCalled();
  expect(changeExhibitionRating).not.toHaveBeenCalled();
  w.canRate = true;
  vi.mocked(changeExhibitionRating).mockResolvedValueOnce({
    average: 4,
    leaderboard_score: 3.4,
    vote_count: 1,
    my_rating: 4,
    can_rate: true,
  });
  const save = change(w, "rating", 4);
  expect(await change(w, "rating", 2)).toBe(false);
  await save;
  expect(changeExhibitionRating).toHaveBeenCalledTimes(1);
  expect([w.mine, w.rating, w.votes, w.busy]).toEqual([4, 3.4, 1, false]);
});
it("does not save a failed like locally", async () => {
  const w = { work: "w", canLike: true, liked: false, likes: 2 } as TourWork;
  vi.mocked(setWorkLike).mockRejectedValueOnce(new Error("Forbidden"));
  await expect(change(w, "like", 1)).rejects.toThrow("Forbidden");
  expect([w.liked, w.likes, w.busy]).toEqual([false, 2, false]);
});
