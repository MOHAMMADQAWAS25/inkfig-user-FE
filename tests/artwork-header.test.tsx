import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { ArtworkHeader } from "../src/features/works/ArtworkHeader";
import { ThemeProvider } from "../src/theme/ThemeProvider";
const signOut=vi.hoisted(()=>vi.fn());
vi.mock("../src/features/auth/AuthContext",()=>({useAuth:()=>({session:{userId:"viewer",permissions:["profile.read_own"],fullName:"Viewer",email:"viewer@example.com"},signOut})}));
vi.mock("../src/features/profile/profileApi",()=>({getPublicProfile:async()=>({avatar_url:"/viewer.png"}),searchProfiles:async()=>[{user_id:"artist",full_name:"Artist Name",avatar_url:null}]}));
// Search history must not make real requests that outlive this test's DOM.
vi.mock("../src/api/httpClient", () => ({
  userApiBaseUrl: "https://user.test",
  requestJson: async () => ({ data: [] }),
}));
afterEach(cleanup);
function mount(entry: string | { pathname: string; state: { returnTo: string } } = "/en/artwork/art"){function Path(){const location=useLocation();return <output data-testid="path">{location.pathname}{location.search}</output>;}return render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={[entry]}><ThemeProvider><I18nProvider><ArtworkHeader/><Path/></I18nProvider></ThemeProvider></MemoryRouter></QueryClientProvider>);}
it("keeps the profile avatar available and sends artwork searches to existing home results",async()=>{
  mount();const profile=document.querySelector(".artwork-header-menu summary")!;expect(profile.closest("details")).toBeTruthy();
  await waitFor(()=>expect(profile.querySelector("img")?.getAttribute("src")).toBe("/viewer.png"));
  fireEvent.click(document.querySelector(".gallery-search > svg")!);expect(document.activeElement).toBe(screen.getByRole("combobox"));
  fireEvent.change(screen.getByRole("combobox"),{target:{value:"olive painting"}});
  fireEvent.submit(screen.getByRole("search"));
  expect(screen.getByTestId("path").textContent).toBe("/en?q=olive+painting");
});
it("opens home-style profile preferences and logout rather than navigating immediately",async()=>{
  mount();const summary=document.querySelector<HTMLElement>(".artwork-header-menu summary")!;fireEvent.click(summary);
  const profile=await screen.findByRole("link",{name:/Viewer/});expect(profile.getAttribute("href")).toBe("/en/profile");
  expect(screen.getByText("viewer@example.com")).toBeTruthy();expect(document.querySelectorAll(".gallery-profile-preferences button")).toHaveLength(2);
  expect(screen.getByTestId("path").textContent).toBe("/en/artwork/art");
  fireEvent.click(screen.getByRole("button",{name:/log out/i}));expect(signOut).toHaveBeenCalledOnce();
});
it("selecting an @ account preserves the existing artist-scoped search contract",async()=>{
  mount();const input=screen.getByRole("combobox");fireEvent.focus(input);fireEvent.change(input,{target:{value:"@Artist"}});
  fireEvent.click(await screen.findByRole("option",{name:"Artist Name"}));
  expect(screen.getByRole("link", { name: "Artist Name" })).toBeTruthy();
  fireEvent.submit(screen.getByRole("search"));
  const route=screen.getByTestId("path").textContent!;expect(route).toContain("artist=artist");expect(route).toContain("artistName=Artist+Name");expect(route).toContain("q=%40Artist+Name");
});

it("carries the feed search and category into the opened artwork header", () => {
  mount({ pathname: "/en/artwork/art", state: { returnTo: "/en?category=hand-art&q=olive" } });
  const input = screen.getByRole<HTMLInputElement>("combobox");
  expect(input.value).toBe("olive");
  fireEvent.change(input, { target: { value: "olive painting" } });
  fireEvent.submit(screen.getByRole("search"));
  expect(screen.getByTestId("path").textContent).toBe("/en?category=hand-art&q=olive+painting");
});
