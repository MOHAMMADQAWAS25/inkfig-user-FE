import { ActionSuccessFeedback } from "../src/features/layout/ActionSuccessFeedback";
import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { translations } from "../src/i18n/resources";
import { ExhibitionsPage } from "../src/features/exhibitions/ExhibitionsPage";
import { getWork, setWorkLike, setWorkSave, type FeedWork } from "../src/features/works/worksApi";
import { ApiError } from "../src/api/httpClient";
import { changeExhibitionRating, getExhibitionRating } from "../src/features/exhibitions/exhibitionRatingsApi";
import { ExhibitionArtworkPopup } from "../src/features/exhibitions/ExhibitionArtworkPopup";
import { removeExhibitionWork } from "../src/features/exhibitions/exhibitionApi";
vi.mock("../src/features/exhibitions/exhibitionRatingsApi",()=>({changeExhibitionRating:vi.fn(),getExhibitionRating:vi.fn()}));

const auth=vi.hoisted(()=>({permissions:["works.like","works.save","reports.create"] as string[]}));
vi.mock("../src/features/auth/AuthContext",()=>({useAuth:()=>({session:{userId:"viewer",role:"user",permissions:auth.permissions}})}));
vi.mock("../src/features/navigation/AppSidebar",()=>({AppSidebar:()=>null}));
vi.mock("../src/features/exhibitions/useExhibitionCounts",()=>({useExhibitionCounts:()=>undefined}));
vi.mock("../src/features/works/worksApi",()=>({getWork:vi.fn(),setWorkLike:vi.fn(),setWorkSave:vi.fn()}));
vi.mock("../src/features/exhibitions/exhibitionApi",()=>({
  removeExhibitionWork:vi.fn(),
  getExhibition:vi.fn().mockResolvedValue({exhibition_id:"event",name:"Student show",creator_user_id:"organizer",description:"Exhibition",event_at:"2020-01-01T00:00:00Z",event_ends_at:"2040-01-01T00:00:00Z",participation_opens_at:"2019-01-01T00:00:00Z",participation_closes_at:"2019-12-01T00:00:00Z",participation_open:false,created_at:"2019-01-01T00:00:00Z",banner_url:null}),
  getSubmissions:vi.fn().mockResolvedValue({items:[{submission_id:"entry",work_id:"art",user_id:"artist",artist_name:"Artist",title:"Painting",description:"Card description",image_url:"/art.png",status:"approved",rejection_reason:null,created_at:"2026-10-01T00:00:00Z",rating:{average:4.5,leaderboard_score:26.5/7,vote_count:2,my_rating:null,can_rate:true}}],next_cursor:20}),
  getEligibleExhibitions:vi.fn().mockResolvedValue({items:[],next_cursor:null}),listExhibitions:vi.fn(),saveExhibition:vi.fn(),uploadBanner:vi.fn(),
}));
const work:FeedWork={work_id:"art",owner_user_id:"artist",artist_name:"Artist",title:"Full painting",description:"Full fetched description",type_id:"art",type_name_en:"Digital Art",type_name_ar:"فن رقمي",image_url:"/full.png",mime_type:"image/png",links:[],created_at:"2026-10-01T00:00:00Z",like_count:0,liked_by_me:false,saved_by_me:false,exhibitions:[{exhibition_id:"event",name:"Student show",year:2026,rating:{average:4.5,leaderboard_score:26.5/7,vote_count:2}}]};
const clients:QueryClient[]=[];
function mountLeaderboardPopup(votingOpen=true) {
  const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}});clients.push(client);
  render(<QueryClientProvider client={client}><MemoryRouter><I18nProvider>
    <ExhibitionArtworkPopup workId="art" exhibitionId="event" votingOpen={votingOpen} onClose={()=>undefined}/>
  </I18nProvider></MemoryRouter></QueryClientProvider>);
  return client;
}

