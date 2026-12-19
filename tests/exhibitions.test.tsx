import React from "react";
import { ApiError } from "../src/api/httpClient";
import {
  cleanup,
  act,
  fireEvent,
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ExhibitionsPage } from "../src/features/exhibitions/ExhibitionsPage";
import { MyExhibitionSubmissionsPage, ReviewExhibitionSubmissionsPage } from "../src/features/exhibitions/MyExhibitionSubmissionsPage";
import { ExhibitionCard } from "../src/features/exhibitions/ExhibitionCard";
import { ExhibitionNavbar } from "../src/features/exhibitions/ExhibitionNavbar";
import { getWork, updateWork } from "../src/features/works/worksApi";
import * as api from "../src/features/exhibitions/exhibitionApi";
import { translations, type TranslationKey } from "../src/i18n/resources";

import { getRestrictions, setRestriction } from "../src/features/admin/administrationApi";
vi.mock("../src/features/admin/administrationApi", () => ({
  getRestrictions:vi.fn(), setRestriction:vi.fn(), setManagedUserStatus:vi.fn(),
}));

const state = vi.hoisted(() => ({ role: "user" as string, email: "12345678@students.hebron.edu", language: "en" as "en" | "ar", pending:0, withdrawals:0 }));
vi.mock("../src/features/exhibitions/useExhibitionCounts",()=>({useExhibitionCounts:()=>state.pending?{total:state.pending+state.withdrawals,items:[{exhibition_id:"event",submissions:state.pending,withdrawals:state.withdrawals}]}:undefined}));
vi.mock("../src/features/auth/AuthContext", () => ({
  useAuth: () => ({
    session: state.role === "guest" ? null : { userId: "me", email: state.email, role: state.role, permissions: state.role === "organizer" ? ["exhibitions.organize"] : state.role === "user" ? ["exhibitions.participate","works.upload","works.edit_own"] : ["exhibitions.manage", "exhibitions.remove_work", ...(["admin", "system_administrator"].includes(state.role) ? ["users.status.manage", "exhibitions.organize", "exhibitions.delete"] : [])] },
  }),
}));
vi.mock("../src/i18n/I18nProvider", () => ({
  useI18n: () => ({
    language: state.language,
    t: (key: TranslationKey) => translations[state.language][key],
  }),
}));
vi.mock("../src/features/navigation/AppSidebar", () => ({
  AppSidebar: () => null,
}));
vi.mock("../src/features/works/worksApi", () => ({
  getWorkTypes: vi.fn().mockResolvedValue([{type_id:"art",name_en:"Art",name_ar:"Art",code:"art"}]), updateWork: vi.fn(),
  getWork: vi.fn(), setWorkLike: vi.fn(), setWorkSave: vi.fn(),
  getMyWorks: vi.fn().mockResolvedValue({
    items: [{ work_id: "mine", title: "My painting" }],
    next_cursor: null,
  }),
}));
vi.mock("../src/features/exhibitions/exhibitionApi", () => ({
  listExhibitions: vi.fn(),
  getEligibleExhibitions: vi.fn(),
  getExhibition: vi.fn(),
  saveExhibition: vi.fn(),
  deleteExhibition: vi.fn(),
  getSubmissions: vi.fn(),
  getSubmissionArtwork: vi.fn(),
  reviewSubmission: vi.fn(),
  reviewActions: ["submission_approved","submission_rejected","withdrawal_approved","withdrawal_rejected","work_removed"],
  removeExhibitionWork: vi.fn(),
  withdrawSubmission: vi.fn(), reviewWithdrawal: vi.fn(),
  blockParticipant: vi.fn(),
  unblockParticipant: vi.fn(),
  getBlocks: vi.fn(),
  uploadBanner: vi.fn(),
}));
const exhibition = {
  exhibition_id: "event",
  creator_user_id: "another",
  name: "Student exhibition",
  description: "Spring collection",
  event_at: "2026-12-10T12:00:00Z",
  participation_opens_at: "2026-10-01T12:00:00Z",
  participation_closes_at: "2026-12-01T12:00:00Z",
  banner_url: null,
  participation_open: true,
  created_at: "2026-10-01T12:00:00Z",
};
const duringParticipation = Date.parse("2026-11-15T12:00:00Z");
const afterParticipation = Date.parse("2026-12-05T12:00:00Z");
const afterExhibitionStart = Date.parse("2026-12-11T12:00:00Z");

function view(path = "/en/exhibition/event") {
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/:language/exhibition/:exhibitionId?"
          element={<ExhibitionsPage />}
        />
        <Route path="/:language/exhibition/:exhibitionId/review" element={<ReviewExhibitionSubmissionsPage/>}/>
      </Routes>
    </MemoryRouter></QueryClientProvider>,
  );
}
beforeEach(() => {
  vi.clearAllMocks();
  state.role = "user";
  state.email = "12345678@students.hebron.edu";
  state.language = "en";
  state.pending = 0;
  state.withdrawals = 0;
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value: function (this: HTMLDialogElement) { this.setAttribute("open", ""); } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value: function (this: HTMLDialogElement) { this.removeAttribute("open"); } });
  const preview = { work_id: "work", title: "Painting", owner_user_id: "me", artist_name: "Me", description: "Artwork detail", image_url: "/art.jpg", mime_type: "image/jpeg", links: [], created_at: "2026-10-18T12:00:00Z", like_count: 0, liked_by_me: false, saved_by_me: false, type_id: "art", type_name_en: "Art", type_name_ar: "Art", exhibitions: [{ exhibition_id: "other-event", name: "Prior exhibition", year: 2026 }] };
  vi.mocked(getWork).mockResolvedValue(preview);
  vi.mocked(api.getSubmissionArtwork).mockResolvedValue(preview);
  vi.mocked(api.withdrawSubmission).mockResolvedValue(undefined);
  vi.mocked(api.reviewWithdrawal).mockResolvedValue(undefined);
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  vi.mocked(api.getEligibleExhibitions).mockResolvedValue({ items: [exhibition], next_cursor: null });
  vi.mocked(api.getExhibition).mockResolvedValue(exhibition);
  vi.mocked(api.listExhibitions).mockResolvedValue({
    items: [exhibition],
    next_cursor: null,
  });
  vi.mocked(api.getSubmissions).mockResolvedValue({
    items: [],
    next_cursor: null,
  });
  vi.mocked(api.getBlocks).mockResolvedValue({ items: [], next_cursor: null });
});
afterEach(cleanup);
afterEach(() => vi.restoreAllMocks());
it("reserves the actual toolbar geometry before the details request resolves", async () => {
  let finish!: (value: typeof exhibition) => void;
  vi.mocked(api.getExhibition).mockReturnValueOnce(new Promise(resolve => { finish = resolve; }));
  const {container} = view();
  const slot = container.querySelector(".exhibition-toolbar-slot");
  expect(slot?.querySelector("nav")?.hasAttribute("inert")).toBe(true);
  expect(container.querySelector(".exhibition-loading")).toBeTruthy();
  await act(async () => { finish(exhibition); });
  await screen.findByRole("navigation",{name:translations.en["exhibitions.actions"]});
  expect(container.querySelector(".exhibition-toolbar-slot")).toBe(slot);
  expect(slot?.querySelector("nav")?.hasAttribute("inert")).toBe(false);
});

