import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, it, vi } from "vitest";
import { WorkTypePicker } from "../src/features/works/WorkTypePicker";

vi.mock("../src/i18n/I18nProvider", () => ({
  useI18n: () => ({ language: "en", t: () => "{count} of 2 selected" }),
}));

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
