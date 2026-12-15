import React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ArtworkPageMedia } from "../src/features/works/ArtworkPageMedia";

afterEach(()=>{cleanup();vi.unstubAllGlobals();vi.restoreAllMocks();});

it.each([
  ["portrait", 1200, 2400], ["landscape", 2400, 1200], ["square", 1200, 1200],
  ["panorama", 8000, 600], ["very-tall", 600, 8000],
  ["small-portrait", 200, 300], ["small-landscape", 300, 200], ["small-square", 200, 200],
] as const)("renders one untransformed %s image without popup framing", (shape, width, height) => {
  const { container } = render(<ArtworkPageMedia url={`/${shape}.png`} title={shape} mimeType="image/png" failureLabel="Unavailable" />);
  const image = screen.getByRole("img", { name: shape });
  Object.defineProperties(image, { naturalWidth: { value: width }, naturalHeight: { value: height } });
  fireEvent.load(image);
  expect(container.querySelectorAll("img")).toHaveLength(1);
  expect(image.className).toBe("artwork-page-media-original");
  expect(image.style.transform).toBe("");
  expect(container.querySelector(".artwork-modal-media,.artwork-media-backdrop")).toBeNull();
  expect(image.getAttribute("draggable")).toBe("false");
  expect(fireEvent.contextMenu(image)).toBe(false);
  expect(fireEvent.dragStart(image)).toBe(false);
});

it("preserves localized failure text and recovers immediately when navigating to another source", () => {
  const { rerender } = render(<ArtworkPageMedia url="/broken.png" title="Broken" mimeType="image/png" failureLabel="Unavailable" />);
  fireEvent.error(screen.getByRole("img"));
  expect(screen.getByRole("status").textContent).toBe("Unavailable");
  rerender(<ArtworkPageMedia url="/next.png" title="Next" mimeType="image/png" failureLabel="Unavailable" />);
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByRole("img", { name: "Next" }).getAttribute("src")).toBe("/next.png");
});

it("autoplays opened video artwork with sound and retains inline playback controls", () => {
  const { container } = render(<ArtworkPageMedia url="/clip.mp4" title="Clip" mimeType="video/mp4" failureLabel="Unavailable" />);
  const video = container.querySelector("video")!;
  expect(video.controls).toBe(true);
  expect(video.playsInline).toBe(true);
  expect(video.autoplay).toBe(true);
  expect(video.muted).toBe(false);
  expect(video.preload).toBe("auto");
  expect(video.getAttribute("aria-label")).toBe("Clip");
  fireEvent.error(video);
  expect(screen.getByRole("status").textContent).toBe("Unavailable");
});