it("shows pending requests only on the manager review control, not My submissions",async()=>{
  state.role="admin";state.pending=5;
  const rendered=view();
  const review=await screen.findByRole("link",{name:"Review submissions5"});
  expect(review.querySelector(".exhibition-count")?.textContent).toBe("5");
  expect(rendered.container.querySelector('a[href="/en/exhibition/event/submissions"] .exhibition-count')).toBeNull();
});
it.each(["supervisor", "admin", "system_administrator"])("retains review without offering participation to %s", async role => {
  state.role = role;
  view();
  expect(await screen.findByRole("link", {name:"Review submissions"})).toBeTruthy();
  expect(screen.queryByRole("link", {name:"My submissions"})).toBeNull();
  expect(screen.queryByText("Participate")).toBeNull();
  expect(api.getEligibleExhibitions).not.toHaveBeenCalled();
});
it.each(["user", "admin", "system_administrator"])("keeps the phone participation header appropriate for %s", async role => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: () => {}, removeEventListener: () => {} }));
  try {
    state.role = role;
    vi.spyOn(Date, "now").mockReturnValue(duringParticipation);
    const { container } = view();
    const heading = await screen.findByRole("heading", { name: exhibition.name, level: 1 });
    const toolbar = screen.getByRole("navigation", { name: translations.en["exhibitions.actions"] });
    expect(toolbar.contains(heading)).toBe(true);
    expect(within(toolbar).getByText(translations.en["exhibitions.open"])).toBeTruthy();
    expect((within(toolbar).getByRole("button", { name: "Leaderboard" }) as HTMLButtonElement).disabled).toBe(true);
    expect(container.querySelector(".exhibition-detail-card h1")).toBeNull();
    if (role === "user") {
      expect(await within(toolbar).findByRole("link", { name: "Participate" })).toBeTruthy();
      expect(within(toolbar).getByRole("link", { name: "My submissions" })).toBeTruthy();
    } else {
      expect(within(toolbar).getByRole("link", { name: "Review submissions" })).toBeTruthy();
      expect(within(toolbar).queryByText("Participate")).toBeNull();
      expect(within(toolbar).queryByRole("link", { name: "My submissions" })).toBeNull();
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
it("does not reload My Submissions on a badge update",async()=>{
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[record],next_cursor:null});
  const rendered=render(<MemoryRouter initialEntries={["/en/exhibition/event/submissions"]}><Routes><Route path="/:language/exhibition/:exhibitionId/submissions" element={<MyExhibitionSubmissionsPage/>}/></Routes></MemoryRouter>);await screen.findByText("Painting");
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[{...record,status:"approved"}],next_cursor:null});
  window.dispatchEvent(new CustomEvent("inkfig:exhibitions-changed",{detail:{exhibition_id:"event"}}));
  await new Promise(resolve=>setTimeout(resolve,250));
  expect(api.getSubmissions).toHaveBeenCalledOnce();
  expect(rendered.container.querySelector(".exhibition-submission-record[data-personal=true] .exhibition-status.approved")).toBeNull();
  rendered.unmount();vi.mocked(api.getSubmissions).mockClear();
  window.dispatchEvent(new CustomEvent("inkfig:exhibitions-changed",{detail:{exhibition_id:"event"}}));
  await new Promise(resolve=>setTimeout(resolve,250));expect(api.getSubmissions).not.toHaveBeenCalled();
});
it("keeps the fixed navbar aligned with its container and reserves wrapped height on resize", () => {
  let width = 1000, height = 68;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function(this: HTMLElement) {
    return { left: 180, width, height: this.classList.contains("exhibition-toolbar") ? height : 76 } as DOMRect;
  });
  const { container } = render(<ExhibitionNavbar label="Actions"><button>Action</button></ExhibitionNavbar>);
  const nav = screen.getByRole("navigation", { name: "Actions" });
  expect(nav.style.left).toBe("180px");
  expect(nav.style.width).toBe("1000px");
  expect((container.querySelector(".exhibition-toolbar-slot") as HTMLElement).style.height).toBe("68px");
  width = 600; height = 120;
  fireEvent.resize(window);
  expect(nav.style.width).toBe("600px");
  expect((container.querySelector(".exhibition-toolbar-slot") as HTMLElement).style.height).toBe("120px");
});
it("shows nothing below the exhibition card before its scheduled start", async () => {
  vi.spyOn(Date, "now").mockReturnValue(duringParticipation);
  const { container } = view();
  await screen.findByText("Spring collection");
  expect(container.querySelector(".exhibition-public-works")).toBeNull();
  expect(screen.queryByText("No works in this section yet.")).toBeNull();
  expect(api.getSubmissions).not.toHaveBeenCalled();
});
it("enables the leaderboard at the scheduled start without refreshing the exhibition page", async () => {
  const start = Date.parse(exhibition.event_at);
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  try {
    vi.setSystemTime(start - 5_000);
    const page = view();
    await vi.waitFor(() => expect(screen.getByText("Spring collection")).toBeTruthy());
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Leaderboard" }).disabled).toBe(true);
    await act(async () => { await vi.advanceTimersByTimeAsync(start - Date.now()); });
    expect(screen.getByRole("link", { name: "Leaderboard" }).getAttribute("href")).toBe("/en/exhibition/event/leaderboard");
    expect(api.getExhibition).toHaveBeenCalledTimes(1);
    page.unmount();
  } finally {
    vi.useRealTimers();
  }
});
function personalView() {
  return render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><MemoryRouter initialEntries={["/en/exhibition/event/submissions"]}><Routes><Route path="/:language/exhibition/:exhibitionId/submissions" element={<MyExhibitionSubmissionsPage/>}/></Routes></MemoryRouter></QueryClientProvider>);
}
const record = { submission_id: "entry", work_id: "work", user_id: "me", artist_name: "Me", title: "Painting", image_url: "/art.jpg", status: "pending", rejection_reason: null, created_at: "2026-10-18T12:00:00Z" };
const tenEntries = Array.from({ length: 10 }, (_, i) => ({
  ...record, submission_id: "entry" + i, work_id: "work" + i, title: "Painting " + i,
}));
it("enables Participate when removing a pending submission frees a slot", async () => {
  vi.mocked(api.getSubmissions).mockResolvedValueOnce({ items: tenEntries, next_cursor: null })
    .mockResolvedValue({ items: tenEntries.slice(1), next_cursor: null });
  vi.mocked(api.getEligibleExhibitions).mockResolvedValueOnce({ items: [], next_cursor: null });
  personalView();
  await waitFor(() => expect(api.getEligibleExhibitions).toHaveBeenCalledTimes(1));
  expect(screen.getByRole("button", { name: "Participate" }).hasAttribute("disabled")).toBe(true);
  fireEvent.click((await screen.findAllByRole("button", { name: "Withdraw submission" }))[0]);
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  expect((await screen.findByRole("link", { name: "Participate" })).getAttribute("href"))
    .toBe("/en/upload?exhibition=event");
  expect(api.getEligibleExhibitions).toHaveBeenCalledTimes(2);
});
it("disables Participate when a background video fills the last slot in this exhibition", async () => {
  vi.mocked(api.getSubmissions).mockResolvedValueOnce({ items: tenEntries.slice(1), next_cursor: null })
    .mockResolvedValue({ items: tenEntries, next_cursor: null });
  vi.mocked(api.getEligibleExhibitions).mockResolvedValueOnce({ items: [exhibition], next_cursor: null })
    .mockResolvedValue({ items: [], next_cursor: null });
  personalView();
  await screen.findByRole("link", { name: "Participate" });
  const publish = (exhibitionId: string) => fireEvent(window,
    new CustomEvent("inkfig:video-artwork-published", { detail: { exhibitionId } }));
  publish("other");
  expect(api.getEligibleExhibitions).toHaveBeenCalledTimes(1);
  publish("event");
  await screen.findByText("Painting 0");
  expect(api.getEligibleExhibitions).toHaveBeenCalledTimes(2);
  expect(screen.getByRole("button", { name: "Participate" }).hasAttribute("disabled")).toBe(true);
});
it("explains a failed eligibility check and retries only that request", async () => {
  vi.mocked(api.getEligibleExhibitions).mockRejectedValueOnce(new Error("offline"));
  personalView();
  const alert = await screen.findByRole("alert");
  expect(alert.textContent).toContain(translations.en["exhibitions.eligibilityFailed"]);
  expect(screen.queryByRole("link", { name: "Participate" })).toBeNull();
  fireEvent.click(within(alert).getByRole("button", { name: "Retry" }));
  await screen.findByRole("link", { name: "Participate" });
  expect(screen.queryByRole("alert")).toBeNull();
  expect(api.getEligibleExhibitions).toHaveBeenCalledTimes(2);
  expect(api.getSubmissions).toHaveBeenCalledTimes(1);
  expect(api.getExhibition).toHaveBeenCalledTimes(1);
});
it("skips the eligibility request on closed exhibitions and review pages", async () => {
  vi.mocked(api.getExhibition).mockResolvedValueOnce({ ...exhibition, participation_open: false });
  const mine = personalView();
  await screen.findByText(exhibition.name);
  expect(api.getEligibleExhibitions).not.toHaveBeenCalled();
  mine.unmount();
  state.role = "admin";
  view("/en/exhibition/event/review");
  await screen.findByText(exhibition.name);
  expect(api.getEligibleExhibitions).not.toHaveBeenCalled();
});
it("deletes a pending membership only after confirmation", async () => {
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [record], next_cursor: null });
  personalView();
  fireEvent.click(await screen.findByRole("button", { name: "Withdraw submission" }));
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  await waitFor(() => expect(api.withdrawSubmission).toHaveBeenCalledWith("event", "entry", undefined));
});
it("requires a reason to request deletion of approved membership", async () => {
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [{ ...record, status: "approved" }], next_cursor: null });
  personalView();
  fireEvent.click(await screen.findByRole("button", { name: "Remove from exhibition" }));
  expect((screen.getByRole("button", { name: "Confirm" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(screen.getByRole("textbox", { name: "Reason (required)" }), { target: { value: "I want to replace this work" } });
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  await waitFor(() => expect(api.withdrawSubmission).toHaveBeenCalledWith("event", "entry", "I want to replace this work"));
});
const dialogHasRemovedSections = (dialog: HTMLElement) => Boolean(dialog.querySelector(".opened-artwork-owner-menu, .opened-artwork-owner-actions, .work-exhibition-tag, .opened-artwork-related"));
it("opens the full artwork card and displays the rejection reason", async () => {
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [{ ...record, status: "rejected", rejection_reason: "Does not match the theme" }], next_cursor: null });
  personalView();
  fireEvent.click(await screen.findByRole("button", { name: `${translations.en["works.viewDetails"]}: Painting` }));
  const modal = await screen.findByRole("dialog", { name: "Painting" });
  expect(within(modal).queryByRole("searchbox")).toBeNull();
  expect(within(modal).queryByLabelText(translations.en["home.profileMenu"])).toBeNull();
  expect(within(modal).getByText("Does not match the theme")).toBeTruthy();
  expect(within(modal).getByText("Artwork detail")).toBeTruthy();
  expect(within(modal).getByText("Art")).toBeTruthy();
  expect(dialogHasRemovedSections(modal)).toBe(false);
});
it("lets managers approve a pending deletion request from the record list", async () => {
  state.role = "supervisor";
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [{ ...record, status: "approved", withdrawal_status: "pending", withdrawal_reason: "Replace this work" }], next_cursor: null });
  render(<MemoryRouter initialEntries={["/en/exhibition/event/review"]}><Routes><Route path="/:language/exhibition/:exhibitionId/review" element={<ReviewExhibitionSubmissionsPage/>}/></Routes></MemoryRouter>);
  fireEvent.click(await screen.findByRole("button", { name: "Approve removal" }));
  expect(screen.getByText("Replace this work")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
  await waitFor(() => expect(api.reviewWithdrawal).toHaveBeenCalledWith("event", "entry", "approved", undefined));
});
it.each([
  ["Approve removal", "approved", undefined],
  ["Reject removal", "rejected", "The exhibition is already finalized."],
] as const)("lets managers use %s inside the deletion request popup", async (action, decision, reason) => {
  state.role = "admin";
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [{ ...record, status: "approved", withdrawal_status: "pending", withdrawal_reason: "Replace this work" }], next_cursor: null });
  view("/en/exhibition/event/review");
  fireEvent.click(await screen.findByRole("button", { name: `${translations.en["works.viewDetails"]}: Painting` }));
  const popup = await screen.findByRole("dialog", { name: "Painting" });
  fireEvent.click(within(popup).getByRole("button", { name: action }));
  const confirmation = await screen.findByRole("dialog", { name: action });
  if (reason) {
    expect(within(confirmation).getByRole("button", { name: "Confirm" })).toHaveProperty("disabled", true);
    fireEvent.change(within(confirmation).getByRole("textbox"), { target: { value: reason } });
  }
  fireEvent.click(within(confirmation).getByRole("button", { name: "Confirm" }));
  await waitFor(() => expect(api.reviewWithdrawal).toHaveBeenCalledWith("event", "entry", decision, reason));
});
it("opens a read-only manager preview without a search bar or artwork social actions", async () => {
  state.role = "admin";
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [{ ...record, status: "rejected", rejection_reason: "Please follow the theme" }], next_cursor: null });
  const { container } = view("/en/exhibition/event/review");
  fireEvent.click(await screen.findByText("Painting", { selector: ".exhibition-record-info strong" }));
  const modal = await screen.findByRole("dialog", { name: "Painting" });
  expect(within(modal).getByText("Please follow the theme")).toBeTruthy();
  expect(modal.querySelector(".artwork-modal-actions")).toBeNull();
  expect(dialogHasRemovedSections(modal)).toBe(false);
  expect(within(modal).queryByRole("searchbox")).toBeNull();
  expect(within(modal).queryByLabelText(translations.en["home.profileMenu"])).toBeNull();
  expect(within(modal).queryAllByRole("link")).toHaveLength(0);
  expect(within(modal).getAllByRole("button")).toHaveLength(1);
  expect(within(modal).getByRole("button", { name: translations.en["works.closeDetails"] })).toBeTruthy();
  expect(container.querySelector(".exhibition-record-list")).toBeTruthy();
});
const duplicate = {
  work_id: "prior-work", submission_id: "prior-entry", exhibition_id: "prior-event",
  exhibition_name: "Winter collection", similarity: 0.8236,
};

