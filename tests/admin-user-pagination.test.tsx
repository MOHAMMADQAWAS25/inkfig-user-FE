import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AdminUsersPage } from "../src/features/admin/AdminUsersPage";
import { getParticipantBlocks, blockParticipant, unblockParticipant } from "../src/features/exhibitions/exhibitionApi";
import { setReporterRestriction } from "../src/features/reports/reportsApi";
import { resendVerification } from "../src/features/auth/registrationApi";
import { getVerification, verifySignup, getRestrictions, setRestriction, getManagedUsersPage, getManagedProfile, updateManagedProfile, setManagedUserStatus, type ManagedUserPage } from "../src/features/admin/administrationApi";
import { ApiError } from "../src/api/httpClient";
import { translations } from "../src/i18n/resources";

const auth=vi.hoisted(()=>({role:"system_administrator",permissions:["users.read","users.status.manage"]}));
vi.mock("../src/features/auth/AuthContext",()=>({useAuth:()=>({session:{userId:"manager",role:auth.role,permissions:auth.permissions}})}));
vi.mock("../src/features/navigation/AppSidebar",()=>({AppSidebar:()=>null}));
vi.mock("../src/i18n/I18nProvider",()=>({useI18n:()=>({language:"en",t:(key:keyof typeof translations.en)=>translations.en[key]})}));
vi.mock("../src/features/exhibitions/exhibitionApi",()=>({getParticipantBlocks:vi.fn(),blockParticipant:vi.fn(),unblockParticipant:vi.fn()}));
vi.mock("../src/features/reports/reportsApi",()=>({setReporterRestriction:vi.fn()}));
vi.mock("../src/features/auth/registrationApi",()=>({resendVerification:vi.fn()}));
vi.mock("../src/features/admin/administrationApi",()=>({getVerification:vi.fn(),verifySignup:vi.fn(),getRestrictions:vi.fn(),setRestriction:vi.fn(),getManagedUsersPage:vi.fn(),setManagedUserRole:vi.fn(),setManagedUserStatus:vi.fn(),getManagedProfile:vi.fn(),updateManagedProfile:vi.fn()}));
const clients:QueryClient[]=[];
const user={user_id:"artist",email:"artist@example.com",full_name:"Remote match",role:"user" as const,is_active:true};
const page:ManagedUserPage={items:[user],total:31,next_cursor:10,summary:{total:1000,active:800,administrators:5}};
function mount(){const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}});clients.push(client);return render(<QueryClientProvider client={client}><MemoryRouter><AdminUsersPage/></MemoryRouter></QueryClientProvider>);}
beforeEach(()=>{vi.resetAllMocks();auth.role="system_administrator";auth.permissions=["users.read","users.status.manage"];vi.mocked(getManagedUsersPage).mockResolvedValue(page);});
afterEach(()=>{cleanup();clients.forEach(client=>client.clear());clients.length=0;});

const restrictions = {can_report:true, can_participate:true, role: "user" as const, is_active: true, publishing_blocked: false, participation_blocked: true, reporting_blocked: false};
it.each(["unverified","self_deactivated"] as const)("keeps %s separate from an admin suspension", async account_state => {
  vi.mocked(getManagedUsersPage).mockResolvedValue({...page, items:[{...user,is_active:false,account_state}]});
  vi.mocked(getRestrictions).mockResolvedValue({...restrictions, is_active:false,account_state});
  mount();
  await screen.findByText(translations.en[account_state === "unverified" ? "admin.unverified" : "admin.selfDeactivated"]);
  expect(screen.getByRole("button", {name:translations.en["admin.activate"]}).hasAttribute("disabled")).toBe(true);
  fireEvent.click(screen.getByRole("button", {name:"Manage restrictions: Remote match"}));
  await screen.findByText("Public publishing");
  expect(screen.queryByText(translations.en["blocks.account"])).toBeNull();
  expect(setManagedUserStatus).not.toHaveBeenCalled();
});

async function openRestrictions() {
  auth.permissions.push("exhibitions.manage","reports.manage");
  vi.mocked(getRestrictions).mockResolvedValue(restrictions);
  mount();
  const trigger = await screen.findByRole("button", {name: "Manage restrictions: Remote match"});
  expect(getRestrictions).not.toHaveBeenCalled();
  fireEvent.click(trigger);
  await screen.findByText("Public publishing");
}
it.each(["supervisor","admin","system_administrator"] as const)("hides both exhibition restrictions for a %s target", async role => {
  vi.mocked(getRestrictions).mockResolvedValueOnce({...restrictions, role, can_report:role==="supervisor", can_participate:false, participation_blocked:false});
  await openRestrictions();
  expect(screen.queryByText(translations.en["blocks.single"])).toBeNull();
  expect(screen.queryByText(translations.en["blocks.participation"])).toBeNull();
  expect(screen.queryByText(translations.en["blocks.unblockAll"])).toBeNull();
  expect(screen.getByText(translations.en["blocks.account"])).toBeTruthy();
  if (role === "supervisor") expect(screen.getByText(translations.en["blocks.reporting"])).toBeTruthy();
  expect(getParticipantBlocks).not.toHaveBeenCalled();
});