it("loads viewer eligibility in leaderboard popup, changes a vote and refreshes rankings",async()=>{
  vi.mocked(getExhibitionRating).mockResolvedValue({average:4,leaderboard_score:25.5/7,vote_count:2,my_rating:3,can_rate:true});
  vi.mocked(changeExhibitionRating).mockResolvedValue({average:4.5,leaderboard_score:26.5/7,vote_count:2,my_rating:5,can_rate:true});
  const client=mountLeaderboardPopup();const invalidate=vi.spyOn(client,"invalidateQueries");
  const stars=await screen.findByRole<HTMLInputElement>("radio",{name:"3 out of 5 stars"});
  expect(stars.checked).toBe(true);
  expect(getExhibitionRating).toHaveBeenCalledWith("event","art",expect.any(AbortSignal));
  fireEvent.click(screen.getByRole("radio",{name:"5 out of 5 stars"}));
  fireEvent.click(screen.getByRole("button",{name:"Change rating"}));
  await waitFor(()=>expect(changeExhibitionRating).toHaveBeenCalledWith("event","art",5,expect.any(AbortSignal)));
  await waitFor(()=>expect(invalidate).toHaveBeenCalledWith({queryKey:["exhibition-leaderboard","event"]}));
  expect(client.getQueryData(["exhibition-artwork-rating","viewer","event","art"])).toMatchObject({my_rating:5});
});

it("does not enable leaderboard voting after a failed eligibility read",async()=>{
  vi.mocked(getExhibitionRating).mockRejectedValue(new Error("offline"));
  mountLeaderboardPopup();
  await screen.findByRole("alert");
  expect(screen.queryByRole("radio")).toBeNull();
  expect(changeExhibitionRating).not.toHaveBeenCalled();
});
function Probe(){const location=useLocation(),navigate=useNavigate();return <><output data-testid="route">{location.pathname}</output><button data-testid="browser-back" onClick={()=>navigate(-1)}>Browser Back</button></>;}
function mount(language="en"){
  const client=new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}});clients.push(client);
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[`/${language}/exhibition`,`/${language}/exhibition/event`]}><Routes><Route path="/:language/exhibition/:exhibitionId" element={<I18nProvider><ActionSuccessFeedback/><ExhibitionsPage/><Probe/></I18nProvider>}/><Route path="/:language/exhibition" element={<Probe/>}/><Route path="/:language/profile/:userId" element={<Probe/>}/></Routes></MemoryRouter></QueryClientProvider>);
}
beforeEach(()=>{
  vi.clearAllMocks();auth.permissions=["works.like","works.save","reports.create"];
  vi.mocked(getWork).mockResolvedValue(work);vi.mocked(setWorkLike).mockResolvedValue(undefined);vi.mocked(setWorkSave).mockResolvedValue(undefined);
  vi.stubGlobal("matchMedia",vi.fn((query:string)=>({matches:query.includes("prefers-reduced-motion"),addEventListener:vi.fn(),removeEventListener:vi.fn()})));
  vi.spyOn(window,"scrollTo").mockImplementation(()=>undefined);
  Object.defineProperty(HTMLDialogElement.prototype,"showModal",{configurable:true,value:vi.fn(function(this:HTMLDialogElement){this.setAttribute("open","");})});
  Object.defineProperty(HTMLDialogElement.prototype,"close",{configurable:true,value:vi.fn(function(this:HTMLDialogElement){this.removeAttribute("open");})});
});
afterEach(()=>{cleanup();clients.forEach(client=>client.clear());clients.length=0;vi.restoreAllMocks();vi.unstubAllGlobals();});

