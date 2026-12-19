import React, { StrictMode } from "react";
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import { focusManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useReportCount } from "../src/features/reports/useReportCount";
import { LiveNotifications } from "../src/features/notifications/LiveNotifications";
import { getWebSocketTicket } from "../src/features/notifications/notificationApi";
import { AppSidebar } from "../src/features/navigation/AppSidebar";
import { AdminReportsPage } from "../src/features/admin/AdminReportsPage";
import { getContentReview, getContentReviewCounts } from "../src/features/reports/contentReviewApi";
import { deleteReportedArtwork, getPendingReportCount, getReports, reviewReport, setReporterRestriction, type ReportItem } from "../src/features/reports/reportsApi";
import { translations } from "../src/i18n/resources";
import { getWork } from "../src/features/works/worksApi";
import { getPublicProfile } from "../src/features/profile/profileApi";

const state=vi.hoisted(()=>({permissions:["reports.manage"] as string[],language:"en" as "en"|"ar"}));
vi.mock("../src/features/auth/AuthContext",()=>({useAuth:()=>({session:{userId:"manager",role:"admin",permissions:state.permissions},signOut:vi.fn()})}));
vi.mock("../src/i18n/I18nProvider",()=>({useI18n:()=>({language:state.language,t:(key:keyof typeof translations.en)=>translations[state.language][key]})}));
vi.mock("../src/features/exhibitions/useExhibitionCounts",()=>({useExhibitionCounts:()=>undefined}));
vi.mock("../src/features/notifications/useNotificationInbox",()=>({useNotificationInbox:()=>({items:[],unread:0,loading:false,cursor:null,loadingMore:false})}));
vi.mock("../src/features/notifications/notificationApi",()=>({getNotifications:vi.fn().mockResolvedValue({items:[]}),getWebSocketTicket:vi.fn().mockResolvedValue({websocket_url:"wss://example.test",ticket:"ticket"}),notificationTarget:()=>"/en"}));
vi.mock("../src/features/reports/reportsApi",async importOriginal=>({ ...await importOriginal<typeof import("../src/features/reports/reportsApi")>(),removeReportedExhibitionWork:vi.fn(),getPendingReportCount:vi.fn(),getReports:vi.fn(),reviewReport:vi.fn(),deleteReportedArtwork:vi.fn(),suspendReportedUser:vi.fn(),setReporterRestriction:vi.fn()}));
vi.mock("../src/features/reports/contentReviewApi", async importOriginal => ({
  ...await importOriginal<typeof import("../src/features/reports/contentReviewApi")>(), getContentReview: vi.fn(), getContentReviewCounts: vi.fn(), decideContentReview: vi.fn() }));
vi.mock("../src/features/profile/profileApi",()=>({getPublicProfile:vi.fn().mockResolvedValue({avatar_url:null}),searchProfilesPage:vi.fn()}));
vi.mock("../src/features/works/worksApi",()=>({getWork:vi.fn()}));
vi.mock("../src/features/admin/administrationApi",()=>({setManagedUserStatus:vi.fn()}));

class Socket {
  static instances:Socket[]=[];
  onopen:(()=>void)|null=null;onmessage:((event:{data:string})=>void)|null=null;onclose:(()=>void)|null=null;
  constructor(){Socket.instances.push(this);}
  close(){}
}
const clients:QueryClient[]=[];
function wrapper({children}:{children:React.ReactNode}){
  return <MemoryRouter><QueryClientProvider client={clients[clients.length-1]}>{children}</QueryClientProvider></MemoryRouter>;
}
beforeEach(()=>{
  vi.clearAllMocks();state.permissions=["reports.manage","profile.read_own"];state.language="en";Socket.instances=[];
  clients.push(new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}}));
  vi.stubGlobal("WebSocket",Socket);
  vi.stubGlobal("matchMedia",vi.fn(()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()})));
  vi.spyOn(document,"hidden","get").mockReturnValue(false);
  vi.mocked(getPendingReportCount).mockResolvedValue({pending_count:4});
  vi.mocked(getReports).mockResolvedValue({items:[],next_cursor:null});
  vi.mocked(setReporterRestriction).mockResolvedValue(undefined);
  vi.mocked(getPublicProfile).mockResolvedValue({avatar_url:null} as Awaited<ReturnType<typeof getPublicProfile>>);
  Object.defineProperty(HTMLDialogElement.prototype,"showModal",{configurable:true,value:vi.fn(function(this:HTMLDialogElement){this.setAttribute("open","");})});
  Object.defineProperty(HTMLDialogElement.prototype,"close",{configurable:true,value:vi.fn(function(this:HTMLDialogElement){this.removeAttribute("open");})});
  vi.spyOn(window,"scrollTo").mockImplementation(()=>undefined);
});
afterEach(()=>{cleanup();for(const client of clients)client.clear();clients.length=0;vi.restoreAllMocks();vi.unstubAllGlobals();});
const signal=()=>window.dispatchEvent(new Event("inkfig:reports-changed"));

it("adds pending content reviews to the nav total and badges the review tab", async () => {
  vi.mocked(getContentReviewCounts).mockResolvedValueOnce({pending:6,approved:50,rejected:7});
  render(<AdminReportsPage/>, { wrapper });
  const review = screen.getByRole("button", { name: /Review Content/ });
  await waitFor(() => expect(review.querySelector("span")?.textContent).toBe("6"));
  const nav = screen.getByRole("link", { name: translations.en["nav.reports"] });
  await waitFor(() => expect(nav.querySelector(".notification-badge")?.textContent).toBe("10"));
  expect(getContentReviewCounts).toHaveBeenCalledOnce();
});

