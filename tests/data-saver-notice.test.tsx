import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Link } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { DataSaverSettings } from "../src/features/settings/DataSaverSettings";
import { setDataSaver, useDataSaver } from "../src/lib/mediaPreference";
import { DataSaverNotice } from "../src/features/notifications/DataSaverNotice";

function Controls() {
  const active = useDataSaver();
  return <><DataSaverSettings /><div data-testid="saving">{String(active)}</div></>;
}

function mount(effectiveType = "4g", saveData = false) {
  vi.useFakeTimers();
  const connection = Object.assign(new EventTarget(), { saveData, effectiveType });
  Object.defineProperty(navigator, "connection", { configurable: true, value: connection });
  render(<StrictMode><MemoryRouter initialEntries={["/en/"]}>
    <I18nProvider><Controls /><DataSaverNotice /><Link to="/ar/exhibitions">Next</Link></I18nProvider>
  </MemoryRouter></StrictMode>);
  return (speed: string, reduced = false) => act(() => {
    connection.effectiveType = speed;
    connection.saveData = reduced;
    connection.dispatchEvent(new Event("change"));
  });
}
afterEach(() => {
  cleanup();
  setDataSaver("off");
  Reflect.deleteProperty(navigator, "connection");
  vi.useRealTimers();
});

it("shows for five seconds per continuous automatic activation across routes and languages", () => {
  setDataSaver("automatic");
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
  act(() => setDataSaver("on"));
  change("2g");
  act(() => setDataSaver("off"));
  expect(screen.queryByRole("status")).toBeNull();
  change("3g");
  act(() => setDataSaver("automatic"));
  change("slow-2g");
  expect(screen.getByRole("status")).toBeTruthy();
  change("4g");
  expect(screen.queryByRole("status")).toBeNull();
});

it("defaults to Off even on 2g and only reacts to the network in Automatic", () => {
  const change = mount("2g", true);
  const active = () => screen.getByTestId("saving").textContent;
  expect(screen.getByRole<HTMLInputElement>("radio", {name: "Off"}).checked).toBe(true);
  expect(active()).toBe("false");
  expect(screen.queryByRole("status")).toBeNull();
  fireEvent.click(screen.getByText("On"));
  change("4g");
  expect(active()).toBe("true");
  expect(screen.queryByRole("status")).toBeNull();
  fireEvent.click(screen.getByText("Automatic"));
  expect(active()).toBe("false");
  change("slow-2g");
  expect(active()).toBe("true");
  const link = screen.getByRole("link", {name: /Settings/});
  expect(link.getAttribute("href")).toBe("/en/settings#data-saver");
  fireEvent.click(link);
  expect(screen.queryByRole("status")).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("radio", {name: "Automatic"}));
  change("4g");
  expect(active()).toBe("false");
  change("4g", true);
  expect(active()).toBe("true");
  fireEvent.click(screen.getByText("Off"));
  expect(active()).toBe("false");
  expect(screen.queryByRole("status")).toBeNull();
});

it("syncs saved modes across tabs and falls back to Off when cleared", () => {
  mount("slow-2g");
  function sync(value: string | null) {
    const key = "inkfig.data-saver.v1";
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
    act(() => { window.dispatchEvent(new StorageEvent("storage", {key})); });
  }
  sync("1");
  expect(screen.getByRole<HTMLInputElement>("radio", { name: "On" }).checked).toBe(true);
  expect(screen.queryByRole("status")).toBeNull();
  sync("automatic");
  expect(screen.getByRole("status")).toBeTruthy();
  sync(null);
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByTestId("saving").textContent).toBe("false");
});