it("opens only the matched private preview from the badge and keeps the submitted artwork on row click", async () => {
  state.role = "supervisor";
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [{ ...record, possible_duplicate: duplicate,
    status: "rejected", rejection_reason: "Reason for the current entry" }], next_cursor: null });
  const preview = await vi.mocked(api.getSubmissionArtwork)("event", "entry", "manage");
  vi.mocked(api.getSubmissionArtwork).mockClear().mockResolvedValueOnce({
    ...preview, work_id: "prior-work", title: "Earlier painting",
  });
  view("/en/exhibition/event/review");
  const badge = await screen.findByRole("button", { name: /Possible duplicate/ });
  expect(api.getSubmissionArtwork).not.toHaveBeenCalled();
  fireEvent.click(badge);
  const modal = await screen.findByRole("dialog", { name: "Earlier painting" });
  expect(api.getSubmissionArtwork).toHaveBeenCalledTimes(1);
  expect(api.getSubmissionArtwork).toHaveBeenCalledWith("prior-event", "prior-entry", "manage", expect.any(AbortSignal));
  expect(within(modal).getByText("Winter collection")).toBeTruthy();
  expect(within(modal).getByText("82.36%")).toBeTruthy();
  expect(within(modal).queryByText("Reason for the current entry")).toBeNull();
  expect(modal.querySelector(".artwork-modal-actions")).toBeNull();
  fireEvent.click(within(modal).getByRole("button", { name: translations.en["works.closeDetails"] }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  fireEvent.click(screen.getByText("Painting", { selector: ".exhibition-record-info strong" }));
  expect(await screen.findByRole("dialog", { name: "Painting" })).toBeTruthy();
  expect(api.getSubmissionArtwork).toHaveBeenLastCalledWith("event", "entry", "manage", expect.any(AbortSignal));
  expect(api.reviewSubmission).not.toHaveBeenCalled();
});

const webCheck = { status: "matched" as const, sources: [
  { kind: "full" as const, url: "https://museum.example/art", image_url: "https://museum.example/photo.jpg" },
  { kind: "partial" as const, url: "https://gallery.example/post" },
  { kind: "partial" as const, url: "javascript:alert(1)" },
] };

it("shows reviewer-only external matches without loading the images or taking a decision", async () => {
  state.role = "supervisor";
  vi.mocked(api.getSubmissions).mockResolvedValue({items: [{...record, web_check: webCheck}], next_cursor: null});
  view("/en/exhibition/event/review");
  fireEvent.click(await screen.findByRole("button", {name: "Found online"}));
  const popup = within(await screen.findByRole("dialog", { name: "Painting" }));
  expect(popup.getByText("Full match")).toBeTruthy();
  expect(popup.getByText("Partial match")).toBeTruthy();
  expect(popup.getByRole("link", {name: "museum.example"}).getAttribute("rel")).toContain("noreferrer");
  expect(popup.getByRole("link", {name: "Image"}).getAttribute("href")).toBe("https://museum.example/photo.jpg");
  expect(document.querySelector('img[src*="museum.example"],a[href^="javascript:"]')).toBeNull();
  expect(api.reviewSubmission).not.toHaveBeenCalled();
});

it("keeps the web badge with the other two warnings and ignores video or removed media", async () => {
  state.role = "supervisor";
  const flagged = { ...record, possible_duplicate: duplicate, possible_explicit_content: true, web_check: webCheck };
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [
    flagged,
    { ...flagged, submission_id: "film", video_url: "/video.mp4" },
    { ...flagged, submission_id: "removed", media_removed: true },
    { ...flagged, submission_id: "approved", status: "approved" },
  ], next_cursor: null });
  view("/en/exhibition/event/review");
  const badge = await screen.findByRole("button", {name: "Found online"});
  const warnings = badge.closest(".review-warnings")!;
  expect(warnings.children).toHaveLength(3);
  expect(warnings.children[1]).toBe(badge);
  expect(warnings.querySelector(".submission-duplicate")).toBeTruthy();
  expect(warnings.querySelector(".content-review-hint")).toBeTruthy();
  expect(api.reviewSubmission).not.toHaveBeenCalled();
});

it("opens the match from review details and returns to the flagged submission before the queue", async () => {
  state.role = "admin";
  const entry = { ...record, possible_duplicate: duplicate, possible_explicit_content: true };
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [entry], next_cursor: null });
  view("/en/exhibition/event/review");
  fireEvent.click(await screen.findByText("Painting", { selector: ".exhibition-record-info strong" }));
  const current = await screen.findByRole("dialog", { name: "Painting" });
  expect(within(current).getByText(translations.en["contentReview.hint"])).toBeTruthy();
  expect(api.getSubmissionArtwork).toHaveBeenCalledTimes(1);
  const original = await vi.mocked(api.getSubmissionArtwork).mock.results[0].value;
  vi.mocked(api.getSubmissionArtwork).mockResolvedValueOnce({ ...original, work_id: "prior-work", title: "Earlier painting" });
  fireEvent.click(within(current).getByRole("button", { name: /Possible duplicate/ }));
  const match = await screen.findByRole("dialog", { name: "Earlier painting" });
  expect(api.getSubmissionArtwork).toHaveBeenLastCalledWith("prior-event", "prior-entry", "manage", expect.any(AbortSignal));
  expect(within(match).getByText("82.36%")).toBeTruthy();
  expect(within(match).queryByRole("button", { name: /Possible duplicate/ })).toBeNull();
  expect(within(match).queryByText(translations.en["contentReview.hint"])).toBeNull();
  const close = { name: translations.en["works.closeDetails"] };
  fireEvent.click(within(match).getByRole("button", close));
  const restored = await screen.findByRole("dialog", { name: "Painting" });
  expect(within(restored).getByRole("button", { name: /Possible duplicate/ })).toBeTruthy();
  fireEvent.click(within(restored).getByRole("button", close));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(api.reviewSubmission).not.toHaveBeenCalled();
});

it("does not render duplicate information in My Submissions", async () => {
  vi.mocked(api.getSubmissions).mockResolvedValue({items: [{ ...record, possible_duplicate: duplicate, web_check: webCheck }], next_cursor: null});
  personalView();
  await screen.findByRole("button", { name: "Withdraw submission" });
  fireEvent.click(screen.getByRole("button", { name: /: Painting$/ }));
  await screen.findByRole("dialog", { name: "Painting" });
  expect(screen.queryByText("Possible duplicate")).toBeNull();
  expect(screen.queryByText("Winter collection")).toBeNull();
  expect(screen.queryByText("Found online")).toBeNull();
  expect(screen.queryByText("museum.example")).toBeNull();
});

it("groups visible review warnings and actions without inserting placeholder controls", async () => {
  state.role = "supervisor";
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [
    { ...record, user_id: "artist" },
    { ...record, user_id: "artist", submission_id: "second", status: "approved", withdrawal_status: "pending",
      possible_duplicate: duplicate, possible_explicit_content: true },
  ], next_cursor: null });
  const { container } = view("/en/exhibition/event/review");
  await screen.findByText("Removal requested");
  const [pending, approved] = container.querySelectorAll<HTMLElement>(".exhibition-record-list[data-review=true] article");
  expect(within(pending).getAllByRole("button")).toHaveLength(4);
  expect(within(pending).queryByText("Possible duplicate")).toBeNull();
  expect(pending.querySelector(".review-warnings")?.childElementCount).toBe(0);
  const warnings = approved.querySelector(".review-warnings")!;
  expect(warnings.childElementCount).toBe(2);
  expect(warnings.firstElementChild?.textContent).toBe(translations.en["contentReview.hint"]);
  expect(warnings.lastElementChild?.textContent).toBe(translations.en["exhibitions.possibleDuplicate"]);
  const actions = approved.querySelector(".exhibition-record-actions")!;
  expect(actions.firstElementChild?.textContent).toBe("Approve removal");
  expect(within(approved).queryByRole("button", { name: "Reject" })).toBeNull();
  expect(within(approved).queryByRole("button", { name: translations.en["exhibitions.block"] })).toBeNull();
  fireEvent.click(within(approved).getByRole("button", {name: /Artwork actions/}));
  expect(screen.getByRole("button", {name:translations.en["exhibitions.block"]})).toBeTruthy();
  expect(getRestrictions).not.toHaveBeenCalled();
  expect(screen.queryByRole("button", {name:translations.en["blocks.blockAll"]})).toBeNull();
  expect(screen.queryByRole("button", {name:translations.en["blocks.unblockAll"]})).toBeNull();
  expect(screen.getByRole("button", {name:"Remove from exhibition"})).toBeTruthy();
  expect(within(approved).queryByRole("button", { name: "Approve" })).toBeNull();
  expect(within(approved).getByRole("button", { name: "Approve removal" }).classList.contains("review-approve-deletion")).toBe(true);
  expect(within(approved).getByRole("button", { name: "Reject removal" }).classList.contains("review-reject-deletion")).toBe(true);
  expect(within(approved).getByText("Possible duplicate")).toBeTruthy();
  expect(within(approved).getByText(translations.en["contentReview.hint"])).toBeTruthy();
});

it("keeps separate history decisions for the same submission and opens the clicked reason", async () => {
  state.role = "supervisor";
  vi.mocked(api.getSubmissions).mockImplementation(async (_id, scope) => ({
    items: scope === "history" ? [
      {...record,status:"removed",history_id:7,action:"withdrawal_approved" as const,withdrawal_reason:"Latest reason",actor_name:"Reviewer"},
      {...record,status:"removed",history_id:6,action:"withdrawal_rejected" as const,withdrawal_reason:"First request",withdrawal_review_reason:"Earlier decision"},
    ] : [], next_cursor:null,
  }));
  const {container} = view("/en/exhibition/event/review");
  expect(api.getSubmissions).toHaveBeenCalledWith("event","manage",0,"pending");
  fireEvent.click(screen.getByRole("button",{name:"Removal requests"}));
  await waitFor(() => expect(api.getSubmissions).toHaveBeenCalledWith("event","withdrawals",0,undefined));
  fireEvent.click(screen.getByRole("button",{name:"History"}));
  await screen.findByText("Earlier decision");
  const rows = container.querySelectorAll("article.exhibition-submission-record");
  expect(rows.length).toBe(2);
  expect(screen.queryByRole("button",{name:"Approve"})).toBeNull();
  fireEvent.click(rows[1]);
  const popup = await screen.findByRole("dialog",{name:"Painting"});
  expect(within(popup).queryByRole("button",{name:/Artwork actions/})).toBeNull();
  expect(within(popup).getByText("First request")).toBeTruthy();
  expect(within(popup).getByText("Earlier decision")).toBeTruthy();
  expect(within(popup).queryByText("Latest reason")).toBeNull();
  expect(popup.querySelector(".submission-withdrawal-status")?.textContent).toBe("Removal request rejected");
  expect(popup.querySelector(".content-review-row-status > .exhibition-status")).toBeNull();
});