it("only offers to lift a pre-existing all-exhibitions block after promotion", async () => {
  vi.mocked(getRestrictions).mockResolvedValueOnce({...restrictions, role:"supervisor", can_participate:false, participation_full:true});
  await openRestrictions();
  fireEvent.click(screen.getByText(translations.en["blocks.unblockAll"]));
  expect(screen.queryByText(translations.en["blocks.single"])).toBeNull();
  expect(screen.queryByText(translations.en["blocks.participation"])).toBeNull();
  expect(screen.queryByRole("textbox", {name:translations.en["exhibitions.reason"]})).toBeNull();
  fireEvent.click(screen.getByRole("button", {name:"Unblock"}));
  await waitFor(() => expect(setRestriction).toHaveBeenCalledWith("artist","participation",false));
});

it.each(["publishing","participation","reporting","account"] as const)("changes only the selected restriction %s", async scope => {
  await openRestrictions();
  fireEvent.click(screen.getByText(translations.en[`blocks.${scope}`]));
  const action = scope === "account" ? "Suspend" : scope === "participation" ? "Unblock" : "Block";
  const confirm = screen.getByRole("dialog").querySelector("button[type=submit]")!;
  expect(confirm.textContent).toBe(action);
  if (scope !== "participation") {
    expect(confirm.hasAttribute("disabled")).toBe(true);
    fireEvent.change(screen.getByRole("textbox", {name:translations.en["exhibitions.reason"]}), {target:{value:"Review reason"}});
  }
  fireEvent.click(confirm);
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  if (scope === "reporting") expect(setReporterRestriction).toHaveBeenCalledWith("artist",true,"Review reason",undefined);
  else if (scope === "account") expect(setManagedUserStatus).toHaveBeenCalledWith("artist",false,"Review reason",undefined);
  else if(scope==="publishing") expect(setRestriction).toHaveBeenCalledWith("artist",scope,true,"Review reason",undefined,undefined);
  else expect(setRestriction).toHaveBeenCalledWith("artist",scope,false);
  expect([setReporterRestriction,setManagedUserStatus,setRestriction].filter(fn=>vi.mocked(fn).mock.calls.length)).toHaveLength(1);
  expect(getParticipantBlocks).not.toHaveBeenCalled();
});
it.each([null, "Previous reason"])("preserves a global block when managing a single exhibition %s", async reason => {
  vi.mocked(getParticipantBlocks).mockResolvedValue({items:[{exhibition_id:"event",name:"Show",event_at:"2026-12-12",reason}],next_cursor:null});
  await openRestrictions();
  fireEvent.click(screen.getByText("One exhibition"));
  await screen.findByRole("option", {name:/Show/});
  fireEvent.change(screen.getByRole("combobox", {name:"Choose an exhibition"}), {target:{value:"event"}});
  const button = screen.getByRole("dialog").querySelector("button[type=submit]")!;
  if(!reason){
    expect(button.hasAttribute("disabled")).toBe(true);
    fireEvent.change(screen.getByRole("textbox", {name:translations.en["exhibitions.reason"]}),{target:{value:"Review reason"}});
  }
  fireEvent.click(button);
  await waitFor(()=>expect(screen.queryByRole("dialog")).toBeNull());
  if(reason) expect(unblockParticipant).toHaveBeenCalledWith("event","artist");
  else expect(blockParticipant).toHaveBeenCalledWith("event","artist","Review reason","full",undefined);
  expect(setRestriction).not.toHaveBeenCalled();
});

