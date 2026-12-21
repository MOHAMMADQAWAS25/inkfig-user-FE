import { useMobileViewport } from "../../lib/useMobileViewport";
import { describeFormError } from "../../api/describeActionError";
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { ApiError } from "../../api/httpClient";
import { collegeOptions } from "./colleges";
import { AuthLogo } from "./AuthLogo";
import { useI18n } from "../../i18n/I18nProvider";
import { LanguageToggle } from "../../i18n/LanguageToggle";
import { ThemeToggle } from "../../theme/ThemeToggle";
import { useAuth } from "./AuthContext";
import { DateOfBirthField, latestBirthDate } from "./DateOfBirthField";
import { PasswordField } from "./PasswordField";
import { registerUser } from "./registrationApi";
import type { Gender, RegistrationRequest } from "./registrationApi";
import { universityAccountType } from "./universityEmail";
import { ThemedSelect } from "../../components/ThemedSelect";

const PHONE_NUMBER = /^[0-9]{10}$/;

const initialForm: RegistrationRequest = {
  email: "",
  full_name: "",
  phone_number: "",
  college: "",
  gender: "female",
  date_of_birth: "",
  password: "",
  password_confirmation: "",
};

export function SignupPage() {
  const mobile = useMobileViewport();
  const { session } = useAuth();
  const navigate = useNavigate();
  const { language, t } = useI18n();
  const [form, setForm] = useState<RegistrationRequest>(initialForm);
  const [constraintErrors, setConstraintErrors] = useState<Partial<Record<keyof RegistrationRequest, string>>>({});
  const [error, setError] = useState("");
  const [invalidField, setInvalidField] = useState<keyof RegistrationRequest | null>(null);
  function fieldError(field: keyof RegistrationRequest, message: string) {
    setInvalidField(field);
    setError(message);
  }
  const hint = (field: keyof RegistrationRequest) => {
    const message = constraintErrors[field] || (invalidField === field ? error : "");
    const id = constraintErrors[field] ? "signup-error-" + field : "signup-field-error";
    return message ? <small id={id} className="signup-field-message error-message" role="alert">{message}</small> : null;
  };
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (session !== null) {
    return <Navigate replace to={`/${language}`} />;
  }

  function updateField(field: keyof RegistrationRequest, value: string) {
    if (field === invalidField || (field === "password" && invalidField === "password_confirmation")) setError("");
    setConstraintErrors((current) => current[field] ? { ...current, [field]: undefined } : current);
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setInvalidField(null);
    const invalidControls = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input:invalid, select:invalid"));
    const messages: Partial<Record<keyof RegistrationRequest, string>> = {};
    for (const control of invalidControls) {
      const field = control.name as keyof RegistrationRequest;
      messages[field] = field === "college" ? t("auth.selectCollege")
        : control.validity.valueMissing ? t("auth.requiredField")
        : field === "phone_number" ? t("auth.invalidPhoneNumber") : control.validationMessage;
    }
    setConstraintErrors(messages);
    const first = invalidControls[0];
    if (first) {
      const visibleControl = first.matches(".themed-select-native")
        ? first.parentElement?.querySelector<HTMLButtonElement>(".themed-select-trigger") : first;
      visibleControl?.focus();
      return;
    }
    const email = form.email.trim().toLowerCase();
    if (!universityAccountType(form.email)) {
      fieldError("email", t("auth.invalidHebronEmail"));
      return;
    }
    if (!PHONE_NUMBER.test(form.phone_number)) {
      fieldError("phone_number", t("auth.invalidPhoneNumber"));
      return;
    }
    if (form.password !== form.password_confirmation) {
      fieldError("password_confirmation", t("auth.passwordMismatch"));
      return;
    }

    const nameLength = form.full_name.trim().replace(/\s+/g, " ").length;
    if (nameLength < 3 || nameLength > 60) {
      fieldError("full_name", t("feedback.name"));
      return;
    }
    if (!form.date_of_birth || form.date_of_birth > latestBirthDate()) {
      fieldError("date_of_birth", t("feedback.birth"));
      return;
    }
    if (!form.college) {
      fieldError("college", t("auth.selectCollege"));
      return;
    }
    setIsSubmitting(true);
    try {
      const response = await registerUser({ ...form, email });
      navigate(`/${language}/verify-email`, {
        state: {
          email: response.email,
          resendAfterSeconds: response.resend_after_seconds,
          hourlyLimitReached: response.hourly_limit_reached,
        },
      });
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 409) {
        if (requestError.message.toLowerCase().includes("phone")) fieldError("phone_number", t("auth.phoneExists"));
        else fieldError("email", t("auth.emailExists"));
      } else if (requestError instanceof ApiError && requestError.status === 429) {
        setError(t("auth.hourlyEmailLimit"));
      } else {
        setError(describeFormError(requestError, t, t("auth.registrationFailed")));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-layout auth-layout-scroll auth-photo-background auth-signup">
      {!mobile && <div className="auth-theme-control auth-page-controls"><ThemeToggle /><LanguageToggle /></div>}
      <div className="auth-form-column signup-form-column auth-enter-from-end">
        <section className="auth-card signup-card" aria-labelledby="signup-title">
        {mobile && <div className="login-inline-controls"><ThemeToggle /><LanguageToggle /></div>}
          <header className="signup-heading">
            <AuthLogo />
            <div>
              <h1 id="signup-title">{t("auth.createAccount")}</h1>
              <p className="muted-text">{t("auth.hebronOnly")}</p>
            </div>
          </header>

          <form className="form-stack signup-form-grid" noValidate onSubmit={submit}>
            <fieldset className="signup-section signup-security-section">
              <legend>{t("auth.accountSecurity")}</legend>
              <div className="signup-section-fields">
                <label className="signup-email-field">
                  <span>{t("auth.email")}</span>
                  <input required autoComplete="email" aria-invalid={!!error && invalidField === "email"} aria-describedby="signup-email-hint" aria-errormessage={error && invalidField === "email" ? "signup-field-error" : undefined} dir="ltr" name="email" type="email" maxLength={254} value={form.email} onChange={(event) => updateField("email", event.target.value)} />
                  <small id="signup-email-hint">{t("auth.emailHint")}</small>
                  {hint("email")}
                </label>
                <PasswordField autoComplete="new-password" label={t("auth.password")} name="password" value={form.password} onChange={(value) => updateField("password", value)}>{hint("password")}</PasswordField>
                <PasswordField autoComplete="new-password" label={t("auth.confirmPassword")} name="password_confirmation" value={form.password_confirmation} onChange={(value) => updateField("password_confirmation", value)}>{hint("password_confirmation")}</PasswordField>
              </div>
            </fieldset>
            <fieldset className="signup-section">
              <legend>{t("auth.personalDetails")}</legend>
              <div className="signup-section-fields signup-personal-fields">
                <label className="signup-wide-field">
                  <span>{t("auth.fullName")}</span>
                  <input dir="auto" required autoComplete="name" name="full_name" type="text" minLength={3} maxLength={60} value={form.full_name} onChange={(event) => updateField("full_name", event.target.value)} />
                  {hint("full_name")}
                </label>
                <label className="signup-wide-field signup-phone-field">
                  <span>{t("auth.phoneNumber")}</span>
                  <input required autoComplete="tel" aria-invalid={!!error && invalidField === "phone_number"} aria-describedby="signup-phone-hint" aria-errormessage={error && invalidField === "phone_number" ? "signup-field-error" : undefined} dir="ltr" inputMode="numeric" maxLength={10} minLength={10} name="phone_number" pattern="[0-9]{10}" placeholder="05xxxxxxxx" type="tel" value={form.phone_number} onChange={(event) => updateField("phone_number", event.target.value)} />
                  <small id="signup-phone-hint">{t("auth.phoneHint")}</small>
                  {hint("phone_number")}
                </label>
                <div className="signup-wide-field signup-college-field">
                  <ThemedSelect label={t("auth.college")} name="college" required disabled={isSubmitting}
                    value={form.college} onChange={value => updateField("college", value)}
                    options={[{ value: "", label: t("auth.selectCollege") }, ...collegeOptions(language)]}/>
                  {hint("college")}
                </div>
                <ThemedSelect label={t("auth.gender")} required name="gender" value={form.gender} disabled={isSubmitting}
                  options={[{ value: "female", label: t("auth.genderFemale") }, { value: "male", label: t("auth.genderMale") }]}
                  onChange={value => updateField("gender", value as Gender)}/>
                <div className="signup-date-field">
                  <DateOfBirthField themed label={t("auth.dateOfBirth")} value={form.date_of_birth} onChange={(value) => updateField("date_of_birth", value)} />
                  {hint("date_of_birth")}
                </div>
              </div>
            </fieldset>
            <div className="signup-submit-row">
              {!invalidField && error && <p className="form-message error-message" role="alert">{error}</p>}
              <button className="primary-button" disabled={isSubmitting} type="submit">
                {isSubmitting ? t("auth.creatingAccount") : t("auth.createAccount")}
              </button>
            </div>
          </form>

          <p className="auth-switch">{t("auth.haveAccount")} <Link to={`/${language}/login`}>{t("auth.signIn")}</Link></p>
        </section>
      </div>
    </main>
  );
}