it.each(["en", "ar"] as const)("shows approved deletion in the %s reviewer popup for a removed submission", async language => {
  state.role = "supervisor";
  state.language = language;
  vi.mocked(api.getSubmissions).mockImplementation(async (_id, scope) => ({
    items: scope === "history" ? [{
      ...record, status: "removed", history_id: 7, action: "withdrawal_approved", withdrawal_status: null, withdrawal_reason: "Request reason",
    }] : [], next_cursor: null,
  }));
  const {container} = view(`/${language}/exhibition/event/review`);
  fireEvent.click(screen.getByRole("button", {name: translations[language]["exhibitions.history"]}));
  await screen.findByText("Request reason");
  fireEvent.click(container.querySelector("article.exhibition-submission-record")!);
  const popup = await screen.findByRole("dialog", { name: "Painting" });
  expect(popup.querySelector(".submission-withdrawal-status")?.textContent).toBe(translations[language]["exhibitions.withdrawal_approved"]);
  expect(popup.querySelector(".content-review-row-status > .exhibition-status")).toBeNull();
  expect(within(popup).queryByText(translations[language]["exhibitions.status.deletionPending"])).toBeNull();
});

it("offers removal inside an approved review preview without exposing the block action", async () => {
  state.role = "supervisor";
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[{...record,status:"approved",withdrawal_status:"pending"}],next_cursor:null});
  const {container}=view("/en/exhibition/event/review");
  fireEvent.click(screen.getByRole("button",{name:"Removal requests"}));
  await screen.findByText("Painting");
  fireEvent.click(container.querySelector("article.exhibition-submission-record")!);
  const popup=await screen.findByRole("dialog",{name:"Painting"});
  fireEvent.click(within(popup).getByRole("button",{name:/Artwork actions/}));
  expect(within(popup).getByRole("button",{name:"Remove from exhibition"})).toBeTruthy();
  expect(within(popup).queryByRole("button",{name:translations.en["exhibitions.block"]})).toBeNull();
});

it("requires a reason and only removes exhibition participation", async () => {
  state.role = "supervisor";
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[{...record,status:"approved"}], next_cursor:null});
  vi.mocked(api.removeExhibitionWork).mockResolvedValue(undefined);
  view("/en/exhibition/event/review");
  fireEvent.click(await screen.findByRole("button", {name:/Artwork actions/}));
  fireEvent.click(screen.getByRole("button", {name:"Remove from exhibition"}));
  const popup = await screen.findByRole("dialog", {name:"Remove from exhibition"});
  const confirm = within(popup).getByRole("button", {name:"Remove from exhibition"}) as HTMLButtonElement;
  expect(confirm.disabled).toBe(true);
  fireEvent.change(within(popup).getByRole("textbox"),{target:{value:"  Exhibition rules  "}});
  fireEvent.click(confirm);
  await waitFor(() => expect(api.removeExhibitionWork).toHaveBeenCalledWith("event","work","Exhibition rules"));
  expect(api.reviewSubmission).not.toHaveBeenCalled();
  expect(api.getSubmissionArtwork).not.toHaveBeenCalled();
});

it("keeps the review row actions separate from the artwork preview", async () => {
  state.role = "admin";
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [record], next_cursor: null });
  view("/en/exhibition/event/review");
  fireEvent.click(await screen.findByRole("button", { name: "Reject" }));
  expect(screen.getByRole("dialog", { name: "Reject submission" })).toBeTruthy();
  expect(getWork).not.toHaveBeenCalled();
  expect(screen.queryByRole("dialog", { name: "Painting" })).toBeNull();
});
it.each(["en", "ar"] as const)("unblocks a participant outside the first blocks page in %s", async language => {
  state.role = "supervisor";
  state.language = language;
  const t = translations[language];
  vi.mocked(api.getBlocks).mockResolvedValue({items:[], next_cursor:20});
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[{...record,user_id:"artist",blocked_in_exhibition:true}],next_cursor:null});
  vi.mocked(api.unblockParticipant).mockResolvedValue(undefined);
  const {container}=view("/"+language+"/exhibition/event/review");
  await screen.findByRole("button",{name:t["exhibitions.approve"]});
  fireEvent.click(container.querySelector(".exhibition-options-button")!);
  expect(screen.queryByRole("button",{name:t["exhibitions.block"]})).toBeNull();
  expect(getRestrictions).not.toHaveBeenCalled();
  expect(screen.queryByRole("button",{name:t["blocks.blockAll"]})).toBeNull();
  expect(screen.queryByRole("button",{name:t["blocks.unblockAll"]})).toBeNull();
  fireEvent.click(screen.getByRole("button",{name:t["blocks.unblockOne"]}));
  const popup = screen.getByRole("dialog",{name:t["blocks.unblockOne"]});
  expect(within(popup).queryByRole("textbox")).toBeNull();
  fireEvent.click(within(popup).getByRole("button",{name:t["blocks.restore"]}));
  await waitFor(()=>expect(api.unblockParticipant).toHaveBeenCalledWith("event","artist"));
  expect(api.blockParticipant).not.toHaveBeenCalled();
});

it("hides both new block actions for a submission by a promoted supervisor", async () => {
  state.role = "admin";
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[{...record,user_id:"artist"}],next_cursor:null});
  vi.mocked(getRestrictions).mockResolvedValue({
    role:"supervisor", can_participate:false, can_report:true, is_active:true, publishing_blocked:false, reporting_blocked:false, participation_blocked:false,
  });
  view("/en/exhibition/event/review");
  fireEvent.click(await screen.findByRole("button",{name:/Artwork actions/}));
  await waitFor(()=>expect(screen.queryByText(translations.en["blocks.checkAll"])).toBeNull());
  expect(getRestrictions).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("button",{name:translations.en["exhibitions.block"]})).toBeNull();
  expect(screen.queryByRole("button",{name:translations.en["blocks.blockAll"]})).toBeNull();
});

it("keeps the all-exhibition unblock independent of the single-event block", async () => {
  state.role = "admin";
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[{...record,user_id:"artist",blocked_in_exhibition:true}],next_cursor:null});
  vi.mocked(getRestrictions).mockResolvedValue({
    role:"user", is_active:true, can_participate:true, can_report:true, publishing_blocked:false, reporting_blocked:false, participation_blocked:true,
  });
  view("/en/exhibition/event/review");
  fireEvent.click(await screen.findByRole("button",{name:/Artwork actions/}));
  expect(screen.getByRole("button",{name:translations.en["blocks.unblockOne"]})).toBeTruthy();
  fireEvent.click(await screen.findByRole("button",{name:"Unblock in all exhibitions"}));
  expect(screen.getByRole("dialog",{name:"Unblock in all exhibitions"})).toBeTruthy();
  expect(getRestrictions).toHaveBeenCalledTimes(1);
  expect(setRestriction).not.toHaveBeenCalled();
  fireEvent.click(await screen.findByRole("button",{name:"Unblock"}));
  await waitFor(()=>expect(setRestriction).toHaveBeenCalledWith("artist","participation",false));
  expect(api.unblockParticipant).not.toHaveBeenCalled();
  expect(api.blockParticipant).not.toHaveBeenCalled();
});

it.each(["en", "ar"] as const)("uses the current global restriction only on menu open in %s",async language=>{
  state.role = "system_administrator";
  state.language = language;
  const t = translations[language];
  const allowed = {role:"user" as const,is_active:true,can_participate:true,can_report:true,publishing_blocked:false,reporting_blocked:false,participation_blocked:false};
  vi.mocked(getRestrictions).mockResolvedValueOnce(allowed).mockResolvedValueOnce({...allowed,participation_blocked:true});
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[
    {...record,user_id:"artist",blocked_in_exhibition:true},
    {...record,user_id:"artist",submission_id:"other",work_id:"other",title:"Other"},
  ],next_cursor:null});
  const {container}=view("/"+language+"/exhibition/event/review");
  await screen.findByText("Other");
  const menus=container.querySelectorAll(".exhibition-options-button");
  expect(getRestrictions).not.toHaveBeenCalled();
  fireEvent.click(menus[0]);
  expect(screen.getByRole("button",{name:t["blocks.unblockOne"]})).toBeTruthy();
  fireEvent.click(await screen.findByRole("button",{name:t["blocks.blockAll"]}));
  const dialog=screen.getByRole("dialog",{name:t["blocks.blockAll"]});
  expect(getRestrictions).toHaveBeenCalledTimes(1);
  expect(setRestriction).not.toHaveBeenCalled();
  fireEvent.change(within(dialog).getByRole("textbox"),{target:{value:"Policy violation"}});
  fireEvent.click(within(dialog).getByRole("button",{name:t["blocks.block"]}));
  await waitFor(()=>expect(screen.queryByRole("dialog")).toBeNull());
  expect(setRestriction).toHaveBeenCalledWith("artist","participation",true,"Policy violation","participation",undefined);
  fireEvent.click(menus[1]);
  expect(await screen.findByRole("button",{name:t["blocks.unblockAll"]})).toBeTruthy();
  expect(getRestrictions).toHaveBeenCalledTimes(2);
  expect(api.blockParticipant).not.toHaveBeenCalled();
});

it("allows retry without guessing block status or exposing actions on a denied target",async()=>{
  state.role="admin";
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[{...record,user_id:"artist"}],next_cursor:null});
  vi.mocked(getRestrictions).mockRejectedValueOnce(new Error("offline")).mockRejectedValueOnce(new ApiError(403,"Forbidden"));
  view("/en/exhibition/event/review");
  fireEvent.click(await screen.findByRole("button",{name:/Artwork actions/}));
  const retry=await screen.findByRole("button",{name:translations.en["blocks.retryAll"]});
  expect(screen.queryByRole("button",{name:/in all exhibitions/i})).toBeNull();
  fireEvent.click(retry);
  await waitFor(()=>expect(getRestrictions).toHaveBeenCalledTimes(2));
  await waitFor(()=>expect(screen.queryByText(translations.en["blocks.checkAll"])).toBeNull());
  expect(screen.queryByRole("button",{name:/in all exhibitions/i})).toBeNull();
  expect(screen.queryByRole("button",{name:translations.en["exhibitions.block"]})).toBeNull();
  expect(setRestriction).not.toHaveBeenCalled();
});

