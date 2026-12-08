import { cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useWheelGlide } from "../src/features/layout/useWheelGlide";

const initialScroller = Object.getOwnPropertyDescriptor(document, "scrollingElement");
let desktop: boolean;
let reducedMotion: boolean;
let frames: Map<number, FrameRequestCallback>;
let documentPosition: number;

function Surface({ enabled = true, scrollContainer = false } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  useWheelGlide(ref, { enabled, scrollContainer });
  return <div ref={ref} data-testid="surface"><div data-testid="nested" style={{ overflowY: "auto" }}/></div>;
}

function size(element: Element) {
  Object.defineProperties(element, { clientHeight: { value: 600 }, scrollHeight: { value: 2000 } });
}

function wheel(element: Element, deltaY = 240, extra: WheelEventInit = {}) {
  const event = new WheelEvent("wheel", { deltaY, bubbles: true, cancelable: true, ...extra });
  element.dispatchEvent(event);
  return event;
}

function frame(time: number) {
  const pending = [...frames.values()];
  frames.clear();
  for (const animate of pending) animate(time);
}

beforeEach(() => {
  desktop = true;
  reducedMotion = false;
  frames = new Map();
  let nextFrame = 0;
  documentPosition = 0;
  const scroller = document.createElement("div");
  size(scroller);
  Object.defineProperty(document, "scrollingElement", { configurable: true, value: scroller });
  vi.spyOn(window, "scrollY", "get").mockImplementation(() => documentPosition);
  vi.spyOn(window, "scrollTo").mockImplementation(options => {
    if (typeof options === "object") documentPosition = options.top ?? documentPosition;
  });
  vi.spyOn(performance, "now").mockReturnValue(0);
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduced-motion") ? reducedMotion : desktop,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.set(++nextFrame, callback);
    return nextFrame;
  });
  vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (initialScroller) Object.defineProperty(document, "scrollingElement", initialScroller);
  else Reflect.deleteProperty(document, "scrollingElement");
});

it("eases the real page scroll and cancels on keyboard interaction", () => {
  const view = render(<Surface />);
  expect(wheel(view.getByTestId("surface")).defaultPrevented).toBe(true);
  frame(16);
  expect(documentPosition).toBeGreaterThan(0);
  expect(documentPosition).toBeLessThan(240);
  for (let time = 32; time < 550; time += 16) frame(time);
  expect(documentPosition).toBe(240);
  expect(frames.size).toBe(0);
  wheel(view.getByTestId("surface"));
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown" }));
  expect(frames.size).toBe(0);
});

it("leaves zoom, small precision deltas and nested scroll areas native", () => {
  const view = render(<Surface />);
  const surface = view.getByTestId("surface");
  const nested = view.getByTestId("nested");
  size(nested);
  expect(wheel(surface, 240, { ctrlKey: true }).defaultPrevented).toBe(false);
  expect(wheel(surface, 12).defaultPrevented).toBe(false);
  expect(wheel(nested).defaultPrevented).toBe(false);
  expect(frames.size).toBe(0);
});

it.each(["reduced motion", "touch pointer", "disabled"])("keeps wheel input native with %s", condition => {
  reducedMotion = condition === "reduced motion";
  desktop = condition !== "touch pointer";
  const view = render(<Surface enabled={condition !== "disabled"} />);
  expect(wheel(view.getByTestId("surface")).defaultPrevented).toBe(false);
});

it("scrolls the leaderboard container independently of the page", () => {
  const view = render(<Surface scrollContainer />);
  const surface = view.getByTestId("surface");
  size(surface);
  Object.defineProperty(surface, "scrollTo", { value: (options: ScrollToOptions) => { surface.scrollTop = options.top ?? 0; } });
  expect(wheel(surface).defaultPrevented).toBe(true);
  frame(16);
  expect(surface.scrollTop).toBeGreaterThan(0);
  expect(documentPosition).toBe(0);
  view.unmount();
  expect(frames.size).toBe(0);
});
