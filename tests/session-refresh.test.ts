import { afterEach, expect, it, vi } from "vitest";
import { mainApiBaseUrl, requestJson } from "../src/api/httpClient";

const expired = vi.fn();
afterEach(() => {
  window.removeEventListener("inkfig:auth-expired", expired);
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("keeps a signed-in user signed in after an action-specific denial", async () => {
  const send = vi.fn().mockResolvedValue(new Response("{}", { status: 403 }));
  vi.stubGlobal("fetch", send);
  window.addEventListener("inkfig:auth-expired", expired);
  await expect(requestJson(mainApiBaseUrl, "POST", "/works/uploads")).rejects.toMatchObject({ status: 403 });
  expect(send).toHaveBeenCalledTimes(1);
  expect(expired).not.toHaveBeenCalled();
});

it.each([401, 503])("shares one refresh under the cross-tab lock and handles HTTP %i", async status => {
  const lock = vi.fn((_key: string, callback: () => Promise<boolean>) => callback());
  vi.stubGlobal("navigator", { locks: { request: lock } });
  const send = vi.fn(async (url: string) => new Response("{}", { status: url.endsWith("/auth/refresh") ? status : 401 }));
  vi.stubGlobal("fetch", send);
  window.addEventListener("inkfig:auth-expired", expired);
  const results = await Promise.allSettled(["like", "save"].map(action =>
    requestJson(mainApiBaseUrl, "PUT", "/works/example/" + action)));
  expect(results.every(r => r.status === "rejected")).toBe(true);
  expect(lock).toHaveBeenCalledTimes(1);
  expect(send.mock.calls.filter(([url]) => url.endsWith("/auth/refresh"))).toHaveLength(1);
  expect(expired).toHaveBeenCalledTimes(status === 401 ? 1 : 0);
});
