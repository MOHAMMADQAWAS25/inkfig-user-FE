import { universityAccountType } from "../auth/universityEmail";
import { LoadError } from "../layout/LoadError";
import { describeFormError } from "../../api/describeActionError";
import { describeActionError } from "../../api/describeActionError";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { showActionSuccess } from "../layout/ActionSuccessFeedback";
import { ArrowLeft, KeyRound, Layers, ShieldCheck, UserRound, MailCheck, Shield, UserRoundPen, X, TriangleAlert, Mail } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";

import { ApiError } from "../../api/httpClient";
import { collegeOptions } from "../auth/colleges";
import { useI18n } from "../../i18n/I18nProvider";
import { LanguageToggle } from "../../i18n/LanguageToggle";
import { DataSaverSettings } from "./DataSaverSettings";
import { ThemeToggle } from "../../theme/ThemeToggle";
import { AppSidebar } from "../navigation/AppSidebar";
import { useAuth } from "../auth/AuthContext";
import { DateOfBirthField, latestBirthDate } from "../auth/DateOfBirthField";
import { PasswordField } from "../auth/PasswordField";
import { BackupEmailSettings } from "./BackupEmailSettings";
import { ResetDestinationFields } from "../auth/ResetDestinationFields";
import type { ResetDestination } from "../auth/passwordResetApi";
import {
  confirmPasswordReset,
  requestPasswordReset,
  verifyPasswordResetCode,
} from "../auth/passwordResetApi";
import { changePassword, deactivateAccount, loadProfileSettings, saveProfileSettings, type ProfileSettings } from "./settingsApi";

type Section = "profile" | "password" | "account" | "security";
const blankProfile: ProfileSettings = { email: "", college: "", full_name: "", phone_number: "", gender: "female", date_of_birth: "", is_active: true };