it("links the uploader from the review row and flagged video dialog", async () => {
  vi.mocked(getContentReview).mockResolvedValueOnce({
    items: [{
      work_id: "video-work",
      owner_user_id: "uploader",
      title: "Flagged clip",
      artist_name: "Artist",
      artist_avatar_url: "https://example.test/avatar.webp",
      image_url: "https://example.test/signed.jpg", has_private_thumbnail: true,
      preview_sizes: [{w:236,url:"/must-not-use.webp"}],
      video_url: "https://example.test/review.mp4",
      is_video: true,
      video_timestamp_ms: 6000,
      status: "pending",
      created_at: "2026-12-12T12:00:00Z",
    }],
    next_cursor: null,
  });
  render(<Routes>
    <Route path="/" element={<AdminReportsPage/>}/>
    <Route path="/en/profile/uploader" element={<h1>Uploader profile</h1>}/>
  </Routes>, { wrapper });
  fireEvent.click(screen.getByRole("button", { name: "Review Content" }));
  const row = await screen.findByRole("row", { name: /Flagged clip/ });
  const thumbnail = row.querySelector(".moderation-target-icon img");
  expect(thumbnail?.getAttribute("src")).toMatch(/\/works\/content-review\/video-work\/thumbnail$/);
  expect(thumbnail?.hasAttribute("srcset")).toBe(false);
  const rowUploader = within(row).getByRole("link", { name: "Artist" });
  expect(rowUploader.getAttribute("href")).toBe("/en/profile/uploader");
  expect(rowUploader.querySelector("img")?.getAttribute("src")).toBe("https://example.test/avatar.webp");
  fireEvent.click(await screen.findByRole("button", { name: "Flagged clip" }));

  const dialog = screen.getByRole("dialog", { name: "Review Content" });
  const dialogUploader = within(dialog).getByRole("link", { name: "Artist" });
  expect(dialogUploader.getAttribute("href")).toBe("/en/profile/uploader");
  expect(dialogUploader.querySelector("img")?.getAttribute("src")).toBe("https://example.test/avatar.webp");
  const player = screen.getByLabelText<HTMLVideoElement>("Flagged clip");
  expect(player.getAttribute("src")).toBe("https://example.test/review.mp4");
  fireEvent.click(screen.getByRole("button", { name: "Jump to 00:06" }));
  fireEvent.loadedMetadata(player);
  expect(player.currentTime).toBe(6);
  fireEvent.click(dialogUploader);
  expect(screen.getByRole("heading", { name: "Uploader profile" })).toBeTruthy();
});

it.each(["en","ar"] as const)("uses localized hover labels without captions for the administrator sidebar in %s",language=>{
  state.language=language;
  const {container}=render(<AppSidebar/>,{wrapper});
  const sidebar=container.querySelector(".app-sidebar")!;
  expect(sidebar.querySelector(".app-sidebar-label")).toBeNull();
  const reports=screen.getByRole("link",{name:translations[language]["nav.reports"]});
  expect(reports.getAttribute("data-tooltip")).toBe(translations[language]["nav.reports"]);
  for(const item of sidebar.querySelectorAll("[data-tooltip]"))expect(item.getAttribute("data-tooltip")).toBe(item.getAttribute("aria-label"));
});

it.each(["en","ar"] as const)("shows unique type-scoped reasons and clears only incompatible selections in %s",async(language)=>{
  state.language=language;
  render(<AdminReportsPage/>,{wrapper});
  await waitFor(()=>expect(getReports).toHaveBeenCalled());
  const select=screen.getByRole<HTMLSelectElement>("combobox",{name:translations[language]["reports.reason"]});
  const values=()=>Array.from(select.options,option=>option.value);
  const history=new RegExp(translations[language]["reports.history"]);
  fireEvent.click(screen.getByRole("button",{name:history}));
  const all=values();
  expect(new Set(all).size).toBe(all.length);
  expect(all).toEqual(expect.arrayContaining(["copyright","violence","explicit_content","impersonation","spam"]));
  expect(all).not.toContain("sexual_content");
  fireEvent.change(select,{target:{value:"copyright"}});
  fireEvent.click(screen.getByRole("button",{name:new RegExp(translations[language]["reports.type.user"])}));
  expect(values()).toEqual(["all","impersonation","harassment","spam","hate_speech","other"]);
  expect(select.value).toBe("all");
  await waitFor(()=>expect(getReports).toHaveBeenLastCalledWith("pending",0,{targetType:"user",reasonCode:undefined,sort:"newest"}));
  fireEvent.change(select,{target:{value:"spam"}});
  fireEvent.click(screen.getByRole("button",{name:new RegExp(translations[language]["reports.type.work"])}));
  expect(select.value).toBe("spam");
  await waitFor(()=>expect(getReports).toHaveBeenLastCalledWith("pending",0,{targetType:"work",reasonCode:"spam",sort:"newest"}));
  const work=values();
  expect(work).not.toContain("sexual_content");
  fireEvent.click(screen.getByRole("button",{name:history}));
  expect(values()).toEqual(all);
  expect(new Set([...work,"impersonation","harassment","spam","hate_speech","other"])).toEqual(new Set(all));
});

