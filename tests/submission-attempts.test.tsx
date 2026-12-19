import { participation } from "../src/features/exhibitions/participationApi";
vi.mock("../src/features/exhibitions/participationApi", () => ({
  participation: vi.fn(async () => ({ verified: true, exhibition_name: "Winter" })),
}));
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { UploadWorkPage } from "../src/features/works/UploadWorkPage";
import { SubmissionAttempts, changedMetadata } from "../src/features/exhibitions/SubmissionAttempts";
import * as api from "../src/features/exhibitions/exhibitionApi";

const account = vi.hoisted(() => ({email:"12345678@students.hebron.edu"}));
vi.mock("../src/features/auth/AuthContext", () => ({
  useAuth:()=>({session:{userId:"me",email:account.email,permissions:["works.upload","exhibitions.participate"]}})
}));
vi.mock("../src/features/navigation/AppSidebar",()=>({AppSidebar:()=>null}));
vi.mock("../src/features/works/worksApi",async imp=>({
  ...await imp<typeof import("../src/features/works/worksApi")>(),
  refreshWorkTypes:async()=>[{type_id:"art",code:"art",name_en:"Art",name_ar:"فن"}]
}));
const original={title:"My picture",description:"My description",type_id:"art",links:[{url:"https://example.com/",label:"Site"}]};
vi.mock("../src/features/exhibitions/exhibitionApi",()=>({
  getEligibleExhibitions:vi.fn(async()=>({items:[{name:"Winter",exhibition_id:"show"}]})),
  getAttempts:vi.fn(async()=>[{submission_id:"a",attempt_number:1,status:"rejected",allow_resubmission:true,rejection_reason:"Fix the title",reviewer_name:"Reviewer",created_at:"2026-12-13"}]),
  getSubmissionArtwork:vi.fn(async (_:string,id:string)=>({...original,title:id==="a"?original.title:"Updated",image_url:"/test.jpg",work_id:id})),
  resubmitOriginal:vi.fn(async()=>({submission_id:"b"}))
}));
vi.mock("../src/features/layout/ActionSuccessFeedback",()=>({showActionSuccess:vi.fn()}));
afterEach(()=>{account.email="12345678@students.hebron.edu";cleanup();vi.clearAllMocks();sessionStorage.clear();});

it("requires more than whitespace and recognizes category and link edits",()=>{
  expect(changedMetadata(original,{...original,title:" My picture "})).toBe(false);
  expect(changedMetadata(original,{...original,secondary_type_id:"second"})).toBe(true);
  expect(changedMetadata(original,{...original,links:[{...original.links[0],label:"Portfolio"}]})).toBe(true);
});

it("keeps text after deletion but requires replacement media",async()=>{
  vi.mocked(api.getAttempts).mockResolvedValueOnce([{
    submission_id:"a", attempt_number:1, status:"rejected",allow_resubmission:true, rejection_reason:"Policy",
    reviewer_name:null, reviewed_at:null, created_at:"2026-12-13", media_replaced:false,
    resubmitted_from_id:null, next_submission_id:null, media_removed:true
  }]);
  render(<MemoryRouter initialEntries={["/en/upload?exhibition=show&resubmit=a"]}><I18nProvider><UploadWorkPage/></I18nProvider></MemoryRouter>);
  fireEvent.change(await screen.findByDisplayValue("My picture"),{target:{value:"New title"}});
  expect(screen.getByText("Upload a new file to resubmit this artwork.")).toBeTruthy();
  expect(screen.queryByText("Keep the original file")).toBeNull();
  expect(document.querySelector('img[src="/test.jpg"]')).toBeNull();
  const submit=screen.getByRole("button",{name:"Resubmit"}) as HTMLButtonElement;
  expect(submit.disabled).toBe(true);
  fireEvent.submit(submit.form!);
  expect(api.resubmitOriginal).not.toHaveBeenCalled();
});

it("prefills the rejected attempt, prevents unchanged sends and reuses private media",async()=>{
  render(<MemoryRouter initialEntries={["/en/upload?exhibition=show&resubmit=a"]}><I18nProvider><UploadWorkPage/></I18nProvider></MemoryRouter>);
  const title=await screen.findByDisplayValue("My picture");
  expect(screen.getByDisplayValue("My description")).toBeTruthy();
  expect(screen.getByText("Fix the title")).toBeTruthy();
  const submit=screen.getByRole("button",{name:"Resubmit"});
  fireEvent.click(submit);
  expect(api.resubmitOriginal).not.toHaveBeenCalled();
  fireEvent.change(title,{target:{value:"My corrected title"}});
  fireEvent.click(submit);
  await waitFor(()=>expect(api.resubmitOriginal).toHaveBeenCalledWith("show","a",{...original,title:"My corrected title",secondary_type_id:undefined}));
});

