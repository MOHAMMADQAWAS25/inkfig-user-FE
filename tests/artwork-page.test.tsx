import { ActionSuccessFeedback } from "../src/features/layout/ActionSuccessFeedback";
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { ArtworkPage } from "../src/features/works/ArtworkPage";
import { ApiError } from "../src/api/httpClient";
import { getWork, getWorkTypes, updateWork, setWorkLike, setWorkSave, type FeedWork } from "../src/features/works/worksApi";
import { getRelatedArtworks } from "../src/features/works/relatedArtworksApi";
import { getPublicProfile, setProfileFollow } from "../src/features/profile/profileApi";
import { safeArtworkReturn } from "../src/features/works/artworkNavigation";
import { updateArtworkCache } from "../src/features/works/updateArtworkCache";

const auth = vi.hoisted(() => ({ session: { userId: "viewer", permissions: ["profile.read_own", "works.like", "works.save", "reports.create"] } as null | { userId: string; permissions: string[] } }));
vi.mock("../src/features/auth/AuthContext", () => ({ useAuth: () => auth }));
vi.mock("../src/features/navigation/AppSidebar", () => ({ AppSidebar: () => <nav /> }));
vi.mock("../src/features/works/worksApi", () => ({ getWork: vi.fn(), getWorkTypes: vi.fn(), updateWork: vi.fn(), isValidWorkUrl: () => true, setWorkLike: vi.fn(), setWorkSave: vi.fn(), deleteWork: vi.fn(), deleteWorkAsModerator: vi.fn() }));
vi.mock("../src/features/works/relatedArtworksApi", () => ({ getRelatedArtworks: vi.fn() }));
vi.mock("../src/features/profile/profileApi", () => ({ getPublicProfile: vi.fn(), setProfileFollow: vi.fn() }));
vi.mock("../src/features/feed/Feed", () => ({ Feed: ({ items, renderItem, loadMore, hasNextPage, error, retry, restoreScroll, featured }: any) => <section data-testid="related-feed" data-restore={String(restoreScroll)}>{featured?.content}{items.map((item: FeedWork) => <div key={item.work_id}>{renderItem(item, 250, false)}</div>)}{hasNextPage && <button onClick={loadMore}>Load more related</button>}{error && <button onClick={retry}>Retry related</button>}</section> }));
const sample: FeedWork = { regular_work: true, work_id: "one", owner_user_id: "artist", artist_name: "Artist", artist_avatar_url: "/avatar.png", title: "Jerusalem’s Serenity", description: "A peaceful moment in Jerusalem.", type_id: "art", type_name_en: "Digital Art", type_name_ar: "فن رقمي", image_url: "/art.png", mime_type: "image/png", links: [{ url: "https://example.com", label: "Portfolio" }], created_at: "2026-10-11T12:00:00Z", like_count: 12, liked_by_me: false, saved_by_me: false };
function Page() { const location = useLocation(); return <ArtworkPage key={location.pathname} />; }
it("shows exhibition membership links below the category on the opened artwork",async()=>{
  vi.mocked(getWork).mockResolvedValue({...sample,exhibitions:[{exhibition_id:"event",name:"Student exhibition",year:2026}]});
  mount();
  const badge=await screen.findByRole("link",{name:"Exhibition: Student exhibition, - / 5"});
  expect(badge.getAttribute("href")).toBe("/en/exhibition/event");
  expect(badge.closest(".artwork-page-info")).toBeTruthy();
  expect(badge.closest(".work-exhibition-overlay")).toBeNull();
  const image = document.querySelector(".artwork-page-media-original")!;
  expect(document.querySelector(".artwork-exhibition-watermark")).toBeNull();
  fireEvent.load(image);
  expect(image.parentElement?.querySelector(".artwork-exhibition-watermark")).toBeTruthy();
  expect(screen.getByRole("button",{name:"Back"}).closest(".artwork-page-hero")).toBeTruthy();
});
it("keeps the same featured card for wide media metadata, retaining the detail actions",async()=>{
  vi.mocked(getWork).mockResolvedValue({...sample,media:{width:1200,height:600,url:"/art.png",dominantColor:"#123456",sizes:[]}});
  mount();await screen.findByRole("heading",{name:sample.title});
  expect(document.querySelector(".artwork-page-hero")?.className).toBe("artwork-page-hero");
  expect(within(document.querySelector(".artwork-page-info")!).getByRole("button",{name:"12 likes"})).toBeTruthy();
});
it("does not change the card layout after loading a wide legacy image",async()=>{
  mount();await screen.findByRole("heading",{name:sample.title});
  const image=document.querySelector(".artwork-page-media-original")!;
  const hero=document.querySelector(".artwork-page-hero");
  expect(hero?.className).toBe("artwork-page-hero");
  Object.defineProperties(image,{naturalWidth:{value:1600},naturalHeight:{value:900}});
  fireEvent.load(image);
  expect(document.querySelector(".artwork-page-hero")).toBe(hero);
  expect(hero?.className).toBe("artwork-page-hero");
  expect(screen.getByRole("button",{name:"View full-size image"})).toBeTruthy();
});
function Probe() { const location = useLocation(); return <output data-testid="route">{location.pathname}{location.search}</output>; }
function mount(language = "en", state: object | null = null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[{ pathname: `/${language}/artwork/one`, state }]}><I18nProvider><ActionSuccessFeedback/><Routes><Route path="/:language/artwork/:workId" element={<Page />} /><Route path="*" element={<div>Origin</div>} /></Routes><Probe /></I18nProvider></MemoryRouter></QueryClientProvider>);
  return client;
}
beforeEach(() => {
  vi.resetAllMocks(); auth.session = { userId: "viewer", permissions: ["profile.read_own", "works.like", "works.save", "reports.create"] };
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  vi.mocked(getWork).mockImplementation(async id => ({ ...sample, work_id: id, title: id === "one" ? sample.title : "Related artwork" }));
  vi.mocked(getRelatedArtworks).mockImplementation(async (_id, cursor) => ({ items: [{ ...sample, work_id: cursor ? "three" : "two", title: cursor ? "Third artwork" : "Second artwork" }], next_cursor: cursor ? null : "next" }));
  vi.mocked(getPublicProfile).mockResolvedValue({ user_id: "artist", full_name: "Artist", avatar_url: "/avatar.png", follower_count: 1, following_count: 0, like_count: 0, is_following: false, is_self: false });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it("renders a full page, real metadata and existing homepage cards below", async () => {
  mount();
  expect(await screen.findByRole("heading", { level: 1, name: sample.title })).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByText(sample.description)).toBeTruthy();
  fireEvent.load(document.querySelector(".artwork-page-media-original")!);
  expect(document.querySelector(".artwork-exhibition-watermark")).toBeNull();
  expect(screen.getByRole("heading", { name: "Links" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Portfolio" }).getAttribute("rel")).toBe("noopener noreferrer");
  expect(document.querySelector(".artwork-creator-identity > time")?.getAttribute("dateTime")).toBe(sample.created_at);
  expect(await screen.findByRole("link", { name: "View artwork details: Second artwork" })).toHaveProperty("href", expect.stringContaining("/en/artwork/two"));
  expect(screen.getByTestId("related-feed").dataset.restore).toBe("false");
  expect(document.querySelector('.artwork-page-media-original')?.getAttribute("draggable")).toBe("false");
  expect(document.querySelector('.artwork-modal-media')).toBeNull();
});
it("omits blank descriptions and puts a localized relative date directly under the creator name",async()=>{
  vi.spyOn(Date,"now").mockReturnValue(Date.parse("2026-11-25T12:00:00Z"));
  vi.mocked(getWork).mockResolvedValue({...sample,description:"  \n ",created_at:"2026-11-23T12:00:00Z"});
  mount();await screen.findByRole("heading",{name:sample.title});
  expect(document.querySelector(".artwork-page-description")).toBeNull();
  const date=screen.getByText("2 days ago");expect(date.tagName).toBe("TIME");
  expect(date.previousElementSibling?.textContent).toBe(sample.artist_name);
  expect(screen.getByRole("button", { name: "Report post" })).toBeTruthy();
  expect(date.getAttribute("title")).toBeTruthy();
});
it.each([null,"/broken.png"])("uses the artist initial for a missing or broken avatar (%s)",async url=>{
 vi.mocked(getWork).mockResolvedValue({...sample,artist_avatar_url:url});
 mount(); await screen.findByRole("heading",{name:sample.title});
 if(url)fireEvent.error(document.querySelector(".artwork-page-creator img")!);
 expect(document.querySelector(".artwork-page-creator .profile-avatar-initial")?.textContent).toBe("A");
});

it("paginates related artwork and navigates to another standalone page", async () => {
  mount();
  fireEvent.click(await screen.findByRole("button", { name: "Load more related" }));
  await screen.findByRole("link", { name: "View artwork details: Third artwork" });
  expect(getRelatedArtworks).toHaveBeenCalledWith("one", "next", expect.any(AbortSignal));
  fireEvent.click(screen.getByRole("link", { name: "View artwork details: Second artwork" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Related artwork" })).toBeTruthy();
  expect(screen.getByTestId("route").textContent).toBe("/en/artwork/two");
});

it("preserves like/save actions and rolls back a failed mutation", async () => {
  mount(); await screen.findByRole("heading", { name: sample.title });
  const actions = within(document.querySelector(".artwork-page-actions") as HTMLElement);
  expect(actions.getByRole("button",{name:"Save",exact:true}).textContent).toBe("");
  fireEvent.click(actions.getByRole("button", { name: "12 likes" }));
  await waitFor(() => expect(setWorkLike).toHaveBeenCalledWith("one", true));
  expect(actions.getByRole("button", { name: "13 likes" }).getAttribute("aria-pressed")).toBe("true");
  vi.mocked(setWorkSave).mockRejectedValueOnce(new Error("Offline"));
  fireEvent.click(within(document.querySelector(".artwork-page-actions") as HTMLElement).getByRole("button", { name: "Save", exact: true }));
  await screen.findByRole("alert");
  expect(within(document.querySelector(".artwork-page-actions") as HTMLElement).getByRole("button", { name: "Save", exact: true }).getAttribute("aria-pressed")).toBe("false");
});

it("supports follow and canonical copy-link sharing", async () => {
  const clipboard = { writeText: vi.fn().mockResolvedValue(undefined) };
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: clipboard });
  mount(); fireEvent.click(await screen.findByRole("button", { name: "Follow" }));
  await waitFor(() => expect(setProfileFollow).toHaveBeenCalledWith("artist", true));
  fireEvent.click(screen.getByRole("button", { name: "Copy link" }));
  await waitFor(() => expect(clipboard.writeText).toHaveBeenCalledWith(new URL("/en/artwork/one", window.location.origin).href));
});

it("handles unavailable artwork without requesting recommendations", async () => {
  vi.mocked(getWork).mockRejectedValue(new ApiError(404, "Not found"));
  mount(); expect(await screen.findByRole("heading", { name: "This artwork is no longer available." })).toBeTruthy();
  expect(getRelatedArtworks).not.toHaveBeenCalled();
});

it("does not fetch private profiles when the owner has only artwork permissions", async () => {
  auth.session = {userId:"artist", permissions:["works.edit_own"]};
  mount("en");
  await screen.findByRole("heading", {level:1,name:sample.title});
  expect(getPublicProfile).not.toHaveBeenCalled();
});

it("offers owner edit navigation and localizes Arabic", async () => {
  auth.session = { userId: "artist", permissions: ["profile.read_own", "works.edit_own", "works.delete_own"] };
  mount("ar"); await screen.findByRole("heading", { level: 1, name: sample.title });
  expect(getPublicProfile).toHaveBeenCalledExactlyOnceWith("artist", "artist");
  expect(screen.getByRole("heading", { name: "أعمال فنية ذات صلة" })).toBeTruthy();
  const menu = screen.getByLabelText("إدارة المنشور");
  fireEvent.click(menu);
  expect(menu.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "تعديل المنشور" }));
  await waitFor(() => expect(screen.getByTestId("route").textContent).toBe("/ar/profile?edit=one"));
});

it("synchronizes cached profile collections without losing unrelated cards", () => {
  const client = new QueryClient();
  client.setQueryData(["profile-gallery", "viewer", "artist"], { posts: [sample], likes: [{ ...sample, liked_by_me: true }], saved: [sample] });
  updateArtworkCache(client, { ...sample, liked_by_me: false, saved_by_me: false }, "like");
  updateArtworkCache(client, { ...sample, liked_by_me: false, saved_by_me: false }, "save");
  const data = client.getQueryData<any>(["profile-gallery", "viewer", "artist"]);
  expect(data.posts).toHaveLength(1); expect(data.likes).toHaveLength(0); expect(data.saved).toHaveLength(0);
  expect(safeArtworkReturn("https://evil.example", "/en")).toBe("/en");
  expect(safeArtworkReturn("/en/profile?section=saved", "/en")).toBe("/en/profile?section=saved");
});

it("adds newly liked or saved artwork only to the viewer's own cached collections", () => {
  const client = new QueryClient();
  const own = ["profile-gallery", "viewer", "viewer"];
  const other = ["profile-gallery", "viewer", "artist"];
  for (const key of [own, other]) client.setQueryData(key, { posts: [], likes: [], saved: [] });
  updateArtworkCache(client, { ...sample, liked_by_me: true, saved_by_me: true }, "like");
  updateArtworkCache(client, { ...sample, liked_by_me: true, saved_by_me: true }, "save");
  expect(client.getQueryData<any>(own).likes).toHaveLength(1);
  expect(client.getQueryData<any>(own).saved).toHaveLength(1);
  expect(client.getQueryData<any>(other).likes).toHaveLength(0);
  updateArtworkCache(client, sample, "remove");
  expect(client.getQueryData<any>(own).saved).toHaveLength(0);
});

it("closes moderator deletion with Escape without deleting artwork", async () => {
  auth.session = { userId: "moderator", permissions: ["works.delete_any"] };
  mount();
  fireEvent.click(await screen.findByRole("button", { name: "Manage post" }));
  fireEvent.click(screen.getByRole("button", { name: "Delete as administrator" }));
  const dialog = screen.getByRole("dialog");
  fireEvent(dialog, new Event("cancel", { cancelable: true }));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it.each([false, true])("checks exhibition edit permission on the owner's menu (granted %s)", async granted => {
  auth.session = { userId: "artist", permissions: granted ? ["works.delete_own", "exhibition_works.edit"] : ["works.delete_own"] };
  vi.mocked(getWork).mockResolvedValue({ ...sample, exhibitions: [{ exhibition_id: "event", name: "Show", year: 2026 }] });
  mount();
  fireEvent.click(await screen.findByRole("button", { name: "Manage post" }));
  expect(Boolean(screen.queryByRole("button", { name: "Edit post" }))).toBe(granted);
  expect(screen.getByRole("button", { name: "Delete artwork" })).toBeTruthy();
});

it.each([
  [false, "works.edit_any", true],
  [false, "exhibition_works.edit_any", false],
  [true, "works.edit_any", false],
  [true, "exhibition_works.edit_any", true],
] as const)("enforces exhibition=%s for staff grant %s", async (exhibition, grant, editable) => {
  auth.session = {userId: "staff", permissions: [grant]};
  vi.mocked(getWork).mockResolvedValue({...sample, has_exhibition: exhibition});
  vi.mocked(getWorkTypes).mockResolvedValue([]);
  vi.mocked(updateWork).mockResolvedValue(undefined);
  mount();
  await screen.findByRole("heading",{name:sample.title});
  const menu = screen.queryByRole("button", {name:"Manage post"});
  if (!editable) { expect(menu).toBeNull(); return; }
  fireEvent.click(menu!);
  expect(screen.queryByRole("button", {name:"Delete artwork"})).toBeNull();
  fireEvent.click(screen.getByRole("button", {name:"Edit post"}));
  const input = await screen.findByDisplayValue(sample.title);
  fireEvent.change(input, {target:{value:"Changed by staff"}});
  fireEvent.submit(input.closest("form")!);
  await screen.findByRole("heading", {name:"Changed by staff"});
  expect(updateWork).toHaveBeenCalledWith("one", {
    title:"Changed by staff", description:sample.description, typeId:sample.type_id, secondaryTypeId:null, links:sample.links
  });
});

it("does not let the owner-only permission edit another artist's exhibition work", async () => {
  auth.session = { userId: "staff", permissions: ["exhibition_works.edit", "works.delete_any"] };
  vi.mocked(getWork).mockResolvedValue({ ...sample, has_exhibition: true, regular_work: false });
  mount();
  await screen.findByRole("heading", { name: sample.title });
  expect(screen.queryByRole("button", {name: "Manage post"})).toBeNull();
});

it("keeps download visible while grouping edit and delete", async () => {
  auth.session = { userId: "artist", permissions: ["works.edit_own", "works.delete_own", "exhibitions.participate"] };
  mount();
  await screen.findByRole("heading", { name: sample.title });
  expect(screen.getByRole("button", { name: "Download original" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Assign to an exhibition" })).toBeNull();
  const actions = screen.getByRole("button", { name: "Copy link" }).closest(".opened-artwork-action-grid");
  expect(actions?.classList.contains("has-owner-actions")).toBe(true);
  expect(Array.from(actions!.querySelectorAll("button")).map(button => button.textContent))
    .toEqual(["Copy link", "Share", "Download original"]);
  const trigger = screen.getByRole("button", { name: "Manage post" });
  const menu = trigger.closest(".opened-artwork-owner-menu")!;
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(menu.parentElement?.classList.contains("artwork-page-creator")).toBe(true);
  expect(menu.closest(".artwork-page-info")).toBeTruthy();
  fireEvent.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(within(menu).getByRole("button", { name: "Edit post" })).toBeTruthy();
  expect(within(menu).getByRole("button", { name: "Delete artwork" })).toBeTruthy();
  fireEvent.pointerDown(screen.getByRole("heading", { name: sample.title }));
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(menu.querySelector("[data-exiting=true]")).toBeTruthy();
  await waitFor(() => expect(menu.querySelector(".opened-artwork-owner-options")).toBeNull());
});

it("shows administrator deletion in the menu for a moderator who does not own the post", async () => {
  auth.session = { userId: "viewer", permissions: ["works.delete_any"] };
  mount();
  await screen.findByRole("heading", { name: sample.title });
  expect(screen.queryByRole("button", { name: "Delete as administrator" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Manage post" }));
  expect(screen.queryByRole("button", { name: "Delete artwork" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Delete as administrator" }));
  expect(screen.getByRole("dialog", { name: "Delete as administrator" })).toBeTruthy();
});