it("removes only the selected exhibition entry from the gallery popup after confirmation", async () => {
  auth.permissions.push("exhibitions.remove_work");
  vi.mocked(removeExhibitionWork).mockResolvedValue(undefined);
  mount();
  fireEvent.click(await screen.findByRole("button",{name:"View artwork details: Painting"}));
  const popup=await screen.findByRole("dialog",{name:"Full painting"});
  fireEvent.click(within(popup).getByRole("button",{name:/Artwork actions/}));
  fireEvent.click(within(popup).getByRole("button",{name:"Remove from exhibition"}));
  const confirm=await screen.findByRole("dialog",{name:"Remove from exhibition"});
  const submit=within(confirm).getByRole<HTMLButtonElement>("button",{name:"Remove from exhibition"});
  expect(submit.disabled).toBe(true);
  fireEvent.change(within(confirm).getByRole("textbox"),{target:{value:"  Exhibition rules  "}});
  fireEvent.click(submit);
  await waitFor(()=>expect(removeExhibitionWork).toHaveBeenCalledWith("event","art","Exhibition rules"));
  await waitFor(()=>expect(screen.queryByRole("dialog")).toBeNull());
});

it("does not offer removal for a work only approved in another exhibition", async () => {
  auth.permissions.push("exhibitions.remove_work");
  vi.mocked(getWork).mockResolvedValue({...work, exhibitions:[{exhibition_id:"other",name:"Other",year:2026}]});
  mountLeaderboardPopup(false);
  const popup=await screen.findByRole("dialog",{name:"Full painting"});
  expect(within(popup).queryByRole("button",{name:/Artwork actions/})).toBeNull();
});

it("opens fetched details in one native popup without changing URL and preserves gallery voting/pages",async()=>{
  mount();const open=await screen.findByRole("button",{name:"View artwork details: Painting"});open.focus();
  fireEvent.click(open);
  const dialog=await screen.findByRole("dialog",{name:"Full painting"});
  expect(screen.getAllByRole("dialog")).toHaveLength(1);
  expect(dialog.parentElement).toBe(document.body);
  expect(within(dialog).queryByRole("button",{name:/Artwork actions/})).toBeNull();
  expect(dialog.classList.contains("exhibition-expanded-card-popup")).toBe(true);
  expect(screen.getByTestId("route").textContent).toBe("/en/exhibition/event");
  expect(within(dialog).getByText("Full fetched description")).toBeTruthy();
  const summary = within(dialog).getByText("2 votes").closest(".exhibition-rating-summary");
  expect(Array.from(summary?.children ?? [], item => item.textContent)).toEqual(["2 votes", "|", "3.79 / 5"]);
  expect(within(dialog).getAllByRole("radio")).toHaveLength(5);
  expect(dialog.querySelector(".artwork-modal-content .artwork-modal-details-footer .exhibition-rating-controls")).toBeTruthy();
  const media=dialog.querySelector(".artwork-modal-media")!;
  expect(media.querySelector("button,.exhibition-rating-controls,.exhibition-expanded-share")).toBeNull();
  expect(dialog.querySelector(".artwork-modal-content .exhibition-expanded-share")).toBeTruthy();
  expect(within(dialog).queryByText(translations.en["ratings.galleryOnly"])).toBeNull();
  expect(document.body.style.position).toBe("fixed");
  const image=within(dialog).getByRole("img",{name:"Full painting"});
  expect(image.getAttribute("draggable")).toBe("false");
  const menu=new MouseEvent("contextmenu",{bubbles:true,cancelable:true});fireEvent(image,menu);expect(menu.defaultPrevented).toBe(true);
  fireEvent.click(within(dialog).getByRole("button",{name:"Close artwork details"}));
  await waitFor(()=>expect(screen.queryByRole("dialog")).toBeNull());
  expect(document.activeElement).toBe(open);expect(document.body.style.position).not.toBe("fixed");
  expect(screen.getAllByRole("radio")).toHaveLength(5);
  expect(screen.getByRole("button",{name:"Load more"})).toBeTruthy();
});

