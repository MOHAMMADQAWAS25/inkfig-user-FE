vi.mock("../src/features/reports/useContentReviewCount", () => ({ useContentReviewCount: () => undefined }));
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { VideoUploadProvider } from "../src/features/works/VideoUploadProvider";
import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { translations } from "../src/i18n/resources";
import { relativeTime } from "../src/lib/relativeTime";
import { AppSidebar } from "../src/features/navigation/AppSidebar";
import * as uploadQueue from "../src/features/works/VideoUploadProvider";
import { UploadWorkPage } from "../src/features/works/UploadWorkPage";
import { WorkImageDimensionsError } from "../src/features/works/workImageDimensions";
import { HomePage } from "../src/features/home/HomePage";
import { usePageScroll } from "../src/app/usePageScroll";
import { PostCard } from "../src/features/feed/PostCard";
import { ArtworkDetailModal } from "../src/features/home/ArtworkDetailModal";
import type { Work } from "../src/features/works/worksApi";
import { getGalleryWallWorks, getFeedWorkTypes, getWorkTypes, uploadWork, type FeedWork, publishUploadedWork } from "../src/features/works/worksApi";
import { getEligibleExhibitions, listExhibitions, type Exhibition } from "../src/features/exhibitions/exhibitionApi";
import { useInfiniteFeed } from "../src/features/feed/useInfiniteFeed";
import { requestJson } from "../src/api/httpClient";
import { searchProfiles, searchProfilesPage } from "../src/features/profile/profileApi";
vi.mock("../src/api/httpClient", async importOriginal => ({
  ...await importOriginal<typeof import("../src/api/httpClient")>(),
  userApiBaseUrl: "api", requestJson: vi.fn(),
}));

const locale = vi.hoisted(() => ({ current: "en" }));
const viewer = vi.hoisted(() => ({ canParticipate: false }));
vi.mock("../src/i18n/I18nProvider",()=>({useI18n:()=>({language:locale.current,t:(key:keyof typeof translations.en)=>translations.en[key]})}));
vi.mock("../src/features/auth/AuthContext",()=>({useAuth:()=>({session:{userId:"viewer",role:"student",permissions:["works.upload","works.like","works.save", ...(viewer.canParticipate ? ["exhibitions.participate"] : [])],fullName:"Viewer",email:"viewer@example.com"},signOut:vi.fn()})}));
vi.mock("../src/features/exhibitions/useExhibitionCounts",()=>({useExhibitionCounts:()=>undefined}));
vi.mock("../src/features/reports/useReportCount",()=>({useReportCount:()=>undefined}));
vi.mock("../src/features/notifications/notificationApi",()=>({getNotifications:vi.fn().mockResolvedValue({items:[],unread_count:0,next_cursor:null}),getUnreadNotificationCount:vi.fn().mockResolvedValue({unread_count:0}),notificationTarget:()=>"/en/exhibition",getWebSocketTicket:vi.fn().mockRejectedValue(new Error("offline")),markNotificationsRead:vi.fn()}));
vi.mock("../src/features/profile/profileApi",()=>({getPublicProfile:vi.fn().mockResolvedValue({avatar_url:null}),searchProfiles:vi.fn().mockResolvedValue([]),searchProfilesPage:vi.fn().mockResolvedValue({items:[],next_cursor:null})}));
vi.mock("../src/features/works/worksApi",async importOriginal=>({...await importOriginal<typeof import("../src/features/works/worksApi")>(),getGalleryWallWorks:vi.fn().mockResolvedValue([]),getWorkTypes:vi.fn(),getFeedWorkTypes:vi.fn(),getWork:vi.fn(),uploadWork:vi.fn(),publishUploadedWork:vi.fn(),setWorkLike:vi.fn(),setWorkSave:vi.fn(),deleteWorkAsModerator:vi.fn(),isValidWorkUrl:()=>true,validateWorkFile:(file:File)=>file.type.startsWith("image/")?null:"unsupported"}));
vi.mock(import("../src/features/feed/useInfiniteFeed"), async original => ({...await original(), useInfiniteFeed: vi.fn()}));
vi.mock("../src/features/feed/Feed",()=>({Feed:()=>null}));
vi.mock("../src/features/exhibitions/exhibitionApi",()=>({listExhibitions:vi.fn().mockResolvedValue({items:[],next_cursor:null}),getEligibleExhibitions:vi.fn().mockResolvedValue({items:[{name:"Spring exhibition"}],next_cursor:null})}));
vi.mock("../src/features/feed/LazyImage",()=>({LazyImage:()=> <img alt="Artwork"/>}));
vi.mock("../src/i18n/LanguageToggle",()=>({LanguageToggle:()=>null}));
vi.mock("../src/theme/ThemeToggle",()=>({ThemeToggle:()=>null}));

beforeEach(()=>{
  vi.clearAllMocks();
  vi.mocked(searchProfiles).mockResolvedValue([]);
  vi.spyOn(window,"scrollTo").mockImplementation(()=>undefined);
  vi.stubGlobal("URL",Object.assign(URL,{createObjectURL:vi.fn().mockReturnValue("blob:preview"),revokeObjectURL:vi.fn()}));
  vi.mocked(getFeedWorkTypes).mockResolvedValue([{type_id:"art",code:"digital-art",name_en:"Digital art",name_ar:"Art"}]);
  vi.mocked(getWorkTypes).mockResolvedValue([{type_id:"art",code:"digital-art",name_en:"Digital art",name_ar:"فن رقمي"}]);
  vi.mocked(useInfiniteFeed).mockReturnValue({items:[],setItems:vi.fn(),cacheKey:"test",loading:false,loadingMore:false,error:null,hasNextPage:false,loadMore:vi.fn(),retry:vi.fn()} as unknown as ReturnType<typeof useInfiniteFeed>);
});
afterEach(()=>{cleanup();vi.unstubAllGlobals();locale.current="en";viewer.canParticipate=false;});
function RouteProbe(){const location=useLocation();return <output data-testid="route">{location.pathname}</output>;}

function HomeWithScroll() {
  const location = useLocation();
  usePageScroll(null);
  return <Routes location={location}><Route path="/en" element={<HomePage/>}/></Routes>;
}

