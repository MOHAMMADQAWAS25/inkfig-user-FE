// @vitest-environment jsdom
import React, { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { PageBoundary, reservePageReload } from "../src/app/PageBoundary";
import { I18nProvider } from "../src/i18n/I18nProvider";

const job = vi.hoisted(() => ({ locked: false, hasPendingWork: vi.fn(() => false) }));
vi.mock("../src/features/works/VideoUploadProvider", () => ({ useVideoUpload: () => job }));

const asset = "Failed to fetch dynamically imported module: https://example.test/assets/SettingsPage-old.js";
function Broken({ message }: { message: string }): never { throw new TypeError(message); }

function showFailure(message = asset, locale = "en") {
  return render(<StrictMode><MemoryRouter initialEntries={[`/${locale}/settings`]}>
    <I18nProvider><Routes>
      <Route path="/:language/settings" element={<PageBoundary><Broken message={message}/></PageBoundary>} />
      <Route path="/:language" element={<p>Home loaded</p>} />
    </Routes></I18nProvider>
  </MemoryRouter></StrictMode>);
}

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  job.locked = false;
  job.hasPendingWork.mockReturnValue(false);
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  sessionStorage.clear();
});

describe("page recovery", () => {
  it.each([asset, "error loading dynamically imported module: /assets/profile.js",
    "Importing a module script failed.", "Unable to preload CSS for /assets/work.css"])(
    "reserves a single reload for %s", message => {
      const writes = vi.spyOn(Storage.prototype, "setItem");
      showFailure(message);
      cleanup();
      showFailure(message);
      expect(writes.mock.calls.filter(([key]) => key === "inkfig.page-recovery")).toHaveLength(1);
      expect((screen.getByRole("button", { name: "Reload page" }) as HTMLButtonElement).disabled).toBe(false);
    },
  );

  it("allows a later recovery without storing the URL", () => {
    vi.useFakeTimers();
    expect(reservePageReload()).toBe(true);
    expect(sessionStorage.getItem("inkfig.page-recovery")).toMatch(/^\d+$/);
    expect(reservePageReload()).toBe(false);
    vi.advanceTimersByTime(300_000);
    expect(reservePageReload()).toBe(true);
  });

  it("leaves ordinary errors to manual recovery and supports Home", () => {
    showFailure("Failed to fetch");
    expect(sessionStorage.getItem("inkfig.page-recovery")).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "Home" }));
    expect(screen.getByText("Home loaded")).toBeTruthy();
  });

  it("prevents a reload during an upload", () => {
    job.locked = true;
    showFailure();
    expect((screen.getByRole("button") as HTMLButtonElement).disabled).toBe(true);
    expect(sessionStorage.getItem("inkfig.page-recovery")).toBeNull();
  });
  it("preserves a pending draft", () => {
    job.hasPendingWork.mockReturnValue(true);
    showFailure();
    expect(screen.getByText(/unsaved upload/)).toBeTruthy();
    expect(sessionStorage.getItem("inkfig.page-recovery")).toBeNull();
  });
  it("preserves a form still mounted behind an artwork", () => {
    render(<form><textarea defaultValue="Draft" /></form>);
    showFailure();
    expect(screen.getByDisplayValue("Draft")).toBeTruthy();
    expect(sessionStorage.getItem("inkfig.page-recovery")).toBeNull();
  });
  it("shows Arabic recovery without reloading offline", () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    showFailure(asset, "ar");
    expect(screen.getByRole("link").getAttribute("href")).toBe("/ar");
    expect(screen.getByText("إعادة تحميل الصفحة")).toBeTruthy();
    expect(sessionStorage.getItem("inkfig.page-recovery")).toBeNull();
  });
  it("does not reload when session storage is blocked", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("denied"); });
    expect(reservePageReload()).toBe(false);
  });
});