it("renders a horizontal review identity with avatar and distinct action color hooks",async()=>{
  state.role="admin";
  vi.mocked(getRestrictions).mockResolvedValue({role:"user",is_active:true,can_participate:true,can_report:true,publishing_blocked:false,reporting_blocked:false,participation_blocked:false});
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[{...record,user_id:"artist",status:"pending",artist_avatar_url:"/artist.png"}],next_cursor:null});
  const {container}=view("/en/exhibition/event/review");
  await screen.findByRole("button",{name:"Approve"});
  expect(screen.getByRole("button",{name:"Approve"}).className).toBe("review-approve");
  expect(screen.getByRole("button",{name:"Reject"}).className).toBe("review-reject");
  fireEvent.click(screen.getByRole("button", {name:/Artwork actions/}));
  expect(await screen.findByRole("button",{name:"Block in all exhibitions"})).toBeTruthy();
  expect(screen.getByRole("button",{name:translations.en["exhibitions.block"]})).toBeTruthy();
  expect(screen.queryByRole("button",{name:"Remove from exhibition"})).toBeNull();
  expect(container.querySelector(".exhibition-submission-record")?.getAttribute("data-review")).toBe("true");
  expect(container.querySelector(".exhibition-record-artist img")?.getAttribute("src")).toBe("/artist.png");
  expect(container.querySelector(".exhibition-record-thumbnail")).toBeTruthy();
});
it.each([
  { phase: "before start", now: duringParticipation, headingContainer: ".exhibition-detail-card" },
  { phase: "after start", now: afterExhibitionStart, headingContainer: ".exhibition-gallery-heading" },
])("uses an accessible back arrow and one main exhibition title $phase", async ({ now, headingContainer }) => {
  vi.spyOn(Date, "now").mockReturnValue(now);
  const { container } = view();
  const title = await screen.findByRole("heading", { level: 1, name: "Student exhibition" });
  expect(title.closest(headingContainer)).toBeTruthy();
  expect(container.querySelectorAll("h1")).toHaveLength(1);
  const back = screen.getByRole("link", { name: "Exhibitions" });
  expect(back.getAttribute("href")).toBe("/en/exhibition");
  expect(back.textContent).toBe("Exhibitions");
  expect(back.querySelector("svg")).toBeTruthy();
  expect(back.getAttribute("title")).toBe("Exhibitions");
});
it("does not allow blocked or full exhibitions to offer an upload link", async () => {
  vi.spyOn(Date, "now").mockReturnValue(duringParticipation);
  vi.mocked(api.getEligibleExhibitions).mockResolvedValue({ items: [], next_cursor: null });
  view();
  await screen.findByRole("heading", { level: 1, name: "Student exhibition" });
  await waitFor(() => expect(api.getEligibleExhibitions).toHaveBeenCalledWith(0, "event"));
  expect(screen.queryByRole("link", { name: "Participate" })).toBeNull();
  expect((screen.getByRole("button", { name: "Participate" }) as HTMLButtonElement).disabled).toBe(true);
});
it("keeps decisions separate for the same work and only offers a new attempt on the latest rejection", async () => {
  const rejected = { ...record, allow_resubmission: true, status: "rejected", rejection_reason: "Fix the title", action: "submission_rejected" as const };
  vi.mocked(api.getSubmissions).mockImplementation(async (_, scope, cursor) => ({
    counts: { current: 1, history: 4 },
    items: scope === "current" ? [record] : cursor ? [
      { ...rejected, submission_id: "old", history_id: 1, next_submission_id: "entry" },
    ] : [
      { ...rejected, history_id: 4 },
      { ...record, submission_id: "second", status: "deleted", action: "work_removed" as const, history_id: 3 },
      { ...record, submission_id: "second", status: "approved", action: "submission_approved" as const, history_id: 2 },
    ],
    next_cursor: scope === "my_history" && !cursor ? 20 : null,
  }));
  const { container } = personalView();
  await screen.findByText("Painting");
  fireEvent.click(screen.getByRole("button", { name: /History.*4/ }));
  const retry = await screen.findByRole("link", { name: "Resubmit" });
  expect(retry.getAttribute("href")).toBe("/en/upload?exhibition=event&resubmit=entry");
  expect(api.getSubmissions).toHaveBeenCalledWith("event", "my_history", 0, undefined);
  expect(container.querySelectorAll("article.exhibition-submission-record")).toHaveLength(3);
  expect(container.querySelector(".exhibition-record-actions .danger")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Load more" }));
  await screen.findByRole("button", { name: "View newer attempt" });
  expect(screen.getAllByRole("link", { name: "Resubmit" })).toHaveLength(1);
  fireEvent.click(screen.getAllByText("Painting")[0]);
  await waitFor(() => expect(api.getSubmissionArtwork).toHaveBeenCalledWith("event", "entry", "mine", expect.any(AbortSignal)));
  await screen.findByText("Decision date");
});

it("locks retries in history and details for a final rejection", async () => {
  vi.mocked(api.getSubmissions).mockImplementation(async (_, scope) => ({
    items: scope === "current" ? [] : [{ ...record, history_id: 1, action: "submission_rejected" as const,
      allow_resubmission: false, status: "rejected", rejection_reason: "Theme" }],
    next_cursor: null,
  }));
  personalView();
  fireEvent.click(screen.getByRole("button", {name: /History/}));
  await screen.findByText("Resubmission not allowed");
  fireEvent.click(screen.getByText("Painting"));
  await screen.findByText("Decision date");
  expect(screen.getAllByText("Resubmission not allowed")).toHaveLength(2);
  expect(screen.queryByRole("link", {name: "Resubmit"})).toBeNull();
});

it("keeps a rejection visible without a retry link when participation is blocked", async () => {
  vi.mocked(api.getEligibleExhibitions).mockResolvedValue({ items: [], next_cursor: null });
  vi.mocked(api.getSubmissions).mockImplementation(async (_, scope) => ({
    items: scope === "current" ? [] : [{ ...record, history_id: 1, action: "submission_rejected" as const, allow_resubmission: true, status: "rejected" }],
    next_cursor: null,
  }));
  personalView();
  fireEvent.click(screen.getByRole("button", { name: /History/ }));
  await screen.findByText("Painting");
  expect(screen.queryByRole("link", { name: "Resubmit" })).toBeNull();
});

it("filters one personal record list with server-side status pagination", async () => {
  vi.mocked(api.getSubmissions).mockImplementation(async (_id, _scope, cursor = 0, status) => ({
    items: status === "pending" ? [{ submission_id: "pending", work_id: "work", user_id: "me", artist_name: "Me", title: "Pending painting", image_url: "/art.jpg", status: "pending", rejection_reason: null, created_at: "2026-10-18T12:00:00Z" }] : [],
    next_cursor: status === "pending" && cursor === 0 ? 20 : null,
  }));
  render(<MemoryRouter initialEntries={["/en/exhibition/event/submissions"]}><Routes><Route path="/:language/exhibition/:exhibitionId/submissions" element={<MyExhibitionSubmissionsPage/>}/></Routes></MemoryRouter>);
  await screen.findByRole("combobox", { name: "Status" });
  fireEvent.click(screen.getByRole("combobox", { name: "Status" }));
  fireEvent.click(screen.getByRole("option", { name: "Pending" }));
  const pending = await screen.findByRole("region", { name: "My submissions" });
  const back = screen.getByRole("link", { name: "Back to exhibition" });
  expect(back.getAttribute("href")).toBe("/en/exhibition/event");
  expect(back.textContent).toBe("");
  await within(pending).findByText("Pending painting");
  expect(api.getSubmissions).toHaveBeenCalledWith("event", "current", 0, undefined);
  expect(api.getSubmissions).toHaveBeenCalledWith("event", "current", 0, "pending");
  fireEvent.click(within(pending).getByRole("button", { name: "Load more" }));
  await waitFor(() => expect(api.getSubmissions).toHaveBeenCalledWith("event", "current", 20, "pending"));
});
it("layers a decorative blurred banner behind the uncropped original", () => {
  const { container } = render(
    <MemoryRouter>
      <ExhibitionCard exhibition={{ ...exhibition, banner_url: "/banner.jpg" }} past={false} />
    </MemoryRouter>,
  );
  const blur = container.querySelector(".exhibition-banner-blur");
  const original = container.querySelector(".exhibition-banner-original");
  expect(blur?.getAttribute("src")).toBe("/banner.jpg");
  expect(blur?.getAttribute("aria-hidden")).toBe("true");
  expect(original?.getAttribute("src")).toBe("/banner.jpg");
  expect(container.querySelectorAll(".exhibition-card-media img")).toHaveLength(2);
});
it("keeps the fallback without blurred layers when no banner exists", () => {
  const { container } = render(
    <MemoryRouter><ExhibitionCard exhibition={exhibition} past={true} /></MemoryRouter>,
  );
  expect(container.querySelector(".exhibition-banner-fallback")).toBeTruthy();
  expect(container.querySelector(".exhibition-banner-blur")).toBeNull();
});
it("separates upcoming and past exhibitions with independent pagination", async () => {
  vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-10-18T12:00:00Z"));
  const previous = {
    ...exhibition,
    exhibition_id: "past",
    name: "Previous collection",
    event_at: "2026-09-01T12:00:00Z",
    participation_open: false,
  };
  vi.mocked(api.listExhibitions).mockImplementation(
    async (cursor = 0, period = "all") => ({
      items:
        period === "past" ? (cursor === 0 ? [previous] : []) : [exhibition],
      next_cursor: period === "past" && cursor === 0 ? 20 : null,
    }),
  );
  view("/en/exhibition");
  const upcoming = await screen.findByRole("region", {
    name: "Upcoming Exhibitions",
  });
  const past = screen.getByRole("region", { name: "Past Exhibitions" });
  expect(
    within(upcoming).getByRole("heading", { name: "Student exhibition" }),
  ).toBeTruthy();
  expect(within(upcoming).queryByText("Previous collection")).toBeNull();
  expect(
    within(past).getByRole("heading", { name: "Previous collection" }),
  ).toBeTruthy();
  expect(within(past).queryByRole("timer")).toBeNull();
  expect(within(upcoming).getByRole("timer")).toBeTruthy();
  fireEvent.click(
    screen.getByRole("button", { name: "Load more past exhibitions" }),
  );
  await waitFor(() =>
    expect(api.listExhibitions).toHaveBeenCalledWith(20, "past"),
  );
});
it("omits period headings, hints and empty sections when no exhibitions are available", async () => {
  vi.mocked(api.listExhibitions).mockResolvedValue({
    items: [],
    next_cursor: null,
  });
  const {container}=view("/en/exhibition");
  await waitFor(()=>expect(screen.queryByRole("status")).toBeNull());
  expect(container.querySelector(".exhibition-period-section")).toBeNull();
  for(const key of ["exhibitions.current","exhibitions.upcoming","exhibitions.past","exhibitions.currentHint","exhibitions.upcomingHint","exhibitions.pastHint","exhibitions.noCurrent","exhibitions.noUpcoming","exhibitions.noPast"] as const){
    expect(screen.queryByText(translations.en[key])).toBeNull();
  }
});
it("stacks current, upcoming and past cards in order without visible period text and preserves badges",async()=>{
  vi.mocked(api.listExhibitions).mockImplementation(async(_cursor,period)=>({items:[{...exhibition,exhibition_id:String(period),name:`Card ${period}`}],next_cursor:null}));
  const {container}=view("/en/exhibition");
  await screen.findByRole("heading",{name:"Card current"});
  const cards=Array.from(container.querySelectorAll(".exhibitions-list .exhibition-overview-card"));
  expect(cards.map(card=>card.querySelector("h3")?.textContent)).toEqual(["Card current","Card upcoming","Card past"]);
  expect(cards.every(card=>Boolean(card.querySelector(".exhibition-status")?.textContent))).toBe(true);
  expect(container.querySelector(".exhibition-period-heading")).toBeNull();
  expect(container.querySelector(".exhibition-section-empty")).toBeNull();
});
it("lists current exhibitions with an independent server-side cursor", async () => {
  vi.spyOn(Date,"now").mockReturnValue(Date.parse("2026-10-20T12:00:00Z"));
  const current = {...exhibition,exhibition_id:"current",name:"Running exhibition",event_at:"2026-10-20T10:00:00Z",event_ends_at:"2026-10-21T20:00:00Z"};
  vi.mocked(api.listExhibitions).mockImplementation(async (cursor=0,period="all")=>({items:period==="current"?[current]:[],next_cursor:period==="current"&&cursor===0?20:null}));
  view("/en/exhibition");
  const region=await screen.findByRole("region",{name:"Current Exhibitions"});
  await within(region).findByRole("heading",{name:"Running exhibition"});
  fireEvent.click(screen.getByRole("button",{name:"Load more current exhibitions"}));
  await waitFor(()=>expect(api.listExhibitions).toHaveBeenCalledWith(20,"current"));
  expect(screen.queryAllByRole("heading",{name:"Running exhibition"})).toHaveLength(1);
});
it("opens a current exhibition as a titled split-card wall without its banner", async () => {
  const start=new Date(Date.now()-3600000).toISOString(),end=new Date(Date.now()+86400000).toISOString();
  vi.mocked(api.getExhibition).mockResolvedValue({...exhibition,event_at:start,event_ends_at:end,banner_url:"/banner.jpg"});
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[{submission_id:"entry",work_id:"work",user_id:"artist",artist_name:"Artist",title:"Autumn art",description:"A colorful autumn landscape",type_name_en:"Digital Art",image_url:"/art.jpg",status:"approved",rejection_reason:null,created_at:start}],next_cursor:null});
  const {container}=view();
  expect(await screen.findByRole("heading",{level:1,name:"Student exhibition"})).toBeTruthy();
  expect(container.querySelector(".exhibition-detail-card")).toBeNull();
  const link=await screen.findByRole("button",{name:"View artwork details: Autumn art"});
  expect(link.getAttribute("aria-haspopup")).toBe("dialog");
  expect(link.querySelector(".exhibition-artwork-media img")?.getAttribute("src")).toBe("/art.jpg");
  const card=link.closest(".exhibition-artwork-card");
  expect(card?.querySelector(".exhibition-artwork-details")?.textContent).not.toContain("A colorful autumn landscape");
  expect(card?.querySelector("time")).toBeNull();
  expect(card?.querySelector(".exhibition-artwork-open")).toBeNull();
  expect(card?.querySelector(".profile-avatar-initial")?.textContent).toBe("A");
  expect(container.querySelector('[src="/banner.jpg"]')).toBeNull();
});