const details = { college: "medicine", full_name: user.full_name, phone_number: "0500000000", gender: "female" as const, date_of_birth: "2001-03-04" };
it.each(["admin", "system_administrator"])("loads a profile only on edit and refreshes after save as %s", async role => {
  auth.role = role;
  auth.permissions.push("users.profile.edit");
  vi.mocked(getManagedProfile).mockResolvedValue(details);
  vi.mocked(updateManagedProfile).mockResolvedValue({ ...details, college: "nursing", full_name: "New Name" });
  mount();
  const edit = await screen.findByRole("button", { name: "Edit user profile: Remote match" });
  expect(getManagedProfile).not.toHaveBeenCalled();
  fireEvent.click(edit);
  const name = await screen.findByLabelText("Full name");
  expect(getManagedProfile).toHaveBeenCalledWith("artist", expect.any(AbortSignal));
  expect((screen.getByLabelText("Phone number") as HTMLInputElement).value).toBe(details.phone_number);
  const save = screen.getByRole("button", { name: translations.en["settings.save"] });
  expect(save.hasAttribute("disabled")).toBe(true);
  const college = screen.getByLabelText("College") as HTMLSelectElement;
  expect(college.value).toBe("medicine");
  fireEvent.change(college, { target: { value: "nursing" } });
  expect(save.hasAttribute("disabled")).toBe(false);
  fireEvent.change(name, { target: { value: "New Name" } });
  fireEvent.click(save);
  await waitFor(() => expect(updateManagedProfile).toHaveBeenCalledWith("artist", { ...details, college: "nursing", full_name: "New Name" }));
  await waitFor(() => expect(getManagedUsersPage).toHaveBeenCalledTimes(2));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("does not offer admin profile editing without permission, to peers, superiors or self", async () => {
  const first = mount();
  await screen.findByText(user.full_name);
  expect(screen.queryByRole("button", { name: /Edit user profile/ })).toBeNull();
  first.unmount();
  auth.role = "admin";
  auth.permissions.push("users.profile.edit");
  vi.mocked(getManagedUsersPage).mockResolvedValue({ ...page, items: [
    { ...user, role: "admin" }, { ...user, user_id: "owner", role: "system_administrator" },
    { ...user, user_id: "manager", role: "admin" },
  ] });
  mount();
  await screen.findAllByText(user.full_name);
  expect(screen.queryByRole("button", { name: /Edit user profile/ })).toBeNull();
  expect(getManagedProfile).not.toHaveBeenCalled();
});

it("preserves the draft after a phone number conflict", async () => {
  auth.permissions.push("users.profile.edit");
  vi.mocked(getManagedProfile).mockResolvedValue(details);
  vi.mocked(updateManagedProfile).mockRejectedValue(new ApiError(409, "duplicate"));
  mount();
  fireEvent.click(await screen.findByRole("button", { name: /Edit user profile/ }));
  const phone = await screen.findByLabelText("Phone number");
  fireEvent.change(phone, { target: { value: "0500000001" } });
  fireEvent.click(screen.getByRole("button", { name: translations.en["settings.save"] }));
  await screen.findByText(translations.en["auth.phoneExists"]);
  expect((phone as HTMLInputElement).value).toBe("0500000001");
});

it("requests only the selected server page and uses server totals for page numbers and overview",async()=>{
  mount();await screen.findByText("Remote match");
  expect(getManagedUsersPage).toHaveBeenCalledTimes(1);
  expect(getManagedUsersPage).toHaveBeenLastCalledWith(0,expect.objectContaining({limit:10}),expect.any(AbortSignal));
  expect(screen.getByText("1000")).toBeTruthy();expect(screen.getByText("31 results")).toBeTruthy();
  fireEvent.click(screen.getByRole("button",{name:translations.en["admin.next"]}));
  await waitFor(()=>expect(getManagedUsersPage).toHaveBeenLastCalledWith(10,expect.any(Object),expect.any(AbortSignal)));
  expect(await screen.findByText("Page 2 of 4")).toBeTruthy();
  fireEvent.click(screen.getByRole("button",{name:translations.en["admin.previous"]}));
  await screen.findByText("Page 1 of 4");
});

it.each(["a","\u0641\u0646"])("debounces short user search %s and resets pagination",async term=>{
  mount();await screen.findByText("Remote match");
  fireEvent.click(screen.getByRole("button",{name:translations.en["admin.next"]}));
  await screen.findByText("Page 2 of 4");
  vi.mocked(getManagedUsersPage).mockClear();
  fireEvent.change(screen.getByRole("searchbox"),{target:{value:" "+term+" "}});
  expect(getManagedUsersPage).not.toHaveBeenCalled();
  await waitFor(()=>expect(getManagedUsersPage).toHaveBeenCalledWith(0,expect.objectContaining({query:term}),expect.any(AbortSignal)));
  expect(getManagedUsersPage).toHaveBeenCalledTimes(1);
});

it("sends filters and debounced search to the server, always resetting changed scopes to page one",async()=>{
  mount();await screen.findByText("Remote match");
  fireEvent.click(screen.getByRole("button",{name:translations.en["admin.next"]}));await screen.findByText("Page 2 of 4");
  fireEvent.change(screen.getByRole("combobox",{name:translations.en["admin.filterRole"]}),{target:{value:"supervisor"}});
  await waitFor(()=>expect(getManagedUsersPage).toHaveBeenLastCalledWith(0,expect.objectContaining({role:"supervisor"}),expect.any(AbortSignal)));
  fireEvent.change(screen.getByRole("combobox",{name:translations.en["admin.filterStatus"]}),{target:{value:"suspended"}});
  await waitFor(()=>expect(getManagedUsersPage).toHaveBeenLastCalledWith(0,expect.objectContaining({role:"supervisor",isActive:false}),expect.any(AbortSignal)));
  fireEvent.change(screen.getByRole("searchbox"),{target:{value:"  missing artist  "}});
  await waitFor(()=>expect(getManagedUsersPage).toHaveBeenLastCalledWith(0,expect.objectContaining({query:"missing artist",role:"supervisor",isActive:false}),expect.any(AbortSignal)));
});

it("does not allow an old in-flight filter response to replace the current results",async()=>{
  let finish!:(value:ManagedUserPage)=>void;
  vi.mocked(getManagedUsersPage).mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve;})).mockResolvedValue({...page,items:[{...user,full_name:"New filter result"}]});
  mount();fireEvent.change(screen.getByRole("combobox",{name:translations.en["admin.filterRole"]}),{target:{value:"supervisor"}});
  await screen.findByText("New filter result");
  await act(async()=>finish(page));
  expect(screen.queryByText("Remote match")).toBeNull();
});

