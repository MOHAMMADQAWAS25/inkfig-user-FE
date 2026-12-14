import { afterEach, expect, it } from "vitest";
import { loadStartupSession } from "../src/features/auth/AuthContext";

const key = "inkfig.auth-session";
afterEach(() => localStorage.removeItem(key));

it.each(["admin", "system_administrator"])("clears stale report creation access for %s only", role => {
  const retained = ["reports.manage", "works.upload"];
  if (role === "system_administrator") retained.push("system.manage");
  localStorage.setItem(key, JSON.stringify({
    userId: "me", role, fullName: "Test", email: "test@example.com",
    permissions: ["reports.create", ...retained],
  }));
  expect(loadStartupSession()?.permissions).toEqual(retained);
  expect(JSON.parse(localStorage.getItem(key)!).permissions).toEqual(retained);
});

it.each(["user", "supervisor"])("retains report creation for %s", role => {
  localStorage.setItem(key, JSON.stringify({
    userId: "me", role, fullName: "Test", email: "test@example.com",
    permissions: ["reports.create"],
  }));
  expect(loadStartupSession()?.permissions).toEqual(["reports.create"]);
});