it("opens past exhibitions at the top without reloading or resetting scroll on a badge update",async()=>{
  vi.mocked(api.getExhibition).mockResolvedValue({...exhibition,event_at:"2020-01-01T00:00:00Z",event_ends_at:"2020-01-02T00:00:00Z"});
  view();await screen.findByRole("heading",{name:exhibition.name});
  expect(window.scrollTo).toHaveBeenCalledWith({top:0,behavior:"instant"});
  vi.mocked(window.scrollTo).mockClear();vi.mocked(api.getSubmissions).mockClear();
  act(()=>window.dispatchEvent(new CustomEvent("inkfig:exhibitions-changed",{detail:{exhibition_id:"event"}})));
  await new Promise(resolve=>setTimeout(resolve,250));
  expect(api.getSubmissions).not.toHaveBeenCalled();
  expect(window.scrollTo).not.toHaveBeenCalled();
});

it("keeps one loading screen until the initial exhibition wall is ready",async()=>{
  vi.mocked(api.getExhibition).mockResolvedValue({...exhibition,event_at:"2020-01-01T00:00:00Z"});
  let resolve!:(page:api.Page<api.Submission>)=>void;
  vi.mocked(api.getSubmissions).mockReturnValue(new Promise(done=>{resolve=done;}));
  view();
  await waitFor(()=>expect(api.getSubmissions).toHaveBeenCalledOnce());
  expect(screen.queryByRole("heading",{name:exhibition.name})).toBeNull();
  expect(screen.getByRole("status").textContent).toBe(translations.en["exhibitions.loading"]);
  expect(screen.queryByText(translations.en["exhibitions.noSubmissions"])).toBeNull();
  await act(async()=>resolve({items:[record],next_cursor:null}));
  await screen.findByRole("button",{name:"View artwork details: Painting"});
  expect(screen.queryByRole("status")).toBeNull();
});

it("keeps the exhibition cards mounted without another request on a badge update",async()=>{
  vi.mocked(api.getExhibition).mockResolvedValue({...exhibition,event_at:"2020-01-01T00:00:00Z"});
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[record],next_cursor:null});
  view();
  const card=await screen.findByRole("button",{name:"View artwork details: Painting"});
  const image=card.querySelector("img");
  act(()=>window.dispatchEvent(new CustomEvent("inkfig:exhibitions-changed",{detail:{exhibition_id:"event"}})));
  await new Promise(resolve=>setTimeout(resolve,250));
  expect(api.getSubmissions).toHaveBeenCalledOnce();
  expect(card.isConnected).toBe(true);
  expect(card.querySelector("img")).toBe(image);
});

