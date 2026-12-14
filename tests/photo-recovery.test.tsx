import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LazyImage } from "../src/features/feed/LazyImage";
import { ArtworkThumbnail } from "../src/features/works/ArtworkThumbnail";
import type { FeedWork } from "../src/features/works/worksApi";
import { ProfileAvatar } from "../src/features/profile/ProfileAvatar";
import { ProfilePager } from "../src/features/profile/ProfilePager";

vi.mock("../src/lib/useMobileViewport", () => ({ useMobileViewport: () => true }));
vi.mock("../src/i18n/I18nProvider", () => ({ useI18n: () => ({ language: "en" }) }));
vi.mock("../src/features/profile/useProfileSwipe", () => ({ useProfileSwipe: () => ({}) }));

afterEach(cleanup);

it("tries the original after a responsive thumbnail fails and stops after the original fails", () => {
  const work = {
    work_id: "work", title: "Artwork", image_url: "/original.jpg",
    media: { url: "/original.jpg", sizes: [{ w: 474, url: "/small.jpg" }], width: 800, height: 600, dominantColor: "#123456" },
  } as FeedWork;
  render(<LazyImage work={work} width={350} failureLabel="Image unavailable" />);
  const thumb = screen.getByRole("img", { name: "Artwork" });
  expect(thumb.getAttribute("srcset")).toContain("/small.jpg");
  fireEvent.error(thumb);
  const original = screen.getByRole("img", { name: "Artwork" });
  expect(original.getAttribute("src")).toBe("/original.jpg");
  expect(original.getAttribute("srcset")).toBeNull();
  fireEvent.error(original);
  expect(screen.getByRole("img", { name: "Artwork: Image unavailable" })).toBeTruthy();
});

it("preserves an artwork tile after an image fails and displays a new source", () => {
  const { rerender } = render(<ArtworkThumbnail src="/expired.jpg" title="Artwork" failureLabel="Image unavailable" width={800} height={600} />);
  fireEvent.error(screen.getByRole("img", { name: "Artwork" }));
  expect(screen.getByRole("img", { name: "Image unavailable" }).style.aspectRatio).toBe("800 / 600");
  rerender(<ArtworkThumbnail src="/current.jpg" title="Artwork" failureLabel="Image unavailable" />);
  expect(screen.getByRole("img", { name: "Artwork" }).getAttribute("src")).toBe("/current.jpg");
});

it("displays an initial when an avatar cannot load", () => {
  render(<ProfileAvatar name="Photo Artist" alt="Photo Artist" language="en" url="/missing.png" />);
  fireEvent.error(screen.getByRole("img", { name: "Photo Artist" }));
  expect(screen.getByRole("img", { name: "Photo Artist" }).textContent).toBe("P");
});

it("loads images only for profile tabs that have been opened", () => {
  function example(section: "posts" | "saved" | "likes") {
    return <ProfilePager section={section} select={() => {}} enabled>{(page, loadMedia) =>
      <ArtworkThumbnail title={page} src={`/${page}.png`} failureLabel="Image unavailable" enabled={loadMedia} />
    }</ProfilePager>;
  }
  const { container, rerender } = render(example("posts"));
  const urls = () => Array.from(container.querySelectorAll("img")).map(img => img.getAttribute("src"));
  expect(urls()).toEqual(["/posts.png"]);
  rerender(example("saved"));
  expect(urls()).toEqual(["/posts.png", "/saved.png"]);
  rerender(example("likes"));
  expect(urls()).toEqual(["/posts.png", "/saved.png", "/likes.png"]);
});

it("selects matching small previews for both layers and retries only the authorized display URL", () => {
  const {container} = render(<ArtworkThumbnail src="/marked.webp" title="Work" failureLabel="Failed"
    variants={[{w:236,url:"/marked-small.webp"}]} sizes="88px" backdropClassName="blur" />);
  for (const img of container.querySelectorAll("img")) {
    expect(img.getAttribute("srcset")).toBe("/marked-small.webp 236w");
    expect(img.sizes).toBe("88px");
  }
  fireEvent.error(screen.getByRole("img",{name:"Work"}));
  for (const img of container.querySelectorAll("img")) {
    expect(img.getAttribute("srcset")).toBeNull();
    expect(img.getAttribute("src")).toBe("/marked.webp");
  }
});