it("keeps a clean exhibition preview even for the artwork owner", async () => {
  auth.permissions.push("works.upload", "exhibitions.participate");
  vi.mocked(getWork).mockResolvedValue({...work, owner_user_id: "viewer"});
  mount();
  fireEvent.click(await screen.findByRole("button", {name: "View artwork details: Painting"}));
  const dialog = await screen.findByRole("dialog", {name: "Full painting"});
  expect(within(dialog).getByText("Digital Art")).toBeTruthy();
  expect(within(dialog).getAllByRole("radio")).toHaveLength(5);
  expect(dialog.querySelector(".opened-artwork-owner-menu, .opened-artwork-owner-actions, .work-exhibition-tag, .opened-artwork-related")).toBeNull();
});

it.each(["2026-11-22","2050-01-01"])("browser Back closes current/past exhibition artwork before leaving the gallery (%s)",async day=>{
  vi.spyOn(Date,"now").mockReturnValue(Date.parse(day));
  mount();fireEvent.click(await screen.findByRole("button",{name:"View artwork details: Painting"}));
  await screen.findByRole("dialog",{name:"Full painting"});
  fireEvent.click(screen.getByTestId("browser-back"));
  await waitFor(()=>expect(screen.queryByRole("dialog")).toBeNull());
  expect(screen.getByTestId("route").textContent).toBe("/en/exhibition/event");
  expect(getWork).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button",{name:"View artwork details: Painting"})).toBeTruthy();
  fireEvent.click(screen.getByTestId("browser-back"));
  await waitFor(()=>expect(screen.getByTestId("route").textContent).toBe("/en/exhibition"));
});

