import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { ExhibitionLeaderboardPage } from "../src/features/exhibitions/ExhibitionLeaderboardPage";
import { requestJson } from "../src/api/httpClient";

vi.mock("../src/api/httpClient", () => ({ mainApiBaseUrl: "https://main.test", requestJson: vi.fn() }));
vi.mock("../src/features/navigation/AppSidebar", () => ({ AppSidebar: () => null }));
vi.mock("../src/features/auth/AuthContext", () => ({useAuth:()=>({session:null})}));
vi.mock("../src/features/exhibitions/useExhibitionCounts", () => ({useExhibitionCounts:()=>undefined}));
vi.mock("../src/features/works/worksApi", () => ({getWorkTypes:vi.fn().mockResolvedValue([{type_id:"digital",name_en:"Digital Art",name_ar:"فن رقمي"}])}));
vi.mock("../src/features/exhibitions/ExhibitionArtworkPopup", () => ({ ExhibitionArtworkPopup: (props: {workId: string; exhibitionId?: string; onClose: () => void}) => <div role="dialog">{props.workId}<span>{props.exhibitionId ? "voting enabled" : "read only"}</span><button onClick={props.onClose}>Close</button></div> }));
const entry = (id: string, rank: number) => ({ work_id: id, rank, title: `Art ${id}`, artist_name: "Artist", artist_avatar_url: "/avatar.png", image_url: "/image.png", type_name_en: "Digital Art", type_name_ar: "فن رقمي", average: 4.5, vote_count: 2 });
const page = { exhibition: {name: "Show"}, fetched_at: "2026-11-01T12:00:00Z", started: true, voting_open: true, total: 2, items: [{...entry("a", 1), leaderboard_score: 26.5 / 7}], next_cursor: 20 };
let client: QueryClient;
function mount(language="en") {
  client = new QueryClient({defaultOptions:{queries:{retry:false,gcTime:0}}});
  return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={[`/${language}/exhibition/show/leaderboard`]}><Routes><Route path="/:language/exhibition/:exhibitionId/leaderboard" element={<I18nProvider><ExhibitionLeaderboardPage/></I18nProvider>}/></Routes></MemoryRouter></QueryClientProvider>);
}
beforeEach(() => { vi.clearAllMocks(); vi.mocked(requestJson).mockResolvedValue({data:page,status:200}); });
afterEach(() => { cleanup(); client.clear(); });

it("appends server order, deduplicates moved rows, opens exhibition voting details and filters from page one", async () => {
  mount();
  const firstRow = await screen.findByRole("button", {name:"View artwork: Art a", description:"Ranking score 3.79"});
  expect(firstRow.querySelector(".exhibition-leaderboard-ranking-score strong")?.textContent).toBe("3.79");
  fireEvent.click(firstRow);
  expect(screen.getByRole("dialog").textContent).toContain("voting enabled");
  fireEvent.click(screen.getByText("Close"));
  const panel=screen.getByRole("region",{name:"Leaderboard"});
  expect(panel.contains(screen.getByText("Load more"))).toBe(true);
  expect(panel.getAttribute("tabindex")).toBe("0");
  panel.scrollTop=180;
  vi.mocked(requestJson).mockResolvedValueOnce({data:{...page,items:[entry("a",1),entry("b",2)],next_cursor:null},status:200});
  fireEvent.click(screen.getByText("Load more"));
  const nextRow = await screen.findByRole("button", {name:"View artwork: Art b"});
  expect(nextRow.querySelector(".exhibition-leaderboard-ranking-score")).toBeNull();
  expect(screen.getAllByRole("listitem")).toHaveLength(2);
  expect(panel.scrollTop).toBe(180);
  expect(vi.mocked(requestJson).mock.calls.at(-1)?.[2]).toContain("cursor=20");
  expect(screen.getByText("Rating")).toBeTruthy();
  expect(screen.getByText("3.79 / 5")).toBeTruthy();
  expect(screen.queryByText("4.50 / 5")).toBeNull();
  expect(nextRow.querySelector(".exhibition-leaderboard-score")?.textContent).toBe("—");
  expect(screen.queryByRole("button",{name:"Refresh"})).toBeNull();
  fireEvent.click(screen.getByRole("combobox"));
  fireEvent.click(screen.getByRole("option",{name:"Digital Art"}));
  expect(panel.scrollTop).toBe(0);
  await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(1));
  expect(vi.mocked(requestJson).mock.calls.at(-1)?.[2]).toContain("cursor=0");
  expect(vi.mocked(requestJson).mock.calls.at(-1)?.[2]).toContain("type_id=digital");
  const stars=document.querySelectorAll(".exhibition-leaderboard-star > span");
  expect(parseFloat((stars[3] as HTMLElement).style.width)).toBeCloseTo((26.5 / 7 - 3) * 100);
  expect((stars[4] as HTMLElement).style.width).toBe("0%");
});

