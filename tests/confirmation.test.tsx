import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { isExhibitionDeletionBlocked } from "../src/api/describeActionError";
import { ApiError, requestJson } from "../src/api/httpClient";
import { validateWorkLinks } from "../src/features/works/workLinkValidation";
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
      danger: true, confirmLabel: "Delete", dismissOnFailure: isExhibitionDeletionBlocked, run, failure: "Try again.", success: "Artwork deleted.",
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

it("explains an approved exhibition block in the error toast", async () => {
  const run = vi.fn().mockRejectedValue(new ApiError(409, "Request removal from approved exhibitions before deleting this work."));
  render(<MemoryRouter><I18nProvider><Example run={run} /></I18nProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole("button", { name: "Open confirmation" }));
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Delete" })));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByRole("alert").textContent).toContain("Go to My Submissions");
});

it("accepts five artwork links and explains excess or duplicate links", () => {
  const links = Array.from({ length: 5 }, (_, i) => ({ url: `https://example.com/${i}` }));
  expect(validateWorkLinks(links)).toBeNull();
  expect(validateWorkLinks([...links, { url: "https://example.com/5" }])).toBe("works.linkLimit");
  expect(validateWorkLinks([links[0], links[0]])).toBe("works.duplicateLink");
  expect(validateWorkLinks([{ url: "", label: "Title" }])).toBe("works.missingLinkUrl");
});

it("converts API validation and non-JSON failures into readable messages", async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response(JSON.stringify({ detail: [{ loc: ["body", "file_size"], msg: "Must be greater than zero", input: 0 }] }), { status: 422 }))
    .mockResolvedValueOnce(new Response("<html>Error page</html>", { status: 502 }));
  vi.stubGlobal("fetch", fetch);
  try {
    await expect(requestJson("https://example.com", "POST", "/work")).rejects.toMatchObject({
      status: 422, message: "file size: Must be greater than zero",
    });
    await expect(requestJson("https://example.com", "POST", "/work")).rejects.toMatchObject({
      status: 502, message: "",
    });
  } finally {
    vi.unstubAllGlobals();
  }
});