it("keeps the backend period and ordering even when the browser clock disagrees",async()=>{
  vi.spyOn(Date,"now").mockReturnValue(Date.parse("2035-01-01T00:00:00Z"));
  const nearer={...exhibition,exhibition_id:"near",name:"Backend first",event_at:"2026-11-01T00:00:00Z"};
  const farther={...exhibition,exhibition_id:"far",name:"Backend second",event_at:"2026-12-01T00:00:00Z"};
  vi.mocked(api.listExhibitions).mockImplementation(async(_cursor,period)=>({items:period==="upcoming"?[nearer,farther]:[],next_cursor:null}));
  view("/en/exhibition");
  const upcoming=await screen.findByRole("region",{name:"Upcoming Exhibitions"});
  expect(within(upcoming).getAllByRole("heading").map(node=>node.textContent)).toEqual(["Backend first","Backend second"]);
  expect(screen.queryByRole("region",{name:"Past Exhibitions"})).toBeNull();
});
it("limits uploads only and explains a college mismatch without hiding the exhibition or history", async () => {
  vi.spyOn(Date, "now").mockReturnValue(duringParticipation);
  vi.mocked(api.getExhibition).mockResolvedValue({ ...exhibition, allowed_colleges: ["medicine", "nursing"] });
  vi.mocked(api.getEligibleExhibitions).mockResolvedValue({ items: [], next_cursor: null, college_mismatch: true });
  view();
  expect(await screen.findByText(translations.en["exhibitions.collegeMismatch"])).toBeTruthy();
  expect(screen.getByText("Medicine")).toBeTruthy();
  expect(screen.getByText("Nursing")).toBeTruthy();
  expect(screen.getByText("Spring collection")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Participate" }).hasAttribute("disabled")).toBe(true);
  expect(screen.getByRole("link", { name: "My submissions" })).toBeTruthy();
});

it("loads saved colleges, prevents an empty restriction and saves an explicit all-colleges edit", async () => {
  state.role = "admin";
  vi.spyOn(Date, "now").mockReturnValue(duringParticipation);
  vi.mocked(api.getExhibition).mockResolvedValue({ ...exhibition, allowed_colleges: ["medicine"] });
  vi.mocked(api.saveExhibition).mockResolvedValue(exhibition);
  const {container} = view();
  fireEvent.click(await screen.findByRole("button", {name:"Exhibition options"}));
  fireEvent.click(screen.getByRole("menuitem", {name:"Edit exhibition"}));
  expect((screen.getByRole("radio",{name:"Specific colleges"}) as HTMLInputElement).checked).toBe(true);
  fireEvent.click(screen.getByRole("button",{name:"Remove Medicine"}));
  fireEvent.submit(container.querySelector(".exhibition-editor form")!);
  expect(api.saveExhibition).not.toHaveBeenCalled();
  expect(screen.getByRole("alert").textContent).toBe(translations.en["exhibitions.chooseColleges"]);
  fireEvent.click(screen.getByRole("radio",{name:"All colleges"}));
  fireEvent.submit(container.querySelector(".exhibition-editor form")!);
  await waitFor(() => expect(api.saveExhibition).toHaveBeenCalledWith(expect.objectContaining({allowed_colleges:null}),"event"));
});

it("allows administrators to pick multiple colleges using localized names", async () => {
  state.role = "admin";
  vi.mocked(api.saveExhibition).mockResolvedValue(exhibition);
  const {container} = view();
  fireEvent.click(await screen.findByRole("button", {name:"Exhibition options"}));
  fireEvent.click(screen.getByRole("menuitem", {name:"Edit exhibition"}));
  expect((screen.getByRole("radio",{name:"All colleges"}) as HTMLInputElement).checked).toBe(true);
  fireEvent.click(screen.getByRole("radio",{name:"Specific colleges"}));
  fireEvent.click(container.querySelector(".college-picker summary")!);
  fireEvent.click(screen.getByLabelText("Information Technology"));
  fireEvent.click(screen.getByLabelText("Medicine"));
  fireEvent.submit(container.querySelector(".exhibition-editor form")!);
  await waitFor(() => expect(api.saveExhibition).toHaveBeenCalledWith(expect.objectContaining({
    allowed_colleges:["information-technology","medicine"]
  }),"event"));
});

it("opens a single-work exhibition upload and links to my submissions from the toolbar", async () => {
  view();
  const participate = await screen.findByRole("link", { name: "Participate" });
  expect(participate.getAttribute("href")).toBe("/en/upload?exhibition=event");
  await waitFor(() => expect(screen.getByRole("link", { name: "Participate" }).closest(".exhibition-toolbar")).toBeTruthy());
  expect(screen.getByRole("link", { name: "My submissions" }).getAttribute("href")).toBe("/en/exhibition/event/submissions");
  expect(screen.queryByRole("combobox")).toBeNull();
});
it("keeps exhibition details in the shared card and participation below it without a view action", async () => {
  vi.spyOn(Date, "now").mockReturnValue(duringParticipation);
  vi.mocked(api.getExhibition).mockResolvedValue({ ...exhibition, banner_url: "/banner.jpg" });
  const { container } = view();
  await screen.findByText("Spring collection");
  const card = container.querySelector(".exhibition-detail-card") as HTMLElement;
  expect(card.tagName).toBe("SECTION");
  expect(card.querySelector(".exhibition-banner-original")?.getAttribute("src")).toBe("/banner.jpg");
  const content = card.querySelector(".exhibition-card-content") as HTMLElement;
  expect(within(content).getByText("Spring collection")).toBeTruthy();
  expect(within(content).getByRole("timer")).toBeTruthy();
  expect(content.querySelectorAll("dl dt")).toHaveLength(4);
  expect(within(content).queryByRole("button", { name: "Submit for approval" })).toBeNull();
  const participate = await screen.findByRole("link", { name: "Participate" });
  expect(participate.closest(".exhibition-detail-card")).toBeNull();
  expect(card.querySelector(".exhibition-card-link")).toBeNull();
  expect(container.querySelector(".exhibition-hero-banner")).toBeNull();
});
it("lets an organizer edit without granting submission review or deletion", async () => {
  vi.spyOn(Date, "now").mockReturnValue(duringParticipation);
  state.role = "organizer";
  view();
  expect(await screen.findByRole("button", { name: "Edit exhibition" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: /Review submissions/i })).toBeNull();
  expect(screen.queryByRole("button", { name: "Exhibition options" })).toBeNull();
});

it("keeps the administrator edit action without a plus in the blurred toolbar", async () => {
  vi.spyOn(Date, "now").mockReturnValue(duringParticipation);
  state.role = "admin";
  const { container } = view();
  fireEvent.click(await screen.findByRole("button", { name: "Exhibition options" }));
  const edit = screen.getByRole("menuitem", { name: "Edit exhibition" });
  expect(edit.closest(".exhibition-card-content")).toBeNull();
  expect(edit.closest(".exhibition-toolbar")).toBeTruthy();
  expect(edit.querySelector(".lucide-plus")).toBeNull();
  expect(container.querySelectorAll(".exhibition-detail-card")).toHaveLength(1);
});
it("shows the existing editor banner, previews a replacement and revokes it on cancel",async()=>{
  state.role="admin";
  vi.mocked(api.getExhibition).mockResolvedValue({...exhibition,banner_url:"/banner.jpg"});
  const create=vi.fn(()=>"blob:replacement");const revoke=vi.fn();
  const oldCreate=URL.createObjectURL,oldRevoke=URL.revokeObjectURL;
  URL.createObjectURL=create;URL.revokeObjectURL=revoke;
  try {
    const {container}=view();
    fireEvent.click(await screen.findByRole("button",{name:"Exhibition options"}));
    fireEvent.click(screen.getByRole("menuitem",{name:"Edit exhibition"}));
    expect(screen.getByRole("img",{name:"Exhibition banner preview"}).getAttribute("src")).toBe("/banner.jpg");
    const description=screen.getByRole<HTMLTextAreaElement>("textbox",{name:"Description"});
    expect(description.minLength).toBe(3);
    expect(description.maxLength).toBe(1000);
    expect(container.querySelectorAll('.exhibition-editor-dates button[aria-haspopup="dialog"]')).toHaveLength(4);
    const file=new File(["sample"],"replacement.png",{type:"image/png"});
    fireEvent.change(screen.getByLabelText(translations.en["exhibitions.banner"]),{target:{files:[file]}});
    await waitFor(()=>expect(screen.getByRole("img",{name:"Exhibition banner preview"}).getAttribute("src")).toBe("blob:replacement"));
    expect(api.uploadBanner).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button",{name:"Cancel"}));
    await waitFor(()=>expect(revoke).toHaveBeenCalledWith("blob:replacement"));
    expect(container.querySelector(".exhibition-editor")).toBeNull();
  } finally {URL.createObjectURL=oldCreate;URL.revokeObjectURL=oldRevoke;}
});
it("groups admin actions in a trailing options menu with keyboard and outside dismissal",async()=>{
  state.role="admin";
  view();
  const trigger=await screen.findByRole("button",{name:"Exhibition options"});
  const links=Array.from(trigger.closest(".exhibition-toolbar")!.querySelectorAll(':scope > a, :scope > button')).map(node=>node.textContent);
  expect(links).toEqual(["Exhibitions","Leaderboard","Virtual tour","Review submissions"]);
  expect(screen.queryByRole("button",{name:"Edit exhibition"})).toBeNull();
  expect(screen.queryByRole("menu")).toBeNull();
  expect(trigger.closest(".exhibition-toolbar-options")?.parentElement?.lastElementChild).toBe(trigger.closest(".exhibition-toolbar-options"));
  fireEvent.click(trigger);
  const edit=screen.getByRole("menuitem",{name:"Edit exhibition"});
  expect(document.activeElement).toBe(edit);
  fireEvent.keyDown(edit,{key:"ArrowDown"});
  expect(document.activeElement).toBe(screen.getByRole("menuitem",{name:"Delete exhibition"}));
  fireEvent.keyDown(document.activeElement!,{key:"Escape"});
  expect(screen.queryByRole("menu")).toBeNull();
  expect(document.activeElement).toBe(trigger);
  fireEvent.click(trigger);
  fireEvent.pointerDown(document.body);
  expect(screen.queryByRole("menu")).toBeNull();
});
it.each(["user", "supervisor"])("does not offer exhibition deletion to %s", async role => {
  state.role = role;
  view();
  await screen.findByRole("heading", { level: 1, name: "Student exhibition" });
  expect(screen.queryByRole("menuitem", { name: "Delete exhibition" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Exhibition options" })).toBeNull();
  if (role === "supervisor") {
    expect(screen.getByRole("link", { name: "Review submissions" })).toBeTruthy();
  }
});
it.each(["admin", "system_administrator"])("requires %s confirmation before deleting an exhibition", async role => {
  state.role = role;
  vi.mocked(api.deleteExhibition).mockResolvedValue(undefined);
  view();
  fireEvent.click(await screen.findByRole("button", { name: "Exhibition options" }));
  const deleteAction = screen.getByRole("menuitem", { name: "Delete exhibition" });
  fireEvent.blur(document.activeElement!, { relatedTarget: null });
  expect(screen.getByRole("menuitem", { name: "Delete exhibition" })).toBe(deleteAction);
  fireEvent.click(deleteAction);
  const dialog = screen.getByRole("dialog", { name: "Delete exhibition" });
  expect(api.deleteExhibition).not.toHaveBeenCalled();
  expect(within(dialog).getByText(/all artwork files uploaded only for it, including approved works/)).toBeTruthy();
  expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "Cancel" }));
  fireEvent.click(within(dialog).getByRole("button", { name: "Delete exhibition" }));
  await waitFor(() => expect(api.deleteExhibition).toHaveBeenCalledWith("event"));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});
it("keeps a failed exhibition deletion open with retry and cancel", async () => {
  state.role = "admin";
  vi.mocked(api.deleteExhibition).mockRejectedValue(new ApiError(503, "Banner cleanup failed"));
  view();
  const trigger = await screen.findByRole("button", { name: "Exhibition options" });
  trigger.focus();
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole("menuitem",{name:"Delete exhibition"}));
  const dialog = screen.getByRole("dialog");
  fireEvent.click(within(dialog).getByRole("button", { name: "Delete exhibition" }));
  expect((await within(dialog).findByRole("alert")).textContent).toBe("InkFig could not complete the request. Please try again shortly.");
  expect((within(dialog).getByRole("button", { name: "Delete exhibition" }) as HTMLButtonElement).disabled).toBe(false);
  fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(trigger);
});
it.each([false, true])("shares the review row layout and shows artist navigation only in review (manage=%s)", async manage => {
  state.role = manage ? "admin" : "user";
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [{ submission_id: "submission", work_id: "work", user_id: "student", artist_name: "Student", artist_avatar_url: "/avatar.png", title: "Painting", image_url: "/art.jpg", status: "pending", rejection_reason: null, created_at: "2026-10-18T12:00:00Z" }], next_cursor: null });
  const { container } = manage ? view("/en/exhibition/event/review") : personalView();
  const artwork = await screen.findByRole("button", { name: `${translations.en["works.viewDetails"]}: Painting` });
  const row = container.querySelector<HTMLElement>(".exhibition-submission-record")!;
  expect(row.querySelector(".exhibition-record-thumbnail .record-thumbnail-original")).toBeTruthy();
  if (manage) {
    expect(within(row).getByRole("link", {name:"Student"}).getAttribute("href")).toBe("/en/profile/student");
    expect(row.querySelector(".submission-profile-preview img")?.getAttribute("src")).toBe("/avatar.png");
  } else {
    expect(within(row).queryByRole("link", {name:"Student"})).toBeNull();
    expect(row.querySelector(".submission-row-timestamp time")?.getAttribute("datetime")).toBe("2026-10-18T12:00:00Z");
  }
  fireEvent.click(artwork);
  await waitFor(() => expect(api.getSubmissionArtwork).toHaveBeenCalledWith("event", "submission", manage ? "manage" : "mine", expect.any(AbortSignal)));
  const dialog = await screen.findByRole("dialog", { name: "Painting" });
  expect(within(dialog).queryByRole("searchbox")).toBeNull();
  expect(dialog.querySelector(".artwork-modal-like, .artwork-modal-save")).toBeNull();
});
it("keeps Supervisor review access and hides exhibition editing", async () => {
  state.role = "supervisor";
  view();
  expect(await screen.findByRole("link", {name: "Review submissions"})).toBeTruthy();
  expect(screen.queryByRole("button", {name: "Edit exhibition"})).toBeNull();
  expect(screen.queryByRole("button", {name: "Exhibition options"})).toBeNull();
});
it("hides exhibition creation from Supervisors", async () => {
  state.role = "supervisor";
  view("/en/exhibition");
  await screen.findByRole("heading", {name: "Exhibitions"});
  expect(screen.queryByRole("link", {name: "Create exhibition"})).toBeNull();
});
it("hides manager controls from students", async () => {
  view();
  await screen.findByRole("heading", { level: 1, name: "Student exhibition" });
  expect(screen.queryByRole("button", { name: "Exhibition options" })).toBeNull();
  expect(screen.queryByRole("menuitem", { name: "Edit exhibition" })).toBeNull();
  expect(
    screen.queryByRole("link", { name: "Review submissions" }),
  ).toBeNull();
});
it("prevents participation when the window is closed", async () => {
  vi.spyOn(Date, "now").mockReturnValue(afterParticipation);
  vi.mocked(api.getExhibition).mockResolvedValue({
    ...exhibition,
    participation_open: false,
  });
  view();
  await screen.findByRole("heading", { level: 1, name: "Student exhibition" });
  await waitFor(() => expect(api.getEligibleExhibitions).toHaveBeenCalledWith(0, "event"));
  expect(screen.queryByRole("link", { name: "Participate" })).toBeNull();
  const toolbar = screen.getByRole("navigation", { name: "Exhibition actions" });
  expect(within(toolbar).getByRole("status").textContent).toBe("Participation closed");
  expect(within(toolbar).queryByRole("button", { name: "Participate" })).toBeNull();
});

