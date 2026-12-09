import { expect, it } from "vitest";
import { moveTrim, validTrim } from "../src/features/works/videoTrim";

it("slides a 20-second clip anywhere without changing its length or exceeding the source", () => {
  expect(moveTrim({ start: 0, end: 20 }, "window", 35, 60)).toEqual({ start: 35, end: 55 });
  expect(moveTrim({ start: 0, end: 20 }, "window", 70, 60)).toEqual({ start: 40, end: 60 });
  expect(moveTrim({ start: 40, end: 60 }, "window", -100, 60)).toEqual({ start: 0, end: 20 });
});

it("clamps either handle to the 20-second limit and rejects invalid exports", () => {
  expect(moveTrim({ start: 12, end: 29 }, "end", 30, 60)).toEqual({ start: 12, end: 32 });
  expect(moveTrim({ start: 12, end: 29 }, "start", -30, 60)).toEqual({ start: 9, end: 29 });
  expect(validTrim({ start: 12, end: 32 }, 38)).toBe(true);
  expect(validTrim({ start: 12, end: 32.1 }, 38)).toBe(false);
  expect(validTrim({ start: 20, end: 20 }, 38)).toBe(false);
  expect(validTrim({ start: 20, end: 39 }, 38)).toBe(false);
});

it("keeps trim selections at least one second long", () => {
  expect(moveTrim({ start: 2, end: 5 }, "start", 10, 30)).toEqual({ start: 4, end: 5 });
  expect(moveTrim({ start: 2, end: 5 }, "end", -10, 30)).toEqual({ start: 2, end: 3 });
  expect(validTrim({ start: 2, end: 3 }, 30)).toBe(true);
  expect(validTrim({ start: 2, end: 2.99 }, 30)).toBe(false);
});