it("loads only a summary with the reports page closed and coalesces signals",async()=>{
  const view=renderHook(()=>useReportCount(),{wrapper});
  await waitFor(()=>expect(view.result.current).toBe(4));
  expect(getReports).not.toHaveBeenCalled();
  vi.mocked(getPendingReportCount).mockResolvedValue({pending_count:5});
  act(()=>{signal();signal();signal();});
  await waitFor(()=>expect(view.result.current).toBe(5));
  expect(getPendingReportCount).toHaveBeenCalledTimes(2);
  expect(getReports).not.toHaveBeenCalled();
});
it("does not fetch counts without management permission",()=>{
  state.permissions=[];const view=renderHook(()=>useReportCount(),{wrapper});
  expect(view.result.current).toBeUndefined();expect(getPendingReportCount).not.toHaveBeenCalled();
});
it("keeps a stale report count on tab return until an update arrives", async () => {
  const client = clients[clients.length - 1];
  const view = renderHook(() => useReportCount(), { wrapper });
  await waitFor(() => expect(view.result.current).toBe(4));
  try {
    act(() => {
      focusManager.setFocused(false);
      client.setQueryData(["report-count", "manager"], { pending_count: 4 }, { updatedAt: Date.now() - 31_000 });
      focusManager.setFocused(true);
    });
    await new Promise(resolve => setTimeout(resolve, 200));
    expect(getPendingReportCount).toHaveBeenCalledOnce();
    vi.mocked(getPendingReportCount).mockResolvedValue({ pending_count: 7 });
    act(() => signal());
    await waitFor(() => expect(view.result.current).toBe(7));
    expect(getPendingReportCount).toHaveBeenCalledTimes(2);
  } finally {
    focusManager.setFocused(undefined);
  }
});
it("defers hidden-tab updates and stops listening after unmount",async()=>{
  const view=renderHook(()=>useReportCount(),{wrapper});
  await waitFor(()=>expect(view.result.current).toBe(4));
  vi.spyOn(document,"hidden","get").mockReturnValue(true);
  act(()=>signal());await new Promise(resolve=>setTimeout(resolve,200));
  expect(getPendingReportCount).toHaveBeenCalledOnce();
  vi.spyOn(document,"hidden","get").mockReturnValue(false);
  act(()=>document.dispatchEvent(new Event("visibilitychange")));
  await waitFor(()=>expect(getPendingReportCount).toHaveBeenCalledTimes(2));
  view.unmount();act(()=>signal());await new Promise(resolve=>setTimeout(resolve,200));
  expect(getPendingReportCount).toHaveBeenCalledTimes(2);
});
it("does not lose a signal arriving during the first count request",async()=>{
  let resolve!:(value:{pending_count:number})=>void;
  vi.mocked(getPendingReportCount).mockImplementationOnce(()=>new Promise(done=>{resolve=done;})).mockResolvedValue({pending_count:9});
  const view=renderHook(()=>useReportCount(),{wrapper});
  act(()=>signal());await waitFor(()=>expect(view.result.current).toBe(9));
  await act(async()=>resolve({pending_count:2}));
  expect(view.result.current).toBe(9);
});
it("updates the desktop Reports badge through websocket messages and reconnect",async()=>{
  const view=render(<StrictMode><LiveNotifications/><AppSidebar key="home"/></StrictMode>,{wrapper});
  const link=screen.getByRole("link",{name:translations.en["nav.reports"]});
  await waitFor(()=>expect(link.querySelector(".notification-badge")?.textContent).toBe("4"));
  await waitFor(()=>expect(Socket.instances).toHaveLength(1));
  expect(getWebSocketTicket).toHaveBeenCalledTimes(1);
  act(()=>Socket.instances[0].onopen?.());
  await new Promise(resolve=>setTimeout(resolve,220));
  expect(getPendingReportCount).toHaveBeenCalledOnce();
  view.rerender(<StrictMode><LiveNotifications/><AppSidebar key="exhibitions"/></StrictMode>);
  await act(async()=>{});
  expect(getWebSocketTicket).toHaveBeenCalledTimes(1);
  const nextLink=screen.getByRole("link",{name:translations.en["nav.reports"]});
  vi.mocked(getPendingReportCount).mockResolvedValue({pending_count:7});
  act(()=>Socket.instances[0].onmessage?.({data:JSON.stringify({type:"reports.changed"})}));
  await waitFor(()=>expect(nextLink.querySelector(".notification-badge")?.textContent).toBe("7"));
  vi.mocked(getPendingReportCount).mockResolvedValue({pending_count:0});
  act(()=>Socket.instances[0].onclose?.());
  await waitFor(()=>expect(Socket.instances).toHaveLength(2),{timeout:3500});
  act(()=>Socket.instances[1].onopen?.());
  await waitFor(()=>expect(nextLink.querySelector(".notification-badge")).toBeNull());
  expect(getWebSocketTicket).toHaveBeenCalledTimes(2);
  expect(getReports).not.toHaveBeenCalled();
});
it("updates the Reports badge without reloading the open queue",async()=>{
  const view=render(<AdminReportsPage/>,{wrapper});
  const link=view.container.querySelector(".app-sidebar a[href$='/admin/reports']")!;
  await waitFor(()=>expect(getReports).toHaveBeenCalledOnce());
  await waitFor(()=>expect(link.querySelector(".notification-badge")?.textContent).toBe("4"));
  vi.mocked(getPendingReportCount).mockResolvedValue({pending_count:5});
  act(()=>signal());
  await waitFor(()=>expect(link.querySelector(".notification-badge")?.textContent).toBe("5"));
  expect(getReports).toHaveBeenCalledOnce();
});
it("routes notification read receipts to the unread badge and new notifications to the badge and toast",async()=>{
  const badge=vi.fn(), toast=vi.fn();
  window.addEventListener("inkfig:notifications-changed",badge);
  window.addEventListener("inkfig:notification-received",toast);
  try {
    render(<LiveNotifications/>,{wrapper});
    await waitFor(()=>expect(Socket.instances).toHaveLength(1));
    const receive=(type:string)=>act(()=>Socket.instances[0].onmessage?.({data:JSON.stringify({type})}));
    receive("notifications.unread-changed");
    expect(badge).toHaveBeenCalledOnce();
    expect(toast).not.toHaveBeenCalled();
    receive("notifications.changed");
    expect(badge).toHaveBeenCalledTimes(2);
    expect(toast).toHaveBeenCalledOnce();
  } finally {
    window.removeEventListener("inkfig:notifications-changed",badge);
    window.removeEventListener("inkfig:notification-received",toast);
  }
});
const report={regular_work:true,report_id:"report",reporter_user_id:"reporter",reporter_name:"Reporter",reporter_reporting_blocked:false,reporter_can_be_restricted:true,target_type:"user",target_user_id:"target",target_user_name:"Target",target_work_id:null,target_work_title:null,reason_code:"spam",details:null,status:"pending",reviewer_notes:null,created_at:"2026-10-19T12:00:00Z",reviewed_at:null} as ReportItem;
it("opens report details from the reporter cell and keeps the reporter link separate", async () => {
  vi.mocked(getReports).mockResolvedValue({ items: [report], next_cursor: null });
  render(<AdminReportsPage/>, { wrapper });
  const link = await screen.findByRole("link", { name: /Reporter/ });
  const details = { name: translations.en["reports.detailsTitle"] };
  expect(link.getAttribute("href")).toBe("/en/profile/reporter");
  fireEvent.click(link);
  expect(screen.queryByRole("dialog", details)).toBeNull();
  fireEvent.click(link.closest("td")!);
  expect(await screen.findByRole("dialog", details)).toBeTruthy();
});