it("save remains an accessible icon-only toggle and profile navigation replaces the popup entry",async()=>{
  mount();fireEvent.click(await screen.findByRole("button",{name:"View artwork details: Painting"}));
  const dialog=await screen.findByRole("dialog",{name:"Full painting"});
  const save=within(dialog).getByRole("button",{name:"Save",exact:true});
  expect(save.textContent).toBe("");expect(save.getAttribute("aria-pressed")).toBe("false");
  vi.mocked(getWork).mockResolvedValue({...work,saved_by_me:true});fireEvent.click(save);
  const unsave=await within(dialog).findByRole("button",{name:"Unsave",exact:true});
  expect(unsave.textContent).toBe("");expect(unsave.getAttribute("aria-pressed")).toBe("true");
  expect(setWorkSave).toHaveBeenCalledWith("art",true);
  fireEvent.click(within(dialog).getByRole("link",{name:/Artist/}));
  await waitFor(()=>expect(screen.getByTestId("route").textContent).toBe("/en/profile/artist"));
  fireEvent.click(screen.getByTestId("browser-back"));
  await waitFor(()=>expect(screen.getByTestId("route").textContent).toBe("/en/exhibition/event"));
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("Escape closes during loading, cancels the old request and never displays its late result",async()=>{
  let finish!:(value:FeedWork)=>void;
  vi.mocked(getWork).mockReturnValueOnce(new Promise(resolve=>{finish=resolve;}));
  mount();fireEvent.click(await screen.findByRole("button",{name:"View artwork details: Painting"}));
  const dialog=await screen.findByRole("dialog");
  expect(within(dialog).getByRole("status")).toBeTruthy();
  const signal=vi.mocked(getWork).mock.calls[0][1];
  fireEvent(dialog,new Event("cancel",{cancelable:true}));
  await waitFor(()=>expect(screen.queryByRole("dialog")).toBeNull());
  expect(signal?.aborted).toBe(true);
  await act(async()=>finish(work));expect(screen.queryByRole("dialog")).toBeNull();
});

it("keeps failures in the popup and supports retry and outside dismissal",async()=>{
  vi.mocked(getWork).mockRejectedValueOnce(new ApiError(503,"Unavailable")).mockResolvedValue(work);
  mount();fireEvent.click(await screen.findByRole("button",{name:"View artwork details: Painting"}));
  let dialog=await screen.findByRole("dialog");await within(dialog).findByRole("alert");
  expect(screen.getByTestId("route").textContent).toBe("/en/exhibition/event");
  fireEvent.click(within(dialog).getByRole("button",{name:"Retry"}));
  dialog=await screen.findByRole("dialog",{name:"Full painting"});
  fireEvent.mouseDown(dialog.querySelector(".artwork-modal-backdrop")!);
  await waitFor(()=>expect(screen.queryByRole("dialog")).toBeNull());
});

it("updates permission-gated like/save actions without reloading the artwork",async()=>{
  vi.mocked(getWork).mockResolvedValue(work);
  mount();fireEvent.click(await screen.findByRole("button",{name:"View artwork details: Painting"}));
  const dialog=await screen.findByRole("dialog",{name:"Full painting"});
  fireEvent.click(within(dialog).getByRole("button",{name:"0 likes"}));
  await within(dialog).findByRole("button",{name:"1 like"});
  expect(setWorkLike).toHaveBeenCalledWith("art",true);
  fireEvent.click(within(dialog).getByRole("button",{name:"Save"}));
  await waitFor(()=>expect(setWorkSave).toHaveBeenCalledWith("art",true));
  expect(within(dialog).getByRole("button",{name:"Unsave"}).getAttribute("aria-pressed")).toBe("true");
  expect(getWork).toHaveBeenCalledTimes(1);
});

it("opens the popup from non-interactive card content but not from rating stars",async()=>{
  mount();fireEvent.click(await screen.findByRole("radio",{name:"4 out of 5 stars"}));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByText("Card description")).toBeNull();
  const card=screen.getByRole("button",{name:"Painting"}).closest("article")!;
  expect(card.querySelector("time")).toBeNull();
  expect(card.querySelector(".exhibition-artwork-open")).toBeNull();
  fireEvent.click(card);
  expect(await screen.findByRole("dialog",{name:"Full painting"})).toBeTruthy();
});

it("submits a rating below the popup image and synchronizes the gallery without navigation",async()=>{
  vi.mocked(changeExhibitionRating).mockResolvedValue({average:4.7,leaderboard_score:31.5/8,vote_count:3,my_rating:5,can_rate:true});
  mount();fireEvent.click(await screen.findByRole("button",{name:"View artwork details: Painting"}));
  const dialog=await screen.findByRole("dialog",{name:"Full painting"});
  const footer=dialog.querySelector<HTMLElement>(".artwork-modal-details-footer")!;
  fireEvent.click(within(footer).getByRole("radio",{name:"5 out of 5 stars"}));
  fireEvent.click(within(footer).getByRole("button",{name:"Submit rating"}));
  expect((await screen.findByText("Your rating was saved.")).closest('[role="status"]')?.getAttribute("data-kind")).toBe("success");
  expect(within(footer).queryByText("Your rating: 5 / 5")).toBeNull();
  expect(within(footer).getByRole<HTMLInputElement>("radio",{name:"5 out of 5 stars"}).checked).toBe(true);
  expect(changeExhibitionRating).toHaveBeenCalledWith("event","art",5,expect.any(AbortSignal));
  expect(screen.getByTestId("route").textContent).toBe("/en/exhibition/event");
  fireEvent.click(within(dialog).getByRole("button",{name:"Close artwork details"}));
  await waitFor(()=>expect(screen.queryByRole("dialog")).toBeNull());
  expect(screen.queryByText("Your rating: 5 / 5")).toBeNull();
  expect(screen.getByRole<HTMLInputElement>("radio",{name:"5 out of 5 stars"}).checked).toBe(true);
});

it("supports Arabic popup content and Escape dismissal",async()=>{
  auth.permissions=[];mount("ar");
  fireEvent.click(await screen.findByRole("button",{name:`${translations.ar["works.viewDetails"]}: Painting`}));
  const dialog=await screen.findByRole("dialog",{name:"Full painting"});
  expect(within(dialog).getByText("فن رقمي")).toBeTruthy();
  expect(within(dialog).queryByRole("button",{name:translations.ar["home.saveWork"]})).toBeNull();
  expect(within(dialog).getByRole<HTMLButtonElement>("button",{name:/0/}).disabled).toBe(true);
  fireEvent(dialog,new Event("cancel",{cancelable:true}));
  await waitFor(()=>expect(screen.queryByRole("dialog")).toBeNull());
});

it("zooms from the clicked card and reverses the animation on close",async()=>{
  vi.mocked(window.matchMedia).mockImplementation(()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}) as unknown as MediaQueryList);
  vi.spyOn(HTMLElement.prototype,"getBoundingClientRect").mockImplementation(function(this:HTMLElement){
    return new DOMRect(this.classList.contains("exhibition-artwork-card")?40:100,80,this.classList.contains("exhibition-artwork-card")?300:900,500);
  });
  const animate=vi.fn(()=>({cancel:vi.fn()}));
  Object.defineProperty(HTMLElement.prototype,"animate",{configurable:true,value:animate});
  try {
    mount();fireEvent.click(await screen.findByRole("button",{name:"View artwork details: Painting"}));
    const dialog=await screen.findByRole("dialog",{name:"Full painting"});
    await waitFor(()=>expect(animate).toHaveBeenCalled());
    expect(animate.mock.calls[0]).toBeDefined();
    fireEvent.click(within(dialog).getByRole("button",{name:"Close artwork details"}));
    expect(animate).toHaveBeenCalledTimes(2);
    await waitFor(()=>expect(screen.queryByRole("dialog")).toBeNull());
  } finally { delete (HTMLElement.prototype as {animate?:unknown}).animate; }
});

