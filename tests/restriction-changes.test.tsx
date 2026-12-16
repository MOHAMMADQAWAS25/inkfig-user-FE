import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import type { NotificationItem } from "../src/features/notifications/notificationApi";
import { notifyRestrictionChanges, useRestrictionRevision } from "../src/features/notifications/restrictionChanges";

afterEach(cleanup);

it("limits exhibition rechecks to affected shows and combines overlapping notices", () => {
  const first = renderHook(() => useRestrictionRevision("participation", "one"));
  const second = renderHook(() => useRestrictionRevision("participation", "two"));
  const change = (scope: string, id?: string) => ({
    event_type: "restriction", exhibition_id: id, restriction: {scope}
  } as NotificationItem);
  act(() => notifyRestrictionChanges([change("reporting"), change("publishing"), {event_type:"like"} as NotificationItem]));
  expect(first.result.current).toBe(0);
  act(() => notifyRestrictionChanges([change("single", "one")]));
  expect(first.result.current).toBe(1);
  expect(second.result.current).toBe(0);
  act(() => notifyRestrictionChanges([change("single", "one"), change("participation")]));
  expect(first.result.current).toBe(2);
  expect(second.result.current).toBe(1);
});
