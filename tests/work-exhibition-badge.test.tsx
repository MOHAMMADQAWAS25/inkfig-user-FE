import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { afterEach, expect, it } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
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
  expect(links[0].querySelector(".work-exhibition-tag-score")?.textContent).toBe(language === "ar" ? "٣٫٧٥ / 5" : "3.75 / 5");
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
