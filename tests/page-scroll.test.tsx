import { StrictMode } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { MemoryRouter, useNavigate, type NavigateFunction } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { usePageScroll } from "../src/app/usePageScroll";
import { prepareHomeFeedScroll } from "../src/features/home/homeFeedScroll";

let navigate: NavigateFunction;
function Page() {
  navigate = useNavigate();
  usePageScroll(null);
  return <main className="gallery-home"><header className="gallery-header"/><div id="home-artwork-filters"/></main>;
}

let maximum: number;
function setup(path = "/en/") {
  maximum = 2000;
  vi.stubGlobal("scrollY", 0);
  vi.spyOn(window, "scrollTo").mockImplementation(options => {
    if (typeof options === "object") vi.stubGlobal("scrollY", Math.min(maximum, options.top ?? 0));
  });
  return render(<StrictMode><MemoryRouter initialEntries={[path]}><Page /></MemoryRouter></StrictMode>);
}
function scroll(y: number) {
  vi.stubGlobal("scrollY", y);
  fireEvent.scroll(window);
}
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

it("opens links at zero and restores each visit separately on Back and Forward", () => {
  setup();
  scroll(900);
  act(() => navigate("/en/exhibition"));
  expect(window.scrollY).toBe(0);
  scroll(250);
  act(() => navigate("/en", { state: { resetScroll: true } }));
  expect(window.scrollY).toBe(0);
  scroll(510);
  act(() => navigate(-1));
  expect(window.scrollY).toBe(250);
  act(() => navigate(-1));
  expect(window.scrollY).toBe(900);
  act(() => navigate(2));
  expect(window.scrollY).toBe(510);
});

it("lets feed actions align the works and restores each position on history navigation", () => {
  setup();
  scroll(440);
  act(() => navigate("/en/?category=group%3Avisual", { state: { scrollToFeed: true } }));
  expect(window.scrollTo).toHaveBeenCalledOnce();
  expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: "smooth" }));
  scroll(720);
  act(() => navigate(-1));
  expect(window.scrollY).toBe(440);
  expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 440, behavior: "instant" });
  act(() => navigate(1));
  expect(window.scrollY).toBe(720);
  act(() => navigate("/en/", { state: { resetScroll: true } }));
  expect(window.scrollY).toBe(0);
});

it("keeps a deep position reachable while replacing the results, then releases the height", () => {
  const { container } = setup();
  const home = container.querySelector("main")!;
  scroll(1800);
  prepareHomeFeedScroll();
  expect(home.style.minHeight).toBe(`${1800 + window.innerHeight}px`);
  expect(home.style.overflowAnchor).toBe("none");
  window.dispatchEvent(new Event("scrollend"));
  expect(home.style.minHeight).toBe("");
  expect(home.style.overflowAnchor).toBe("");
});

it("respects reduced motion for search and category navigation", () => {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: query === "(prefers-reduced-motion: reduce)" }));
  const { container } = setup();
  scroll(600);
  prepareHomeFeedScroll();
  expect(container.querySelector("main")!.style.minHeight).toBe("");
  for (const query of ["?q=moon", "?category=art"]) {
    act(() => navigate("/en/" + query, { state: { scrollToFeed: true } }));
    expect(window.scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: "instant" }));
  }
});

it("keeps a profile tab in place but resets on a fresh navbar click", () => {
  setup("/ar/profile");
  scroll(370);
  act(() => navigate("/ar/profile?section=likes", { replace: true }));
  expect(window.scrollY).toBe(370);
  act(() => navigate("/ar/profile", { state: { resetScroll: true } }));
  expect(window.scrollY).toBe(0);
});

it("keeps popup history in place, and restores the gallery from the board", () => {
  const view = setup("/en/exhibition/one");
  scroll(660);
  act(() => navigate("/en/exhibition/one", { state: { resetScroll: true, exhibitionArtworkPopup: { workId: "one" } } }));
  act(() => navigate(-1));
  expect(window.scrollTo).not.toHaveBeenCalled();
  act(() => navigate("/en/exhibition/one/leaderboard"));
  expect(window.scrollY).toBe(0);
  act(() => navigate(-1));
  expect(window.scrollY).toBe(660);
  view.unmount();
});

it.each([true, false])("retries after layout growth only until user input (interrupted %s)", interrupted => {
  let paint!: FrameRequestCallback;
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => { paint = callback; return 1; });
  let resize!: () => void;
  const disconnect = vi.fn();
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: () => void) { resize = callback; }
    observe() {}
    disconnect = disconnect;
  });
  setup();
  scroll(900);
  act(() => navigate("/en/artwork/one"));
  maximum = 100;
  act(() => navigate(-1));
  expect(window.scrollY).toBe(100);
  if (interrupted) {
    fireEvent.wheel(window);
    expect(disconnect).toHaveBeenCalledOnce();
  } else {
    maximum = 1100;
    resize();
    expect(window.scrollY).toBe(900);
    scroll(894);
    paint(16);
    expect(window.scrollY).toBe(900);
    expect(disconnect).toHaveBeenCalledOnce();
  }
});