describe("home and panel interactions",()=>{
  it.each(["/en","/en/exhibition","/en/artwork/example","/en/settings"])("shows icon-only desktop navigation with hover tooltips on %s",route=>{
    const {container}=render(<MemoryRouter initialEntries={[route]}><AppSidebar/></MemoryRouter>);
    const rail=container.querySelector(".app-sidebar")!;
    expect(rail.querySelector(".app-sidebar-label")).toBeNull();
    expect(rail.querySelectorAll("[data-tooltip]").length).toBeGreaterThanOrEqual(7);
    for(const item of rail.querySelectorAll("[data-tooltip]"))expect(item.getAttribute("data-tooltip")).toBe(item.getAttribute("aria-label"));
    expect(rail.querySelector(".app-sidebar-people-icon")).toBeTruthy();
  });
  it.each(["/en/", "/en/exhibition"])("sets the desktop Home state on direct load of %s", route => {
    render(<MemoryRouter initialEntries={[route]}><AppSidebar/></MemoryRouter>);
    expect(screen.getByRole("link", {name:"Home"}).getAttribute("aria-current"))
      .toBe(route === "/en/" ? "page" : null);
  });
  it("yields focus and dismissal to a native dialog opened above a slider",()=>{
    const {container}=render(<MemoryRouter><AppSidebar/></MemoryRouter>);
    fireEvent.click(screen.getByRole("button",{name:"Notifications",exact:true}));
    const modal=document.createElement("dialog"),button=document.createElement("button");modal.open=true;modal.append(button);document.body.append(modal);
    try {
      button.focus();expect(document.activeElement).toBe(button);
      expect(fireEvent.keyDown(button,{key:"Tab"})).toBe(true);
      fireEvent.click(button);fireEvent.keyDown(button,{key:"Escape"});
      expect(document.querySelector(".account-discovery-panel")?.classList.contains("sidebar-panel-exit")).toBe(false);
    } finally {modal.remove();}
  });
  it.each(["Find people","Notifications"])("locks page scroll and contains focus in the %s slider until its closing animation ends",async name=>{
    const {container}=render(<MemoryRouter><AppSidebar/><button>Behind</button></MemoryRouter>);
    const trigger=screen.getByRole("button",{name,exact:true});
    fireEvent.click(trigger);
    const panel=screen.getByRole("dialog");
    expect(panel.getAttribute("aria-modal")).toBe("true");
    expect(document.body.style.position).toBe("fixed");expect(document.documentElement.style.overflow).toBe("hidden");
    expect(panel.contains(document.activeElement)).toBe(true);
    screen.getByRole("button",{name:"Behind"}).focus();
    expect(panel.contains(document.activeElement)).toBe(true);
    const controls=panel.querySelectorAll<HTMLElement>('button,input,a[href]');
    const focusLast=vi.spyOn(controls[controls.length-1],"focus");
    controls[0].focus();expect(document.activeElement).toBe(controls[0]);fireEvent.keyDown(document,{key:"Tab",shiftKey:true});
    expect(focusLast).toHaveBeenCalled();
    expect(document.activeElement).toBe(controls[controls.length-1]);
    fireEvent.click(trigger);
    expect(document.body.style.position).toBe("fixed");
    await waitFor(()=>expect(document.querySelector(".account-discovery-panel")).toBeNull());
    expect(document.body.style.position).not.toBe("fixed");
  });
  it("keeps the animated search area clickable and hides decorative hints when typing",()=>{
    const {container}=render(<MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const input=screen.getByRole("combobox") as HTMLInputElement;
    expect(input.getAttribute("aria-autocomplete")).toBe("list");
    expect(input.getAttribute("placeholder")).toBe("Search");
    expect(container.querySelector(".search-hints")?.getAttribute("data-visible")).toBe("true");
    fireEvent.click(container.querySelector(".gallery-search-field")!);
    expect(document.activeElement).toBe(input);
    fireEvent.change(input,{target:{value:"landscape"}});
    expect(container.querySelector(".search-hints")?.getAttribute("data-visible")).toBe("false");
    expect(input.value).toBe("landscape");
    fireEvent.change(input,{target:{value:""}});
    expect(container.querySelector(".search-hints")?.getAttribute("data-visible")).toBe("true");
  });
  it("renews a failed signed thumbnail and updates its caption without changing frame order", async () => {
    const client = new QueryClient();
    const first = { work_id: "one", title: "Original", artist_name: "Artist", width: 400, height: 600,
      sizes: [{ w: 236, url: "/old.webp" }], like_count: 4 };
    const other = { ...first, work_id: "two", title: "Second", sizes: [{ w: 236, url: "/second.webp" }] };
    client.setQueryData(["home-wall-most-liked"], [first, other]);
    render(<QueryClientProvider client={client}><MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter></QueryClientProvider>);
    fireEvent.error(await screen.findByRole("img", { name: "Original, artwork by Artist" }));
    act(() => {
      client.setQueryData(["home-wall-most-liked"], [other, { ...first, title: "Updated", sizes: [{ w: 236, url: "/new.webp" }] }]);
    });
    const updated = await screen.findByRole("img", { name: "Updated, artwork by Artist" });
    expect(updated.getAttribute("src")).toBe("/new.webp");
    expect(updated.closest("figure")?.previousElementSibling).toBeNull();
    act(() => { client.setQueryData(["home-wall-most-liked"], [other]); });
    await waitFor(() => expect(updated.isConnected).toBe(false));
    expect(screen.getByRole("img", {name:"Second, artwork by Artist"})).toBeTruthy();
  });
  it("shows only All works for an empty catalog and clears stale filters without losing search", async () => {
    vi.mocked(getFeedWorkTypes).mockResolvedValue([]);
    render(<MemoryRouter initialEntries={["/en?q=flowers&category=group:empty"]}><HomeWithScroll/></MemoryRouter>, { wrapper: GalleryQueryProvider });
    const filters = document.getElementById("home-artwork-filters")!;
    expect(filters.querySelectorAll("button")).toHaveLength(1);
    await waitFor(() => expect(filters.querySelector("button")?.getAttribute("aria-pressed")).toBe("true"));
    expect(filters.querySelectorAll("button")).toHaveLength(1);
    expect(screen.getByRole<HTMLInputElement>("combobox").value).toBe("flowers");
    expect(getWorkTypes).not.toHaveBeenCalled();
  });
  it("keeps Other highlighted without rendering another Other or an empty row", async () => {
    vi.mocked(getFeedWorkTypes).mockResolvedValue([{
      type_id: "other-id", code: "other", name_en: "Other", name_ar: "أخرى", direct_selection: true,
      group: { group_id: "misc", name_en: "Other", name_ar: "أخرى", position: 4 },
    }]);
    render(<MemoryRouter initialEntries={["/en"]}><HomeWithScroll/></MemoryRouter>, { wrapper: GalleryQueryProvider });
    fireEvent.click(await screen.findByRole("button", { name: "Other" }));
    expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0].category).toBe("group:misc");
    expect(screen.getByRole("button", { name: "Other" }).getAttribute("aria-pressed")).toBe("true");
    expect(document.querySelector(".gallery-filter-categories")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: translations.en["home.filter.all"] }));
    expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0].category).toBeUndefined();
  });
  it("keeps the same banner mounted when filtering by group, type and all works", async () => {
    vi.mocked(getFeedWorkTypes).mockResolvedValue([{
      type_id: "art", code: "digital-art", name_en: "Digital art", name_ar: "فن رقمي",
      group: { group_id: "visual", name_en: "Visual arts", name_ar: "فنون بصرية", position: 1 },
    }]);
    render(<MemoryRouter initialEntries={["/en"]}><HomeWithScroll/></MemoryRouter>, { wrapper: GalleryQueryProvider });
    const bannerHeading = screen.getByRole("heading", { level: 1 });
    const filters = document.getElementById("home-artwork-filters")!;
    vi.spyOn(filters, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 780, 800, 60));
    Object.defineProperty(document.querySelector(".gallery-header")!, "offsetHeight", { value: 80 });
    for (const [name, category] of [
      ["Visual arts", "group:visual"], ["Digital art", "art"], [translations.en["home.filter.all"], undefined],
    ] as const) {
      fireEvent.click(await screen.findByRole("button", { name }));
      expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0].category).toBe(category);
      expect(screen.queryByRole("heading", { level: 1 })).toBe(bannerHeading);
      expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 688, behavior: "smooth" });
      vi.mocked(window.scrollTo).mockClear();
    }
  });
  it("keeps the banner and scroll position while typing and aligns the works on each submission", async () => {
    render(<MemoryRouter initialEntries={["/en"]}><HomeWithScroll/></MemoryRouter>, { wrapper: GalleryQueryProvider });
    const input = screen.getByRole("combobox");
    fireEvent.click(await screen.findByRole("button", { name: "Digital art" }));
    const banner = document.querySelector(".home-hero-slides")!;
    expect(banner).toBeTruthy();
    const filters = document.getElementById("home-artwork-filters")!;
    vi.spyOn(filters, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 780, 800, 60));
    Object.defineProperty(document.querySelector(".gallery-header")!, "offsetHeight", { value: 80 });
    act(() => input.focus());
    vi.mocked(window.scrollTo).mockClear();
    fireEvent.change(input, { target: { value: "s" } });
    expect(window.scrollTo).not.toHaveBeenCalled();
    expect(banner.isConnected).toBe(true);
    fireEvent.change(input, { target: { value: "sun" } });
    expect(document.activeElement).toBe(input);
    expect(window.scrollTo).not.toHaveBeenCalled();
    for (const count of [1, 2]) {
      fireEvent.submit(screen.getByRole("search"));
      expect(window.scrollTo).toHaveBeenCalledTimes(count);
      expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 688, behavior: "smooth" });
      expect(document.querySelector(".home-hero-slides")).toBe(banner);
    }
    expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0]).toMatchObject({ category: "art", search: "sun" });
  });
  it.each(["Notifications", "Find people"])("suspends banner rotation through %s exit and resumes on the same slide", async name => {
    const date = (offset: number) => new Date(Date.now() + offset).toISOString();
    vi.mocked(listExhibitions).mockResolvedValueOnce({items: [{
      exhibition_id: "studio", name: "Studio", description: "", creator_user_id: "creator",
      created_at: date(-90000), event_at: date(90000), participation_opens_at: date(-60000),
      participation_closes_at: date(60000), participation_open: true, banner_url: null,
    }], next_cursor: null});
    render(<MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter>, {wrapper: GalleryQueryProvider});
    const next = await screen.findByRole("button", { name: "Next banner" });
    const trigger = within(document.querySelector<HTMLElement>(".app-sidebar")!).getByRole("button", {name, exact: true});
    const hero = document.querySelector(".home-hero-slides")!;
    const slide = hero.querySelector(".home-exhibition-slide")!;
    vi.useFakeTimers({toFake: ["setInterval", "clearInterval"]});
    try {
      fireEvent.click(next);
      fireEvent.click(trigger);
      expect(hero.getAttribute("data-motion-paused")).toBe("true");
      act(() => vi.advanceTimersByTime(6000));
      expect(slide.getAttribute("data-active")).toBe("true");
      fireEvent.click(trigger);
      expect(hero.getAttribute("data-motion-paused")).toBe("true");
      await waitFor(() => expect(hero.getAttribute("data-motion-paused")).toBe("false"));
      expect(slide.getAttribute("data-active")).toBe("true");
      act(() => vi.advanceTimersByTime(6000));
      expect(slide.getAttribute("data-active")).toBe("false");
      expect(listExhibitions).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
  it("requests featured events and skips eligibility when the viewer has no participation permission", async () => {
    const date = (offset: number) => new Date(Date.now() + offset).toISOString();
    vi.mocked(listExhibitions).mockResolvedValueOnce({items: [{
      exhibition_id: "upcoming", name: "Upcoming art", description: "", creator_user_id: "creator",
      created_at: date(-90000), event_at: date(90000), participation_opens_at: date(-60000),
      participation_closes_at: date(60000), participation_open: true, banner_url: "/banner.webp",
      banner_sizes: [{ w: 236, url: "/preview.webp" }],
    }], next_cursor: null});
    render(<MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter>, {wrapper: GalleryQueryProvider});
    fireEvent.click(await screen.findByRole("button", { name: "Next banner" }));
    const heading = await screen.findByRole("heading", { name: "Upcoming art" });
    expect(heading.closest("section")?.querySelector("a")).toBeNull();
    expect(listExhibitions).toHaveBeenCalledExactlyOnceWith(0, "featured", expect.any(AbortSignal));
    expect(getEligibleExhibitions).not.toHaveBeenCalled();
    expect(document.querySelector(".home-exhibition-logo")?.getAttribute("srcset")).toContain("/preview.webp");
  });
  it("keeps public gallery-wall thumbnails mounted through search and clearing", async () => {
    vi.mocked(getGalleryWallWorks).mockResolvedValueOnce([
      { work_id: "featured", title: "Moonlight", artist_name: "Student", width: 400, height: 600,
        sizes: [{ w: 236, url: "/moonlight.webp" }], like_count: 10 },
    ]);
    render(<MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter>, { wrapper: GalleryQueryProvider });
    const picture = await screen.findByRole("img", { name: "Moonlight, artwork by Student" });
    expect(picture.getAttribute("src")).toBe("/moonlight.webp");
    expect(picture.closest("a")?.getAttribute("href")).toBe("/en/artwork/featured");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "moonlight" } });
    fireEvent.submit(screen.getByRole("search"));
    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
    expect(picture.isConnected).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: translations.en["home.clearSearch"] }));
    expect(picture.isConnected).toBe(true);
    expect(getGalleryWallWorks).toHaveBeenCalledOnce();
  });
  it("links only the top three thumbnails and updates ranks after a change in likes", async () => {
    const client = new QueryClient();
    const entries = [9, 7, 3, 2].map((like_count, index) => ({
      work_id: String(index), title: "Photo " + index, artist_name: "Artist", width: 400, height: 500,
      sizes: [{ w: 236, url: "/photo" + index + ".webp" }], like_count,
    }));
    client.setQueryData(["home-wall-most-liked"], entries);
    render(<QueryClientProvider client={client}><MemoryRouter initialEntries={["/en"]}><HomePage/><RouteProbe/></MemoryRouter></QueryClientProvider>);
    const links = () => Array.from(document.querySelectorAll(".home-gallery-wall a"),a=>a.getAttribute("href"));
    await waitFor(() => expect(links()).toEqual(["/en/artwork/0", "/en/artwork/1", "/en/artwork/2"]));
    act(() => { client.setQueryData(["home-wall-most-liked"], [{...entries[3],like_count:12},...entries.slice(0,3)]); });
    await waitFor(() => expect(links()).toEqual(["/en/artwork/3", "/en/artwork/0", "/en/artwork/1"]));
    fireEvent.click(screen.getByRole("img",{name:"Photo 3, artwork by Artist"}));
    expect(screen.getByTestId("route").textContent).toBe("/en/artwork/3");
  });
  it("keeps automatic rotation and touch scrolling without a play or pause button",async()=>{
    const date = (offset: number) => new Date(Date.now() + offset).toISOString();
    vi.mocked(listExhibitions).mockResolvedValueOnce({items: [{
      exhibition_id: "test", name: "Spring", description: "", creator_user_id: "artist",
      created_at: date(-90000), event_at: date(90000), participation_opens_at: date(-60000),
      participation_closes_at: date(60000), participation_open: true, banner_url: null,
    }], next_cursor: null});
    render(<MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter>, { wrapper: GalleryQueryProvider });
    await screen.findByRole("button", {name:"Next banner"});
    expect(screen.queryByRole("button", {name:/automatic rotation/})).toBeNull();
    const hero = document.querySelector(".home-hero-slides")!;
    const slide = hero.querySelector(".home-exhibition-slide")!;
    vi.useFakeTimers({toFake:["setInterval","clearInterval"]});
    try {
      const explore = screen.getByRole("button", {name:/explore artwork/i});
      fireEvent.focus(explore);
      act(()=>vi.advanceTimersByTime(12000));
      expect(slide.getAttribute("data-active")).toBe("false");
      fireEvent.blur(explore);
      act(()=>vi.advanceTimersByTime(5999));
      expect(slide.getAttribute("data-active")).toBe("false");
      act(()=>vi.advanceTimersByTime(1));
      expect(slide.getAttribute("data-active")).toBe("true");
      for(const y of [220,22]){
        fireEvent.touchStart(hero,{touches:[{clientX:140,clientY:20}]});
        const scrollAllowed = fireEvent.touchMove(hero,{cancelable:true,touches:[{clientX:60,clientY:y}]});
        expect(scrollAllowed).toBe(y === 220);
        fireEvent.touchEnd(hero,{touches:[],changedTouches:[{clientX:60,clientY:y}]});
        expect(slide.getAttribute("data-active")).toBe(String(y===220));
      }
      fireEvent.click(screen.getByRole("button",{name:"Spring"}));
      expect(slide.getAttribute("data-active")).toBe("true");
      fireEvent.keyDown(hero,{key:"ArrowLeft"});
      expect(slide.getAttribute("data-active")).toBe("false");
    } finally {vi.useRealTimers();}
  });
  it("shows Participate only during open registration and keeps rotating with an arrow focused", async () => {
    viewer.canParticipate = true;
    const hour = 3_600_000;
    const now = Date.now();
    const date = (offset: number) => new Date(now + offset * hour).toISOString();
    const open: Exhibition = {
      exhibition_id: "open", name: "Open studio", description: "", creator_user_id: "curator",
      event_at: date(12), participation_opens_at: date(-5), participation_closes_at: date(5),
      participation_open: true, created_at: date(-24), banner_url: null,
    };
    const closed: Exhibition = { ...open, exhibition_id: "closed", name: "Closed studio",
      participation_open: false, participation_closes_at: date(-1) };
    vi.mocked(listExhibitions).mockResolvedValueOnce({ items: [open, closed], next_cursor: null });
    vi.mocked(getEligibleExhibitions).mockResolvedValueOnce({ items: [open], next_cursor: null });
    render(<MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter>, { wrapper: GalleryQueryProvider });
    const next = await screen.findByRole("button", { name: "Next banner" });
    const previous = screen.getByRole("button", { name: "Previous banner" });
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    try {
      act(() => next.focus());
      fireEvent.click(next);
      const participate = await screen.findByRole("link", { name: "Participate" });
      expect(participate.getAttribute("href")).toBe("/en/upload?exhibition=open");
      expect(screen.getByRole("timer").textContent).toContain("Participation closes in");
      expect(screen.getByRole("timer").querySelectorAll("strong")).toHaveLength(4);
      act(() => vi.advanceTimersByTime(6_000));
      expect(screen.getByRole("heading", { name: "Closed studio" }).closest("section")?.querySelector("a")).toBeNull();
      expect(screen.getByRole("timer").textContent).toContain("Exhibition starts in");
      expect(screen.getByRole("timer").querySelectorAll("strong")).toHaveLength(4);
      act(() => previous.focus());
      fireEvent.click(previous);
      expect(screen.getByRole("heading", { name: "Open studio" })).toBeTruthy();
      act(() => vi.advanceTimersByTime(6_000));
      expect(screen.getByRole("heading", { name: "Closed studio" })).toBeTruthy();
    } finally {
      cleanup();
      vi.useRealTimers();
    }
  });
  it("counts down to the end of a live exhibition and removes the timer when it becomes past", async () => {
    const now = Date.now();
    const date = (offset: number) => new Date(now + offset).toISOString();
    vi.mocked(listExhibitions).mockResolvedValueOnce({ items: [{
      exhibition_id: "live", name: "Live studio", description: "", creator_user_id: "curator",
      created_at: date(-120_000), event_at: date(-30_000), event_ends_at: date(30_000),
      participation_opens_at: date(-120_000), participation_closes_at: date(-60_000),
      participation_open: false, banner_url: null,
    }], next_cursor: null });
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout", "setInterval", "clearInterval"] });
    try {
      render(<MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter>, { wrapper: GalleryQueryProvider });
      await act(async () => { await vi.advanceTimersByTimeAsync(1); });
      fireEvent.click(screen.getByRole("button", { name: "Next banner" }));
      expect(screen.getByText("Happening now").getAttribute("data-period")).toBe("current");
      expect(screen.getByRole("link", { name: "Explore exhibition" }).getAttribute("href")).toBe("/en/exhibition/live");
      const timer = screen.getByRole("timer");
      expect(timer.textContent).toContain("Exhibition ends in");
      expect(timer.querySelectorAll("strong")).toHaveLength(4);
      act(() => screen.getByRole("link", { name: "Explore exhibition" }).focus());
      await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
      expect(screen.queryByRole("timer")).toBeNull();
      expect(screen.getByRole("heading", { name: "Live studio" }).closest("section")?.querySelector("[data-period='past']")).toBeTruthy();
    } finally {
      cleanup();
      vi.useRealTimers();
    }
  });
  it("places the creator and like control below the artwork and falls back when the avatar fails",()=>{
    const work={work_id:"work",title:"Art",artist_name:"Ahmad",artist_avatar_url:"/ahmad.png",owner_user_id:"ahmad",type_name_en:"Digital art",mime_type:"image/png",image_url:"/art.png",like_count:0} as FeedWork;
    const {container}=render(<MemoryRouter><PostCard work={work} width={200} priority={false} onOpen={vi.fn()} onLike={vi.fn()} onSave={vi.fn()}/></MemoryRouter>);
    const creator=container.querySelector<HTMLAnchorElement>(".feed-creator")!;
    expect(creator.closest(".artwork-pin-media")).toBeNull();
    expect(creator.closest(".feed-card-footer")).toBeTruthy();
    expect(container.querySelector(".feed-card-footer .feed-card-like")?.textContent).toBe("0");
    expect(creator.getAttribute("href")).toBe("/en/profile/ahmad");
    expect(creator.textContent).toBe("Ahmad");
    fireEvent.error(creator.querySelector("img")!);
    expect(creator.querySelector(".feed-creator-initial")?.textContent).toBe("A");
  });
  it.each([0,1,2])("uses the correct visible like count (%s) and never opens the artwork on a footer like",count=>{
    const onOpen=vi.fn(),onLike=vi.fn();
    const work={work_id:"work",title:"Art",artist_name:"Ahmad",owner_user_id:"ahmad",type_name_en:"Digital art",mime_type:"image/png",image_url:"/art.png",like_count:count} as FeedWork;
    const {container}=render(<MemoryRouter><PostCard work={work} width={200} priority={false} onOpen={onOpen} onLike={onLike} onSave={vi.fn()}/></MemoryRouter>);
    const button=screen.getByRole("button",{name:`${count} ${count===1?"like":"likes"}`});
    expect(button.textContent).toBe(String(count));
    expect(button.getAttribute("aria-label")).toBe(`${count} ${count===1?"like":"likes"}`);
    expect(button.closest(".feed-card-footer")).toBeTruthy();
    fireEvent.click(button);expect(onLike).toHaveBeenCalledWith(work);expect(onOpen).not.toHaveBeenCalled();
    expect(container.querySelector(".artwork-pin-media .artwork-pin-like")).toBeNull();
  });
  it.each(["Escape","submit"])("releases mobile search focus after %s so header scrolling can resume",async action=>{
    vi.stubGlobal("matchMedia",(query:string)=>({matches:query.includes("max-width"),addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    vi.mocked(requestJson).mockResolvedValue({data:[],status:200});
    render(<MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const input=screen.getByRole("combobox") as HTMLInputElement;
    act(()=>input.focus());expect(document.activeElement).toBe(input);
    if(action==="Escape")fireEvent.keyDown(input,{key:"Escape"});else fireEvent.submit(screen.getByRole("search"));
    expect(document.activeElement).not.toBe(input);
  });
  it("opens a mobile card on one tap and does not open it when the finger scrolls over it",()=>{
    vi.stubGlobal("matchMedia",(query:string)=>({matches:query.includes("max-width"),addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    const work={work_id:"work",title:"Art",artist_name:"Artist",owner_user_id:"artist",type_name_en:"Digital art",type_name_ar:"Art",mime_type:"image/png",image_url:"/art.png",like_count:0,liked_by_me:false,saved_by_me:false} as FeedWork;
    const onOpen=vi.fn();const {container}=render(<MemoryRouter><PostCard work={work} width={200} priority={false} onOpen={onOpen} onLike={vi.fn()} onSave={vi.fn()}/></MemoryRouter>);
    const button=container.querySelector<HTMLButtonElement>(".artwork-image-button")!;
    fireEvent.touchStart(button,{touches:[{clientX:100,clientY:100}]});fireEvent.touchMove(button,{touches:[{clientX:102,clientY:210}]});
    fireEvent.touchEnd(button,{touches:[],changedTouches:[{clientX:102,clientY:210}]});fireEvent.click(button);expect(onOpen).not.toHaveBeenCalled();
    fireEvent.touchStart(button,{touches:[{clientX:100,clientY:100}]});fireEvent.touchEnd(button,{touches:[],changedTouches:[{clientX:100,clientY:100}]});fireEvent.click(button);
    expect(onOpen).toHaveBeenCalledOnce();
  });
  it("waits 500ms after the last edit before requesting mention suggestions",async()=>{
    vi.useFakeTimers();
    try {
      render(<MemoryRouter><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
      const input=screen.getByRole("combobox");
      fireEvent.change(input,{target:{value:"@ah"}});
      await act(async()=>{await vi.advanceTimersByTimeAsync(400);});
      expect(searchProfiles).not.toHaveBeenCalled();
      fireEvent.change(input,{target:{value:"@ahmad"}});
      await act(async()=>{await vi.advanceTimersByTimeAsync(499);});
      expect(searchProfiles).not.toHaveBeenCalled();
      await act(async()=>{await vi.advanceTimersByTimeAsync(1);});
      expect(searchProfiles).toHaveBeenCalledExactlyOnceWith("ahmad",expect.any(AbortSignal));
      fireEvent.change(input,{target:{value:"@other"}});
      expect(vi.mocked(searchProfiles).mock.calls[0][1]?.aborted).toBe(true);
      fireEvent.change(input,{target:{value:""}});
      await act(async()=>{await vi.advanceTimersByTimeAsync(500);});
      expect(searchProfiles).toHaveBeenCalledTimes(1);
    } finally {cleanup();vi.useRealTimers();}
  });
  it("debounces account panel requests and cancels pending work on unmount",async()=>{
    vi.useFakeTimers();
    try {
      const {container,unmount}=render(<MemoryRouter><AppSidebar/></MemoryRouter>);
      fireEvent.click(screen.getByRole("button",{name:"Find people",exact:true}));
      const input=document.querySelector("#account-discovery-panel input")!;
      fireEvent.change(input,{target:{value:"a"}});
      await act(async()=>{await vi.advanceTimersByTimeAsync(400);});
      fireEvent.change(input,{target:{value:"ahmad"}});
      await act(async()=>{await vi.advanceTimersByTimeAsync(499);});
      expect(searchProfilesPage).not.toHaveBeenCalled();
      await act(async()=>{await vi.advanceTimersByTimeAsync(1);});
      expect(searchProfilesPage).toHaveBeenCalledExactlyOnceWith("ahmad",undefined,20,expect.any(AbortSignal));
      fireEvent.change(input,{target:{value:"ahmad "}});
      await act(async()=>{await vi.advanceTimersByTimeAsync(500);});
      expect(searchProfilesPage).toHaveBeenCalledExactlyOnceWith("ahmad",undefined,20,expect.any(AbortSignal));
      fireEvent.change(input,{target:{value:"م"}});
      expect(vi.mocked(searchProfilesPage).mock.calls[0][3]?.aborted).toBe(true);
      await act(async()=>{await vi.advanceTimersByTimeAsync(500);});
      expect(searchProfilesPage).toHaveBeenLastCalledWith("م",undefined,20,expect.any(AbortSignal));
      unmount();
      expect(vi.mocked(searchProfilesPage).mock.calls[1][3]?.aborted).toBe(true);
      await act(async()=>{await vi.advanceTimersByTimeAsync(500);});
      expect(searchProfilesPage).toHaveBeenCalledTimes(2);
    } finally {cleanup();vi.useRealTimers();}
  });
  it("dismisses search without activating the underlying card on the same tap",async()=>{
    const openCard=vi.fn();
    vi.mocked(requestJson).mockResolvedValue({data:[{query:"Flowers",normalized_query:"flowers",search_history_id:"flowers",last_searched_at:new Date().toISOString()}],status:200});
    render(<MemoryRouter initialEntries={["/en"]}><HomePage/><button onClick={openCard}>Artwork underneath</button></MemoryRouter>,{wrapper:GalleryQueryProvider});
    fireEvent.focus(screen.getByRole("combobox"));
    await screen.findByRole("option",{name:"Flowers"});
    const card=screen.getByRole("button",{name:"Artwork underneath"});
    fireEvent.pointerDown(card);fireEvent.pointerUp(card);fireEvent.click(card);
    expect(openCard).not.toHaveBeenCalled();
    expect(screen.queryByRole("option",{name:"Flowers"})).toBeNull();
    fireEvent.pointerDown(card);fireEvent.pointerUp(card);fireEvent.click(card);
    expect(openCard).toHaveBeenCalledOnce();
  });
  it("toggles the mobile home notification panel from the same bell",async()=>{
    vi.stubGlobal("matchMedia",(query:string)=>({matches:query.includes("max-width"),addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    const {container}=render(<MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const bell=screen.getByRole("button",{name:"Notifications",exact:true});
    fireEvent.click(bell);expect(document.querySelector(".notifications-panel")).toBeTruthy();
    fireEvent.click(bell);expect(document.querySelector(".sidebar-panel-exit")).toBeTruthy();
    await waitFor(()=>expect(document.querySelector(".notifications-panel")).toBeNull());
  });
  it.each(["Notifications","Find people"])("consumes outside taps while dismissing %s",async name=>{
    const action=vi.fn();
    const {container}=render(<MemoryRouter><AppSidebar/><button onClick={action}>Underlying action</button></MemoryRouter>);
    fireEvent.click(screen.getByRole("button",{name,exact:true}));
    const outside=screen.getByRole("button",{name:"Underlying action"});
    fireEvent.pointerDown(outside);fireEvent.pointerUp(outside);fireEvent.click(outside);
    expect(action).not.toHaveBeenCalled();
    await waitFor(()=>expect(document.querySelector(".account-discovery-panel")).toBeNull());
    fireEvent.click(outside);expect(action).toHaveBeenCalledOnce();
  });
  it.each(["top","bottom","icon"])("focuses the input and opens history from the search bar %s",async area=>{
    const entry={query:"Flowers",normalized_query:"flowers",search_history_id:"flowers",last_searched_at:new Date().toISOString()};
    vi.mocked(requestJson).mockResolvedValue({data:[entry],status:200});
    const {container}=render(<MemoryRouter><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const form=screen.getByRole("search");const input=screen.getByRole("combobox");
    fireEvent.click(area==="icon"?container.querySelector(".gallery-search > svg")!:form,{clientY:area==="top"?0:60});
    expect(document.activeElement).toBe(input);
    await screen.findByRole("option",{name:"Flowers"});
    fireEvent.keyDown(input,{key:"Escape"});
    expect(screen.queryByRole("option",{name:"Flowers"})).toBeNull();
    fireEvent.click(form);await screen.findByRole("option",{name:"Flowers"});
  });
  it.each(["picture","name"])("opens a selected account profile from its %s",async target=>{
    vi.mocked(searchProfiles).mockResolvedValue([{user_id:"ahmad",full_name:"Ahmad Ishaq",avatar_url:"https://example.com/avatar.png"}]);
    const {container}=render(<MemoryRouter><HomePage/><RouteProbe/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const input=screen.getByRole("combobox");fireEvent.change(input,{target:{value:"@ahmad"}});
    fireEvent.click(await screen.findByRole("option",{name:"Ahmad Ishaq"}));
    const link=screen.getByRole("link",{name:"Ahmad Ishaq"});expect(link.getAttribute("href")).toBe("/en/profile/ahmad");
    fireEvent.click(container.querySelector(target==="picture"?".search-user-profile img":".search-user-profile strong")!);
    expect(screen.getByTestId("route").textContent).toBe("/en/profile/ahmad");
  });
  it.each(["Notifications","Find people"])("mounts %s outside the navigation bar",async name=>{
    const {container}=render(<MemoryRouter><AppSidebar/></MemoryRouter>);
    fireEvent.click(screen.getByRole("button",{name,exact:true}));
    const panel=document.querySelector(".account-discovery-panel");
    expect(panel).toBeTruthy();expect(panel?.parentElement).toBe(document.body);expect(panel?.closest("aside")).toBeNull();
    expect(panel?.classList.contains("sidebar-panel-enter")).toBe(true);
  });
  it("preserves a known avatar when Enter selects history for the same artist",async()=>{
    vi.mocked(searchProfiles).mockResolvedValue([{user_id:"ahmad",full_name:"Ahmad Ishaq",avatar_url:"https://example.com/avatar.png"}]);
    vi.mocked(requestJson).mockResolvedValue({data:[{query:"@Ahmad Ishaq black",normalized_query:"@ahmad ishaq black",search_history_id:"entry",artist_user_id:"ahmad",artist_name:"Ahmad Ishaq",last_searched_at:new Date().toISOString()}],status:200});
    const {container}=render(<MemoryRouter><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const input=screen.getByRole("combobox");
    fireEvent.change(input,{target:{value:"@ahmad"}});
    await screen.findByRole("option",{name:"Ahmad Ishaq"});
    fireEvent.keyDown(input,{key:"Enter"});
    fireEvent.change(input,{target:{value:"black"}});
    fireEvent.focus(input);
    await screen.findByRole("option",{name:"@Ahmad Ishaq black"});
    fireEvent.keyDown(input,{key:"ArrowDown"});fireEvent.keyDown(input,{key:"Enter"});
    await waitFor(()=>expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0]).toMatchObject({ownerId:"ahmad",search:"black"}));
    expect(container.querySelector(".search-user-badge img")?.getAttribute("src")).toBe("https://example.com/avatar.png");
  });
  it("shows the selected user badge and searches their artwork with typed keywords",async()=>{
    vi.mocked(searchProfiles).mockResolvedValue([{user_id:"ahmad",full_name:"Ahmad Ishaq",avatar_url:"https://example.com/avatar.png"}]);
    vi.mocked(requestJson).mockResolvedValue({data:[],status:200});
    const {container}=render(<MemoryRouter><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const banner = container.querySelector(".home-hero-slides")!;
    const input=screen.getByRole("combobox");
    fireEvent.change(input,{target:{value:"@ahmad"}});
    await screen.findByRole("option",{name:"Ahmad Ishaq"});
    fireEvent.keyDown(input,{key:"Enter"});
    const badge=container.querySelector(".search-user-badge")!;
    expect(badge.textContent).toBe("Ahmad Ishaq");
    expect(badge.querySelector("img")?.getAttribute("src")).toBe("https://example.com/avatar.png");
    expect((input as HTMLInputElement).value).toBe("");
    fireEvent.change(input,{target:{value:"black"}});
    fireEvent.submit(input.closest("form")!);
    await waitFor(()=>expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0]).toMatchObject({ownerId:"ahmad",search:"black"}));
    expect(banner.isConnected).toBe(true);
    expect(container.querySelector(".search-user-badge img")?.getAttribute("src")).toBe("https://example.com/avatar.png");
    await waitFor(()=>expect(vi.mocked(requestJson).mock.calls.some(call=>call[1]==="POST"&&JSON.stringify(call[3]?.body).includes("@Ahmad Ishaq black"))).toBe(true));
    fireEvent.click(screen.getByRole("button",{name:"Remove selected user"}));
    expect(container.querySelector(".search-user-badge")).toBeNull();
    expect((input as HTMLInputElement).value).toBe("black");
    fireEvent.submit(input.closest("form")!);
    await waitFor(()=>expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0]).toMatchObject({ownerId:undefined,search:"black"}));
    fireEvent.click(screen.getByRole("button",{name:"Clear search and selected user"}));
    expect(container.querySelector(".search-user-badge")).toBeNull();
    expect((input as HTMLInputElement).value).toBe("");
  });
  it.each(["a","mo","\u0645","\u0641\u0646"])("submits short artwork search %s and clears back to the feed",async term=>{
    vi.mocked(requestJson).mockResolvedValue({data:[],status:200});
    render(<MemoryRouter initialEntries={["/en"]}><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const input=screen.getByRole("combobox");
    fireEvent.change(input,{target:{value:" "+term+" "}});
    fireEvent.submit(screen.getByRole("search"));
    await waitFor(()=>expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0].search).toBe(term));
    expect(vi.mocked(requestJson).mock.calls.some(call=>call[1]==="POST" && call[2]==="/search-history")).toBe(false);
    fireEvent.change(input,{target:{value:"  "}});
    fireEvent.submit(screen.getByRole("search"));
    await waitFor(()=>expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0].search).toBeUndefined());
  });
  it("restores the saved artist after clearing the input and selecting history",async()=>{
    const item={query:"@Ahmad Ishaq black",normalized_query:"@ahmad ishaq black",search_history_id:"entry",last_searched_at:new Date().toISOString(),artist_user_id:"ahmad-id",artist_name:"Ahmad Ishaq"};
    vi.mocked(requestJson).mockResolvedValue({data:[item],status:200});
    render(<MemoryRouter initialEntries={["/en?q=old"]}><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const input=screen.getByRole("combobox");
    fireEvent.change(input,{target:{value:""}});fireEvent.focus(input);
    await screen.findByRole("option",{name:"@Ahmad Ishaq black"});
    fireEvent.click(screen.getByRole("option",{name:"@Ahmad Ishaq black"}));
    await waitFor(()=>expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0]).toMatchObject({ownerId:"ahmad-id",search:"black"}));
    await waitFor(()=>expect(vi.mocked(requestJson).mock.calls.filter(call=>call[1]==="POST")).toHaveLength(1));
    const submitted=vi.mocked(requestJson).mock.calls.find(call=>call[1]==="POST");
    expect(submitted?.[3]?.body).toEqual({query:"@Ahmad Ishaq black",artist_user_id:"ahmad-id"});
  });
  it("shows prefix history while typing and executes a selected search once",async()=>{
    const items=["Anime Art","Flowers","Sketch","Painting","Older"].map(query=>({query,normalized_query:query.toLowerCase(),search_history_id:query,last_searched_at:new Date().toISOString()}));
    vi.mocked(requestJson).mockResolvedValue({data:items,status:200});
    render(<MemoryRouter><HomePage/><RouteProbe/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const input=screen.getByRole("combobox");fireEvent.focus(input);
    await screen.findByRole("option",{name:"Anime Art"});
    expect(screen.getAllByRole("option")).toHaveLength(4);
    fireEvent.change(input,{target:{value:"Anime"}});
    expect(screen.getByRole("option",{name:"Anime Art"})).toBeTruthy();
    fireEvent.change(input,{target:{value:" ANIME ART "}});
    expect(screen.getAllByRole("option")).toHaveLength(1);
    fireEvent.click(screen.getByRole("option",{name:"Anime Art"}));
    await waitFor(()=>expect(vi.mocked(requestJson).mock.calls.filter(call=>call[1]==="POST")).toHaveLength(1));
    expect((input as HTMLInputElement).value).toBe("Anime Art");
  });
  it("does not record focus, typing or remove-button clicks",async()=>{
    const item={query:"Anime Art",normalized_query:"anime art",search_history_id:"entry",last_searched_at:new Date().toISOString()};
    vi.mocked(requestJson).mockResolvedValue({data:[item],status:200});
    render(<MemoryRouter><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    const input=screen.getByRole("combobox");fireEvent.focus(input);
    await screen.findByRole("option",{name:"Anime Art"});
    fireEvent.click(screen.getByRole("button",{name:"Remove search: Anime Art"}));
    expect(screen.queryByRole("option",{name:"Anime Art"})).toBeNull();
    await waitFor(()=>expect(vi.mocked(requestJson).mock.calls.some(call=>call[1]==="DELETE")).toBe(true));
    expect(vi.mocked(requestJson).mock.calls.some(call=>call[1]==="POST")).toBe(false);
    fireEvent.keyDown(input,{key:"Escape"});
    expect(screen.queryByRole("region",{name:"Recent Searches"})).toBeNull();
  });
  it.each(["Notifications","Find people"])("closes %s outside and keeps inside interaction open",async name=>{
    const {container}=render(<MemoryRouter><AppSidebar/><button>Outside control</button></MemoryRouter>);
    const trigger=screen.getByRole("button",{name,exact:true});
    fireEvent.click(trigger);
    const panel=document.querySelector(".account-discovery-panel")!;
    fireEvent.pointerDown(panel);
    expect(panel.classList.contains("sidebar-panel-exit")).toBe(false);
    fireEvent.pointerDown(trigger);
    expect(panel.classList.contains("sidebar-panel-exit")).toBe(false);
    fireEvent.pointerDown(screen.getByRole("button",{name:"Outside control"}));
    expect(panel.classList.contains("sidebar-panel-exit")).toBe(true);
    await waitFor(()=>expect(document.querySelector(".account-discovery-panel")).toBeNull());
  });
  it.each(["Home","InkFig"])("clears search, artist and category when clicking %s",async name=>{
    render(<MemoryRouter initialEntries={["/en?q=flowers&category=hand-art&artist=artist&artistName=Artist"]}><HomePage/></MemoryRouter>,{wrapper:GalleryQueryProvider});
    await waitFor(()=>expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe("flowers"));
    fireEvent.click(screen.getByRole("link",{name,exact:true}));
    await waitFor(()=>expect((screen.getByRole("combobox") as HTMLInputElement).value).toBe(""));
    expect(vi.mocked(useInfiniteFeed).mock.lastCall?.[0]).toMatchObject({category:undefined,search:undefined,ownerId:undefined});
  });
  it.each(["Notifications","Find people"])("retains %s during its closing animation",async name=>{
    const {container}=render(<MemoryRouter><AppSidebar/></MemoryRouter>);
    fireEvent.click(screen.getByRole("button",{name,exact:true}));
    expect(document.querySelector(".account-discovery-panel")).toBeTruthy();
    fireEvent.click(screen.getByRole("button",{name,exact:true}));
    expect(document.querySelector(".account-discovery-panel.sidebar-panel-exit")).toBeTruthy();
    await waitFor(()=>expect(document.querySelector(".account-discovery-panel")).toBeNull());
  });
  it("keeps a reopened panel open when an earlier close timer completes",async()=>{
    const {container}=render(<MemoryRouter><AppSidebar/></MemoryRouter>);
    const button=screen.getByRole("button",{name:"Notifications",exact:true});
    fireEvent.click(button);fireEvent.click(button);fireEvent.click(button);
    await new Promise(resolve=>setTimeout(resolve,320));
    expect(document.querySelector(".notifications-panel")).toBeTruthy();
    expect(document.querySelector(".sidebar-panel-exit")).toBeNull();
  });
  it("uses the first outside navigation tap only to dismiss the slider",async()=>{
    const {container}=render(<MemoryRouter initialEntries={["/en"]}><AppSidebar/><RouteProbe/></MemoryRouter>);
    fireEvent.click(screen.getByRole("button",{name:"Find people",exact:true}));
    fireEvent.click(screen.getByRole("link",{name:"Upload",exact:true}));
    expect(screen.getByTestId("route").textContent).toBe("/en");
    expect(document.querySelector(".sidebar-panel-exit")).toBeTruthy();
    await waitFor(()=>expect(document.querySelector(".account-discovery-panel")).toBeNull());
    expect(screen.getByTestId("route").textContent).toBe("/en");
    fireEvent.click(screen.getByRole("link",{name:"Upload",exact:true}));
    expect(screen.getByTestId("route").textContent).toBe("/en/upload");
  });
  it("does not cancel the closing timer when Escape is pressed twice",async()=>{
    const {container}=render(<MemoryRouter><AppSidebar/></MemoryRouter>);
    fireEvent.click(screen.getByRole("button",{name:"Find people",exact:true}));
    fireEvent.keyDown(window,{key:"Escape"});fireEvent.keyDown(window,{key:"Escape"});
    await waitFor(()=>expect(document.querySelector(".account-discovery-panel")).toBeNull());
  });
});

function GalleryNavigation(){const navigate=useNavigate();return <button onClick={()=>navigate("/en/settings")}>Go to settings</button>;}
function renderBackgroundUpload(route: string) {
  const client = new QueryClient();
  return render(<MemoryRouter initialEntries={[route]}><QueryClientProvider client={client}><VideoUploadProvider><Routes><Route path="/en/upload" element={<UploadWorkPage/>}/></Routes><RouteProbe/><GalleryNavigation/></VideoUploadProvider></QueryClientProvider></MemoryRouter>);
}

describe("upload preview and card reset",()=>{
  it("accepts dropped images, rejects unsupported replacements and keeps the selected file",async()=>{
    const {container}=render(<MemoryRouter initialEntries={["/en/upload"]}><UploadWorkPage/></MemoryRouter>);
    await screen.findByRole("checkbox",{name:"Digital art"});
    const drop=container.querySelector(".work-file-field")!;
    fireEvent.dragOver(drop);expect(drop.getAttribute("data-dragging")).toBe("true");
    fireEvent.drop(drop,{dataTransfer:{files:[new File(["image"],"dropped.png",{type:"image/png"})]}});
    expect(await screen.findByRole("img",{name:"dropped.png"})).toBeTruthy();
    expect(drop.getAttribute("data-dragging")).toBe("false");
    fireEvent.drop(drop,{dataTransfer:{files:[new File(["pdf"],"invalid.pdf",{type:"application/pdf"})]}});
    expect(screen.getByRole("alert").textContent).toBe(translations.en["works.unsupportedFile"]);
    expect(screen.getByRole("img",{name:"dropped.png"})).toBeTruthy();
    expect(container.querySelector(".upload-details")?.contains(container.querySelector(".upload-actions"))).toBe(true);
    expect(container.querySelector(".upload-media-panel")?.contains(drop)).toBe(true);
    expect(drop.nextElementSibling?.classList.contains("work-links-field")).toBe(true);
  });
  it.each(["/en/upload","/en/upload?exhibition=event"])("cancels %s back to its own context",async route=>{
    render(<MemoryRouter initialEntries={[route]}><UploadWorkPage/><RouteProbe/></MemoryRouter>);
    await screen.findByRole("checkbox",{name:"Digital art"});
    fireEvent.click(screen.getByRole("button",{name:"Cancel"}));
    expect(screen.getByTestId("route").textContent).toBe(route.includes("exhibition")?"/en/exhibition/event":"/en");
  });
  it("explains the five-link limit and allows another link after removing one", async () => {
    render(<MemoryRouter initialEntries={["/en/upload"]}><UploadWorkPage/></MemoryRouter>);
    await screen.findByRole("checkbox", { name: "Digital art" });
    for (let i = 0; i < 4; i++) fireEvent.click(screen.getByRole("button", { name: "Add another link" }));
    expect(screen.getAllByRole("textbox", { name: "Link URL" })).toHaveLength(5);
    expect(screen.queryByRole("button", { name: "Add another link" })).toBeNull();
    expect(screen.getByText("You can add up to 5 links per artwork. Remove a link to add another.")).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "Remove link" })[0]);
    expect(screen.getByRole("button", { name: "Add another link" })).toBeTruthy();
  });

  it("shows photo transfer progress and publishes after leaving the upload page", async () => {
    let finishUpload!: () => void;
    vi.mocked(uploadWork).mockImplementationOnce(input => new Promise(resolve => {
      input.onProgress?.(47);
      finishUpload = () => {
        input.onUploaded?.("photo");
        resolve("photo");
      };
    }));
    const { container } = renderBackgroundUpload("/en/upload");
    await screen.findByRole("checkbox", {name:"Digital art"});
    fireEvent.change(screen.getByLabelText("Artwork file"), {target:{files:[new File(["image"],"photo.png",{type:"image/png"})]}});
    fireEvent.change(screen.getByRole("textbox", {name:translations.en["works.title"]}), {target:{value:"My photo"}});
    fireEvent.click(screen.getByRole("checkbox", {name:"Digital art"}));
    fireEvent.submit(container.querySelector("form")!);
    expect(screen.getByTestId("route").textContent).toBe("/en");
    await screen.findByText("47%");
    expect(screen.getByRole<HTMLProgressElement>("progressbar").value).toBe(47);
    fireEvent.click(screen.getByRole("button", {name:"Go to settings"}));
    expect(screen.getByText("47%")).toBeTruthy();
    act(() => finishUpload());
    await screen.findByText(translations.en["works.photoLive"]);
    expect(screen.getByTestId("route").textContent).toBe("/en/settings");
  });
  it("binds the exhibition to one upload and retries the same draft",async()=>{
    vi.mocked(uploadWork).mockImplementationOnce(async input => {
      input.onUploaded?.("new-work");
      throw new Error("Try completing the upload again");
    });
    vi.mocked(publishUploadedWork).mockResolvedValue("new-work");
    const {container}=renderBackgroundUpload("/en/upload?exhibition=event");
    await screen.findByText("Spring exhibition");
    const context = container.querySelector(".exhibition-upload-context")!;
    expect(context.parentElement?.classList.contains("upload-details-column")).toBe(true);
    expect(context.previousElementSibling?.classList.contains("upload-details")).toBe(true);
    expect(container.querySelector(".upload-media-panel")?.contains(context)).toBe(false);
    fireEvent.change(await screen.findByLabelText("Artwork file"),{target:{files:[new File(["image"],"art.png",{type:"image/png"})]}});
    fireEvent.change(screen.getByRole("textbox",{name:translations.en["works.title"]}),{target:{value:"My painting"}});
    fireEvent.click(screen.getByRole("checkbox",{name:"Digital art"}));
    fireEvent.submit(container.querySelector("form")!);
    expect(screen.getByTestId("route").textContent).toBe("/en/exhibition/event");
    fireEvent.click(screen.getByRole("button", {name:"Go to settings"}));
    expect(screen.getByTestId("route").textContent).toBe("/en/settings");
    await screen.findByText("Try completing the upload again");
    expect(uploadWork).toHaveBeenCalledTimes(1);
    expect(uploadWork).toHaveBeenCalledWith(expect.objectContaining({ exhibitionId: "event" }));
    fireEvent.click(screen.getByRole("button", {name:translations.en["feed.retry"]}));
    await waitFor(()=>expect(publishUploadedWork).toHaveBeenCalledWith("new-work", expect.any(AbortSignal), true, undefined, expect.any(Function)));
    await screen.findByText(translations.en["exhibitions.submitted"]);
    expect(uploadWork).toHaveBeenCalledTimes(1);
    expect(getEligibleExhibitions).toHaveBeenCalledExactlyOnceWith(0,"event");
  });
  it.each(["/en/upload", "/en/upload?exhibition=event"])("shows the minimum-resolution error without submitting a work in %s", async route => {
    vi.mocked(uploadWork).mockRejectedValueOnce(new WorkImageDimensionsError("too-small"));
    const { container } = renderBackgroundUpload(route);
    await screen.findByRole("checkbox", { name:"Digital art" });
    if (route.includes("exhibition")) await screen.findByText("Spring exhibition");
    expect(screen.getByText(translations.en["works.minimumDimensions"])).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Artwork file"), { target:{ files:[new File(["small"], "small.png", { type:"image/png" })] } });
    fireEvent.change(screen.getByRole("textbox", { name:translations.en["works.title"] }), { target:{ value:"Small artwork" } });
    fireEvent.click(screen.getByRole("checkbox", { name:"Digital art" }));
    fireEvent.submit(container.querySelector("form")!);
    await screen.findByText(translations.en["works.imageTooSmall"]);
    expect(screen.getByTestId("route").textContent).toBe(route.includes("exhibition") ? "/en/exhibition/event" : "/en");
    expect(publishUploadedWork).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", {name:translations.en["feed.retry"]})).toBeNull();
    fireEvent.click(screen.getByRole("button", {name:translations.en["works.chooseAnotherFile"]}));
    expect(screen.getByRole<HTMLInputElement>("textbox", {name:translations.en["works.title"]}).value).toBe("Small artwork");
    expect(screen.queryByRole("img", {name:"small.png"})).toBeNull();
  });
  it("previews an image and revokes its object URL on unmount",async()=>{
    const view=render(<MemoryRouter><UploadWorkPage/></MemoryRouter>);
    const input=await screen.findByLabelText("Artwork file");
    fireEvent.change(input,{target:{files:[new File(["image"],"art.png",{type:"image/png"})]}});
    expect(await screen.findByRole("img",{name:"art.png"})).toBeTruthy();
    expect(screen.queryByRole("link",{name:/Back to home/i})).toBeNull();
    view.unmount();expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
  });
  it("previews video and requires its duration and thumbnail before publishing",async()=>{
    const {container}=render(<MemoryRouter><UploadWorkPage/></MemoryRouter>);
    fireEvent.change(await screen.findByLabelText("Artwork file"),{target:{files:[new File(["video"],"art.mp4",{type:"video/mp4"})]}});
    await waitFor(()=>expect(container.querySelector("video")?.getAttribute("src")).toBe("blob:preview"));
    expect(screen.getByText(translations.en["works.imageFormats"])).toBeTruthy();
    expect(screen.getByText(translations.en["works.videoFormats"])).toBeTruthy();
    const video = container.querySelector("video")!;
    Object.defineProperty(video,"duration",{value:3});
    fireEvent.loadedMetadata(video);
    expect(screen.getByText("Video thumbnail")).toBeTruthy();
    expect((container.querySelector('button[type="submit"]') as HTMLButtonElement).disabled).toBe(true);
  });
  it("recognizes an iPhone MOV with no MIME type and explains a failed preview", async () => {
    const { container } = render(<MemoryRouter><UploadWorkPage /></MemoryRouter>);
    fireEvent.change(await screen.findByLabelText("Artwork file"), {
      target: { files: [new File(["video"], "IMG_1234.MOV")] },
    });
    await waitFor(() => expect(container.querySelector("video")?.getAttribute("src")).toBe("blob:preview"));
    fireEvent.error(container.querySelector("video")!);
    expect(await screen.findByText(translations.en["works.movProcessingFailed"])).toBeTruthy();
    expect(container.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
  });
  it("rejects a source over 120 seconds in the native fallback before showing trim controls", async () => {
    const { container } = render(<MemoryRouter><UploadWorkPage /></MemoryRouter>);
    fireEvent.change(await screen.findByLabelText("Artwork file"), {
      target: { files: [new File(["video"], "long.mp4", { type: "video/mp4" })] },
    });
    await waitFor(() => expect(container.querySelector("video")).toBeTruthy());
    const video = container.querySelector("video")!;
    Object.defineProperty(video, "duration", { value: 120.01 });
    fireEvent.loadedMetadata(video);
    expect(await screen.findByText(translations.en["works.videoSourceTooLong"])).toBeTruthy();
    expect(screen.queryByText("Trim video")).toBeNull();
    expect(container.querySelector("video")).toBeNull();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Upload and publish" }).disabled).toBe(true);
  });
  it("rejects the worker duration error without falling back to native playback", async () => {
    const worker = {
      onmessage: null as ((event: MessageEvent) => void) | null,
      postMessage: vi.fn(),
      terminate: vi.fn(),
    };
    vi.stubGlobal("Worker", function () { return worker; });
    vi.stubGlobal("VideoDecoder", function () {});
    vi.stubGlobal("OffscreenCanvas", function () {});
    const { container } = render(<MemoryRouter><UploadWorkPage /></MemoryRouter>);
    fireEvent.change(await screen.findByLabelText("Artwork file"), {
      target: { files: [new File(["video"], "long.mov", { type: "video/quicktime" })] },
    });
    await waitFor(() => expect(worker.postMessage).toHaveBeenCalled());
    act(() => worker.onmessage?.(new MessageEvent("message", { data: { kind: "source-too-long" } })));
    expect(await screen.findByText(translations.en["works.videoSourceTooLong"])).toBeTruthy();
    expect(worker.terminate).toHaveBeenCalled();
    expect(container.querySelector("video")).toBeNull();
  });
  it("prepares a two-minute MOV for publication without any native video readiness events", async () => {
    const worker = {
      onmessage: null as ((event: MessageEvent) => void) | null,
      postMessage: vi.fn(),
      terminate: vi.fn(),
    };
    vi.stubGlobal("Worker", function () { return worker; });
    vi.stubGlobal("VideoDecoder", function () {});
    vi.stubGlobal("OffscreenCanvas", function () {});
    const { container, unmount } = render(<MemoryRouter><UploadWorkPage /></MemoryRouter>);
    const source = new File(["video"], "IMG_6966.mov", { type: "video/quicktime" });
    fireEvent.change(await screen.findByLabelText("Artwork file"), { target: { files: [source] } });
    await waitFor(() => expect(worker.postMessage).toHaveBeenCalledWith({ kind: "init", file: source }));
    act(() => worker.onmessage?.(new MessageEvent("message", { data: {
      kind: "ready", duration: 120, width: 720, height: 1280, time: 0,
      image: "data:image/jpeg;base64,AA==",
    } })));
    act(() => worker.onmessage?.(new MessageEvent("message", { data: {
      kind: "strip", index: 0, image: "data:image/jpeg;base64,AQ==",
    } })));
    expect(screen.getByAltText("Video preview frame")).toBeTruthy();
    expect(screen.getByAltText("Cover preview")).toBeTruthy();
    expect(container.querySelectorAll(".video-trim-frames img")).toHaveLength(1);
    fireEvent.change(screen.getByLabelText(/Work title/), { target: { value: "Clip" } });
    fireEvent.click(await screen.findByRole("checkbox", { name: "Digital art" }));
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Upload and publish" }).disabled).toBe(false);
    unmount();
    expect(worker.terminate).toHaveBeenCalled();
  });
  it("releases pointer focus and returns closed cards to normal hover behavior",()=>{
    const work={work_id:"work",title:"Art",artist_name:"Artist",owner_user_id:"artist",type_name_en:"Digital art",type_name_ar:"فن",mime_type:"image/png",image_url:"/art.png",like_count:0,liked_by_me:false,saved_by_me:false} as FeedWork;
    const onOpen=vi.fn();const {container}=render(<MemoryRouter><PostCard work={work} width={200} priority={false} onOpen={onOpen} onLike={vi.fn()} onSave={vi.fn()}/></MemoryRouter>);
    const media=container.querySelector(".artwork-pin-media")!;
    const image=container.querySelector<HTMLButtonElement>(".artwork-image-button")!;
    fireEvent.pointerDown(image);image.focus();fireEvent.click(image);
    expect(onOpen).toHaveBeenCalledWith(work);
    expect(media.getAttribute("data-focus-mode")).toBe("pointer");
    fireEvent.pointerLeave(media);expect(document.activeElement).not.toBe(image);
    expect(container.querySelector(".hover-reset")).toBeNull();
    const save=screen.getByRole("button",{name:translations.en["home.saveWork"]});
    fireEvent.pointerDown(save);save.focus();fireEvent.click(save);fireEvent.pointerLeave(media);
    expect(document.activeElement).not.toBe(save);
    fireEvent.keyDown(image,{key:"Tab"});image.focus();
    expect(media.getAttribute("data-focus-mode")).toBe("keyboard");
    fireEvent.pointerLeave(media);expect(document.activeElement).toBe(image);
  });
  it("opens the picker from the preview and replaces the selected file",async()=>{
    render(<MemoryRouter><UploadWorkPage/></MemoryRouter>);
    const input=await screen.findByLabelText<HTMLInputElement>("Artwork file");
    const picker=vi.spyOn(input,"click");
    fireEvent.click(screen.getByRole("button",{name:translations.en["works.chooseFile"]}));expect(picker).toHaveBeenCalledTimes(1);
    fireEvent.change(input,{target:{files:[new File(["first"],"first.png",{type:"image/png"})]}});
    const change=await screen.findByRole("button",{name:"Change the file: first.png"});
    fireEvent.click(change);expect(picker).toHaveBeenCalledTimes(2);
    fireEvent.change(input,{target:{files:[]}});expect(screen.getByRole("img",{name:"first.png"})).toBeTruthy();
    fireEvent.change(input,{target:{files:[new File(["second"],"second.png",{type:"image/png"})]}});
    expect(await screen.findByRole("img",{name:"second.png"})).toBeTruthy();expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
  });
});

describe("smooth artwork dismissal",()=>{
  const work={work_id:"work",title:"Art",artist_name:"Artist",owner_user_id:"artist",type_name_en:"Digital art",type_name_ar:"Art",mime_type:"image/png",image_url:"/art.png",like_count:0,liked_by_me:false,saved_by_me:false,created_at:"2026-10-11T12:00:00Z",links:[]} as Work;
  function modal(onClose:()=>void,onSave=vi.fn()){return <MemoryRouter><ArtworkDetailModal language="en" work={work} canLike={false} canSave={true} onClose={onClose} onToggleLike={vi.fn()} onToggleSave={onSave} t={key=>translations.en[key]}/></MemoryRouter>;}
  it("saves on the very first click inside opened artwork",()=>{
    const onSave=vi.fn();render(modal(vi.fn(),onSave));
    fireEvent.click(screen.getByRole("button",{name:translations.en["home.saveWork"]}));
    expect(onSave).toHaveBeenCalledExactlyOnceWith(work);
  });
  it("locks phone scrolling, contains focus and restores scroll on close",()=>{
    vi.stubGlobal("matchMedia",vi.fn((query:string)=>({matches:query.includes("max-width"),addEventListener:vi.fn(),removeEventListener:vi.fn()})));
    vi.stubGlobal("scrollY",375);
    const outside=document.createElement("button");document.body.append(outside);outside.focus();
    const view=render(modal(vi.fn()));
    expect(document.body.style.position).toBe("fixed");expect(document.body.style.top).toBe("-375px");
    expect(document.documentElement.style.overflow).toBe("hidden");
    const close=screen.getByRole("button",{name:translations.en["works.closeDetails"]});
    const save=screen.getByRole("button",{name:translations.en["home.saveWork"]});
    fireEvent.keyDown(close,{key:"Tab",shiftKey:true});expect(document.activeElement).toBe(save);
    fireEvent.keyDown(save,{key:"Tab"});expect(document.activeElement).toBe(close);
    outside.focus();expect(document.activeElement).toBe(close);
    view.unmount();expect(document.body.style.position).toBe("");expect(document.documentElement.style.overflow).toBe("");
    expect(window.scrollTo).toHaveBeenCalledWith({top:375,behavior:"instant"});expect(document.activeElement).toBe(outside);outside.remove();
  });
  it("does not fix the body position on desktop",()=>{
    vi.stubGlobal("matchMedia",vi.fn().mockReturnValue({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}));render(modal(vi.fn()));
    expect(document.body.style.position).toBe("");expect(document.documentElement.style.overflow).toBe("");
  });
  it.each(["button","backdrop","Escape"])("animates before dismissing via %s",async trigger=>{
    const onClose=vi.fn();const {container}=render(modal(onClose));
    if(trigger==="button")fireEvent.click(screen.getByRole("button",{name:translations.en["works.closeDetails"]}));
    else if(trigger==="backdrop")fireEvent.mouseDown(container.querySelector(".artwork-modal-backdrop")!);
    else fireEvent.keyDown(document,{key:"Escape"});
    expect(container.querySelector(".artwork-modal-closing")).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.keyDown(document,{key:"Escape"});
    await waitFor(()=>expect(onClose).toHaveBeenCalledTimes(1));
  });
  it("cancels pending dismissal on unmount",async()=>{
    const onClose=vi.fn();const view=render(modal(onClose));
    fireEvent.keyDown(document,{key:"Escape"});view.unmount();
    await new Promise(resolve=>setTimeout(resolve,280));
    expect(onClose).not.toHaveBeenCalled();
    expect(document.body.style.overflow).not.toBe("hidden");
  });
  it("does not wait for animation when reduced motion is preferred",async()=>{
    vi.stubGlobal("matchMedia",vi.fn().mockReturnValue({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
    const onClose=vi.fn();render(modal(onClose));
    fireEvent.keyDown(document,{key:"Escape"});
    await waitFor(()=>expect(onClose).toHaveBeenCalledTimes(1),{timeout:100});
  });
});

describe("relative publication dates",()=>{
  const now=Date.parse("2026-10-11T12:00:00Z");
  it.each([[1,"1 second ago"],[7200,"2 hours ago"],[4*2592000,"4 months ago"]])("formats %s seconds in English",(seconds,label)=>{
    expect(relativeTime(new Date(now-Number(seconds)*1000).toISOString(),"en",now)).toBe(label);
  });
  it("localizes Arabic dates and tolerates invalid timestamps",()=>{
    expect(relativeTime(new Date(now-10800000).toISOString(),"ar",now)).toBe(new Intl.RelativeTimeFormat("ar-u-nu-latn",{numeric:"always"}).format(-3,"hour"));
    expect(relativeTime("invalid","en",now)).toBe("");
  });
});


it.each(["video", "photo"].flatMap(media =>
  ["en", "ar"].flatMap(language => [false, true].map(exhibition => ({media, language, exhibition})))))
("redirects a queued $media in $language with exhibition=$exhibition", async ({media, language, exhibition}) => {
  locale.current = language;
  const start = vi.fn().mockReturnValue(true);
  const queue = vi.spyOn(uploadQueue, "useVideoUpload").mockReturnValue({locked:false,start,takePhotoDraft:()=>undefined});
  const worker = {onmessage:null as ((event:MessageEvent) => void) | null, postMessage:vi.fn(), terminate:vi.fn()};
  vi.stubGlobal("Worker", function () { return worker; });
  vi.stubGlobal("VideoDecoder", function () {});
  vi.stubGlobal("OffscreenCanvas", function () {});
  try {
    const route = "/" + language + "/upload" + (exhibition ? "?exhibition=event" : "");
    const {container} = render(<MemoryRouter initialEntries={[route]}><UploadWorkPage/><RouteProbe/></MemoryRouter>);
    const category = await screen.findByRole("checkbox");
    if(exhibition) await screen.findByText("Spring exhibition");
    const file = media === "video" ? new File(["video"], "clip.mp4", {type:"video/mp4"}) :
      new File(["photo"], "photo.png", {type:"image/png"});
    fireEvent.change(screen.getByLabelText("Artwork file"), {target:{files:[file]}});
    if(media === "video") {
      await waitFor(() => expect(worker.postMessage).toHaveBeenCalled());
      act(() => worker.onmessage?.(new MessageEvent("message", {data:{
        kind:"ready", duration:3, width:640, height:360, time:0, image:"data:image/jpeg;base64,AA==",
      }})));
    }
    fireEvent.change(screen.getByRole("textbox", {name:translations.en["works.title"]}), {target:{value:"My artwork"}});
    fireEvent.click(category);
    fireEvent.submit(container.querySelector("form")!);
    expect(start).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({file, exhibitionId:exhibition ? "event" : undefined}));
    expect(screen.getByTestId("route").textContent).toBe("/" + language + (exhibition ? "/exhibition/event" : ""));
  } finally { queue.mockRestore(); }
});

function GalleryQueryProvider({ children }: { children: import("react").ReactNode }) {
  const [client] = React.useState(() => new QueryClient());
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
