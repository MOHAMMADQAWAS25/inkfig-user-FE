import { useMobileViewport } from "../../lib/useMobileViewport";
import { VerificationAddress } from "./VerificationAddress";
import { describeFormError } from "../../api/describeActionError";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { VerificationLink } from "./VerificationLink";
import { Link, Navigate, useLocation } from "react-router-dom";

import { ApiError } from "../../api/httpClient";
import { RecoveryNotice } from "./RecoveryNotice";
import { AuthLogo } from "./AuthLogo";
import { useI18n } from "../../i18n/I18nProvider";
import { LanguageToggle } from "../../i18n/LanguageToggle";
import { ThemeToggle } from "../../theme/ThemeToggle";
import { useAuth } from "./AuthContext";
import {
  confirmPasswordReset,
  requestPasswordReset,
  verifyPasswordResetCode,
} from "./passwordResetApi";
import { PasswordField } from "./PasswordField";
import { ResetDestinationFields } from "./ResetDestinationFields";
import type { ResetDestination } from "./passwordResetApi";

type Stage = "email" | "destination" | "code" | "password" | "complete";

export function PasswordResetPage() {
  const mobile = useMobileViewport();
  const { session } = useAuth();
  const { language, t } = useI18n();
  const [stage, setStage] = useState<Stage>("email");
  const { state } = useLocation();
  const [email, setEmail] = useState<string>(() => typeof state?.email === "string" ? state.email : "");
  const [destination, setDestination] = useState<ResetDestination | undefined>("primary");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [throttled, setThrottled] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const address = email.trim().toLowerCase();
  const [lastAddress, setLastAddress] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [hourlyLimitReached, setHourlyLimitReached] = useState(false);

  const waiting = cooldown > 0 && address === lastAddress;

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(
      () => setCooldown((current) => Math.max(0, current - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [cooldown > 0]);

  if (session !== null) return <Navigate replace to={`/${language}`} />;

  async function sendCode(target?: ResetDestination) {
    if (isSubmitting || waiting) return;
    setUnavailable(false);
    setThrottled(false);
    setError("");
    setIsSubmitting(true);
    try {
      const response = target ? await requestPasswordReset(address, target) : await requestPasswordReset(address);
      if (response.destination_required) {
        setDestination(undefined);
        setStage("destination");
        return;
      }
      setLastAddress(address);
      setCooldown(response.resend_after_seconds);
      setHourlyLimitReached(response.hourly_limit_reached);
      setCode("");
      setStage("code");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) {
        setStage("email");
        setDestination(undefined);
        setCode("");
        setCooldown(0);
        setUnavailable(true);
      } else if (requestError instanceof ApiError && requestError.status === 429) {
        setLastAddress(address);
        setCooldown(requestError.retryAfterSeconds ?? 60);
        setHourlyLimitReached((requestError.retryAfterSeconds ?? 60) > 60);
        setThrottled(true);
      } else if (requestError instanceof ApiError && requestError.status === 423) setError(t("auth.adminSuspended"));
      else if (requestError instanceof ApiError && requestError.status === 422) setError(t("auth.emailHint"));
      else setError(describeFormError(requestError, t, t("auth.resetRequestFailed")));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const response = await verifyPasswordResetCode(email.trim().toLowerCase(), code);
      setResetToken(response.reset_token);
      setStage("password");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 410) setError(t("auth.resetCodeExpired"));
      else if (requestError instanceof ApiError && requestError.status === 429) setError(t("auth.tooManyAttempts"));
      else setError(describeFormError(requestError, t, t("auth.invalidResetCode")));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (password !== confirmation) {
      setError(t("auth.passwordMismatch"));
      return;
    }
    setIsSubmitting(true);
    try {
      await confirmPasswordReset(email.trim().toLowerCase(), resetToken, password, confirmation);
      setResetToken("");
      setStage("complete");
    } catch (requestError) {
      setError(describeFormError(requestError, t, t("auth.resetSessionExpired")));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-layout auth-photo-background auth-recovery">
      {!mobile && <div className="auth-theme-control auth-page-controls"><ThemeToggle /><LanguageToggle /></div>}
      <section className="auth-card login-card auth-enter-from-end" aria-labelledby="reset-title">
        {mobile && <div className="login-inline-controls"><ThemeToggle /><LanguageToggle /></div>}
        <AuthLogo />
        <h1 id="reset-title">{t("auth.resetPassword")}</h1>
        {stage === "complete" ? (
          <div className="success-panel" role="status">
            <p>{t("auth.resetComplete")}</p>
            <Link className="primary-button button-link" to={`/${language}/login`}>{t("auth.continueToLogin")}</Link>
          </div>
        ) : stage === "email" ? (
          <form className="form-stack" onSubmit={event => { event.preventDefault(); void sendCode(destination); }}>
            <p className="muted-text">{t("auth.resetInstructions")}</p>
            <label><span>{t("auth.email")}</span><input required autoComplete="email" dir="ltr" type="email" maxLength={254} readOnly={isSubmitting} value={email} onChange={(event) => { setEmail(event.target.value); setUnavailable(false); setError(""); }} /></label>
            <ResetDestinationFields value={destination} onChange={setDestination} disabled={isSubmitting} />
            {unavailable && <RecoveryNotice flow="reset" email={address} />}
            {error && <p className="form-message error-message" role="alert">{error}</p>}
            {throttled && waiting && !error && <p className="form-message error-message" role="alert">{t("auth.waitForCode")}</p>}
            <button className="primary-button" disabled={isSubmitting || waiting} type="submit">
              {waiting ? t("auth.resendIn") + " " + formatWait(cooldown) : t(isSubmitting ? "auth.sendingResetCode" : "auth.sendResetCode")}
            </button>
            {waiting && <button type="button" className="secondary-button" onClick={() => setStage("code")}>{t("auth.haveCode")}</button>}
          </form>
        ) : stage === "destination" ? (
          <form className="form-stack" onSubmit={event => { event.preventDefault(); if (destination) void sendCode(destination); }}>
            <ResetDestinationFields value={destination} onChange={setDestination} disabled={isSubmitting} />
            {error && <p className="form-message error-message" role="alert">{error}</p>}
            {throttled && waiting && !error && <p className="form-message error-message" role="alert">{t("auth.waitForCode")}</p>}
            <button className="primary-button" disabled={isSubmitting || waiting || !destination} type="submit">{waiting ? t("auth.resendIn") + " " + formatWait(cooldown) : t(isSubmitting ? "auth.sendingResetCode" : "auth.sendResetCode")}</button>
            {waiting && <button type="button" className="secondary-button" onClick={() => setStage("code")}>{t("auth.haveCode")}</button>}
          </form>
        ) : stage === "code" ? (
          <form className="form-stack" onSubmit={submitCode}>
            <p role="status" className="muted-text">{t("auth.resetCodeSent")}</p>
            <VerificationAddress address={address} busy={isSubmitting} onChange={() => {
                setCode("");
                setError("");
                setStage("email");
              }} />
            <label><span>{t("auth.verificationCode")}</span><input className="verification-code-input" required autoComplete="one-time-code" dir="ltr" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} minLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} /></label>
            {error && <p className="form-message error-message" role="alert">{error}</p>}
            {throttled && waiting && !error && <p className="form-message error-message" role="alert">{t("auth.waitForCode")}</p>}
            {!throttled && hourlyLimitReached && cooldown > 0 && !error && <p className="form-message error-message" role="status">{t("auth.hourlyEmailLimit")}</p>}
            <button className="primary-button" disabled={isSubmitting || code.length !== 6} type="submit">{isSubmitting ? t("auth.verifying") : t("auth.verifyResetCode")}</button>
            <button className="secondary-button" disabled={isSubmitting || cooldown > 0} type="button" onClick={() => void sendCode(destination)}>
              {cooldown > 0 ? `${t("auth.resendIn")} ${formatWait(cooldown)}` : t("auth.requestNewCode")}
            </button>
          </form>
        ) : (
          <form className="form-stack" onSubmit={submitPassword}>
            <p className="muted-text">{t("auth.chooseNewPassword")}</p>
            <PasswordField autoComplete="new-password" label={t("auth.password")} name="password" value={password} onChange={setPassword} />
            <PasswordField autoComplete="new-password" label={t("auth.confirmPassword")} name="password_confirmation" value={confirmation} onChange={setConfirmation} />
            {error && <p className="form-message error-message" role="alert">{error}</p>}
            <button className="primary-button" disabled={isSubmitting} type="submit">{isSubmitting ? t("auth.resettingPassword") : t("auth.resetPassword")}</button>
          </form>
        )}
        {!unavailable && (stage === "email" || stage === "code") && <VerificationLink email={email} from="reset-password" />}
        {stage !== "complete" && <p className="auth-switch"><Link to={`/${language}/login`}>{t("auth.backToLogin")}</Link></p>}
      </section>
    </main>
  );
}

function formatWait(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes}m`;
}
