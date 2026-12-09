import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { ExhibitionCountdown } from "../src/features/exhibitions/ExhibitionCountdown";
import { useExhibitionArtworkNavigation } from "../src/features/exhibitions/useExhibitionArtworkNavigation";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("pauses offscreen and hidden exhibition countdowns and catches up when visible", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2030-01-01T00:00:00Z"));
  const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  let intersect!: (entries: Array<{ isIntersecting: boolean }>) => void;
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback: typeof intersect) { intersect = callback; }
    observe() {}
    disconnect() {}
  });
  render(<MemoryRouter initialEntries={["/en"]}><I18nProvider>
    <ExhibitionCountdown eventAt="2030-01-01T00:00:10Z" />
  </I18nProvider></MemoryRouter>);
  const seconds = () => screen.getByRole("timer").querySelector("span:last-child > strong")?.textContent;
  act(() => vi.advanceTimersByTime(2000));
  expect(seconds()).toBe("10");
  act(() => intersect([{ isIntersecting: true }]));
  expect(seconds()).toBe("08");
  act(() => vi.advanceTimersByTime(1000));
  expect(seconds()).toBe("07");
  hidden.mockReturnValue(true);
  fireEvent(document, new Event("visibilitychange"));
  act(() => vi.advanceTimersByTime(2000));
  expect(seconds()).toBe("07");
  hidden.mockReturnValue(false);
  fireEvent(document, new Event("visibilitychange"));
  expect(seconds()).toBe("05");
});

it("keeps the gallery open callback stable through same-URL popup navigation", () => {
  const callbacks: Array<(id: string) => void> = [];
  function Gallery() {
    const popup = useExhibitionArtworkNavigation("gallery");
    const location = useLocation();
    callbacks.push(popup.open);
    return <>
      <output>{String(location.state?.filter)}</output>
      <button onClick={() => popup.open("first")}>First</button>
      <button onClick={() => popup.open("second")}>Second</button>
      <button onClick={popup.close}>Close</button>
      {popup.workId && <p>{popup.workId}</p>}
    </>;
  }
  render(<MemoryRouter initialEntries={[{pathname:"/en/exhibition/gallery",state:{filter:"kept"}}]}><Gallery /></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "First" }));
  expect(screen.getByText("first")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Second" }));
  expect(screen.getByText("second")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(screen.queryByText("first")).toBeNull();
  expect(screen.queryByText("second")).toBeNull();
  expect(screen.getByText("kept")).toBeTruthy();
  expect(new Set(callbacks).size).toBe(1);
});
