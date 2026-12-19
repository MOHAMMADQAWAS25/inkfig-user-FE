import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { isolateText } from "../src/i18n/isolateText";
import { OpenedArtworkDetails } from "../src/features/works/OpenedArtworkDetails";
import { WorkTypeLabel } from "../src/features/works/WorkTypeLabel";
import { ThemedSelect } from "../src/components/ThemedSelect";
import { textDirection } from "../src/features/exhibitions/tour/textDirection";
import type { Work } from "../src/features/works/worksApi";

afterEach(cleanup);
const mixed = "عمل فني باستخدام Digital Art (2026).\nEnglish description مع كلمات عربية 123.";

it.each(["en", "ar"])("isolates artwork content without switching its %s interface or changing stored text", language => {
  const work: Work = {
    work_id: "art", owner_user_id: "artist", artist_name: "فنان InkFig", title: "عمل Digital Art",
    type_id: "type", type_name_en: "Digital Art", type_name_ar: "فن رقمي", description: mixed,
    links: [{ label: "موقعي Portfolio", url: "https://example.com/art?entry=123" }], image_url: "art.jpg",
    mime_type: "image/jpeg", like_count: 0, liked_by_me: false, saved_by_me: false,
    created_at: "2026-01-01T00:00:00Z",
  };
  const { container } = render(<MemoryRouter initialEntries={[`/${language}`]}><I18nProvider>
    <OpenedArtworkDetails work={work} language={language as "en" | "ar"} title={<h1 dir="auto">{work.title}</h1>} />
  </I18nProvider></MemoryRouter>);
  const description = container.querySelector(".artwork-page-description p")!;
  expect(description.getAttribute("dir")).toBe("auto");
  expect(description.hasAttribute("data-user-text")).toBe(true);
  expect(description.textContent).toBe(mixed);
  expect(screen.getByText(work.artist_name).getAttribute("dir")).toBe("auto");
  expect(screen.getByRole("link", { name: work.links[0].label! }).getAttribute("href")).toBe(work.links[0].url);
  expect(document.documentElement.dir).toBe(language === "ar" ? "rtl" : "ltr");
  expect(work.description).toBe(mixed);
});

it("isolates category text without reversing its icon container", () => {
  const { container } = render(<div dir="rtl"><WorkTypeLabel code="digital-art" label="Digital Art فن رقمي" /></div>);
  expect(container.querySelector(".work-type-label")?.hasAttribute("dir")).toBe(false);
  expect(container.querySelector(".work-type-label > span")?.getAttribute("dir")).toBe("auto");
  expect(container.querySelector(".work-type-label > svg")).not.toBeNull();
});

it("isolates selectable labels while keeping native options text-only and selection functional", () => {
  const onChange = vi.fn();
  const { container } = render(<ThemedSelect label="Category" value="ar" onChange={onChange}
    options={[{ value: "ar", label: "فن Digital Art" }, { value: "en", label: "Photography تصوير" }]} />);
  expect(container.querySelector(".themed-select-trigger bdi")?.textContent).toBe("فن Digital Art");
  expect(container.querySelector("select option bdi")).toBeNull();
  fireEvent.click(screen.getByRole("combobox", { name: "Category" }));
  fireEvent.click(screen.getByRole("option", { name: "Photography تصوير" }));
  expect(onChange).toHaveBeenCalledWith("en");
});

it("isolates an interpolated name without rewriting the user's string", () => {
  const name = "Artist (فنان) 123";
  expect(isolateText(name)).toBe(`\u2068${name}\u2069`);
  expect("Suspend {name}?".replace("{name}", isolateText(name))).toBe(`Suspend \u2068${name}\u2069?`);
});

it.each([
  ["عمل Digital Art", "rtl"], ["Digital Art عمل", "ltr"],
  ["123 — عمل InkFig", "rtl"], ["123 — InkFig عمل", "ltr"],
  ["(Digital Art) لوحة", "ltr"], ["🎨 لوحة (Digital Art)", "rtl"],
  ["\u0651لوحة English", "rtl"], ["123 / 5", "ltr"], ["", "ltr"],
])("uses the first letter, rather than any Arabic occurrence, for canvas %s", (value, direction) => {
  expect(textDirection(value)).toBe(direction);
});
