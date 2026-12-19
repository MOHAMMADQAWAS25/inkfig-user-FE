import { afterEach, expect, it } from "vitest";
import { loadStartupSession } from "../src/features/auth/AuthContext";

const key = "inkfig.auth-session";
afterEach(() => localStorage.removeItem(key));

it.each(["admin", "system_administrator"])("preserves the current report and upload grants for %s", role => {
  const retained = ["reports.create", "works.upload", "reports.manage"];
  if (role === "system_administrator") retained.push("system.manage");
  localStorage.setItem(key, JSON.stringify({
    userId: "me", role, fullName: "Test", email: "test@example.com",
    permissions: retained,
  }));
  // Previously the client silently restored both of these grants on reload.
  expect(loadStartupSession()?.permissions).not.toContain("works.edit_own");
  expect(loadStartupSession()?.permissions).not.toContain("works.delete_own");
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