it("refreshes server data and summaries after changing a user rather than filtering the local page",async()=>{
  vi.mocked(setManagedUserStatus).mockResolvedValue({...user,is_active:false});
  mount();await screen.findByText("Remote match");
  fireEvent.click(screen.getByRole("button",{name:translations.en["admin.suspend"]}));
  vi.mocked(getManagedUsersPage).mockResolvedValue({...page,items:[],total:0,summary:{total:1000,active:799,administrators:5}});
  fireEvent.change(screen.getByRole("textbox",{name:translations.en["exhibitions.reason"]}),{target:{value:"Review reason"}});
  fireEvent.click(screen.getByRole("button",{name:translations.en["admin.confirm"]}));
  await waitFor(()=>expect(setManagedUserStatus).toHaveBeenCalledWith("artist",false,"Review reason",undefined));
  await waitFor(()=>expect(getManagedUsersPage).toHaveBeenCalledTimes(2));
  expect(await screen.findByText("799")).toBeTruthy();
});

it("does not fetch the protected directory without permission",()=>{
  auth.permissions=[];mount();expect(getManagedUsersPage).not.toHaveBeenCalled();
});

it("returns to a valid page when a refresh reduces the number of matching pages",async()=>{
  mount();await screen.findByText("Remote match");
  fireEvent.click(screen.getByRole("button",{name:translations.en["admin.next"]}));await screen.findByText("Page 2 of 4");
  vi.mocked(getManagedUsersPage).mockResolvedValue({...page,total:1,next_cursor:null});
  act(()=>{void clients[0].invalidateQueries({queryKey:["admin-users"]});});
  await waitFor(()=>expect(getManagedUsersPage).toHaveBeenLastCalledWith(0,expect.any(Object),expect.any(AbortSignal)));
  await screen.findByText("1 results");
  expect(screen.queryByRole("button",{name:translations.en["admin.next"]})).toBeNull();
});

it("shows a fetch error rather than claiming a failed filtered request has no results",async()=>{
  vi.mocked(getManagedUsersPage).mockRejectedValue(new Error("Offline"));
  mount();await screen.findByRole("alert");
  expect(screen.queryByText(translations.en["admin.noUsers"])).toBeNull();
});

it.each(["admin", "system_administrator"])("applies the backend management limits for %s", async (role) => {
  auth.role = role;
  auth.permissions.push("users.role.manage");
  vi.mocked(getManagedUsersPage).mockResolvedValue({
    ...page,
    items: [
      user,
      {...user, user_id:"manager", full_name:"Own account", role:role === "admin" ? "admin" : "system_administrator"},
      {...user, user_id:"admin", full_name:"Other admin", role:"admin"},
      {...user, user_id:"system", full_name:"Other system administrator", role:"system_administrator"},
    ],
  });
  mount();
  await screen.findByText("Remote match");
  const selectors = screen.getAllByRole<HTMLSelectElement>("combobox", {name:/^Role:/});
  expect(selectors.map(select => select.disabled)).toEqual([false, true, role === "admin", role === "admin"]);
  expect(Array.from(selectors[0].options, option => option.value)).toEqual(
    role === "admin" ? ["user", "supervisor"] : ["user", "supervisor", "admin", "system_administrator"],
  );
  expect(screen.getAllByRole<HTMLButtonElement>("button", {name:translations.en["admin.suspend"]}).map(button => button.disabled))
    .toEqual([false, true, role === "admin", role === "admin"]);
});

