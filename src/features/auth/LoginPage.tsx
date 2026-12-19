import { describeFormError } from "../../api/describeActionError";
import { useState } from "react";
import type { FormEvent } from "react";
import { VerificationLink } from "./VerificationLink";
import { Link, Navigate, useLocation } from "react-router-dom";

import { useMobileViewport } from "../../lib/useMobileViewport";
import { AuthLogo } from "./AuthLogo";
import { useAuth } from "./AuthContext";
import { useI18n } from "../../i18n/I18nProvider";
import { LanguageToggle } from "../../i18n/LanguageToggle";
import { ThemeToggle } from "../../theme/ThemeToggle";
import { ApiError } from "../../api/httpClient";
import { loginUser } from "./authenticationApi";
import { PasswordField } from "./PasswordField";

export function LoginPage() {
  const mobile = useMobileViewport();
  const { session, setSession } = useAuth();
  const { language, t } = useI18n();
  const { state } = useLocation();
  const [email, setEmail] = useState<string>(() => typeof state?.email === "string" ? state.email : "");
  const [needsVerification, setNeedsVerification] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showBackupPrompt, setShowBackupPrompt] = useState(false);

  if (session !== null) {
    return <Navigate replace to={`/${language}`} state={showBackupPrompt ? { firstLoginBackupPrompt: true } : null} />;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setNeedsVerification(false);
    setError("");
    setIsSubmitting(true);
    try {
      const response = await loginUser(email.trim().toLowerCase(), password);
      setShowBackupPrompt(response.show_backup_email_prompt === true);
      setSession({
        email: response.email,
        accountType: response.account_type,
        fullName: response.full_name,
        permissions: response.permissions,
        role: response.role,
        userId: response.user_id,
      });
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 422 && password.length >= 8 && password.length <= 128) setError(t("auth.emailHint"));
      else if (requestError instanceof ApiError && requestError.status === 423) setError(t("auth.adminSuspended"));
      else if (requestError instanceof ApiError && requestError.status === 403) setNeedsVerification(true);
      else setError(describeFormError(requestError, t, t("auth.invalidCredentials")));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-layout auth-photo-background auth-signin">
      {!mobile && <div className="auth-theme-control auth-page-controls"><ThemeToggle /><LanguageToggle /></div>}
      <div className="auth-form-column login-form-column auth-enter-from-start">
        <section className="auth-card login-card" aria-labelledby="login-title">
        {mobile && <div className="login-inline-controls"><ThemeToggle /><LanguageToggle /></div>}
        <AuthLogo />
        <h1 id="login-title">{t("auth.welcome")}</h1>
        <p className="muted-text">{t("app.tagline")}</p>
        <form className="form-stack" onSubmit={submit}>
          <label>
            <span>{t("auth.email")}</span>
            <input required autoComplete="email" dir="ltr" name="email" type="email" maxLength={254} value={email} readOnly={isSubmitting} onChange={(event) => { setEmail(event.target.value); setNeedsVerification(false); setError(""); }} />
          </label>
          <PasswordField autoComplete="current-password" label={t("auth.password")} name="password" value={password} onChange={value => { setPassword(value); setNeedsVerification(false); setError(""); }} />
          <Link className="forgot-password-link" state={{ email: email.trim() }} to={`/${language}/reset-password`}>{t("auth.forgotPassword")}</Link>
          {needsVerification && <div className="verification-notice" role="alert">
            <p>{t("auth.verifyBeforeLogin")}</p>
            <VerificationLink email={email} from="login" prominent />
          </div>}
          {error && <p className="form-message error-message" role="alert">{error}</p>}
          <button className="primary-button" disabled={isSubmitting} type="submit">{isSubmitting ? t("auth.signingIn") : t("auth.signIn")}</button>
          <Link className="auth-guest-link" to={`/${language}`}>{t("auth.continueAsGuest")}</Link>
        </form>
        {!needsVerification && <VerificationLink email={email} from="login" />}

        <p className="auth-switch">{t("auth.noAccount")} <Link to={`/${language}/signup`}>{t("auth.signUp")}</Link></p>
        </section>
      </div>
    </main>
  );
}
