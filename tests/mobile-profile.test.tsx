import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProfilePage } from "../src/features/profile/ProfilePage";
import { translations } from "../src/i18n/resources";
import { removeProfileAvatar } from "../src/features/profile/profileAvatarUpload";
import { getPublicProfile } from "../src/features/profile/profileApi";
import { getOriginalDownload, getUserWorks, getWork, getLikedWorks, getSavedWorks } from "../src/features/works/worksApi";

const { session, signOut, artwork } = vi.hoisted(()=>({
  session:{userId:"viewer",fullName:"Viewer",permissions:["profile.read_own","works.edit_own","works.delete_own","works.like","works.save","exhibitions.participate"]},
  signOut:vi.fn(),
  artwork:{work_id:"work",owner_user_id:"viewer",artist_name:"Viewer",title:"My artwork",description:"Art",type_id:"art",type_name_en:"Art",type_name_ar:"Art",image_url:"/art.png",mime_type:"image/png",created_at:"2026-10-14T12:00:00Z",links:[],like_count:0,liked_by_me:false,saved_by_me:false},
}));
vi.mock("../src/features/auth/AuthContext",()=>({useAuth:()=>({session,signOut})}));
vi.mock("../src/i18n/I18nProvider",()=>({useI18n:()=>({language:"en",t:(key:keyof typeof translations.en)=>translations.en[key]})}));
vi.mock("../src/features/navigation/AppSidebar",()=>({AppSidebar:()=>null}));
vi.mock("../src/features/profile/profileApi",()=>({getPublicProfile:vi.fn().mockResolvedValue({user_id:"viewer",full_name:"Viewer",avatar_url:"/avatar.png",follower_count:12,following_count:7,like_count:4,is_self:true}),getProfileConnections:vi.fn(),setProfileFollow:vi.fn()}));
vi.mock("../src/features/profile/profileAvatarUpload",()=>({PROFILE_AVATAR_ACCEPT:"image/*",isValidProfileAvatarSource:()=>true,removeProfileAvatar:vi.fn().mockResolvedValue(undefined),uploadProfileAvatar:vi.fn()}));
vi.mock("../src/features/profile/ProfileAvatarCropDialog",()=>({ProfileAvatarCropDialog:()=>null}));
vi.mock("../src/features/works/worksApi",()=>({getOriginalDownload:vi.fn(),getWork:vi.fn().mockResolvedValue(artwork),getUserWorks:vi.fn().mockResolvedValue({items:[artwork],next_cursor:null}),getLikedWorks:vi.fn().mockResolvedValue({items:[],next_cursor:null}),getSavedWorks:vi.fn().mockResolvedValue({items:[],next_cursor:null}),getWorkTypes:vi.fn().mockResolvedValue([]),setWorkLike:vi.fn(),setWorkSave:vi.fn(),deleteWork:vi.fn(),deleteWorkAsModerator:vi.fn(),updateWork:vi.fn()}));
beforeEach(()=>{vi.clearAllMocks();});
afterEach(()=>{cleanup();vi.useRealTimers();vi.restoreAllMocks();});

function renderProfile(path = "/en/profile") {
  return render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/:language/profile/:userId?" element={<ProfilePage />} />
    <Route path="*" element={<ProfilePage />} />
  </Routes></MemoryRouter></QueryClientProvider>);
}

