import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProfilePage } from "../src/features/profile/ProfilePage";
import { translations } from "../src/i18n/resources";
import { removeProfileAvatar } from "../src/features/profile/profileAvatarUpload";
import { getEligibleExhibitions } from "../src/features/exhibitions/exhibitionApi";
import { getPublicProfile } from "../src/features/profile/profileApi";
import { getOriginalDownload, getUserWorks, getWork } from "../src/features/works/worksApi";

const { session, signOut, artwork } = vi.hoisted(()=>({
  session:{userId:"viewer",fullName:"Viewer",permissions:["profile.read_own","works.upload","works.like","works.save","exhibitions.participate"]},
  signOut:vi.fn(),
  artwork:{work_id:"work",owner_user_id:"viewer",artist_name:"Viewer",title:"My artwork",description:"Art",type_id:"art",type_name_en:"Art",type_name_ar:"Art",image_url:"/art.png",mime_type:"image/png",created_at:"2026-10-14T12:00:00Z",links:[],like_count:0,liked_by_me:false,saved_by_me:false},
}));
vi.mock("../src/features/auth/AuthContext",()=>({useAuth:()=>({session,signOut})}));
vi.mock("../src/i18n/I18nProvider",()=>({useI18n:()=>({language:"en",t:(key:keyof typeof translations.en)=>translations.en[key]})}));
vi.mock("../src/features/navigation/AppSidebar",()=>({AppSidebar:()=>null}));
vi.mock("../src/features/profile/profileApi",()=>({getPublicProfile:vi.fn().mockResolvedValue({user_id:"viewer",full_name:"Viewer",avatar_url:"/avatar.png",follower_count:12,following_count:7,like_count:4,is_self:true}),getProfileConnections:vi.fn(),setProfileFollow:vi.fn()}));
vi.mock("../src/features/profile/profileAvatarUpload",()=>({PROFILE_AVATAR_ACCEPT:"image/*",isValidProfileAvatarSource:()=>true,removeProfileAvatar:vi.fn().mockResolvedValue(undefined),uploadProfileAvatar:vi.fn()}));
vi.mock("../src/features/profile/ProfileAvatarCropDialog",()=>({ProfileAvatarCropDialog:()=>null}));
vi.mock("../src/features/exhibitions/exhibitionApi",()=>({getEligibleExhibitions:vi.fn().mockResolvedValue({items:[],next_cursor:null}),submitWork:vi.fn()}));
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

  it("opens exhibition assignment from the owner's three-dot menu",async()=>{
    vi.spyOn(window,"scrollTo").mockImplementation(()=>undefined);
    const {container}=renderProfile();
    await screen.findByRole("heading",{name:"Viewer"});
    const menu=container.querySelector<HTMLDetailsElement>(".artwork-owner-menu")!;
    fireEvent.click(menu.querySelector("summary")!);
    fireEvent.click(screen.getByRole("button",{name:"Assign to an exhibition"}));
    expect(await screen.findByRole("dialog",{name:"Assign to an exhibition"})).toBeTruthy();
    await waitFor(()=>expect(getEligibleExhibitions).toHaveBeenCalledWith(0,"work"));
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
    for(const [key,count] of [["profile.posts","1"],["profile.saved","0"],["profile.likes","0"]] as const){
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
    const {container}=renderProfile("/en/profile?edit=work");
    await waitFor(()=>expect(container.querySelector(".work-edit-dialog")).toBeTruthy());
    expect((container.querySelector('.work-edit-dialog input[maxlength="160"]') as HTMLInputElement).value).toBe("My artwork");
    expect((await screen.findByRole("link",{name:`${translations.en["works.viewDetails"]}: My artwork`})).getAttribute("href")).toBe("/en/artwork/work");
  });
});