it("shows the watermark preparation state without opening a broken video", () => {
  const { container } = render(<ArtworkPageMedia url="data:," title="Clip" mimeType="video/mp4"
    failureLabel="Unavailable" pendingLabel="Preparing exhibition media" />);
  expect(screen.getByRole("status").textContent).toBe("Preparing exhibition media");
  expect(container.querySelector("video")).toBeNull();
});
it("locks the phone maximum height, not the natural image frame, across toolbar changes",()=>{
  vi.stubGlobal("matchMedia",()=>({matches:true,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  let width=350,height=300;
  vi.stubGlobal("innerHeight",600);
  vi.spyOn(HTMLElement.prototype,"getBoundingClientRect").mockImplementation(()=>({width,height}) as DOMRect);
  let resized=()=>{};
  const disconnect=vi.fn();
  vi.stubGlobal("ResizeObserver",class {constructor(callback:()=>void){resized=callback;}observe(){}disconnect=disconnect;});
  const view=render(<ArtworkPageMedia url="/portrait.png" title="Portrait" mimeType="image/png" failureLabel="Unavailable"/>);
  const element=view.container.querySelector<HTMLElement>(".artwork-page-media")!;
  expect(element.style.getPropertyValue("--artwork-mobile-media-limit")).toBe("300px");
  height=340;vi.stubGlobal("innerHeight",680);fireEvent.resize(window);act(()=>resized());
  expect(element.style.getPropertyValue("--artwork-mobile-media-limit")).toBe("300px");
  width=650;height=280;vi.stubGlobal("innerHeight",560);act(()=>resized());
  expect(element.style.getPropertyValue("--artwork-mobile-media-limit")).toBe("280px");
  view.unmount();expect(disconnect).toHaveBeenCalledOnce();
});
it("does not measure or freeze desktop media",()=>{
  vi.stubGlobal("matchMedia",()=>({matches:false,addEventListener:vi.fn(),removeEventListener:vi.fn()}));
  const rect=vi.spyOn(HTMLElement.prototype,"getBoundingClientRect");
  const {container}=render(<ArtworkPageMedia url="/art.png" title="Art" mimeType="image/png" failureLabel="Unavailable"/>);
  expect(rect).not.toHaveBeenCalled();
  expect(container.querySelector<HTMLElement>(".artwork-page-media")!.style.getPropertyValue("--artwork-mobile-media-limit")).toBe("");
});
it("reserves intrinsic image dimensions and drops the loading placeholder once ready",()=>{
  const {container}=render(<ArtworkPageMedia url="/wide.png" title="Wide" mimeType="image/png" failureLabel="Unavailable" dimensions={{width:1200,height:600}}/>);
  const image=screen.getByRole("img");
  expect(image.getAttribute("width")).toBe("1200");expect(image.getAttribute("height")).toBe("600");
  expect(container.querySelector(".artwork-page-media")?.getAttribute("data-ready")).toBe("false");
  fireEvent.load(image);
  expect(container.querySelector(".artwork-page-media")?.getAttribute("data-ready")).toBe("true");
});

it.each([
  [200, 300, 400, 600, false], [300, 200, 400, 800/3, true],
  [400, 600, 400, 600, false], [100, 1000, 60, 600, true],
  [300, 400, 400, 1600/3, true], [200, 200, 400, 400, true],
  [398, 200, 398, 200, true], [500, 200, 400, 160, true],
])("fits %sx%s and preserves the two-pixel enlargement tolerance", (width, height, expectedWidth, expectedHeight, gaps) => {
  vi.spyOn(HTMLElement.prototype,"clientWidth","get").mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype,"clientHeight","get").mockReturnValue(600);
  const view=render(<ArtworkPageMedia url="/art.png" title="Art" mimeType="image/png" failureLabel="Failed"/>);
  const image=screen.getByRole("img");
  Object.defineProperties(image,{naturalWidth:{value:width},naturalHeight:{value:height}});
  fireEvent.load(image);
  expect(parseFloat(image.style.width)).toBeCloseTo(expectedWidth);expect(parseFloat(image.style.height)).toBeCloseTo(expectedHeight);
  expect(image.style.maxHeight).toBe("");
  expect(Boolean(view.container.querySelector(".artwork-frame-color"))).toBe(gaps);
});

it.each(["page", "popup"] as const)("keeps every edge inside the %s frame as its shape changes", variant => {
  let width = 690, height = 511;
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => width);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockImplementation(() => height);
  const view = render(<ArtworkPageMedia url="/test.webp" title="Art" variant={variant} mimeType="image/webp" failureLabel="Failed"/>);
  const image = screen.getByRole("img");
  // The first case reproduces the small near-square exhibition image on desktop.
  for (const [naturalWidth, naturalHeight] of [[391, 377], [200, 200], [300, 200], [200, 300], [4961, 3508], [960, 1200]]) {
    Object.defineProperties(image, {
      naturalWidth: { value: naturalWidth, configurable: true },
      naturalHeight: { value: naturalHeight, configurable: true },
    });
    fireEvent.load(image);
    for (const frame of [[690, 511], [635, 508], [354, 366], [800, 240], [320, 660], [690, 520]]) {
      [width, height] = frame;
      fireEvent(window, new Event("resize"));
      const scale = Math.min(width / naturalWidth, height / naturalHeight);
      expect(parseFloat(image.style.width)).toBeCloseTo(naturalWidth * scale);
      expect(parseFloat(image.style.height)).toBeCloseTo(naturalHeight * scale);
      expect(image.style.maxHeight).toBe("");
      expect(Boolean(view.container.querySelector(".artwork-image-backdrop"))).toBe(
        width - naturalWidth * scale > 2 || height - naturalHeight * scale > 2,
      );
    }
  }
});

it.each([[100,420],[450,496],[1000,680]])("sizes wide frames around %spx details and removes the override for a portrait",(detailsHeight,expected)=>{
  vi.spyOn(HTMLElement.prototype,"clientWidth","get").mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype,"clientHeight","get").mockReturnValue(820);
  vi.spyOn(HTMLElement.prototype,"offsetTop","get").mockImplementation(function(this:HTMLElement){return this.dataset.details ? 22 : 0;});
  vi.spyOn(HTMLElement.prototype,"offsetHeight","get").mockImplementation(function(this:HTMLElement){return this.dataset.details ? detailsHeight : 0;});
  const content=(url:string)=><article className="artwork-page-hero"><ArtworkPageMedia url={url} title="Art" mimeType="image/png" failureLabel="Failed"/><section className="artwork-page-info" style={{paddingBottom:22}}><div data-details="true"/></section></article>;
  const view=render(content("/wide.png"));
  const image=screen.getByRole("img");Object.defineProperties(image,{naturalWidth:{value:1200},naturalHeight:{value:600}});fireEvent.load(image);
  const box=view.container.querySelector<HTMLElement>("article")!;
  expect(box.dataset.wideArtwork).toBe("true");expect(box.style.getPropertyValue("--artwork-wide-height")).toBe(`${expected}px`);
  expect(box.style.getPropertyValue("--artwork-wide-media-height")).toBe("224px");
  view.rerender(content("/portrait.png"));
  expect(box.dataset.wideArtwork).toBeUndefined();expect(box.style.getPropertyValue("--artwork-wide-height")).toBe("");
});