it("blocks and restores the reporter, not the reported target",async()=>{
  vi.mocked(getReports).mockResolvedValue({items:[report],next_cursor:null});
  const view=render(<AdminReportsPage/>,{wrapper});
  await waitFor(()=>expect(view.container.querySelector(".moderation-target")).not.toBeNull());
  fireEvent.click(view.container.querySelector(".moderation-target")!);
  fireEvent.click(await screen.findByRole("button",{name:translations.en["reports.blockReporter"]}));
  const restriction = within(screen.getByRole("dialog",{name:translations.en["reports.blockReporter"]}));
  fireEvent.change(restriction.getByRole("textbox"),{target:{value:"Policy violation"}});
  fireEvent.change(restriction.getByRole("combobox"),{target:{value:"24"}});
  fireEvent.click(within(screen.getByRole("dialog",{name:translations.en["reports.blockReporter"]})).getByRole("button",{name:translations.en["reports.blockReporter"]}));
  await waitFor(()=>expect(setReporterRestriction).toHaveBeenCalledWith("reporter",true,"Policy violation",24));
  fireEvent.click(await screen.findByRole("button",{name:translations.en["reports.unblockReporter"]}));
  fireEvent.click(within(screen.getByRole("dialog",{name:translations.en["reports.unblockReporter"]})).getByRole("button",{name:translations.en["reports.unblockReporter"]}));
  await waitFor(()=>expect(setReporterRestriction).toHaveBeenCalledWith("reporter",false,undefined,undefined));
});

it("uses the approved review sizes for the row and retains full display media in details", async () => {
  vi.mocked(getContentReview).mockResolvedValue({items:[{
    work_id:"art",title:"Reviewed work",artist_name:"Artist",image_url:"/full.webp",status:"approved",
    created_at:"2026-12-12T12:00:00Z",preview_sizes:[{url:"/small.webp",w:236}],
  }],next_cursor:null});
  render(<AdminReportsPage/>,{wrapper});
  fireEvent.click(screen.getByRole("button", {name:"Review Content"}));
  const row = await screen.findByRole("row",{name:/Reviewed work/});
  expect(row.querySelector(".moderation-target-icon img")?.getAttribute("srcset")).toBe("/small.webp 236w");
  fireEvent.click(row);
  expect(screen.getByRole("dialog").querySelector(".moderation-preview")?.getAttribute("src")).toBe("/full.webp");
});

it("limits the reported work thumbnail to the variants from the authorized response",async()=>{
  vi.mocked(getReports).mockResolvedValue({items:[{...report,target_type:"work",target_work_id:"work",target_work_title:"Example"}],next_cursor:null});
  vi.mocked(getWork).mockResolvedValueOnce({work_id:"work",owner_user_id:"artist",artist_name:"Artist",title:"Example",
    description:"",type_id:"art",type_name_en:"Art",type_name_ar:"Art",mime_type:"image/webp",image_url:"/full.webp",
    created_at:"2026-12-12T12:00:00Z",links:[],like_count:0,liked_by_me:false,saved_by_me:false,
    media:{width:800,height:600,url:"/full.webp",dominantColor:"#000000",sizes:[{url:"/small.webp",w:236}]}});
  const {container}=render(<AdminReportsPage/>,{wrapper});
  const thumb=()=>container.querySelector(".moderation-target-icon img");
  await waitFor(()=>expect(thumb()?.getAttribute("srcset")).toBe("/small.webp 236w"));
  fireEvent.error(thumb()!);
  expect(thumb()?.hasAttribute("srcset")).toBe(false);
  expect(thumb()?.getAttribute("src")).toBe("/full.webp");
});

async function openReport(item=report) {
  vi.mocked(getReports).mockResolvedValue({items:[item],next_cursor:null});
  const view=render(<AdminReportsPage/>,{wrapper});
  await waitFor(()=>expect(view.container.querySelector(".moderation-target")).not.toBeNull());
  const trigger=view.container.querySelector<HTMLButtonElement>(".moderation-target")!;
  fireEvent.click(trigger);
  return {...view,trigger,dialog:screen.getByRole("dialog",{name:translations[state.language]["reports.detailsTitle"]})};
}

