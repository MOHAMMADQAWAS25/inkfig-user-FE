import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { ArtworkPageMedia } from "../src/features/works/ArtworkPageMedia";
import { ArtworkThumbnail } from "../src/features/works/ArtworkThumbnail";
import { VideoCardPreview } from "../src/features/works/VideoCardPreview";
import { setDataSaver } from "../src/lib/mediaPreference";

afterEach(() => {
  act(() => setDataSaver(false));
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const sizes = [236,474,736].map(w => ({ w, url: "/marked-" + w }));
it("uses only the provided exhibition variants, caps data saver, and recovers the authorized view", () => {
  const { container } = render(<MemoryRouter><ArtworkPageMedia url="/marked" title="Pic" mimeType="image/jpeg"
    dimensions={{width:2000,height:1000,sizes}} failureLabel="Problem" exhibitionWatermark
    imageLabels={{retry:"Retry",expand:"Open",close:"Close",fit:"Fit",actual:"Actual",failed:"Error"}}/></MemoryRouter>);
  const image = screen.getByAltText("Pic");
  expect(image.getAttribute("srcset")).toContain("/marked-736");
  act(() => setDataSaver(true));
  expect(image.getAttribute("srcset")).toBe("/marked-236 236w, /marked-474 474w");
  fireEvent.error(image);
  expect(image.hasAttribute("srcset")).toBe(false);
  expect(image.getAttribute("src")).toBe("/marked");
  fireEvent.error(image);
  fireEvent.click(screen.getByText("Retry"));
  expect(container.querySelector("img[srcset]")).toBeTruthy();
});
it("retries a failed tile without navigating, including when connectivity returns", () => {
  const navigate = vi.fn();
  render(<div className="artwork-pin-media"><button onClick={navigate}>
    <ArtworkThumbnail src="/a" title="Art" failureLabel="Failed" retryLabel="Retry" />
  </button></div>);
  fireEvent.error(screen.getByAltText("Art"));
  fireEvent.click(screen.getByRole("button", {name:"Retry"}));
  expect(navigate).not.toHaveBeenCalled();
  fireEvent.error(screen.getByAltText("Art"));
  fireEvent(window, new Event("online"));
  expect(screen.getByAltText("Art")).toBeTruthy();
});
it("allows only one preview, releases it offscreen and prevents hover playback when saving data", () => {
  vi.useFakeTimers();
  vi.spyOn(HTMLMediaElement.prototype,"load").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype,"pause").mockImplementation(() => {});
  let observe!: (entries: {isIntersecting:boolean}[]) => void;
  vi.stubGlobal("IntersectionObserver",class {
    constructor(callback: typeof observe){observe = callback;}
    observe() {}
    disconnect() {}
  });
  const { container, unmount } = render(<><button><VideoCardPreview url="/one" /></button>
    <button><VideoCardPreview url="/two" /></button></>);
  const hover = (i: number) => {
    fireEvent(container.querySelectorAll("button")[i], Object.assign(new Event("pointerenter"), {pointerType:"mouse"}));
    act(() => { vi.advanceTimersByTime(501); });
  };
  hover(0);
  expect(container.querySelector("video")?.getAttribute("src")).toBe("/one");
  hover(1);
  expect(container.querySelectorAll("video")).toHaveLength(1);
  expect(container.querySelector("video")?.getAttribute("src")).toBe("/two");
  act(() => observe([{ isIntersecting:false }]));
  expect(container.querySelector("video")).toBeNull();
  act(() => setDataSaver(true));
  hover(0);
  expect(container.querySelector("video")).toBeNull();
  unmount();
});