it.each([
  ["retired", "also-retired", false],
  ["retired", "art", true],
  ["art", "retired", true],
] as const)("keeps only active categories when retrying %s and %s", async (first, second, retained) => {
  vi.mocked(api.getSubmissionArtwork).mockResolvedValueOnce({
    ...original, type_id:first, secondary_type_id:second, work_id:"w", image_url:"/test.jpg",
    owner_user_id:"me", artist_name:"Artist", type_name_en:"First", type_name_ar:"First",
    created_at:"2026-12-13", mime_type:"image/jpeg", like_count:0, liked_by_me:false, saved_by_me:false,
  });
  render(<MemoryRouter initialEntries={["/en/upload?exhibition=show&resubmit=a"]}><I18nProvider><UploadWorkPage/></I18nProvider></MemoryRouter>);
  await screen.findByDisplayValue("My picture");
  const art = await screen.findByRole<HTMLInputElement>("checkbox",{name:"Art"});
  const submit = screen.getByRole<HTMLButtonElement>("button",{name:"Resubmit"});
  expect(screen.getByText(/Some previous categories/)).toBeTruthy();
  expect(art.disabled).toBe(false);
  expect(art.checked).toBe(retained);
  expect(submit.disabled).toBe(!retained);
  if (!retained) fireEvent.click(art);
  fireEvent.click(submit);
  await waitFor(()=>expect(api.resubmitOriginal).toHaveBeenCalledWith("show","a",{...original,secondary_type_id:undefined}));
});

it("shows both attempts, decision and changed fields with reviewer scope",async()=>{
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open",""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
  vi.mocked(api.getAttempts).mockResolvedValueOnce([
    {submission_id:"a",attempt_number:1,status:"rejected",allow_resubmission:true,rejection_reason:"Fix the title",reviewer_name:"Reviewer",created_at:"2026-12-13"},
    {submission_id:"b",attempt_number:2,status:"pending",allow_resubmission:false,created_at:"2026-12-14"},
  ] as api.SubmissionAttempt[]);
  render(<MemoryRouter initialEntries={["/en/"]}><I18nProvider><SubmissionAttempts id="show" source="b" scope="manage" onClose={()=>{}}/></I18nProvider></MemoryRouter>);
  expect((await screen.findByText("Updated")).closest("[data-changed=true]")).toBeTruthy();
  expect(screen.getByText("Fix the title")).toBeTruthy();
  expect(api.getSubmissionArtwork).toHaveBeenCalledWith("show","a","manage",expect.any(AbortSignal));
  fireEvent.click(screen.getByRole("button",{name:/#1/}));
  await waitFor(()=>expect(screen.queryByText("Updated")).toBeNull());
});

it("does not open the retry form from a direct link when denied",async()=>{
  vi.mocked(api.getAttempts).mockResolvedValueOnce([{
    submission_id:"a",attempt_number:1,status:"rejected",allow_resubmission:false,
    rejection_reason:"Final",reviewer_name:null,reviewed_at:null,created_at:"2026-12-13",
    media_replaced:false,resubmitted_from_id:null,next_submission_id:null
  }]);
  render(<MemoryRouter initialEntries={["/en/upload?exhibition=show&resubmit=a"]}><I18nProvider><UploadWorkPage/></I18nProvider></MemoryRouter>);
  await screen.findByText("Resubmission not allowed");
  expect(screen.queryByRole("button",{name:"Resubmit"})).toBeNull();
  expect(api.resubmitOriginal).not.toHaveBeenCalled();
});

it.each(["", "&resubmit=a"])("stops teacher entry on direct upload links %s", suffix => {
  account.email="teacher@hebron.edu";
  render(<MemoryRouter initialEntries={["/en/upload?exhibition=show"+suffix]}><I18nProvider><UploadWorkPage/></I18nProvider></MemoryRouter>);
  expect(screen.getByRole("heading").textContent).toContain("Only students");
  expect(api.getEligibleExhibitions).not.toHaveBeenCalled();
  expect(participation).not.toHaveBeenCalled();
  expect(api.getAttempts).not.toHaveBeenCalled();
  expect(api.resubmitOriginal).not.toHaveBeenCalled();
});