it("rechecks the baseline on resize without oscillating between enlarged and original sizing",()=>{
  let width=400,resize=()=>{};
  vi.spyOn(HTMLElement.prototype,"clientWidth","get").mockImplementation(()=>width);
  vi.spyOn(HTMLElement.prototype,"clientHeight","get").mockReturnValue(600);
  vi.stubGlobal("ResizeObserver",class {constructor(callback:()=>void){resize=callback;}observe(){}disconnect(){}});
  render(<ArtworkPageMedia url="/small.png" title="Art" mimeType="image/png" failureLabel="Failed"/>);
  const image=screen.getByRole("img");Object.defineProperties(image,{naturalWidth:{value:300},naturalHeight:{value:200}});fireEvent.load(image);
  expect(parseFloat(image.style.width)).toBe(400);
  act(()=>{resize();resize();});expect(parseFloat(image.style.width)).toBe(400);
  width=250;act(()=>resize());expect(parseFloat(image.style.width)).toBe(250);expect(image.style.maxHeight).toBe("");
});

it.each([[1600, 900, "400px", "225px", true], [400, 600, "400px", "600px", false], [900, 1600, "337.5px", "600px", true]])(
  "clips poster blur out of the fitted %s x %s video rectangle",
  (width, height, fittedWidth, fittedHeight, gaps) => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(600);
    const { container } = render(<ArtworkPageMedia url="/clip.mp4" poster="/poster.webp"
      title="Clip" mimeType="video/mp4" failureLabel="Unavailable" />);
    const video = container.querySelector("video")!;
    Object.defineProperties(video, { videoWidth: { value: width }, videoHeight: { value: height } });
    fireEvent.loadedMetadata(video);
    expect(video.style.width).toBe(fittedWidth);
    expect(video.style.height).toBe(fittedHeight);
    const gutters = container.querySelector<HTMLElement>(".artwork-video-gutters");
    if (!gaps) {
      expect(gutters).toBeNull();
    } else {
      expect(gutters?.style.clipPath).toContain("polygon(evenodd,");
      expect(gutters?.querySelector<HTMLElement>(".artwork-frame-color")?.style.backgroundImage).toContain("/poster.webp");
      expect(video.style.filter).toBe("");
    }
  },
);

it("lets reviewers play a video manually from its cover", () => {
  const { container } = render(<ArtworkPageMedia url="/clip.mp4" poster="/cover.jpg" title="Review clip"
    mimeType="video/mp4" failureLabel="Unavailable" variant="popup" readOnly />);
  const video = container.querySelector("video")!;
  expect(video.getAttribute("poster")).toBe("/cover.jpg");
  expect(video.controls).toBe(true);
  expect(video.autoplay).toBe(false);
  expect(video.muted).toBe(false);
  expect(video.preload).toBe("none");
});