it.each([true, false])("shows the right guest action when registration open is %s", async participation_open => {
  state.role = "guest";
  vi.mocked(api.getExhibition).mockResolvedValue({ ...exhibition, participation_open });
  view();
  const toolbar = await screen.findByRole("navigation", { name: "Exhibition actions" });
  if (participation_open) {
    const prompt = vi.fn();
    window.addEventListener("inkfig:guest-sign-in", prompt, {once:true});
    fireEvent.click(within(toolbar).getByRole("button", { name: "Participate" }));
    expect(prompt).toHaveBeenCalledWith(expect.objectContaining({ detail:"participate" }));
  } else {
    expect(within(toolbar).getByRole("status").textContent).toBe("Participation closed");
    expect(within(toolbar).queryByRole("button", { name: "Participate" })).toBeNull();
  }
});
it("offers irreversible deletion only for a flagged exhibition rejection and resets on cancel", async () => {
  state.role = "supervisor";
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  const item = {
    submission_id: "flag", work_id: "work", user_id: "student", artist_name: "Student",
    title: "Painting", image_url: "/art.jpg", status: "pending", rejection_reason: null,
    possible_explicit_content: true, exhibition_upload: true, created_at: "2026-10-18T12:00:00Z",
  };
  vi.mocked(api.getSubmissions).mockImplementation(async (_id, scope) => ({
    items: scope === "manage" ? [item] : [], next_cursor: null,
  }));
  vi.mocked(api.reviewSubmission).mockResolvedValue(undefined);
  view("/en/exhibition/event/review");
  const reopen = async () => fireEvent.click(await screen.findByRole("button", {name: "Reject"}));
  const box = () => screen.getByRole("checkbox", {name: "Permanently delete the artwork files"}) as HTMLInputElement;
  await reopen();
  expect(box().checked).toBe(false);
  fireEvent.click(box());
  fireEvent.click(screen.getByRole("radio", {name:"No"}));
  expect((screen.getByRole("button", {name: "Reject and delete files"}) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(screen.getByRole("button", {name: "Cancel"}));
  await reopen();
  expect(box().checked).toBe(false);
  fireEvent.click(box());
  fireEvent.change(screen.getByRole("textbox", {name: "Reason (required)"}), {target: {value: "Content policy"}});
  expect(screen.getByRole<HTMLInputElement>("radio", {name:"No"}).checked).toBe(false);
  expect(screen.getByRole<HTMLButtonElement>("button", {name:"Reject and delete files"}).disabled).toBe(true);
  fireEvent.click(screen.getByRole("radio", {name:"Yes"}));
  expect(screen.getByText("The artist must upload a new file to resubmit.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", {name: "Reject and delete files"}));
  await waitFor(() => expect(api.reviewSubmission).toHaveBeenCalledWith("event", "flag", "rejected", "Content policy", {allow_resubmission: true, delete_media: true}));
});

it("requires a reason in the supervisor rejection dialog and sends the decision", async () => {
  state.role = "supervisor";
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  const entry = {
    submission_id: "submission",
    work_id: "work",
    user_id: "student",
    artist_name: "Student",
    title: "Painting",
    image_url: "/art.jpg",
    status: "pending",
    rejection_reason: null,
    created_at: "2026-10-18T12:00:00Z",
  };
  vi.mocked(api.getSubmissions).mockImplementation(async (_id, scope) => ({
    items: scope === "manage" ? [entry] : [],
    next_cursor: null,
  }));
  vi.mocked(api.reviewSubmission).mockResolvedValue(undefined);
  view();
  fireEvent.click(
    await screen.findByRole("link", { name: "Review submissions" }),
  );
  fireEvent.click(await screen.findByRole("button", { name: "Reject" }));
  expect(
    (screen.getByRole("button", { name: "Reject submission" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  expect(screen.queryByRole("checkbox", { name: "Permanently delete the artwork files" })).toBeNull();
  fireEvent.change(screen.getByRole("textbox", { name: "Reason (required)" }), {
    target: { value: "Please follow the exhibition theme." },
  });
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Reject submission" }).disabled).toBe(true);
  fireEvent.click(screen.getByRole("radio", { name: "No" }));
  expect(screen.getByText("The artist cannot resubmit this entry.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Reject submission" }));
  await waitFor(() =>
    expect(api.reviewSubmission).toHaveBeenCalledWith(
      "event",
      "submission",
      "rejected",
      "Please follow the exhibition theme.",
      { allow_resubmission: false, delete_media: false },
    ),
  );
});
it("shows the combined pending count only on its matching exhibition card", async () => {
  state.role = "admin";
  state.pending = 3;
  state.withdrawals = 2;
  vi.mocked(api.listExhibitions).mockImplementation(async (_cursor, period) => ({
    items: period === "current"
      ? [exhibition, { ...exhibition, exhibition_id: "no-requests", name: "Other exhibition" }]
      : [],
    next_cursor: null,
  }));
  const { container } = view("/en/exhibition");
  const badge = await screen.findByRole("img", { name: "Pending requests: 5" });
  expect(badge.textContent).toBe("5");
  expect(badge.closest("a")?.getAttribute("href")).toBe("/en/exhibition/event");
  expect(container.querySelector('a[href="/en/exhibition/no-requests"] .exhibition-card-pending-count')).toBeNull();
});

it("shows deletion history privately and opens an archived record even after the work is resubmitted", async () => {
  const common = { work_id: "work", user_id: "me", artist_name: "Me", title: "Painting", image_url: "/art.jpg", rejection_reason: null, created_at: "2026-10-18T12:00:00Z" };
  vi.mocked(api.getSubmissions).mockResolvedValue({ items: [
    { ...common, submission_id: "archived", status: "deleted", withdrawal_reason: "Archived request reason" },
    { ...common, submission_id: "new", status: "approved", withdrawal_status: "pending", withdrawal_reason: "Pending request reason" },
    { ...common, submission_id: "declined", status: "approved", withdrawal_status: "rejected", withdrawal_review_reason: "Private decision reason", withdrawal_reason: "Private request reason" },
  ], next_cursor: null });

  const { container } = personalView();
  await screen.findByText("Removed from exhibition");
  const [deleted, pending, declined] = container.querySelectorAll<HTMLElement>(".exhibition-submission-record");
  expect(within(deleted).getByText("Archived request reason")).toBeTruthy();
  expect(within(pending).getByText("Removal requested")).toBeTruthy();
  expect(within(pending).getByText("Pending request reason")).toBeTruthy();
  expect(within(declined).getByText("Approved")).toBeTruthy();
  expect(within(declined).getByText("Private decision reason")).toBeTruthy();

  fireEvent.click(declined);
  const dialog = await screen.findByRole("dialog", { name: "Painting" });
  expect(within(dialog).getByText("Private decision reason")).toBeTruthy();
  fireEvent.click(within(dialog).getByRole("button", { name: "Close artwork details" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

  fireEvent.click(deleted);
  const archived = await screen.findByRole("dialog", { name: "Painting" });
  expect(within(archived).getByText("Removed on")).toBeTruthy();
  expect(getWork).toHaveBeenLastCalledWith("work", expect.any(AbortSignal));
});

it("edits only an owned pending upload using its private preview and current attempt",async()=>{
  const item={...record,exhibition_upload:true};
  const others=[{status:"approved"},{status:"rejected"},{status:"approved",withdrawal_status:"pending" as const},
    {suspended:true},{user_id:"someone-else"},{exhibition_upload:false},{artwork_available:false}];
  vi.mocked(api.getSubmissions).mockResolvedValue({items:[item,...others.map((changes,index)=>({
    ...item,...changes,submission_id:"other"+index,work_id:"work"+index,title:"Other "+index
  }))],next_cursor:null});
  personalView();
  const menu=await screen.findByRole("button",{name:/Artwork actions/});
  fireEvent.click(menu);
  fireEvent.click(screen.getByRole("button",{name:"Edit post"}));
  const dialog=within(await screen.findByRole("dialog",{name:"Edit post"}));
  expect(api.getSubmissionArtwork).toHaveBeenCalledWith("event","entry","mine");
  fireEvent.change(dialog.getByDisplayValue("Painting"),{target:{value:"New title"}});
  fireEvent.click(dialog.getByRole("button",{name:"Save changes"}));
  await screen.findByText("New title");
  expect(updateWork).toHaveBeenCalledWith("work",expect.objectContaining({pendingSubmissionId:"entry",title:"New title"}));
  expect(api.getSubmissions).toHaveBeenCalledTimes(1);
});

it("closes a stale editor in submission details when a reviewer approves before save",async()=>{
  const item={...record,exhibition_upload:true};
  vi.mocked(api.getSubmissions).mockResolvedValueOnce({items:[item],next_cursor:null})
    .mockResolvedValue({items:[{...item,status:"approved"}],next_cursor:null});
  vi.mocked(updateWork).mockRejectedValueOnce(new ApiError(409,"This submission has already been reviewed."));
  personalView();
  fireEvent.click(await screen.findByText("Painting"));
  const preview=within(await screen.findByRole("dialog"));
  fireEvent.click(await preview.findByRole("button",{name:/Artwork actions/}));
  fireEvent.click(await screen.findByRole("button",{name:"Edit post"}));
  const dialog=within(await screen.findByRole("dialog",{name:"Edit post"}));
  fireEvent.change(dialog.getByDisplayValue("Painting"),{target:{value:"Late edit"}});
  fireEvent.click(dialog.getByRole("button",{name:"Save changes"}));
  await screen.findByText("Approved",{selector:".exhibition-status"});
  expect(screen.queryByRole("button",{name:/Artwork actions/})).toBeNull();
  expect(screen.queryByText("Late edit")).toBeNull();
  expect(api.getSubmissionArtwork).toHaveBeenCalledTimes(1);
});

it("keeps history accessible to teachers but hides participation and skips eligibility", async () => {
  state.email = "faculty@hebron.edu";
  view();
  await screen.findByText(translations.en["exhibitions.studentsOnly"]);
  expect(screen.getByRole("link", { name: "My submissions" })).toBeTruthy();
  expect(screen.queryByRole("link", { name: "Participate" })).toBeNull();
  expect(api.getEligibleExhibitions).not.toHaveBeenCalled();
});
