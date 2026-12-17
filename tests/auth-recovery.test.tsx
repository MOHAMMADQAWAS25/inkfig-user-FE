import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { AppRouter } from "../src/app/AppRouter";
import { I18nProvider } from "../src/i18n/I18nProvider";
import { ThemeProvider } from "../src/theme/ThemeProvider";
import { ApiError } from "../src/api/httpClient";
import { loginUser } from "../src/features/auth/authenticationApi";
import { resendVerification, verifyEmail } from "../src/features/auth/registrationApi";
import { requestPasswordReset } from "../src/features/auth/passwordResetApi";

vi.mock("../src/features/auth/AuthContext", () => ({ useAuth: () => ({ session: null, setSession: vi.fn() }) }));
vi.mock("../src/features/auth/authenticationApi", () => ({ loginUser: vi.fn() }));
vi.mock("../src/features/auth/registrationApi", () => ({ resendVerification: vi.fn(), verifyEmail: vi.fn() }));
vi.mock("../src/features/auth/passwordResetApi", () => ({ requestPasswordReset: vi.fn() }));

afterEach(() => { cleanup(); vi.resetAllMocks(); localStorage.clear(); });
const email = "test@hebron.edu";
const reply = { email, expires_in_seconds: 600, resend_after_seconds: 60, hourly_limit_reached: false };
function mount(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><I18nProvider><ThemeProvider><AppRouter /></ThemeProvider></I18nProvider></MemoryRouter>);
}
function fill(selector: string, value: string) {
  fireEvent.change(document.querySelector(selector)!, { target: { value } });
}
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const link = (name: string) => fireEvent.click(screen.getByRole("link", { name }));

it("keeps invalid credentials generic and offers explicit verification only after the password check", async () => {
  vi.mocked(loginUser).mockRejectedValueOnce(new ApiError(401, "")).mockRejectedValueOnce(new ApiError(403, ""));
  mount("/en/login");
  fill("input[type=email]", email);
  fill("input[type=password]", "fake-password");
  click("Sign in");
  expect((await screen.findByRole("alert")).textContent).toContain("Invalid email or password");
  expect(screen.getByRole("link", { name: "Verify now" })).toBeTruthy();
  click("Sign in");
  await screen.findByText("Verify your email before signing in.");
  link("Verify email");
  expect(screen.getByDisplayValue(email)).toBeTruthy();
  expect(resendVerification).not.toHaveBeenCalled();
  expect(document.body.textContent).not.toContain("fake-password");
});

it("returns to password reset without sending another email or creating a session", async () => {
  vi.mocked(requestPasswordReset).mockResolvedValue({ ...reply, message: "" });
  vi.mocked(resendVerification).mockResolvedValue(reply);
  vi.mocked(verifyEmail).mockResolvedValue({ email, verified: true });
  mount("/en/reset-password");
  fill("input[type=email]", email);
  click("Send reset code");
  await screen.findByText(/If an eligible account exists/);
  link("Verify now");
  expect(resendVerification).not.toHaveBeenCalled();
  click("Send verification code");
  await screen.findByText(/If your registration is pending/);
  expect(resendVerification).toHaveBeenCalledExactlyOnceWith(email);
  fill("input[autocomplete=one-time-code]", "123456");
  click("Verify email");
  await screen.findByText("Continue to password reset");
  link("Continue to password reset");
  expect(screen.getByDisplayValue(email)).toBeTruthy();
  expect(requestPasswordReset).toHaveBeenCalledTimes(1);
  expect(loginUser).not.toHaveBeenCalled();
});

it("lets a returning artist use an existing code and clears it on address change", async () => {
  vi.mocked(verifyEmail).mockRejectedValueOnce(new ApiError(410, ""));
  mount("/en/verify-email");
  fill("input[type=email]", email);
  click("I already have a code");
  fill("input[autocomplete=one-time-code]", "123456");
  click("Verify email");
  expect((await screen.findByRole("alert")).textContent).toContain("expired");
  click("Use a different email");
  fill("input[type=email]", "other@hebron.edu");
  click("I already have a code");
  expect(screen.queryByDisplayValue("123456")).toBeNull();
  expect(resendVerification).not.toHaveBeenCalled();
});

it("retains the verification destination and draft on Arabic and English switches", () => {
  mount("/en/reset-password");
  fill("input[type=email]", email);
  link("Verify now");
  click("Switch to Arabic");
  expect(screen.getByDisplayValue(email)).toBeTruthy();
  expect(screen.getByRole("button", {name:"إرسال رمز التأكيد"})).toBeTruthy();
  expect(screen.getByRole("link", {name:"العودة إلى إعادة تعيين كلمة المرور"}).getAttribute("href")).toBe("/ar/reset-password");
  expect(resendVerification).not.toHaveBeenCalled();
});

it("keeps the cooldown on the same address and returns verified users to sign in", async () => {
  vi.mocked(resendVerification).mockResolvedValue(reply);
  vi.mocked(verifyEmail).mockResolvedValue({ email, verified: true });
  mount("/en/verify-email");
  fill("input[type=email]", email);
  click("Send verification code");
  await screen.findByText("Use a different email");
  click("Use a different email");
  const button = screen.getByRole<HTMLButtonElement>("button", { name: /resend available/i });
  expect(button.disabled).toBe(true);
  fill("input[type=email]", "other@hebron.edu");
  expect(button.disabled).toBe(false);
  fill("input[type=email]", email);
  click("I already have a code");
  fill("input[autocomplete=one-time-code]", "123456");
  click("Verify email");
  await screen.findByText("Continue to sign in");
  link("Continue to sign in");
  expect(screen.getByDisplayValue(email)).toBeTruthy();
  expect(loginUser).not.toHaveBeenCalled();
  expect(resendVerification).toHaveBeenCalledTimes(1);
});