it("opens report details in a native popup without shrinking/reloading the table and restores focus",async()=>{
  const {container,trigger,dialog}=await openReport();
  expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledOnce();
  expect(container.querySelector(".moderation-layout.has-selection")).toBeNull();
  expect(container.querySelector("aside.moderation-detail")).toBeNull();
  expect(dialog.getAttribute("aria-modal")).toBe("true");
  expect(document.body.style.position).toBe("fixed");
  const close=within(dialog).getByRole("button",{name:translations.en["reports.closeDetails"]});
  expect(document.activeElement).toBe(close);
  expect(within(dialog).queryByRole("button",{name:translations.en["reports.suspendUser"]})).toBeNull();
  fireEvent.click(close);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(trigger);
  expect(document.body.style.position).toBe("");
  expect(getReports).toHaveBeenCalledOnce();
  expect(container.querySelector(".moderation-target")).toBe(trigger);
});

it("closes on native Escape cancellation without applying a moderation action",async()=>{
  const {dialog}=await openReport();
  fireEvent(dialog,new Event("cancel",{cancelable:true}));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(reviewReport).not.toHaveBeenCalled();
});

const reportedArtwork: Awaited<ReturnType<typeof getWork>> = {
  work_id: "work", owner_user_id: "target", artist_name: "Target account", type_id: "type",
  type_name_en: "Digital Art", type_name_ar: "Digital Art", title: "Reported artwork",
  description: "Original artwork description", links: [], image_url: "/reported-art.png", mime_type: "image/png",
  like_count: 0, liked_by_me: false, saved_by_me: false, created_at: "2026-10-01T00:00:00Z",
};

it("plays reported videos on demand inside the report dialog", async () => {
  vi.mocked(getWork).mockResolvedValue({
    ...reportedArtwork, image_url: "/poster.jpg", video_url: "/artwork.mp4", title: "Reported video", mime_type: "video/mp4",
  });
  const { dialog } = await openReport({...report, target_type: "work", target_work_id: "work", target_work_title: "Reported video"});
  const video = await within(dialog).findByLabelText<HTMLVideoElement>("Reported video");
  expect(video.tagName).toBe("VIDEO");
  expect(video.getAttribute("src")).toBe("/artwork.mp4");
  expect(video.getAttribute("poster")).toBe("/poster.jpg");
  expect(video.controls).toBe(true);
  expect(video.autoplay).toBe(false);
});

