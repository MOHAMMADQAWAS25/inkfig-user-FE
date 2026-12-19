import React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it, vi } from "vitest";
import { AuthProvider, useAuth } from "../src/features/auth/AuthContext";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { requestJson } from "../src/api/httpClient";

vi.mock("../src/api/httpClient", async importOriginal => ({
  ...await importOriginal<typeof import("../src/api/httpClient")>(), requestJson: vi.fn(),
}));
afterEach(() => { cleanup(); vi.useRealTimers(); localStorage.clear(); vi.resetAllMocks(); });

function Probe() {
  const {session} = useAuth();
  return <output>{session?.permissions.join(",") || "none"}</output>;
}

it("refreshes custom grants, clears private data and recovers from a missed event", async () => {
  vi.useFakeTimers();
  const role = "custom_" + "a".repeat(32);
  localStorage.setItem("inkfig.auth-session", JSON.stringify({
    userId:"member", fullName:"Member", email:"member@example.test", role, permissions:["profile.read_own"],
  }));
  const client = new QueryClient();
  client.setQueryData(["private"], "data");
  let permissions = ["profile.read_own", "reports.manage"];
  vi.mocked(requestJson).mockImplementation(async () => ({status:200, data:{user_id:"member", role, permissions}}));
  render(<MemoryRouter><QueryClientProvider client={client}><I18nProvider>
    <AuthProvider><Probe/></AuthProvider>
  </I18nProvider></QueryClientProvider></MemoryRouter>);
  await act(async () => { window.dispatchEvent(new Event("inkfig:access-changed")); });
  expect(screen.getByText("profile.read_own,reports.manage")).toBeTruthy();
  expect(client.getQueryData(["private"])).toBeUndefined();
  permissions = [];
  await act(async () => { await vi.advanceTimersByTimeAsync(60000); });
  expect(screen.getByText("none")).toBeTruthy();
  expect(JSON.parse(localStorage.getItem("inkfig.auth-session")!).permissions).toEqual([]);
  permissions = ["works.like"];
  await act(async () => { await vi.advanceTimersByTimeAsync(60000); });
  expect(screen.getByText("works.like")).toBeTruthy();
});
