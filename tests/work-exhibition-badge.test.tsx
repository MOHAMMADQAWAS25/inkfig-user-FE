import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { ArtworkDisclosure } from "../src/features/works/ArtworkDisclosure";
import { WorkExhibitionBadge } from "../src/features/works/WorkExhibitionBadge";

afterEach(cleanup);

it.each(["en","ar"])("compact viewer tags retain multiple exhibition links/ratings without large panels (%s)",language=>{
  const entries=[{exhibition_id:"first",name:"First show",year:2026,rating:{average:5,leaderboard_score:3.75,vote_count:1}},{exhibition_id:"second",name:"Second show",year:2025,rating:{average:4,leaderboard_score:25.5/7,vote_count:2}}];
  const {container}=render(<MemoryRouter initialEntries={[`/${language}`]}><Routes><Route path="/:language" element={<I18nProvider><WorkExhibitionBadge compact exhibitions={[...entries,entries[0]]}/></I18nProvider>}/></Routes></MemoryRouter>);
  const links=screen.getAllByRole("link");expect(links).toHaveLength(2);
  expect(links.map(link=>link.getAttribute("href"))).toEqual([`/${language}/exhibition/first`,`/${language}/exhibition/second`]);
  expect(links.map(link => link.querySelector(".work-exhibition-tag-name")?.textContent)).toEqual(["First show", "Second show"]);
  expect(screen.getByText("First show")).toBeTruthy();expect(screen.getByText("Second show")).toBeTruthy();
  expect(container.querySelectorAll(".work-exhibition-badge .work-exhibition-tag-score")).toHaveLength(2);
  expect(links[0].querySelector(".work-exhibition-tag-score")?.textContent).toBe("3.75 / 5");
  expect(container.querySelector(".exhibition-rating-summary")).toBeNull();
  expect(container.querySelectorAll(".work-exhibition-entry,.exhibition-rating-readonly")).toHaveLength(0);
});
const exhibitions=[{exhibition_id:"one",name:"Annual exhibition",year:2026},{exhibition_id:"two",name:"Earlier exhibition",year:2025}];
function mount(language="en",entries=exhibitions){
  return render(<MemoryRouter initialEntries={[`/${language}`]}><Routes><Route path="/:language" element={<I18nProvider><WorkExhibitionBadge exhibitions={entries}/></I18nProvider>}/></Routes></MemoryRouter>);
}
it("omits badge markup entirely when there is no exhibition",()=>{
  const {container}=mount("en",[]);
  expect(container.querySelector(".work-exhibition-badge")).toBeNull();
});
it.each(["en","ar"])("detail badges expose exhibition names without dates and localized links in %s",language=>{
  const {container}=mount(language);
  const links=screen.getAllByRole("link");
  expect(links).toHaveLength(2);
  expect(links[0].getAttribute("href")).toBe(`/${language}/exhibition/one`);
  expect(links[0].querySelector(".work-exhibition-tag-name")?.textContent).toBe("Annual exhibition");
  expect(links[0].getAttribute("aria-label")).not.toContain("2026");
  expect(links[0].querySelector(".work-exhibition-tag-score")?.textContent).toBe("- / 5");
  expect(screen.getByText("Annual exhibition")).toBeTruthy();
  expect(container.querySelector(".work-exhibition-overlay")).toBeNull();
});
it.each(["en","ar"])("does not repeat a generic Arabic exhibition name inside the %s badge",language=>{
  const {container}=mount(language,[{exhibition_id:"one",name:"معرض 2026",year:2026}]);
  expect(container.querySelector(".work-exhibition-name")).toBeNull();
  expect(screen.getByRole("link").querySelector(".work-exhibition-tag-name")?.textContent).toBe("معرض 2026");
});


it("reveals only the exhibition tags beyond the first two rows", () => {
  const heights = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(32);
  const tops = vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
    return Number(this.dataset.testTop ?? 0);
  });
  try {
    const { container } = render(<MemoryRouter><I18nProvider>
      <ArtworkDisclosure kind="tags">
        <span className="artwork-page-category" data-test-top="0">Digital Art</span>
        <span className="work-exhibition-tag" data-test-top="40">Second row</span>
        <span className="work-exhibition-tag" data-test-top="80">Third row</span>
      </ArtworkDisclosure>
    </I18nProvider></MemoryRouter>);
    const viewport = container.querySelector<HTMLElement>(".artwork-disclosure-viewport")!;
    expect(viewport.style.maxHeight).toBe("72px");
    expect(container.querySelector<HTMLElement>('[data-test-top="80"]')?.inert).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(viewport.style.maxHeight).toBe("");
    expect(container.querySelector<HTMLElement>('[data-test-top="80"]')?.inert).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(viewport.style.maxHeight).toBe("72px");
  } finally {
    heights.mockRestore();
    tops.mockRestore();
  }
});

it("offers description expansion only when the text exceeds three lines", () => {
  const scrollHeight = vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(54);
  try {
    const contents = <MemoryRouter><I18nProvider>
      <ArtworkDisclosure kind="description"><p style={{ lineHeight: "20px" }}>Artwork description</p></ArtworkDisclosure>
    </I18nProvider></MemoryRouter>;
    const { container, rerender } = render(contents);
    expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
    scrollHeight.mockReturnValue(100);
    fireEvent(window, new Event("resize"));
    const viewport = container.querySelector<HTMLElement>(".artwork-disclosure-viewport")!;
    expect(viewport.style.maxHeight).toBe("60px");
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(viewport.style.maxHeight).toBe("");
    rerender(contents);
    expect(screen.getByRole("button", { name: "Show less" }).getAttribute("aria-expanded")).toBe("true");
  } finally {
    scrollHeight.mockRestore();
  }
});

it("keeps wrapped artwork links out of keyboard focus until expanded", () => {
  const heights = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(24);
  const tops = vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (this: HTMLElement) {
    return this.id === "wrapped-link" ? 30 : 0;
  });
  try {
    const { container } = render(<MemoryRouter><I18nProvider>
      <ArtworkDisclosure kind="links"><div className="artwork-related-links">
        <a href="/first">First</a><a href="/second">Second</a><a id="wrapped-link" href="/third">Third</a>
      </div></ArtworkDisclosure>
    </I18nProvider></MemoryRouter>);
    const wrapped = container.querySelector<HTMLElement>("#wrapped-link");
    expect(wrapped?.inert).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(wrapped?.inert).toBe(false);
  } finally {
    heights.mockRestore();
    tops.mockRestore();
  }
});

it("shows notification expansion only after three lines", () => {
  const height = vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(60);
  try {
    const { container } = render(<MemoryRouter><I18nProvider>
      <ArtworkDisclosure kind="notification">
        <a className="notification-message" href="/work" style={{ lineHeight: "20px" }}>Notification message</a>
      </ArtworkDisclosure>
    </I18nProvider></MemoryRouter>);
    expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
    height.mockReturnValue(80);
    fireEvent(window, new Event("resize"));
    const viewport = container.querySelector<HTMLElement>(".artwork-disclosure-viewport")!;
    expect(viewport.style.maxHeight).toBe("60px");
    fireEvent.click(screen.getByRole("button", { name: "Show more" }));
    expect(viewport.style.maxHeight).toBe("");
  } finally {
    height.mockRestore();
  }
});
