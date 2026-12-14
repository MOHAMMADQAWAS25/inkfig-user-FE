import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { UploadWorkPage } from "../src/features/works/UploadWorkPage";
import { SubmissionAttempts, changedMetadata } from "../src/features/exhibitions/SubmissionAttempts";
import * as api from "../src/features/exhibitions/exhibitionApi";

vi.mock("../src/features/auth/AuthContext", () => ({
  useAuth:()=>({session:{userId:"me",permissions:["works.upload","exhibitions.participate"]}})
}));
vi.mock("../src/features/navigation/AppSidebar",()=>({AppSidebar:()=>null}));
vi.mock("../src/features/works/worksApi",async imp=>({
  ...await imp<typeof import("../src/features/works/worksApi")>(),
  getWorkTypes:async()=>[{type_id:"art",code:"art",name_en:"Art",name_ar:"فن"}]
}));
const original={title:"My picture",description:"My description",type_id:"art",links:[{url:"https://example.com/",label:"Site"}]};
vi.mock("../src/features/exhibitions/exhibitionApi",()=>({
  getEligibleExhibitions:async()=>({items:[{name:"Winter",exhibition_id:"show"}]}),
  getAttempts:vi.fn(async()=>[{submission_id:"a",attempt_number:1,status:"rejected",rejection_reason:"Fix the title",reviewer_name:"Reviewer",created_at:"2026-12-13"}]),
  getSubmissionArtwork:vi.fn(async (_:string,id:string)=>({...original,title:id==="a"?original.title:"Updated",image_url:"/test.jpg",work_id:id})),
  resubmitOriginal:vi.fn(async()=>({submission_id:"b"}))
}));
vi.mock("../src/features/layout/ActionSuccessFeedback",()=>({showActionSuccess:vi.fn()}));
afterEach(()=>{cleanup();vi.clearAllMocks();sessionStorage.clear();});

it("requires more than whitespace and recognizes category and link edits",()=>{
  expect(changedMetadata(original,{...original,title:" My picture "})).toBe(false);
  expect(changedMetadata(original,{...original,secondary_type_id:"second"})).toBe(true);
  expect(changedMetadata(original,{...original,links:[{...original.links[0],label:"Portfolio"}]})).toBe(true);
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

it("shows both attempts, decision and changed fields with reviewer scope",async()=>{
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute("open",""); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute("open"); };
  vi.mocked(api.getAttempts).mockResolvedValueOnce([
    {submission_id:"a",attempt_number:1,status:"rejected",rejection_reason:"Fix the title",reviewer_name:"Reviewer",created_at:"2026-12-13"},
    {submission_id:"b",attempt_number:2,status:"pending",created_at:"2026-12-14"},
  ] as api.SubmissionAttempt[]);
  render(<MemoryRouter initialEntries={["/en/"]}><I18nProvider><SubmissionAttempts id="show" source="b" scope="manage" onClose={()=>{}}/></I18nProvider></MemoryRouter>);
  expect((await screen.findByText("Updated")).closest("[data-changed=true]")).toBeTruthy();
  expect(screen.getByText("Fix the title")).toBeTruthy();
  expect(api.getSubmissionArtwork).toHaveBeenCalledWith("show","a","manage",expect.any(AbortSignal));
  fireEvent.click(screen.getByRole("button",{name:/#1/}));
  await waitFor(()=>expect(screen.queryByText("Updated")).toBeNull());
});
