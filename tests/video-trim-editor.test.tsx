import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { VideoTrimEditor } from "../src/features/works/VideoTrimEditor";

afterEach(cleanup);

function renderTrim(language: string, start: number, end: number) {
  const onChange = vi.fn();
  render(<VideoTrimEditor frames={[]} video={{ current: null }} duration={180} range={{ start, end }}
    coverTime={null} poster="" language={language} disabled={false}
    onChange={onChange} onScrub={vi.fn()} onCover={vi.fn()}/>);
  return onChange;
}

it("displays timestamps and preserves fractional positions when the fields are untouched", () => {
  const onChange = renderTrim("en", 50.66, 69.66);
  const start = screen.getByRole<HTMLInputElement>("textbox", { name: "Start" });
  expect(start.value).toBe("00:50");
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "End" }).value).toBe("01:09");
  fireEvent.blur(start);
  expect(onChange).not.toHaveBeenCalled();
});

it("passes edited timestamps to the existing trim limits and restores invalid input", () => {
  const onChange = renderTrim("en", 120, 132);
  const end = screen.getByRole<HTMLInputElement>("textbox", { name: "End" });
  fireEvent.change(end, { target: { value: "02:60" } });
  fireEvent.blur(end);
  expect(end.value).toBe("02:12");
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.change(end, { target: { value: "02:13" } });
  fireEvent.blur(end);
  expect(onChange).toHaveBeenLastCalledWith({ start: 120, end: 133 });
  fireEvent.change(end, { target: { value: "02:50" } });
  fireEvent.blur(end);
  expect(onChange).toHaveBeenLastCalledWith({ start: 120, end: 140 });
});

it("accepts Arabic digits in the localized fields", () => {
  const onChange = renderTrim("ar", 120, 132);
  const end = screen.getByRole<HTMLInputElement>("textbox", { name: "\u0627\u0644\u0646\u0647\u0627\u064A\u0629" });
  fireEvent.change(end, { target: { value: "\u0660\u0662:\u0661\u0663" } });
  fireEvent.blur(end);
  expect(onChange).toHaveBeenCalledWith({ start: 120, end: 133 });
});

function editTimestamp(input: HTMLInputElement, inputType: string, data?: string) {
  fireEvent(input, new InputEvent("beforeinput", { inputType, data, cancelable: true, bubbles: true }));
}

it("overwrites digits, skips the colon, and replaces deleted selections with zeros", () => {
  const onChange = renderTrim("en", 120, 132);
  const end = screen.getByRole<HTMLInputElement>("textbox", { name: "End" });
  expect(end.inputMode).toBe("numeric");
  end.setSelectionRange(1, 1);
  editTimestamp(end, "insertText", "2");
  expect(end.selectionStart).toBe(3);
  editTimestamp(end, "insertText", "0");
  expect(end.value).toBe("02:02");
  editTimestamp(end, "deleteContentBackward");
  expect(end.selectionStart).toBe(3);
  end.setSelectionRange(1, 5);
  editTimestamp(end, "deleteContentForward");
  expect(end.value).toBe("00:00");
  end.setSelectionRange(0, 5);
  editTimestamp(end, "insertText", "0213");
  expect(end.value).toBe("02:13");
  fireEvent.blur(end);
  expect(onChange).toHaveBeenCalledWith({ start: 120, end: 133 });
});

it("refreshes both timestamp fields when the filmstrip moves", () => {
  const props = { frames: [], video: { current: null }, duration: 180, coverTime: null,
    poster: "", language: "en", disabled: false, onChange: vi.fn(), onScrub: vi.fn(), onCover: vi.fn() };
  const { rerender } = render(<VideoTrimEditor {...props} range={{ start: 120, end: 132 }}/>);
  rerender(<VideoTrimEditor {...props} range={{ start: 130.6, end: 142.6 }}/>);
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "Start" }).value).toBe("02:10");
  expect(screen.getByRole<HTMLInputElement>("textbox", { name: "End" }).value).toBe("02:22");
});