it("closes only for backdrop clicks, not dialog content or its inside padding",async()=>{
  const {dialog}=await openReport();
  vi.spyOn(dialog,"getBoundingClientRect").mockReturnValue({left:100,right:600,top:100,bottom:700} as DOMRect);
  fireEvent.click(within(dialog).getByRole("heading",{name:translations.en["reports.detailsTitle"]}));
  fireEvent.click(dialog,{clientX:120,clientY:120});
  expect(screen.getByRole("dialog")).toBe(dialog);
  fireEvent.click(dialog,{clientX:20,clientY:20});
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("prevents dismissal during review and closes cleanly when the reviewed row leaves the pending filter",async()=>{
  let finish!:()=>void;
  vi.mocked(reviewReport).mockReturnValueOnce(new Promise<void>(resolve=>{finish=resolve;}));
  const {dialog}=await openReport();
  fireEvent.click(within(dialog).getByRole("button",{name:translations.en["reports.dismiss"]}));
  const close=within(dialog).getByRole<HTMLButtonElement>("button",{name:translations.en["reports.closeDetails"]});
  expect(close.disabled).toBe(true);
  fireEvent(dialog,new Event("cancel",{cancelable:true}));
  fireEvent.click(dialog,{clientX:-1,clientY:-1});
  expect(screen.getByRole("dialog")).toBe(dialog);
  await act(async()=>finish());
  expect(reviewReport).toHaveBeenCalledWith("report","dismissed");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.body.style.position).toBe("");
});

it("shows moderation errors inside the popup rather than behind it",async()=>{
  vi.mocked(reviewReport).mockRejectedValueOnce(new Error("Offline"));
  const {dialog}=await openReport();
  fireEvent.click(within(dialog).getByRole("button",{name:translations.en["reports.dismiss"]}));
  expect((await within(dialog).findByRole("alert")).textContent).toBe(translations.en["reports.actionFailed"]);
  expect(screen.getAllByRole("alert")).toHaveLength(1);
});

it("keeps work deletion and account suspension controls permission-gated inside the popup",async()=>{
  state.permissions=["reports.manage","works.delete_any","users.status.manage"];
  vi.mocked(getWork).mockResolvedValue(reportedArtwork);
  const {dialog}=await openReport({...report,target_type:"work",target_work_id:"work",target_work_title:"Reported artwork"});
  expect(within(dialog).getByRole("button",{name:translations.en["reports.deleteWork"]})).toBeTruthy();
  expect(within(dialog).getByRole("button",{name:translations.en["reports.suspendUser"]})).toBeTruthy();
  expect(within(dialog).getByRole("link",{name:translations.en["reports.viewPost"]}).getAttribute("href")).toContain("work=work");
});

it("preserves selected filters and loaded pages when the popup closes",async()=>{
  const second={...report,report_id:"second",target_user_name:"Second target"};
  vi.mocked(getReports).mockResolvedValueOnce({items:[report],next_cursor:25}).mockResolvedValueOnce({items:[report],next_cursor:25}).mockResolvedValueOnce({items:[second],next_cursor:null});
  const view=render(<AdminReportsPage/>,{wrapper});
  await screen.findByRole("button",{name:translations.en["reports.loadMore"]});
  const reason=screen.getByRole<HTMLSelectElement>("combobox",{name:translations.en["reports.reason"]});
  fireEvent.change(reason,{target:{value:"spam"}});
  await waitFor(()=>expect(getReports).toHaveBeenCalledTimes(2));
  fireEvent.click(await screen.findByRole("button",{name:translations.en["reports.loadMore"]}));
  await waitFor(()=>expect(view.container.querySelectorAll(".moderation-target")).toHaveLength(2));
  fireEvent.click(view.container.querySelectorAll(".moderation-target")[1]);
  fireEvent.click(screen.getByRole("button",{name:translations.en["reports.closeDetails"]}));
  expect(reason.value).toBe("spam");
  expect(view.container.querySelectorAll(".moderation-target")).toHaveLength(2);
  expect(getReports).toHaveBeenCalledTimes(3);
});

it("sends type/reason/sort to the server before loading the next filtered batch",async()=>{
  const matched={...report,report_id:"matched",target_user_name:"Server match"};
  vi.mocked(getReports).mockImplementation(async(_status,cursor,filters)=>({items:filters?.reasonCode==="copyright"?[{...matched,report_id:cursor?"next-match":"matched"}]:[],next_cursor:filters?.reasonCode==="copyright"&&cursor===0?25:null,total:50,type_counts:{all:50,work:40,user:10}}));
  const view=render(<AdminReportsPage/>,{wrapper});
  await screen.findByText("Showing 0 of 50 matching reports");
  fireEvent.click(within(screen.getByRole("group",{name:translations.en["reports.filterType"]})).getAllByRole("button")[1]);
  await waitFor(()=>expect(getReports).toHaveBeenLastCalledWith("pending",0,expect.objectContaining({targetType:"work"})));
  fireEvent.change(screen.getByRole("combobox",{name:translations.en["reports.reason"]}),{target:{value:"copyright"}});
  await screen.findByText("Server match");
  fireEvent.change(screen.getByRole("combobox",{name:translations.en["reports.sort"]}),{target:{value:"oldest"}});
  await waitFor(()=>expect(getReports).toHaveBeenLastCalledWith("pending",0,{targetType:"work",reasonCode:"copyright",sort:"oldest"}));
  fireEvent.click(await screen.findByRole("button",{name:translations.en["reports.loadMore"]}));
  await waitFor(()=>expect(getReports).toHaveBeenLastCalledWith("pending",25,{targetType:"work",reasonCode:"copyright",sort:"oldest"}));
  await waitFor(()=>expect(view.container.querySelectorAll(".moderation-target")).toHaveLength(2));
});

it("ignores old report batches when the filter changes during a request",async()=>{
  let finish!:(value:{items:ReportItem[];next_cursor:null;total:number})=>void;
  vi.mocked(getReports).mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve;})).mockResolvedValue({items:[{...report,target_user_name:"New report scope"}],next_cursor:null,total:1,type_counts:{all:1,work:0,user:1}});
  render(<AdminReportsPage/>,{wrapper});
  fireEvent.change(screen.getByRole("combobox",{name:translations.en["reports.reason"]}),{target:{value:"spam"}});
  await screen.findByText("New report scope");
  await act(async()=>finish({items:[{...report,target_user_name:"Stale report scope"}],next_cursor:null,total:900}));
  expect(screen.queryByText("Stale report scope")).toBeNull();
  expect(screen.getByText("Showing 1 of 1 matching reports")).toBeTruthy();
});

it("places the reported artwork in the media column and all details/actions in the other column",async()=>{
  vi.mocked(getWork).mockResolvedValue(reportedArtwork);
  const {dialog}=await openReport({...report,target_type:"work",target_work_id:"work",target_work_title:"Reported artwork"});
  const media=dialog.querySelector<HTMLElement>(".moderation-detail-media")!;
  const content=dialog.querySelector<HTMLElement>(".moderation-detail-content")!;
  const image=await within(media).findByRole("img",{name:"Reported artwork"});
  expect(image.getAttribute("src")).toBe("/reported-art.png");
  expect(image.getAttribute("draggable")).toBe("false");
  expect(fireEvent.contextMenu(image)).toBe(false);
  expect(within(content).getByRole("heading",{name:translations.en["reports.detailsTitle"]})).toBeTruthy();
  expect(within(content).getByText("Original artwork description")).toBeTruthy();
  expect(within(content).getByRole("button",{name:translations.en["reports.dismiss"]})).toBeTruthy();
  expect(within(media).queryByRole("button")).toBeNull();
  expect(within(content).queryByRole("img")).toBeNull();
});

it("places an account avatar in the media column and preserves Arabic detail direction",async()=>{
  state.language="ar";
  vi.mocked(getPublicProfile).mockResolvedValue({avatar_url:"/reported-avatar.png"} as Awaited<ReturnType<typeof getPublicProfile>>);
  const {dialog}=await openReport();
  const media=dialog.querySelector<HTMLElement>(".moderation-detail-media")!;
  const content=dialog.querySelector<HTMLElement>(".moderation-detail-content")!;
  expect((await within(media).findByRole("img",{name:"Target"})).getAttribute("src")).toBe("/reported-avatar.png");
  expect(content.dir).toBe("rtl");
  expect(within(content).getByRole("heading",{name:translations.ar["reports.detailsTitle"]})).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button",{name:translations.ar["reports.closeDetails"]}));
  expect(screen.queryByRole("dialog")).toBeNull();
});



