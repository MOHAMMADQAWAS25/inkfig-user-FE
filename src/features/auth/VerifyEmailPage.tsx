import { useMobileViewport } from "../../lib/useMobileViewport";
import { universityAccountType } from "./universityEmail";
import { VerificationAddress } from "./VerificationAddress";
import { describeFormError } from "../../api/describeActionError";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";

import { ApiError } from "../../api/httpClient";
import { RecoveryNotice } from "./RecoveryNotice";
import { AuthLogo } from "./AuthLogo";
import { LanguageToggle } from "../../i18n/LanguageToggle";
import { useI18n } from "../../i18n/I18nProvider";
import { ThemeToggle } from "../../theme/ThemeToggle";
import { useAuth } from "./AuthContext";
import { resendVerification, verifyEmail } from "./registrationApi";

interface VerificationLocationState {
  email?: string;
  from?: "login" | "reset-password";
  resendAfterSeconds?: number;
  hourlyLimitReached?: boolean;
  avatarObjectPath?: string;
}

export function VerifyEmailPage() {
  const mobile = useMobileViewport();
  const { session } = useAuth();
  const { language, t } = useI18n();
  const location = useLocation();
  const [state] = useState(() => location.state as VerificationLocationState | null);
  const recovery = state?.from === "reset-password";
  const returnPath = "/" + language + (recovery ? "/reset-password" : "/login");
  // Signup already sent a code. Standalone and recovery visits require an explicit request.
  const [enterCode, setEnterCode] = useState(Boolean(state?.email && !state.from));
  const [fromSignup, setFromSignup] = useState(enterCode);
  const [email, setEmail] = useState(state?.email ?? "");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(state?.resendAfterSeconds ?? 0);
  const [hourlyLimitReached, setHourlyLimitReached] = useState(
    state?.hourlyLimitReached ?? false,
  );
  const [throttled, setThrottled] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const busy = isSubmitting || isResending;
  const [lastAddress, setLastAddress] = useState(state?.email?.trim().toLowerCase() ?? "");
  const address = email.trim().toLowerCase();

  const waiting = cooldown > 0 && lastAddress === address;

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => setCooldown((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown > 0]);

  if (session !== null) return <Navigate replace to={`/${language}`} />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || code.length !== 6) return;
    setError("");
    setIsSubmitting(true);
    try {
      await verifyEmail(address, code, fromSignup ? state?.avatarObjectPath : undefined);
      setCode("");
      setCooldown(0);
      setSuccess(true);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 410) setError(t("auth.codeExpired"));
      else if (requestError instanceof ApiError && requestError.status === 429) setError(t("auth.tooManyAttempts"));
      else if (requestError instanceof ApiError && requestError.status === 422) setError(t("auth.emailHint"));
      else if (requestError instanceof ApiError && requestError.status === 404) setError(t("auth.invalidCode"));
      else setError(describeFormError(requestError, t, t("auth.invalidCode")));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function resend() {
    if (busy || waiting || !address) return;
    if (!universityAccountType(email)) { setError(t("auth.emailHint")); return; }
    setError("");
    setUnavailable(false);
    setThrottled(false);
    setIsResending(true);
    try {
      const response = await resendVerification(address);
      setEnterCode(true);
      setLastAddress(address);
      setCooldown(response.resend_after_seconds);
      setHourlyLimitReached(response.hourly_limit_reached);
      setCode("");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 429) {
        setLastAddress(address);
        setCooldown(requestError.retryAfterSeconds ?? 60);
        setHourlyLimitReached((requestError.retryAfterSeconds ?? 60) > 60);
        setThrottled(true);
      } else if (requestError instanceof ApiError && requestError.status === 404) {
        setEnterCode(false);
        setFromSignup(false);
        setCode("");
        setCooldown(0);
        setUnavailable(true);
      } else if (requestError instanceof ApiError && requestError.status === 422) {
        setError(t("auth.emailHint"));
      } else setError(describeFormError(requestError, t, t("auth.resendFailed")));
    } finally {
      setIsResending(false);
    }
  }

  return (
    <main className="auth-layout auth-photo-background auth-recovery">
      {!mobile && <div className="auth-theme-control auth-page-controls"><ThemeToggle /><LanguageToggle /></div>}
      <section className="auth-card login-card auth-enter-from-end" aria-labelledby="verify-title">
        {mobile && <div className="login-inline-controls"><ThemeToggle /><LanguageToggle /></div>}
        <AuthLogo />
        <h1 id="verify-title">{t("auth.verifyEmail")}</h1>
        {success ? (
          <div className="success-panel" role="status">
            <p>{t("auth.verificationSuccess")}</p>
            <Link replace className="primary-button button-link" to={returnPath} state={{ email: address }}>
              {t(recovery ? "auth.continueReset" : "auth.continueToLogin")}
            </Link>
          </div>
        ) : !enterCode ? (
          <form className="form-stack" onSubmit={event => { event.preventDefault(); void resend(); }}>
            <p className="muted-text">{t("auth.verificationInstructions")}</p>
            <label><span>{t("auth.email")}</span>
              <input required autoComplete="email" dir="ltr" type="email" maxLength={254}
                readOnly={busy} value={email} onChange={event => { setEmail(event.target.value); setUnavailable(false); setError(""); }} />
            </label>
            {unavailable && <RecoveryNotice flow="verify" email={address} />}
            {error && <p className="form-message error-message" role="alert">{error}</p>}
            {throttled && waiting && !error && <p className="form-message error-message" role="alert">{t("auth.waitForCode")}</p>}
            <button className="primary-button" type="submit" disabled={busy || waiting || !address}>
              {waiting ? t("auth.resendIn") + " " + formatWait(cooldown) : t(isResending ? "auth.sendingResetCode" : "auth.sendVerification")}
            </button>
            {!unavailable && <button type="button" className="secondary-button existing-code-button" disabled={busy}
              onClick={event => {
                if (!event.currentTarget.form?.reportValidity()) return;
                if (!universityAccountType(email)) { setError(t("auth.emailHint")); return; }
                setError("");
                setEnterCode(true);
              }}>{t("auth.haveCode")}</button>}
          </form>
        ) : (
          <form className="form-stack" onSubmit={submit}>
            <p role="status" className="muted-text">{t(fromSignup ? "auth.codeSent" : "auth.verificationSent")}</p>
            <VerificationAddress address={address} busy={busy} onChange={() => {
                setEnterCode(false);
                setFromSignup(false);
                setCode("");
                setError("");
              }} />
            <label><span>{t("auth.verificationCode")}</span><input className="verification-code-input" required autoComplete="one-time-code" dir="ltr" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} minLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} /></label>
            {error && <p className="form-message error-message" role="alert">{error}</p>}
            {throttled && waiting && !error && <p className="form-message error-message" role="alert">{t("auth.waitForCode")}</p>}
            {!throttled && hourlyLimitReached && waiting && !error && <p className="form-message error-message" role="status">{t("auth.hourlyEmailLimit")}</p>}
            <button className="primary-button" disabled={busy || code.length !== 6} type="submit">{isSubmitting ? t("auth.verifying") : t("auth.verify")}</button>
            <button className="secondary-button" disabled={busy || waiting || !email} type="button" onClick={resend}>
              {waiting ? `${t("auth.resendIn")} ${formatWait(cooldown)}` : t("auth.resendCode")}
            </button>
          </form>
        )}
        {!success && (!unavailable || recovery) && <p className="auth-switch">
          <Link to={returnPath} state={{ email: address }}>{t(recovery ? "auth.backToReset" : "auth.backToLogin")}</Link>
        </p>}
      </section>
    </main>
  );
}

function formatWait(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes}m`;
}