it("pans a pinched mobile exhibition image without dismissing the artwork", async () => {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("max-width") || query.includes("prefers-reduced-motion"),
    addEventListener: vi.fn(), removeEventListener: vi.fn(),
  }));
  mount();
  expect((await screen.findByRole("navigation", { name: "Exhibition actions" })).parentElement?.className).toBe("exhibition-toolbar-slot");
  fireEvent.click(await screen.findByRole("button", { name: "View artwork details: Painting" }));
  const outer = await screen.findByRole<HTMLDialogElement>("dialog", { name: "Full painting" });
  const original = within(outer).getByRole("img", { name: "Full painting" });
  fireEvent.load(original);
  fireEvent.click(within(outer).getByRole("button", { name: "View full-size image" }));
  const expanded = document.querySelector<HTMLDialogElement>(".artwork-original-dialog")!;
  const image = within(expanded).getByRole("img", { name: "Full painting" });
  const viewport = image.parentElement!;
  Object.defineProperties(image, { offsetWidth: { value: 300 }, offsetHeight: { value: 300 } });
  vi.spyOn(viewport, "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 300, height: 300 } as DOMRect);
  fireEvent.pointerDown(image, { pointerType: "touch", pointerId: 1, clientX: 100, clientY: 150 });
  fireEvent.pointerDown(image, { pointerType: "touch", pointerId: 2, clientX: 200, clientY: 150 });
  fireEvent.pointerMove(image, { pointerType: "touch", pointerId: 2, clientX: 300, clientY: 150 });
  expect(image.style.transform).toContain("scale(2)");
  fireEvent.pointerUp(image, { pointerType: "touch", pointerId: 2 });
  fireEvent.touchStart(image, { touches: [{ clientX: 100, clientY: 150 }] });
  fireEvent.pointerMove(image, { pointerType: "touch", pointerId: 1, clientX: 210, clientY: 150 });
  fireEvent.touchEnd(image, { touches: [], changedTouches: [{ clientX: 210, clientY: 150 }] });
  expect(image.style.transform).toContain("translate(150px,0px)");
  fireEvent.click(within(expanded).getByRole("button", { name: "Close full-size image" }));
  await waitFor(() => expect(document.querySelector(".artwork-original-dialog")).toBeNull());
  expect(outer.open).toBe(true);
});
