import { AdministrationTabs } from "../src/features/admin/AdministrationTabs";
import { administrationPath } from "../src/features/admin/administrationAccess";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import AdminSuggestions from "../src/features/admin/AdminSuggestions";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { requestJson } from "../src/api/httpClient";

const session = vi.hoisted(() => ({userId: "a", role: "admin", permissions: ["work_types.edit"]}));
vi.mock("../src/features/auth/AuthContext", () => ({ useAuth: () => ({session}) }));
vi.mock("../src/api/httpClient", () => ({mainApiBaseUrl: "api", requestJson: vi.fn(), ApiError: Error}));
vi.mock("../src/features/navigation/AppSidebar", () => ({AppSidebar: () => null}));
afterEach(() => { cleanup(); vi.resetAllMocks(); });

function mount(role: string, granted = false) {
  session.permissions = granted ? ["suggestions.manage"] : ["work_types.edit"];
  session.role = role;
  const client = new QueryClient();
  render(<MemoryRouter initialEntries={["/en/admin/suggestions"]}>
    <QueryClientProvider client={client}><I18nProvider><AdminSuggestions /></I18nProvider></QueryClientProvider>
  </MemoryRouter>);
}

it.each(["supervisor", "admin", "system_administrator"])("does not fetch private management statistics for %s without the grant", role => {
  mount(role);
  expect(requestJson).not.toHaveBeenCalled();
});

it("shows suggestions, sends a moderation action and links seeds to a tag", async () => {
  const api = vi.mocked(requestJson);
  api.mockResolvedValue({status:200,data:[
    {phrase:"Moon",tag_key:"moon",state:"tag",searches:5,engagements:2},
    {phrase:"Moon with a black cat",tag_key:null,state:"active",searches:1,engagements:0}
  ]});
  mount("custom_" + "a".repeat(32), true);
  await screen.findByText("Moon with a black cat");
  fireEvent.change(screen.getByRole("searchbox"), {target:{value:"black"}});
  fireEvent.click(screen.getByRole("button",{name:"Hide"}));
  await waitFor(() => expect(api).toHaveBeenCalledWith("api","POST","/works/suggestions/manage",
    {body:{phrase:"Moon with a black cat",action:"hide"}}));
  fireEvent.change(screen.getByLabelText("New phrase"),{target:{value:"Night sky"}});
  fireEvent.change(screen.getByLabelText("Choose a related tag"),{target:{value:"moon"}});
  const add = screen.getByRole<HTMLButtonElement>("button",{name:"Add suggestion"});
  await waitFor(()=>expect(add.disabled).toBe(false));
  fireEvent.click(add);
  await waitFor(() => expect(api).toHaveBeenCalledWith("api","POST","/works/suggestions/manage",
    {body:{phrase:"Night sky",action:"seed",tag_key:"moon"}}));
});

it.each(["en","ar"])("keeps management out of the %s administration tabs even with the grant",language=>{
  session.role="system_administrator";
  session.permissions=["users.read","work_types.edit","suggestions.manage"];
  render(<MemoryRouter initialEntries={["/"+language+"/admin/users"]}>
    <I18nProvider><AdministrationTabs /></I18nProvider>
  </MemoryRouter>);
  expect(screen.getAllByRole("link").map(link=>link.getAttribute("href"))).toEqual(
    ["users","artwork-categories","roles"].map(page=>"/"+language+"/admin/"+page));
  expect(requestJson).not.toHaveBeenCalled();
});
it("only navigates to an available administration section",()=>{
  const permissions=["suggestions.manage"];
  expect(administrationPath(null)).toBeNull();
  expect(administrationPath({role:"admin",permissions})).toBeNull();
  expect(administrationPath({role:"system_administrator",permissions})).toBe("roles");
  expect(administrationPath({role:"admin",permissions:[...permissions,"work_types.edit"]})).toBe("artwork-categories");
  expect(administrationPath({role:"admin",permissions:[...permissions,"users.read"]})).toBe("users");
});
