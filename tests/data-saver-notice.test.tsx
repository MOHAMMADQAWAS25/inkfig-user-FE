import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Link } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { setDataSaver } from "../src/lib/mediaPreference";
import { DataSaverNotice } from "../src/features/notifications/DataSaverNotice";

function mount(effectiveType = "4g", saveData = false) {
  vi.useFakeTimers();
  const connection = Object.assign(new EventTarget(), { saveData, effectiveType });
  Object.defineProperty(navigator, "connection", { configurable: true, value: connection });
  render(<StrictMode><MemoryRouter initialEntries={["/en/"]}>
    <I18nProvider><DataSaverNotice /><Link to="/ar/exhibitions">Next</Link></I18nProvider>
  </MemoryRouter></StrictMode>);
  return (speed: string, reduced = false) => act(() => {
    connection.effectiveType = speed;
    connection.saveData = reduced;
    connection.dispatchEvent(new Event("change"));
  });
}
afterEach(() => {
  cleanup();
  setDataSaver(false);
  Reflect.deleteProperty(navigator, "connection");
  vi.useRealTimers();
});

it("shows for five seconds per continuous automatic activation across routes and languages", () => {
  const change = mount("2g");
  expect(screen.getAllByRole("status")).toHaveLength(1);
  expect(screen.getByText("Data Saver enabled automatically")).toBeTruthy();
  act(() => { vi.advanceTimersByTime(3000); });
  change("slow-2g");
  fireEvent.click(screen.getByText("Next"));
  expect(screen.getByText("تم تفعيل توفير البيانات تلقائيًا")).toBeTruthy();
  act(() => { vi.advanceTimersByTime(1999); });
  expect(screen.getByRole("status")).toBeTruthy();
  act(() => { vi.advanceTimersByTime(1); });
  expect(screen.queryByRole("status")).toBeNull();
  change("2g", true);
  expect(screen.queryByRole("status")).toBeNull();
  change("4g");
  change("4g", true);
  expect(screen.getByRole("status")).toBeTruthy();
  fireEvent.click(screen.getByRole("button"));
  change("slow-2g");
  expect(screen.queryByRole("status")).toBeNull();
});

it("stays silent for manual changes and hides immediately when the connection recovers", () => {
  const change = mount();
  expect(screen.queryByRole("status")).toBeNull();
  act(() => setDataSaver(true));
  change("2g");
  act(() => setDataSaver(false));
  expect(screen.queryByRole("status")).toBeNull();
  change("3g");
  change("slow-2g");
  expect(screen.getByRole("status")).toBeTruthy();
  change("4g");
  expect(screen.queryByRole("status")).toBeNull();
});