it("keeps a deleted artwork report reviewable without requesting missing artwork",async()=>{
  state.permissions=["reports.manage","works.delete_any"];
  const {dialog}=await openReport({...report,target_type:"work",target_work_id:"deleted",
    target_work_title:null,target_work_available:false,target_work_published:false});
  expect(getWork).not.toHaveBeenCalled();
  expect(getPublicProfile).not.toHaveBeenCalledWith("target");
  expect(within(dialog).queryByRole("link",{name:translations.en["reports.viewPost"]})).toBeNull();
  expect(within(dialog).queryByRole("button",{name:translations.en["reports.deleteWork"]})).toBeNull();
  expect(within(dialog).getByRole("button",{name:translations.en["reports.dismiss"]})).toBeTruthy();
});

it("requires a moderator-written deletion reason instead of forwarding private report text", async () => {
  state.permissions.push("works.delete_any");
  vi.mocked(getReports).mockResolvedValue({
    items: [{
      ...report, target_type: "work", target_work_id: "work", target_work_title: "Forest study",
      details: "Private message from the reporter.",
    }],
    next_cursor: null,
  });
  const { container } = render(<AdminReportsPage/>, {wrapper});
  await screen.findByText("Forest study");
  fireEvent.click(container.querySelector(".moderation-target")!);
  const label = translations.en["reports.deleteWork"];
  fireEvent.click(await screen.findByRole("button", {name: label}));
  const dialog = within(screen.getByRole("dialog", {name: label}));
  const confirm = dialog.getByRole<HTMLButtonElement>("button", {name: label});
  expect(confirm.disabled).toBe(true);
  fireEvent.change(dialog.getByRole("textbox"), {target: {value: "  Copyright violation confirmed.  "}});
  fireEvent.click(confirm);
  await waitFor(() => expect(deleteReportedArtwork).toHaveBeenCalledWith("report", "Copyright violation confirmed."));
  await waitFor(() => expect(screen.queryByRole("button", { name: translations.en["reports.dismiss"] })).toBeNull());
  expect(screen.queryByRole("button", { name: translations.en["reports.dismiss"] })).toBeNull();
  expect(screen.queryByRole("button", { name: label })).toBeNull();
  expect(reviewReport).not.toHaveBeenCalled();
});

it("requires a reason of 3 to 255 characters for deletion from Reports", async () => {
  state.permissions.push("works.delete_any");
  vi.mocked(getReports).mockResolvedValue({
    items: [{...report, target_type:"work", target_work_id:"work", target_work_title:"Forest study"}],
    next_cursor:null,
  });
  const {container} = render(<AdminReportsPage/>, {wrapper});
  await screen.findByText("Forest study");
  fireEvent.click(container.querySelector(".moderation-target")!);
  const label = translations.en["reports.deleteWork"];
  fireEvent.click(await screen.findByRole("button", {name:label}));
  const dialog = within(screen.getByRole("dialog", {name:label}));
  const reason = dialog.getByRole<HTMLTextAreaElement>("textbox");
  const confirm = dialog.getByRole<HTMLButtonElement>("button", {name:label});
  expect(reason.maxLength).toBe(255);
  fireEvent.change(reason, {target:{value:"ab"}});
  expect(confirm.disabled).toBe(true);
  fireEvent.change(reason, {target:{value:"abc"}});
  expect(confirm.disabled).toBe(false);
  fireEvent.click(confirm);
  await waitFor(() => expect(deleteReportedArtwork).toHaveBeenCalledWith("report", "abc"));
});

it("ends the live session on revocation without reconnecting or refreshing counters", async () => {
  const expired = vi.fn();
  window.addEventListener("inkfig:auth-expired", expired);
  try {
    render(<LiveNotifications/>, {wrapper});
    await waitFor(() => expect(Socket.instances).toHaveLength(1));
    const socket = Socket.instances[0];
    const close = vi.spyOn(socket, "close");
    act(() => socket.onmessage?.({data: JSON.stringify({type: "session.revoked"})}));
    expect(expired).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledTimes(1);
    vi.useFakeTimers();
    act(() => socket.onclose?.());
    await vi.advanceTimersByTimeAsync(31000);
    expect(getWebSocketTicket).toHaveBeenCalledTimes(1);
  } finally {
    vi.useRealTimers();
    window.removeEventListener("inkfig:auth-expired", expired);
  }
});

it("uses history filters and only offers the outstanding exhibition decision", async()=>{
  state.permissions.push("works.delete_any","exhibitions.remove_work","users.status.manage");
  const item:ReportItem={...report,target_type:"work",target_work_id:"entry",target_work_title:"Study",regular_work:false,
    status:"actioned",exhibitions:[{exhibition_id:"e",name:"Autumn"}],history:[{
    action:"suspended",actor_name:"Moderator",occurred_at:report.created_at,duration_hours:24,reason:"Rule violation",
    exhibition_name:null,source_report_id:null
  }]};
  vi.mocked(getReports).mockResolvedValue({items:[item],next_cursor:null});
  const {container}=render(<AdminReportsPage/>,{wrapper});
  fireEvent.click(screen.getByRole("button",{name:translations.en["reports.history"]}));
  fireEvent.change(screen.getByRole("combobox",{name:translations.en["reports.actions"]}),{target:{value:"suspended"}});
  await waitFor(()=>expect(getReports).toHaveBeenLastCalledWith("history",0,expect.objectContaining({action:"suspended"})));
  await screen.findByText("Study");
  fireEvent.click(container.querySelector(".moderation-target")!);
  const dialog=within(await screen.findByRole("dialog"));
  expect(dialog.getByText("Rule violation")).toBeTruthy();
  expect(dialog.getByRole("button",{name:/Autumn/})).toBeTruthy();
  for(const name of ["reports.deleteWork","reports.suspendUser","reports.dismiss"] as const)
    expect(dialog.queryByRole("button",{name:translations.en[name]})).toBeNull();
});

