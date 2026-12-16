import React from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { GuestSignInDialog } from "../src/features/auth/GuestSignInDialog";
import { ProfilePage } from "../src/features/profile/ProfilePage";
import { getUserWorks, getLikedWorks, getSavedWorks } from "../src/features/works/worksApi";
import { getPublicProfile, setProfileFollow } from "../src/features/profile/profileApi";

vi.mock("../src/features/auth/AuthContext", () => ({useAuth: () => ({session:null})}));
vi.mock("../src/features/navigation/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("../src/features/profile/profileApi", () => ({getPublicProfile:vi.fn(),setProfileFollow:vi.fn()}));
vi.mock("../src/features/works/worksApi", async importOriginal => ({
  ...await importOriginal<typeof import("../src/features/works/worksApi")>(),
  getUserWorks:vi.fn(),getLikedWorks:vi.fn(),getSavedWorks:vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {configurable:true, value:function(this:HTMLDialogElement){this.setAttribute("open","");}});
  Object.defineProperty(HTMLDialogElement.prototype, "close", {configurable:true, value:function(this:HTMLDialogElement){this.removeAttribute("open");}});
  vi.mocked(getUserWorks).mockResolvedValue({items:[],next_cursor:null});
});
afterEach(cleanup);

it.each(["saved","likes"])("guest profile ignores the private %s tab and prompts before following", async section => {
  render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{gcTime:0}}})}>
    <MemoryRouter initialEntries={[{pathname:"/en/profile/artist",search:"?section="+section,state:{artist:{id:"artist",name:"Artist"}}}]}>
      <I18nProvider>
        <GuestSignInDialog/>
        <Routes>
          <Route path="/:language/profile/:userId" element={<ProfilePage/>}/>
          <Route path="/en/login" element={<span>Login destination</span>}/>
        </Routes>
      </I18nProvider>
    </MemoryRouter>
  </QueryClientProvider>);
  const follow = await screen.findByRole("button",{name:"Follow"});
  expect(getUserWorks).toHaveBeenCalledWith("artist",undefined);
  expect(getPublicProfile).not.toHaveBeenCalled();
  expect(getLikedWorks).not.toHaveBeenCalled();
  expect(getSavedWorks).not.toHaveBeenCalled();
  expect(screen.queryByRole("tablist")).toBeNull();
  fireEvent.click(follow);
  const modal = screen.getByRole("dialog",{name:"Sign in to follow this artist"});
  expect(within(modal).getAllByRole("button")).toHaveLength(3);
  expect(within(modal).getByRole("button",{name:"Create account"})).toBeTruthy();
  fireEvent.keyDown(modal,{key:"Escape"});
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(follow);
  fireEvent.click(screen.getByRole("button",{name:"Sign in"}));
  expect(await screen.findByText("Login destination")).toBeTruthy();
  expect(setProfileFollow).not.toHaveBeenCalled();
});