it.each(["admin", "system_administrator"])("keeps existing viewers manageable without offering Viewer to %s", async role => {
  auth.role = role;
  auth.permissions.push("users.role.manage");
  vi.mocked(getManagedUsersPage).mockResolvedValue({...page, items: [{...user, role: "viewer"}]});
  mount();
  const select = await screen.findByRole<HTMLSelectElement>("combobox", {name: "Role: Remote match"});
  expect(select.disabled).toBe(false);
  expect(select.value).toBe("viewer");
  expect(select.selectedOptions[0].disabled).toBe(true);
  expect(Array.from(select.options).some(option => option.value === "user" && !option.disabled)).toBe(true);
  fireEvent.change(select, {target: {value: "user"}});
  expect(await screen.findByText(translations.en["admin.confirmRoleTitle"])).toBeTruthy();
});

it("changes a global participation restriction to a timed full block",async()=>{
  await openRestrictions();
  fireEvent.click(screen.getByText(translations.en["blocks.participation"]));
  fireEvent.change(screen.getByRole("combobox",{name:translations.en["blocks.level"]}),{target:{value:"full"}});
  const selector = screen.getByRole<HTMLSelectElement>("combobox",{name:"Block duration"});
  expect(selector.value).toBe("");
  expect([...selector.options].map(x=>x.label)).toEqual(["Always","1 hour","1 day","7 days","30 days"]);
  fireEvent.change(selector,{target:{value:"168"}});
  fireEvent.change(screen.getByRole("textbox",{name:translations.en["exhibitions.reason"]}),{target:{value:"Policy violation"}});
  fireEvent.click(screen.getByRole("dialog").querySelector("button[type=submit]")!);
  await waitFor(()=>expect(setRestriction).toHaveBeenCalledWith("artist","participation",true,"Policy violation","full",168));
});

it("loads verification on demand and confirms proof before activation", async () => {
  vi.mocked(getVerification).mockResolvedValue({method:"pending", verified_at:null, can_verify:true});
  vi.mocked(verifySignup).mockResolvedValue({method:"manual", verified_at:"2026-12-16T08:30:00Z",
    can_verify:false, reason:"University reply",reviewer_name:"Reviewer", notification_sent:false});
  mount();
  const trigger=await screen.findByRole("button",{name:/Verification details: Remote match/});
  expect(getVerification).not.toHaveBeenCalled();
  fireEvent.click(trigger);
  const submit=await screen.findByRole("button",{name:"Verify account"});
  expect(submit.hasAttribute("disabled")).toBe(true);
  fireEvent.change(screen.getByRole("textbox",{name:"Reason for manual verification"}),{target:{value:" University reply "}});
  expect(submit.hasAttribute("disabled")).toBe(true);
  fireEvent.click(screen.getByRole("checkbox"));
  fireEvent.click(submit);
  await screen.findByText("Reviewer");
  expect(screen.getByText("University reply")).toBeTruthy();
  expect(screen.getByText(translations.en["admin.verification.noticeFailed"])).toBeTruthy();
  expect(verifySignup).toHaveBeenCalledWith(user,"University reply",true);
  expect(screen.queryByRole("button",{name:"Verify account"})).toBeNull();
  expect(getManagedUsersPage).toHaveBeenCalledTimes(2);
});

it("allows resend without manual approval and prevents an immediate repeat", async () => {
  auth.role="admin";
  vi.mocked(getVerification).mockResolvedValue({method:"pending", verified_at:null, can_verify:false});
  vi.mocked(resendVerification).mockResolvedValue({email:user.email,expires_in_seconds:300,resend_after_seconds:60,hourly_limit_reached:false});
  mount();
  fireEvent.click(await screen.findByRole("button",{name:/Verification details: Remote match/}));
  fireEvent.click(await screen.findByText("Resend verification code"));
  expect((await screen.findByText("Verification code sent.")).hasAttribute("disabled")).toBe(true);
  expect(resendVerification).toHaveBeenCalledWith(user.email);
  expect(screen.queryByText("Verify account")).toBeNull();
});