it.each(["en","ar"] as const)("shows both outcomes and limits the action filter by target (%s)",async language=>{
  state.language=language;
  const strings=translations[language];
  const event={actor_name:"Manager",occurred_at:report.created_at,duration_hours:null,reason:null,exhibition_name:null,source_report_id:null};
  const item:ReportItem={...report,status:"actioned",target_type:"work",target_work_title:"Lake",target_work_id:"w1",target_work_available:false,
    history:[{...event,action:"legacy_review"},{...event,action:"suspended"},{...event,action:"post_deleted"}]};
  vi.mocked(getReports).mockResolvedValue({items:[item],next_cursor:null});
  render(<AdminReportsPage/>,{wrapper});
  fireEvent.click(screen.getByRole("button",{name:strings["reports.history"]}));
  const actions=screen.getByRole<HTMLSelectElement>("combobox",{name:strings["reports.actions"]});
  const values=()=>Array.from(actions.options,option=>option.value);
  expect(values()).toEqual(["all","suspended","dismissed","post_deleted","exhibition_removed","related","unavailable"]);
  fireEvent.change(actions,{target:{value:"post_deleted"}});
  await waitFor(()=>expect(getReports).toHaveBeenLastCalledWith("history",0,expect.objectContaining({action:"post_deleted"})));
  const row=await screen.findByRole("row",{name:/Lake/});
  const verify=(element:HTMLElement)=>{
    const pills=element.querySelectorAll(".report-outcomes .report-status");
    expect(Array.from(pills,pill=>pill.textContent)).toEqual([strings["reports.outcome.suspended"],strings["reports.outcome.post_deleted"]]);
    expect(element.textContent).not.toContain(strings["reports.status.actioned"]);
  };
  verify(row);
  fireEvent.click(row.querySelector(".moderation-target")!);
  const dialog=await screen.findByRole("dialog");
  verify(dialog);
  expect(within(dialog).getByText(strings["reports.event.legacy_review"])).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button",{name:strings["reports.closeDetails"]}));
  fireEvent.change(screen.getByRole("combobox",{name:strings["reports.typeLabel"]}),{target:{value:"user"}});
  expect(values()).toEqual(["all","suspended","dismissed"]);
  expect(actions.value).toBe("all");
  await waitFor(()=>expect(getReports).toHaveBeenLastCalledWith("history",0,{targetType:"user",reasonCode:undefined,sort:"newest"}));
});

it.each(["en","ar"] as const)("uses three on-demand review tabs with independent pages (%s)",async language=>{
  state.language=language;
  const strings=translations[language];
  vi.mocked(getContentReviewCounts).mockResolvedValue({pending:1,approved:26,rejected:1});
  vi.mocked(getContentReview).mockImplementation(async(status,cursor)=>({
    items:[{work_id:status+cursor,title:"Work "+status+cursor,artist_name:"Artist",status,image_url:null,created_at:"2026-12-16T10:00:00Z"}],
    next_cursor:status==="approved"&&cursor===0?25:null
  }));
  render(<AdminReportsPage/>,{wrapper});
  expect(getContentReview).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button",{name:strings["contentReview.title"]}));
  const group=within(screen.getByRole("tablist",{name:strings["contentReview.title"]}));
  const [pending,approved,rejected]=group.getAllByRole("tab");
  await waitFor(()=>expect(group.getAllByRole("tab").map(tab=>tab.textContent)).toEqual([
    strings["contentReview.status.pending"]+" 1",strings["contentReview.status.approved"]+" 26",strings["contentReview.status.rejected"]+" 1"
  ]));
  expect(getContentReviewCounts).toHaveBeenCalledOnce();
  expect(screen.queryByRole("combobox")).toBeNull();
  await screen.findByText("Work pending0");
  expect(pending.getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(pending,{key:language==="ar"?"ArrowLeft":"ArrowRight"});
  expect(document.activeElement).toBe(approved);
  expect(getContentReview).toHaveBeenCalledOnce();
  fireEvent.click(approved);
  await screen.findByText("Work approved0");
  fireEvent.click(screen.getByRole("button",{name:strings["reports.loadMore"]}));
  await screen.findByText("Work approved25");
  expect(approved.querySelector("span")?.textContent).toBe("26");
  fireEvent.click(rejected);
  await screen.findByText("Work rejected0");
  expect(screen.queryByText("Work approved25")).toBeNull();
  expect(screen.getByRole("tabpanel",{name:strings["contentReview.status.rejected"]+" 1"})).toBeTruthy();
  expect(vi.mocked(getContentReview).mock.calls.map(([status,offset])=>[status,offset])).toEqual([
    ["pending",0],["approved",0],["approved",25],["rejected",0]
  ]);
  fireEvent.click(screen.getByText("Work rejected0"));
  const dialog=within(screen.getByRole("dialog"));
  expect(dialog.queryByRole("button",{name:strings["exhibitions.approve"]})).toBeNull();
  expect(dialog.queryByRole("button",{name:strings["exhibitions.reject"]})).toBeNull();
});

it("shows zeroes for empty content queues and does not fetch their lists",async()=>{
  vi.mocked(getContentReviewCounts).mockResolvedValue({pending:0,approved:0,rejected:0});
  vi.mocked(getContentReview).mockResolvedValue({items:[],next_cursor:null});
  render(<AdminReportsPage/>,{wrapper});
  fireEvent.click(screen.getByRole("button",{name:/Review Content/}));
  await waitFor(()=>expect(screen.getAllByRole("tab").map(tab=>tab.querySelector("span")?.textContent)).toEqual(["0","0","0"]));
  expect(getContentReview).toHaveBeenCalledOnce();
  expect(getContentReviewCounts).toHaveBeenCalledOnce();
});