describe("mobile profile controls",()=>{
  it("closes an editor opened from the phone menu on browser Back", async () => {
    const original = window.matchMedia;
    window.matchMedia = query => ({
      matches: query === "(max-width: 720px)", media: query,
      addEventListener() {}, removeEventListener() {},
    } as MediaQueryList);
    try {
      function BrowserBack() {
        const navigate = useNavigate();
        return <><button onClick={() => navigate(-1)}>Browser Back</button><ProfilePage /></>;
      }
      const { container } = render(<QueryClientProvider client={new QueryClient()}>
        <MemoryRouter initialEntries={["/en", "/en/profile?section=posts"]}>
          <Routes>
            <Route path="/en" element={<h1>Home</h1>} />
            <Route path="/:language/profile" element={<BrowserBack />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>);
      fireEvent.click(await screen.findByRole("button", { name: "Manage post" }));
      fireEvent.click(screen.getByRole("button", { name: "Edit post" }));
      expect(container.querySelector(".work-edit-dialog")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Browser Back" }));
      expect(container.querySelector(".work-edit-dialog")).toBeNull();
      expect(screen.getByRole("link", { name: "View artwork details: My artwork" })).toBeTruthy();
      expect(getUserWorks).toHaveBeenCalledOnce();
    } finally {
      window.matchMedia = original;
    }
  });

  it("shows all private totals immediately, independent of loaded pages", async () => {
    vi.mocked(getPublicProfile).mockResolvedValueOnce({
      user_id:"viewer", full_name:"Viewer", avatar_url:null, is_self:true, is_following:false,
      follower_count:12, following_count:7, like_count:4, section_counts:{posts:63,saved:12,likes:0},
    });
    vi.mocked(getUserWorks).mockResolvedValueOnce({items:[artwork],next_cursor:"next"});
    const {container} = renderProfile();
    await screen.findByRole("link", {name:"View artwork details: My artwork"});
    const totals = () => screen.getAllByRole("tab").map(tab => tab.textContent);
    expect(totals()).toEqual(["63","12","0"]);
    expect(getSavedWorks).not.toHaveBeenCalled();
    expect(getLikedWorks).not.toHaveBeenCalled();
    fireEvent.click(container.querySelector(".artwork-pin-like")!);
    fireEvent.click(container.querySelector(".artwork-pin-save")!);
    await waitFor(() => expect(totals()).toEqual(["63","13","1"]));
    expect(getPublicProfile).toHaveBeenCalledOnce();
  });

  it("fills six desktop columns newest first, then appends older works to the shortest column", async () => {
    const items = Array.from({length:8}, (_,index) => ({
      ...artwork, work_id:String(index), title:"Work "+index,
      created_at:new Date(Date.UTC(2026, 11, 19 - index)).toISOString(),
    }));
    vi.mocked(getUserWorks)
      .mockResolvedValueOnce({items:items.slice(0,6), next_cursor:items[5].created_at})
      .mockResolvedValueOnce({items:items.slice(6), next_cursor:null});
    const styles = window.getComputedStyle;
    vi.spyOn(window, "getComputedStyle").mockImplementation((element, pseudo) => {
      if (!element.matches(".profile-artwork-grid")) return styles(element, pseudo);
      return {gridTemplateColumns:Array(6).fill("280px").join(" "),columnGap:"20px"} as CSSStyleDeclaration;
    });
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(1780);
    const rect = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function(this: HTMLElement) {
      if (!this.matches(".profile-artwork-grid > article")) return rect.call(this);
      const index = Array.from(this.parentElement!.children).indexOf(this);
      const top = parseFloat(this.style.getPropertyValue("--profile-card-top")) || 0;
      return {width:280, height:index === 4 ? 158 : 350, top, bottom:top + 350} as DOMRect;
    });
    const {container} = renderProfile();
    const positions = () => Array.from(container.querySelectorAll<HTMLElement>(".profile-artwork-grid > article"),
      card => [card.style.getPropertyValue("--profile-card-inline-start"),card.style.getPropertyValue("--profile-card-top")]);
    const firstRow = items.slice(0,6).map((_,i) => [i * 300 + "px","0px"]);
    await waitFor(() => expect(positions()).toEqual(firstRow));
    fireEvent.click(container.querySelector(".pagination-load-more")!);
    await waitFor(() => expect(positions()).toEqual([...firstRow,["1200px","178px"],["0px","370px"]]));
    expect(getUserWorks).toHaveBeenLastCalledWith("viewer",items[5].created_at);
    expect(screen.getAllByRole("link", {name:/View artwork details: Work/}).map(a => a.getAttribute("aria-label")))
      .toEqual(items.map(item => "View artwork details: " + item.title));
  });

  it("prioritizes just the top of each column when masonry indexes are nonconsecutive", async () => {
    vi.mocked(getUserWorks).mockResolvedValueOnce({items: Array.from({length:4}, (_,index) => ({
      ...artwork,work_id:String(index),media:{url:"/art.png",width:400,height:600,
        dominantColor:"#123456",sizes:[{w:236,url:"/small.webp"}]},
    })),next_cursor:null});
    const rect = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype,"getBoundingClientRect").mockImplementation(function(this: HTMLElement) {
      if (!this.matches(".profile-artwork-grid > article")) return rect.call(this);
      const top = this.previousElementSibling && this.nextElementSibling ? 400 : 100;
      return {width:180,top} as DOMRect;
    });
    const {container}=renderProfile();
    await waitFor(() => {
      const cards = [...container.querySelectorAll<HTMLImageElement>(".profile-artwork-grid img.artwork-image")];
      expect(cards.map(card => card.getAttribute("loading"))).toEqual(["eager","lazy","lazy","eager"]);
      expect(cards.every(card => card.srcset === "/small.webp 236w" && card.sizes === "180px")).toBe(true);
    });
    expect(getLikedWorks).not.toHaveBeenCalled();
    expect(getSavedWorks).not.toHaveBeenCalled();
  });

  it("prioritizes visible second-row tiles and releases offscreen media on scroll", async () => {
    vi.mocked(getUserWorks).mockResolvedValueOnce({items: [0,1,2].map(index => ({
      ...artwork,work_id:String(index),media:{url:"/art.png",width:400,height:600,
        dominantColor:"#123456",sizes:[{w:236,url:"/small.webp"}]},
    })),next_cursor:null});
    const rect = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype,"getBoundingClientRect").mockImplementation(function(this: HTMLElement) {
      if (!this.matches(".profile-artwork-grid > article")) return rect.call(this);
      const top = !this.previousElementSibling ? 80 : this.nextElementSibling ? 360 : 1800;
      return {width:180,top,bottom:top+270} as DOMRect;
    });
    const {container}=renderProfile();
    const cards = () => [...container.querySelectorAll<HTMLImageElement>(".profile-artwork-grid img.artwork-image")];
    await waitFor(()=>expect(cards().map(i=>i.getAttribute("fetchpriority"))).toEqual(["high","high"]));
    expect(cards()[1].getAttribute("loading")).toBe("lazy");
    fireEvent.scroll(window);
    expect(cards()[2].getAttribute("loading")).toBe("lazy");
    expect(cards()[2].getAttribute("fetchpriority")).toBe("auto");
  });

  it("loads only the requested tab, including direct links, and reuses empty results", async () => {
    renderProfile("/en/profile?section=saved");
    await screen.findByRole("heading",{name:"Viewer"});
    const tab=(key: "profile.posts" | "profile.saved" | "profile.likes") =>
      screen.getByRole("tab",{name:translations.en[key]});
    await waitFor(()=>expect(tab("profile.saved").textContent).toBe("0"));
    expect(getUserWorks).not.toHaveBeenCalled();
    expect(getLikedWorks).not.toHaveBeenCalled();
    fireEvent.click(tab("profile.likes"));
    await waitFor(()=>expect(tab("profile.likes").textContent).toBe("0"));
    fireEvent.click(tab("profile.posts"));
    await waitFor(()=>expect(tab("profile.posts").textContent).toBe("1"));
    fireEvent.click(tab("profile.saved"));
    expect(getSavedWorks).toHaveBeenCalledOnce();
    expect(getLikedWorks).toHaveBeenCalledOnce();
    expect(getUserWorks).toHaveBeenCalledOnce();
  });

  it("redirects users without profile permission before making profile or edit requests", async () => {
    const permissions = session.permissions;
    session.permissions = ["works.upload"];
    try {
      render(<QueryClientProvider client={new QueryClient()}><MemoryRouter initialEntries={["/en/profile?edit=work"]}><Routes>
        <Route path="/:language/profile" element={<ProfilePage />} />
        <Route path="/en" element={<h1>Home</h1>} />
      </Routes></MemoryRouter></QueryClientProvider>);
      await screen.findByRole("heading", { name: "Home" });
      expect(getPublicProfile).not.toHaveBeenCalled();
      expect(getUserWorks).not.toHaveBeenCalled();
      expect(getWork).not.toHaveBeenCalled();
    } finally {
      session.permissions = permissions;
    }
  });
  it("requests the original only when the owner selects Download original", async () => {
    vi.mocked(getOriginalDownload).mockResolvedValue("https://storage.test/signed-original");
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.href).toBe("https://storage.test/signed-original");
    });
    renderProfile();
    fireEvent.click(await screen.findByLabelText("Manage post"));
    expect(getOriginalDownload).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Download original" }));
    await waitFor(() => expect(click).toHaveBeenCalledOnce());
    expect(getOriginalDownload).toHaveBeenCalledWith("work");
  });

  it("locks exhibition edits in the profile menu and through the edit deep link", async () => {
    const post = { ...artwork, has_exhibition: true };
    vi.mocked(getUserWorks).mockResolvedValueOnce({ items: [post], next_cursor: null });
    vi.mocked(getWork).mockResolvedValueOnce(post);
    const { container } = renderProfile("/en/profile?edit=work");
    await screen.findByRole("link", { name: "View artwork details: My artwork" });
    expect(getWork).toHaveBeenCalled();
    expect(container.querySelector(".work-edit-dialog")).toBeNull();
    fireEvent.click(container.querySelector(".artwork-owner-menu summary")!);
    expect(screen.queryByRole("button", { name: "Edit post" })).toBeNull();
    expect(screen.getByRole("button", { name: "Delete artwork" })).toBeTruthy();
  });
  it("keeps the owner menu without exhibition assignment",async()=>{
    vi.spyOn(window,"scrollTo").mockImplementation(()=>undefined);
    const {container}=renderProfile();
    await screen.findByRole("heading",{name:"Viewer"});
    const menu=container.querySelector<HTMLDetailsElement>(".artwork-owner-menu")!;
    fireEvent.click(menu.querySelector("summary")!);
    expect(screen.queryByRole("button", { name: "Assign to an exhibition" })).toBeNull();
    expect(screen.getByRole("button", { name: "Delete artwork" })).toBeTruthy();
  });
  it("keeps the download action off another user's profile", async () => {
    renderProfile("/en/profile/another-user");
    await screen.findByRole("link", { name: "View artwork details: My artwork" });
    expect(screen.queryByLabelText("Manage post")).toBeNull();
    expect(screen.queryByRole("button", { name: "Download original" })).toBeNull();
  });
  it("keeps avatar upload and removal accessible through the camera menu",async()=>{
    const {container}=renderProfile();
    await screen.findByRole("heading",{name:"Viewer"});
    for(const [key,count] of [["profile.posts","1"],["profile.saved","\u2014"],["profile.likes","\u2014"]] as const){
      const tab=screen.getByRole("tab",{name:translations.en[key]});
      expect(tab.querySelector("svg")?.getAttribute("width")).toBe("28");
      expect(tab.querySelector("span")?.textContent).toBe(count);
      expect(tab.textContent).toBe(count);
    }
    const camera=container.querySelector<HTMLDetailsElement>(".profile-avatar-camera")!;
    fireEvent.click(camera.querySelector("summary")!);expect(camera.open).toBe(true);
    const input=container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const pick=vi.spyOn(input,"click");fireEvent.click(camera.querySelector("button")!);
    expect(pick).toHaveBeenCalledTimes(1);expect(camera.open).toBe(false);
    fireEvent.click(camera.querySelector("summary")!);fireEvent.click(camera.querySelectorAll("button")[1]);
    expect(removeProfileAvatar).not.toHaveBeenCalled();
    fireEvent.click(within(screen.getByRole("dialog", {name:"Remove profile picture"})).getByRole("button", {name:"Remove profile picture"}));
    await waitFor(()=>expect(removeProfileAvatar).toHaveBeenCalledTimes(1));
    await waitFor(()=>expect(container.querySelector(".profile-avatar > img")).toBeNull());
    fireEvent.click(screen.getByRole("button",{name:translations.en["nav.logout"]}));expect(signOut).toHaveBeenCalledTimes(1);
  });
  it("preserves owner editing through the artwork page's edit deep link",async()=>{
    vi.mocked(getWork).mockResolvedValueOnce({...artwork,media:{url:"/art.png",width:800,height:600,
      dominantColor:"#123456",sizes:[{w:474,url:"/edit.webp"}]}});
    const {container}=renderProfile("/en/profile?edit=work");
    await waitFor(()=>expect(container.querySelector(".work-edit-dialog img")?.getAttribute("srcset")).toBe("/edit.webp 474w"));
    await waitFor(()=>expect(container.querySelector(".work-edit-dialog")).toBeTruthy());
    expect((container.querySelector('.work-edit-dialog input[minlength="3"][maxlength="60"]') as HTMLInputElement).value).toBe("My artwork");
    expect((await screen.findByRole("link",{name:`${translations.en["works.viewDetails"]}: My artwork`})).getAttribute("href")).toBe("/en/artwork/work");
  });
});
