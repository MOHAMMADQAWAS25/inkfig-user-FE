import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { ActionSuccessFeedback } from "../src/features/layout/ActionSuccessFeedback";
import { useConfirmAction } from "../src/features/layout/useConfirmAction";

function Example({ run }: { run: () => Promise<void> }) {
  const confirmation = useConfirmAction();
  return <>
    <button onClick={() => confirmation.request({
      title: "Delete artwork", subject: "Moonlight", description: "Permanently remove this artwork.",
      danger: true, confirmLabel: "Delete", run, failure: "Try again.", success: "Artwork deleted.",
    })}>Open confirmation</button>
    {confirmation.dialog}
    <ActionSuccessFeedback />
  </>;
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("cancels without running the action and returns focus", () => {
  const run = vi.fn();
  render(<MemoryRouter><I18nProvider><Example run={run} /></I18nProvider></MemoryRouter>);
  const trigger = screen.getByRole("button", { name: "Open confirmation" });
  trigger.focus();
  fireEvent.click(trigger);
  const popup = screen.getByRole("dialog", { name: "Delete artwork" });
  const cancel = within(popup).getByRole("button", { name: "Cancel" });
  expect(document.activeElement).toBe(cancel);
  fireEvent.click(cancel);
  expect(run).not.toHaveBeenCalled();
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(trigger);
});

it("keeps failure in the dialog and shows success for two seconds after retry", async () => {
  vi.useFakeTimers();
  let resolve!: () => void;
  const run = vi.fn<() => Promise<void>>().mockRejectedValueOnce(new Error("Offline"))
    .mockImplementationOnce(() => new Promise<void>(done => { resolve = done; }));
  render(<MemoryRouter><I18nProvider><Example run={run} /></I18nProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Open confirmation" }));
  const popup = screen.getByRole("dialog", { name: "Delete artwork" });
  await act(async () => fireEvent.click(within(popup).getByRole("button", { name: "Delete" })));
  expect(within(popup).getByRole("alert").textContent).toBe("Try again.");
  expect(screen.queryByRole("status")).toBeNull();

  fireEvent.click(within(popup).getByRole("button", { name: "Delete" }));
  expect(within(popup).getByRole<HTMLButtonElement>("button", { name: "Working…" }).disabled).toBe(true);
  fireEvent(popup, new Event("cancel", { cancelable: true }));
  expect(screen.getByRole("dialog")).toBe(popup);
  await act(async () => resolve());
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.getByRole("status").textContent).toBe("Artwork deleted.");
  act(() => { vi.advanceTimersByTime(1999); });
  expect(screen.getByRole("status")).toBeTruthy();
  act(() => { vi.advanceTimersByTime(1); });
  expect(screen.queryByRole("status")).toBeNull();
});