it("shows a genuine empty state without unrated entries", async () => {
  vi.mocked(requestJson).mockResolvedValue({data:{...page,items:[],total:0,next_cursor:null},status:200});
  mount();
  await screen.findByText("No artworks have been rated yet.");
  expect(screen.getByRole("link", { name: "Leaderboard" })).toBeTruthy();
  expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  expect(screen.queryByText("Load more")).toBeNull();
});

it("shows a distinct message when the leaderboard is opened before the exhibition starts", async () => {
  vi.mocked(requestJson).mockResolvedValue({data:{
    ...page, exhibition:{name:"Show",event_at:"2099-01-01T00:00:00Z"}, started:false, voting_open:false,
    items:[],total:0,next_cursor:null,
  },status:200});
  mount();
  await screen.findByText("The leaderboard opens when the exhibition starts.");
  expect(screen.getByRole<HTMLButtonElement>("button", { name:"Leaderboard" }).disabled).toBe(true);
  expect(screen.queryByText("No artworks have been rated yet.")).toBeNull();
});

it("shows precisely two and a half stars and only the exhibition and leaderboard navigation", async () => {
  vi.mocked(requestJson).mockResolvedValue({data:{...page,items:[{...entry("a",1),leaderboard_score:2.5}],next_cursor:null},status:200});
  mount();
  await screen.findByText("2.50 / 5");
  expect(Array.from(document.querySelectorAll<HTMLElement>(".exhibition-leaderboard-star > span"),star=>star.style.width)).toEqual(["100%","100%","50%","0%","0%"]);
  for (const name of ["Exhibition","Leaderboard"]) expect(screen.getByRole("link",{name})).toBeTruthy();
  for (const name of ["Participate","My submissions","Review submissions"]) expect(screen.queryByRole("link",{name})).toBeNull();
  expect(screen.getByRole("link",{name:"Exhibition"}).getAttribute("href")).toBe("/en/exhibition/show");
  const toolbar=document.querySelector(".exhibition-toolbar")!;
  expect(Array.from(toolbar.children).map(node=>node.textContent)).toEqual(["Exhibition","Leaderboard"]);
  expect(screen.getByRole("link",{name:"Leaderboard"}).classList.contains("exhibition-leaderboard-link")).toBe(true);
});

it("links Arabic leaderboard back to its own exhibition gallery",async()=>{
  mount("ar");
  expect(await screen.findByText("3.79")).toBeTruthy();
  expect(await screen.findByText("3.79 من 5")).toBeTruthy();
  const back=await screen.findByRole("link",{name:"المعرض"});
  expect(back.getAttribute("href")).toBe("/ar/exhibition/show");
  expect(back.querySelector("svg")).toBeTruthy();
  expect(document.querySelector(".exhibition-toolbar")?.children).toHaveLength(2);
});

it("preserves distinct hidden ranks without leaking previews or buttons", async () => {
  vi.mocked(requestJson).mockResolvedValue({data:{...page, voting_open:false,
    items:[1,2].map(rank=>({...entry("0",rank),unavailable:true})),next_cursor:null},status:200});
  mount();
  expect(await screen.findAllByText("Artwork unavailable")).toHaveLength(2);
  expect(screen.queryByRole("button",{name:/View artwork/})).toBeNull();
  expect(screen.queryByText("Art 0")).toBeNull();
});