export function SettingsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { language, t } = useI18n();
  const { hash } = useLocation();
  const { session, setSession, signOut } = useAuth();
  const [section, setSection] = useState<Section>(() => searchParams.get("section") === "security" ? "security" : "profile");
  const [profile, setProfile] = useState(blankProfile);
  const accountType = profile.account_type === undefined ? universityAccountType(profile.email) : profile.account_type;
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [resetDestination, setResetDestination] = useState<ResetDestination>();
  const [currentPassword, setCurrentPassword] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [resetStage, setResetStage] = useState<"request"|"destination"|"code"|"password">("request");
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [hourlyLimitReached, setHourlyLimitReached] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState("");
  const [deactivatePassword, setDeactivatePassword] = useState("");
  const [confirmingDeactivation, setConfirmingDeactivation] = useState(false);
  const [deactivationError, setDeactivationError] = useState("");

  useEffect(() => {
    if (!session?.permissions.includes("profile.read_own")) return;
    let cancelled = false;
    setProfileLoaded(false); setLoadFailed(false);
    loadProfileSettings().then(value => { if (!cancelled) { setProfile(value); setProfileLoaded(true); } }).catch(() => { if (!cancelled) setLoadFailed(true); });
    return () => { cancelled = true; };
  }, [session, retry]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(
      () => setCooldown((current) => Math.max(0, current - 1)),
      1000,
    );
    return () => window.clearInterval(timer);
  }, [cooldown > 0]);

  // A browser preference can outlast sign-out. Guests only get the device control.
  if (!session?.permissions.includes("profile.read_own") && hash === "#data-saver") return <main className="app-page-with-sidebar settings-page">
    <AppSidebar />
    <section className="settings-panel device-preferences">
      <h1>{t("nav.settings")}</h1>
      <DataSaverSettings />
    </section>
  </main>;
  if (session && !session.permissions.includes("profile.read_own")) return <Navigate replace to={"/"+language} />;
  if (!session) return <Navigate replace to={`/${language}/login`} />;
  const notify = (nextMessage: string) => { showActionSuccess(nextMessage); setError(""); };
  const fail = (nextError: string) => setError(nextError);

  async function submitProfile(event: FormEvent) {
    event.preventDefault();
    const nameLength = profile.full_name.trim().replace(/\s+/g, " ").length;
    if (nameLength < 3 || nameLength > 60 || !profile.date_of_birth || profile.date_of_birth > latestBirthDate()) return fail(t("validation.nameOrBirthDate"));
    if (!/^\d{10}$/.test(profile.phone_number)) return fail(t("auth.invalidPhoneNumber"));
    setBusy(true);
    try {
      const updated = await saveProfileSettings({ full_name: profile.full_name, phone_number: profile.phone_number, gender: profile.gender, date_of_birth: profile.date_of_birth });
      setProfile(updated);
      setSession({ ...session!, fullName: updated.full_name });
      notify(t("settings.profileSaved"));
    } catch (requestError) {
      fail(requestError instanceof ApiError && requestError.status === 409 ? t("auth.phoneExists") : describeFormError(requestError, t, t("settings.saveFailed")));
    } finally { setBusy(false); }
  }

  async function openPasswordReset() {
    setResetOpen(true);
    setResetStage("request");
    setResetDestination(undefined);
    setCode("");
    setPassword("");
    setConfirmation("");
    setResetToken("");
    setError("");

    await sendResetCode(null);
  }

  async function sendResetCode(destination: ResetDestination | null | undefined = resetDestination) {
    setBusy(true);
    setError("");
    try {
      const response = await requestPasswordReset(session!.email, destination ?? undefined);
      if (response.destination_required) {
        setResetDestination(undefined);
        setResetStage("destination");
        return;
      }
      setCooldown(response.resend_after_seconds);
      setHourlyLimitReached(response.hourly_limit_reached);
      setCode("");
      setResetStage("code");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 423) {
        fail(t("auth.adminSuspended"));
      } else if (requestError instanceof ApiError && requestError.status === 429) {
        const wait = requestError.retryAfterSeconds ?? 60;
        setHourlyLimitReached(wait > 60);
        setCooldown(wait);
        fail(t(wait > 60 ? "auth.hourlyEmailLimit" : "auth.waitForCode"));
      } else {
        fail(describeFormError(requestError, t, t("auth.resetRequestFailed")));
      }
    } finally { setBusy(false); }
  }

  async function submitCode(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await verifyPasswordResetCode(session!.email, code);
      setResetToken(response.reset_token);
      setResetStage("password");
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 410) fail(t("auth.resetCodeExpired"));
      else if (requestError instanceof ApiError && requestError.status === 429) fail(t("auth.tooManyAttempts"));
      else fail(describeFormError(requestError, t, t("auth.invalidResetCode")));
    } finally { setBusy(false); }
  }

  async function submitCurrentPasswordChange(event: FormEvent) {
    event.preventDefault();
    if (password !== confirmation) return fail(t("auth.passwordMismatch"));
    setBusy(true);
    try {
      await changePassword(currentPassword, password, confirmation);
      signOut();
    } catch (requestError) {
      fail(requestError instanceof ApiError && requestError.status === 400 ? t("settings.currentPasswordInvalid") : describeFormError(requestError, t, t("settings.passwordFailed")));
    } finally { setBusy(false); }
  }

  async function submitResetPassword(event: FormEvent) {
    event.preventDefault();
    if (password !== confirmation) return fail(t("auth.passwordMismatch"));
    setBusy(true);
    try {
      await confirmPasswordReset(session!.email, resetToken, password, confirmation);
      setResetToken("");
      signOut();
    } catch (cause) {
      fail(describeFormError(cause, t, t("auth.resetSessionExpired")));
    } finally { setBusy(false); }
  }

  function requestDeactivation() {
    setDeactivationError(""); setDeactivatePassword(""); setConfirmingDeactivation(true);
  }

  async function deactivate() {
    if (busy || !deactivatePassword) return;
    setBusy(true); setDeactivationError("");
    try {
      await deactivateAccount(deactivatePassword);
      setConfirmingDeactivation(false); setDeactivatePassword("");
      showActionSuccess(t("confirmation.accountDeactivated"));
      signOut();
    } catch (cause) {
      setDeactivationError(cause instanceof ApiError && cause.status === 400
        ? t("settings.currentPasswordInvalid") : describeActionError(cause, t, t("settings.deactivateFailed")));
    } finally { setBusy(false); }
  }

  const tabs = [
    { key: "profile" as const, icon: UserRoundPen, mobileIcon: UserRound, label: t("settings.editProfile") },
    { key: "password" as const, icon: KeyRound, mobileIcon: KeyRound, label: t("settings.changePassword") },
    { key: "security" as const, icon: Mail, mobileIcon: ShieldCheck, label: t("backup.security") },
    { key: "account" as const, icon: Shield, mobileIcon: Layers, label: t("settings.account") },
  ];

  return <main className="app-page-with-sidebar settings-page"><AppSidebar/><section className="settings-shell">
    <aside className="settings-sections">
      <div className="settings-heading">
        <button className="settings-back" type="button" aria-label={t("artwork.back")} onClick={() => {
          if (window.history.state?.idx > 0) navigate(-1);
          else navigate(`/${language}`, { replace: true });
        }}><ArrowLeft aria-hidden="true" size={22} /></button>
        <h1>{t("nav.settings")}</h1>
      </div>
      {tabs.map(({ key, icon: Icon, mobileIcon: MobileIcon, label }) => (
        <button className={section === key ? "active" : ""} key={key} type="button"
          aria-pressed={section === key} onClick={() => { setSection(key); setError(""); }}>
          <Icon className="settings-tab-icon" aria-hidden="true" size={19} />
          <MobileIcon className="settings-tab-mobile-icon" aria-hidden="true" size={22} />
          <span>{label}</span>
          {key === "security" && profileLoaded && !profile.backup_email &&
            <TriangleAlert className="backup-warning-icon" size={17} aria-label={t("backup.reminder")} />}
        </button>
      ))}
      <div className="settings-preferences" role="group" aria-label={t("home.preferences")}>
        <ThemeToggle showLabel />
        <LanguageToggle showLabel />
        <DataSaverSettings />
      </div>
    </aside>
    <section className="settings-panel">
      {loadFailed && <LoadError message={t("settings.loadFailed")} retry={() => setRetry(value => value+1)}/>}
      {error && !resetOpen && <p className="settings-alert error" role="alert">{error}</p>}
      {section==="security"&&!loadFailed&&(profileLoaded?<BackupEmailSettings profile={profile} onSaved={setProfile}/>:<p role="status">{t("backup.loading")}</p>)}
      {section==="profile"&&profileLoaded&&<form onSubmit={submitProfile}><h2>{t("settings.editProfile")}</h2><p>{t("settings.profileDescription")}</p>
        <label><span>{t("auth.email")}</span><input disabled dir="ltr" value={profile.email}/><small>{t("settings.emailLocked")}</small>
          {accountType && <small>{t(accountType === "student" ? "auth.studentAccount" : "auth.teacherAccount")}</small>}</label>
        <label><span>{t("auth.college")}</span>
          <input dir="auto" readOnly value={collegeOptions(language).find(option => option.value === profile.college)?.label ?? "—"}/>
          <small>{t("settings.collegeLocked")}</small>
        </label>
        <label><span>{t("auth.fullName")}</span><input dir="auto" required minLength={3} maxLength={60} value={profile.full_name} onChange={e=>setProfile({...profile,full_name:e.target.value})}/></label>
        <label><span>{t("auth.phoneNumber")}</span><input required dir="ltr" inputMode="numeric" maxLength={10} minLength={10} pattern="[0-9]{10}" value={profile.phone_number} onChange={e=>setProfile({...profile,phone_number:e.target.value.replace(/\D/g,"")})}/></label>
        <label><span>{t("auth.gender")}</span><select value={profile.gender} onChange={e=>setProfile({...profile,gender:e.target.value as ProfileSettings["gender"]})}><option value="female">{t("auth.genderFemale")}</option><option value="male">{t("auth.genderMale")}</option></select></label>
        <DateOfBirthField label={t("auth.dateOfBirth")} value={profile.date_of_birth} onChange={date_of_birth=>setProfile({...profile,date_of_birth})}/>
        <button className="settings-primary" disabled={busy} type="submit">{busy?t("settings.saving"):t("settings.save")}</button>
      </form>}
      {section==="password"&&<form onSubmit={submitCurrentPasswordChange}><h2>{t("settings.changePassword")}</h2><p>{t("settings.passwordDescription")}</p>
        <PasswordField autoComplete="current-password" label={t("settings.currentPassword")} name="current_password" value={currentPassword} onChange={setCurrentPassword}/>
        <PasswordField autoComplete="new-password" label={t("settings.newPassword")} name="password" value={password} onChange={setPassword}/>
        <PasswordField autoComplete="new-password" label={t("auth.confirmPassword")} name="password_confirmation" value={confirmation} onChange={setConfirmation}/>
        <div className="settings-form-actions"><button className="settings-primary" disabled={busy} type="submit">{busy?t("settings.saving"):t("settings.changePassword")}</button><button className="settings-forgot-password" disabled={busy} type="button" onClick={openPasswordReset}>{t("auth.forgotPassword")}</button></div>
      </form>}
      {section==="account"&&<div className="settings-account"><h2>{t("settings.account")}</h2><p>{t("settings.accountDescription")}</p><div className="settings-status"><span>{t("settings.status")}</span><strong>{profile.is_active?t("settings.active"):t("settings.inactive")}</strong></div><div className="settings-danger"><h3>{t("settings.deactivate")}</h3><p>{t("settings.deactivateDescription")}</p><button disabled={busy} type="button" onClick={requestDeactivation}>{t("settings.deactivate")}</button></div></div>}
    </section>
  </section>
  {confirmingDeactivation && <ConfirmationDialog title={t("settings.deactivate")} description={t("settings.deactivateConfirm")}
    danger busy={busy} confirmLabel={t("settings.confirmDeactivate")} confirmDisabled={!deactivatePassword}
    onConfirm={() => void deactivate()} onCancel={() => { setConfirmingDeactivation(false); setDeactivatePassword(""); }} inlineError error={deactivationError}>
    <PasswordField autoComplete="current-password" label={t("settings.currentPassword")} name="deactivate_password"
      value={deactivatePassword} onChange={setDeactivatePassword} />
  </ConfirmationDialog>}
  {resetOpen&&<div className="settings-reset-backdrop" role="presentation" onMouseDown={event=>event.target===event.currentTarget&&!busy&&setResetOpen(false)}><section className="settings-reset-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-reset-title"><header><div><MailCheck size={22}/><h2 id="settings-reset-title">{t("auth.resetPassword")}</h2></div><button disabled={busy} type="button" aria-label={t("settings.closeReset")} onClick={()=>setResetOpen(false)}><X size={20}/></button></header>
    {resetStage==="request"?<div><p role="status">{busy?t("auth.sendingResetCode"):error || t("auth.resetRequestFailed")}</p>{!busy&&<button className="settings-primary" type="button" onClick={()=>void sendResetCode()}>{t("auth.sendResetCode")}</button>}</div>
    :resetStage==="destination"?<form onSubmit={event=>{event.preventDefault();if(resetDestination)void sendResetCode();}}><ResetDestinationFields value={resetDestination} onChange={setResetDestination} disabled={busy}/>{error&&<p className="settings-alert error" role="alert">{error}</p>}<button className="settings-primary" disabled={busy||!resetDestination} type="submit">{busy?t("auth.sendingResetCode"):t("auth.sendResetCode")}</button></form>
    :resetStage==="code"?<form onSubmit={submitCode}><p>{t("auth.resetCodeSent")}</p><label><span>{t("auth.verificationCode")}</span><input className="verification-code-input" required autoComplete="one-time-code" dir="ltr" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} minLength={6} value={code} onChange={event=>setCode(event.target.value.replace(/\D/g,""))}/></label>{error&&<p className="settings-alert error" role="alert">{error}</p>}{hourlyLimitReached&&!error&&<p className="settings-alert error" role="status">{t("auth.hourlyEmailLimit")}</p>}<button className="settings-primary" disabled={busy||code.length!==6} type="submit">{busy?t("auth.verifying"):t("auth.verify")}</button><button className="settings-reset-resend" disabled={busy||cooldown>0} type="button" onClick={()=>void sendResetCode()}>{cooldown>0?`${t("auth.resendIn")} ${formatWait(cooldown)}`:t("auth.requestNewCode")}</button></form>
    :<form onSubmit={submitResetPassword}><p>{t("auth.chooseNewPassword")}</p><PasswordField autoComplete="new-password" label={t("settings.newPassword")} name="password" value={password} onChange={setPassword}/><PasswordField autoComplete="new-password" label={t("auth.confirmPassword")} name="password_confirmation" value={confirmation} onChange={setConfirmation}/>{error&&<p className="settings-alert error" role="alert">{error}</p>}<button className="settings-primary" disabled={busy} type="submit">{busy?t("auth.resettingPassword"):t("auth.resetPassword")}</button></form>}
  </section></div>}
  </main>;
}

function formatWait(seconds:number):string {
  if(seconds<60)return `${seconds}s`;
  return `${Math.ceil(seconds/60)}m`;
}
