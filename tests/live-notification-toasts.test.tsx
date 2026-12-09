import { act, cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { LiveNotificationToasts, notificationReceived, notificationSocketReady } from "../src/features/notifications/LiveNotificationToasts";
import { getNotifications, type NotificationItem } from "../src/features/notifications/notificationApi";

vi.mock("../src/features/notifications/notificationApi", async importOriginal => ({
  ...await importOriginal<typeof import("../src/features/notifications/notificationApi")>(),
  getNotifications: vi.fn(),
}));

afterEach(() => { cleanup(); vi.useRealTimers(); vi.resetAllMocks(); });

it("shows new notifications once, coalesces events and dismisses automatically", async () => {
  vi.useFakeTimers();
  const item: NotificationItem = {
    notification_id: "old", event_type: "like", actor_user_id: "artist",
    actor_name: "Artist", actor_avatar_url: null, work_id: "work",
    work_title: "Old artwork", created_at: "2026-12-08T20:00:00Z", read: false,
  };
  const old = { items: [item], unread_count: 1, next_cursor: null };
  const fresh = { items: [{ ...item, notification_id: "new", work_title: "New artwork" }, item], unread_count: 2, next_cursor: null };
  vi.mocked(getNotifications).mockResolvedValueOnce(old).mockResolvedValue(fresh);
  render(<MemoryRouter initialEntries={["/en"]}><I18nProvider><LiveNotificationToasts/></I18nProvider></MemoryRouter>);

  await act(async () => { window.dispatchEvent(new Event(notificationSocketReady)); });
  expect(screen.queryByText("Old artwork")).toBeNull();

  await act(async () => {
    window.dispatchEvent(new Event(notificationReceived));
    window.dispatchEvent(new Event(notificationReceived));
    await vi.advanceTimersByTimeAsync(150);
  });
  expect(getNotifications).toHaveBeenCalledTimes(2);
  expect(getNotifications).toHaveBeenLastCalledWith(undefined, 5);
  expect(screen.getByText("New artwork")).toBeTruthy();
  expect(screen.queryByText("Old artwork")).toBeNull();

  await act(async () => {
    window.dispatchEvent(new Event(notificationReceived));
    await vi.advanceTimersByTimeAsync(150);
  });
  expect(screen.getAllByText("New artwork")).toHaveLength(1);
  await act(async () => { await vi.advanceTimersByTimeAsync(14_849); });
  expect(screen.getByText("New artwork")).toBeTruthy();
  await act(async () => { await vi.advanceTimersByTimeAsync(1); });
  expect(screen.queryByText("New artwork")).toBeNull();
});

it("shows the deleted title and moderation reason after a live notification event", async () => {
  vi.useFakeTimers();
  const item: NotificationItem = {
    notification_id: "deleted", event_type: "work_deleted", actor_user_id: "moderator",
    actor_name: "Moderator", actor_avatar_url: null, work_id: null,
    work_title: "Forest study", decision_reason: "The image violated the exhibition rules.",
    created_at: "2026-12-09T20:00:00Z", read: false,
  };
  vi.mocked(getNotifications)
    .mockResolvedValueOnce({ items: [], unread_count: 0, next_cursor: null })
    .mockResolvedValue({ items: [item], unread_count: 1, next_cursor: null });
  const { container } = render(<MemoryRouter initialEntries={["/en"]}><I18nProvider><LiveNotificationToasts/></I18nProvider></MemoryRouter>);

  await act(async () => { window.dispatchEvent(new Event(notificationSocketReady)); });
  await act(async () => {
    window.dispatchEvent(new Event(notificationReceived));
    await vi.advanceTimersByTimeAsync(150);
  });

  expect(screen.getByText("Your artwork was deleted by a moderator.")).toBeTruthy();
  expect(screen.getByText("Forest study").closest("a")).toBeNull();
  expect(screen.getByText("The image violated the exhibition rules.")).toBeTruthy();
  expect(container.querySelector("a[href*='/artwork/']")).toBeNull();
});
