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
  const types = ["Mesh Art", "Flat Art", "Shooting Video", "Other"].map(name => ({
    type_id: name, code: name.toLowerCase().replaceAll(" ", "-"), name_en: name, name_ar: name,
  }));
  function Form() {
    const [selected, setSelected] = useState<string[]>([]);
    return <WorkTypePicker grouped types={types} value={selected} onChange={setSelected} disabled={false} />;
  }
  render(<Form />);
  expect(screen.getAllByRole<HTMLInputElement>("checkbox").map(input => input.value)).toEqual(["Other", "Flat Art", "Mesh Art"]);
  fireEvent.click(screen.getByRole("checkbox", { name: "Flat Art" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Other" }));
  fireEvent.click(screen.getByRole("button", { name: "home.filter.video" }));
  expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Shooting Video" }).disabled).toBe(true);
  fireEvent.click(screen.getByRole("checkbox", { name: "Other" }));
  fireEvent.click(screen.getByRole("checkbox", { name: "Shooting Video" }));
  fireEvent.click(screen.getByRole("button", { name: "home.filter.digitalArt" }));
  expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Flat Art" }).checked).toBe(true);
  expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Mesh Art" }).disabled).toBe(true);
});
