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
  await screen.findByText(/Enter the latest 6-digit reset code/);
  link("Verify now");
  expect(resendVerification).not.toHaveBeenCalled();
  click("Send verification code");
  await screen.findByText(/Enter the latest 6-digit verification code/);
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

it("recovers from an unavailable reset without assuming delivery or sending verification automatically", async () => {
  vi.mocked(requestPasswordReset).mockRejectedValueOnce(new ApiError(409, ""));
  mount("/en/reset-password");
  fill("input[type=email]", email);
  click("Send reset code");
  const notice = await screen.findByRole("alert");
  expect(notice.textContent).toContain("We couldn’t send a reset code. Check your email address or verify your account first.");
  expect(screen.getByRole("link", {name: "Sign up"}).getAttribute("href")).toBe("/en/signup");
  expect(document.querySelector("[autocomplete=one-time-code]")).toBeNull();
  expect(screen.queryByText(/Resend available/i)).toBeNull();
  link("Verify email");
  expect(screen.getByDisplayValue(email)).toBeTruthy();
  expect(resendVerification).not.toHaveBeenCalled();
  expect(screen.getByRole("link", {name: "Back to password reset"})).toBeTruthy();
});

it("shows the combined verification hint, translates it and clears it when editing", async () => {
  vi.mocked(resendVerification).mockRejectedValueOnce(new ApiError(404, ""));
  mount("/en/verify-email");
  fill("input[type=email]", email);
  click("Send verification code");
  expect((await screen.findByRole("alert")).textContent).toContain("No pending verification was found. Check your email address or try signing in.");
  expect(screen.getByRole("link", {name: "Sign in"}).getAttribute("href")).toBe("/en/login");
  expect(screen.getByRole("link", {name: "Sign up"}).getAttribute("href")).toBe("/en/signup");
  expect(document.querySelector("[autocomplete=one-time-code]")).toBeNull();
  expect(screen.queryByText(/Resend available/i)).toBeNull();
  click("Switch to Arabic");
  expect(screen.getByRole("alert").textContent).toContain("لا يوجد طلب تأكيد معلّق");
  fill("input[type=email]", "other@hebron.edu");
  expect(screen.queryByRole("alert")).toBeNull();
});

it("returns from code entry when a verification is no longer pending", async () => {
  vi.mocked(resendVerification).mockRejectedValueOnce(new ApiError(404, ""));
  mount("/en/verify-email");
  fill("input[type=email]", email);
  click("I already have a code");
  fill("input[autocomplete=one-time-code]", "123456");
  click("Resend code");
  await screen.findByText(/No pending verification/);
  expect(screen.queryByDisplayValue("123456")).toBeNull();
  link("Sign in");
  expect(screen.getByDisplayValue(email)).toBeTruthy();
});

it.each(["reset-password", "verify-email"])("shows a wait message for %s throttling and allows a different address", async path => {
  const failure = new ApiError(429, "", 38);
  vi.mocked(requestPasswordReset).mockRejectedValueOnce(failure);
  vi.mocked(resendVerification).mockRejectedValueOnce(failure);
  mount("/en/" + path);
  fill("input[type=email]", email);
  click(path === "reset-password" ? "Send reset code" : "Send verification code");
  expect((await screen.findByRole("alert")).textContent).toContain("Please wait");
  expect(screen.getByRole<HTMLButtonElement>("button", {name: /38s/}).disabled).toBe(true);
  expect(document.querySelector("[autocomplete=one-time-code]")).toBeNull();
  fill("input[type=email]", "other@hebron.edu");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.queryByText(/38s/)).toBeNull();
});

it("checks the email before entering an existing code without sending email", () => {
  mount("/en/verify-email");
  const button = screen.getByRole<HTMLButtonElement>("button", { name: "I already have a code" });
  expect(button.disabled).toBe(false);
  expect(button.type).toBe("button");
  fireEvent.click(button);
  expect(document.querySelector("[autocomplete=one-time-code]")).toBeNull();
  fill("input[type=email]", email);
  fireEvent.click(button);
  expect(document.querySelector("[autocomplete=one-time-code]")).toBeTruthy();
  expect(resendVerification).not.toHaveBeenCalled();
});
