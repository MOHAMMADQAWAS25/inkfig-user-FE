import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import RolesPage from "../src/features/admin/RolesPage";
import { ApiError } from "../src/api/httpClient";

const {request,success} = vi.hoisted(()=>({request:vi.fn(),success:vi.fn()}));
vi.mock("../src/api/httpClient",async importOriginal=>({
  ...await importOriginal<typeof import("../src/api/httpClient")>(),requestJson:request,
}));
vi.mock("../src/features/auth/AuthContext",()=>({useAuth:()=>({session:{role:"system_administrator",userId:"owner"}})}));
vi.mock("../src/i18n/I18nProvider",()=>({useI18n:()=>({language:"en"})}));
vi.mock("../src/features/navigation/AppSidebar",()=>({AppSidebar:()=>null}));
vi.mock("../src/features/admin/AdministrationTabs",()=>({AdministrationTabs:()=>null}));
vi.mock("../src/features/layout/ActionSuccessFeedback",()=>({showActionSuccess:success}));

const code="custom_"+"c".repeat(32);
const roles=["supervisor","user",code].map(id=>({
  code:id,name:id===code?"Review crew":id,members:2,grants:[],deletable:id===code,
}));
beforeEach(()=>{
  request.mockReset();
  success.mockReset();
  Object.defineProperties(HTMLDialogElement.prototype,{
    showModal:{configurable:true,value(this:HTMLDialogElement){this.open=true;}},
    close:{configurable:true,value(this:HTMLDialogElement){this.open=false;}},
  });
});
afterEach(()=>{
  cleanup();
  for(const method of ["showModal","close"]) Reflect.deleteProperty(HTMLDialogElement.prototype,method);
});

async function openDeletion(conflict=false){
  let removed=false;
  request.mockImplementation(async (_base:string,method:string)=>{
    if(method==="DELETE"){
      if(conflict)throw new ApiError(409,"Changed");
      removed=true;
      return {data:{affected:2}};
    }
    return {data:{roles:removed?roles.slice(0,2):roles,permissions:[],dependencies:{}}};
  });
  render(<QueryClientProvider client={new QueryClient()}><RolesPage/></QueryClientProvider>);
  const role=await screen.findByRole("button",{name:/Review crew/});
  expect(screen.queryByRole("button",{name:"Delete role"})).toBeNull();
  fireEvent.click(role);
  fireEvent.click(screen.getByRole("button",{name:"Delete role"}));
  return within(screen.getByRole("dialog"));
}

it("confirms the account count and moves selection to User after deleting",async()=>{
  const dialog=await openDeletion();
  expect(dialog.getByText(/2 accounts will move to the User role/)).toBeTruthy();
  fireEvent.click(dialog.getByRole("button",{name:"Cancel"}));
  expect(request.mock.calls.some(([,method])=>method==="DELETE")).toBe(false);
  fireEvent.click(screen.getByRole("button",{name:"Delete role"}));
  fireEvent.click(dialog.getByRole("button",{name:"Delete role"}));
  expect(await screen.findByRole("heading",{name:"User"})).toBeTruthy();
  expect(request.mock.calls.filter(([,method])=>method==="DELETE").map(call=>call[2]))
    .toEqual(["/admin/roles/"+code+"?affected=2"]);
  expect(screen.queryByRole("button",{name:/Review crew/})).toBeNull();
});
it("requires a fresh review on a concurrent change",async()=>{
  const dialog=await openDeletion(true);
  fireEvent.click(dialog.getByRole("button",{name:"Delete role"}));
  expect((await dialog.findByRole("alert")).textContent).toContain("membership changed");
  expect(dialog.getByRole("button",{name:"Delete role"}).hasAttribute("disabled")).toBe(true);
  expect(success).not.toHaveBeenCalled();
});

it("excludes the hidden grant from switches and counters but preserves it on save",async()=>{
  const grants=["suggestions.manage"];
  request.mockResolvedValue({data:{roles:[{...roles[0],grants}],permissions:[...grants,"works.upload"],dependencies:{}}});
  render(<QueryClientProvider client={new QueryClient()}><RolesPage/></QueryClientProvider>);
  const toggle=await screen.findByRole("switch");
  expect(screen.queryByText("Manage shared search suggestions")).toBeNull();
  expect(screen.getAllByText("0 / 1")).toHaveLength(2);
  fireEvent.click(toggle);
  fireEvent.click(screen.getByRole("button",{name:"Review changes"}));
  fireEvent.click(screen.getByRole("button",{name:"Save changes"}));
  expect(request.mock.calls.find(([,method])=>method==="PUT")?.[3].body).toEqual({
    expected:grants,permissions:[...grants,"works.upload"],affected:2,
  });
});
