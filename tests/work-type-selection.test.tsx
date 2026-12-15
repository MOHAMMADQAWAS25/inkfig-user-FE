import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { WorkTypePicker } from "../src/features/works/WorkTypePicker";

vi.mock("../src/i18n/I18nProvider", () => ({
  useI18n: () => ({ language: "en", t: (key: string) => key === "works.typeSelectionCount" ? "{count} of 2 selected" : key }),
}));

afterEach(cleanup);

it("keeps selected categories removable at the two-category limit", () => {
  const types = ["Photography", "Digital Art", "Hand Art"].map((name, index) => ({
    type_id: String(index), code: name.toLowerCase().replaceAll(" ", "-"), name_en: name, name_ar: name,
  }));
  function Form() {
    const [selected, setSelected] = useState<string[]>([]);
    return <WorkTypePicker types={types} value={selected} onChange={setSelected} disabled={false} />;
  }
  render(<Form />);
  const first = screen.getByRole<HTMLInputElement>("checkbox", { name: "Photography" });
  const second = screen.getByRole<HTMLInputElement>("checkbox", { name: "Digital Art" });
  const third = screen.getByRole<HTMLInputElement>("checkbox", { name: "Hand Art" });
  fireEvent.click(first);
  fireEvent.click(second);
  expect(first.checked && second.checked).toBe(true);
  expect(third.disabled).toBe(true);
  expect(screen.getByText("2 of 2 selected")).toBeTruthy();
  fireEvent.click(first);
  expect(third.disabled).toBe(false);
  fireEvent.click(third);
  expect(second.checked && third.checked && !first.checked).toBe(true);
});

it("orders upload categories within groups and shares the selection limit with Other", () => {
  const digital = { group_id: "digital", name_en: "Digital Art", name_ar: "فن رقمي", position: 0 };
  const video = { group_id: "video", name_en: "Video", name_ar: "فيديو", position: 1 };
  const other = { group_id: "other", name_en: "Other", name_ar: "أخرى", position: 2 };
  const types = [
    { name: "Mesh Art", group: digital, position: 2 },
    { name: "Flat Art", group: digital, position: 1 },
    { name: "Shooting Video", group: video, position: 1 },
    { name: "Other", group: other, position: 0, direct_selection: true },
    { name: "Digital Line Art", group: other, position: 1 },
  ].map(({ name, ...type }) => ({
    ...type, type_id: name, code: name.toLowerCase().replaceAll(" ", "-"), name_en: name, name_ar: name,
  }));
  function Form() {
    const [selected, setSelected] = useState<string[]>([]);
    return <WorkTypePicker grouped types={types} value={selected} onChange={setSelected} disabled={false} />;
  }
  render(<Form />);
  expect(screen.getAllByRole<HTMLInputElement>("checkbox").map(input => input.value)).toEqual(["Other", "Flat Art", "Mesh Art"]);
  fireEvent.click(screen.getByRole("checkbox", { name: "Flat Art" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Other" }));
  fireEvent.click(screen.getByRole("button", { name: "Video" }));
  expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Shooting Video" }).disabled).toBe(true);
  fireEvent.click(screen.getByRole("checkbox", { name: "Other" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Shooting Video" }));
  fireEvent.click(screen.getByRole("button", { name: "Digital Art" }));
  expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Flat Art" }).checked).toBe(true);
  expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Mesh Art" }).disabled).toBe(true);
});
