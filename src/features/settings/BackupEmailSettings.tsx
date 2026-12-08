import { describeActionError } from "../../api/describeActionError";
import { useConfirmAction } from "../layout/useConfirmAction";
import { TriangleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ApiError } from "../../api/httpClient";
import { useI18n } from "../../i18n/I18nProvider";
import { PasswordField } from "../auth/PasswordField";
import { saveBackupEmail, type ProfileSettings } from "./settingsApi";

export function BackupEmailSettings({ profile, onSaved }: { profile: ProfileSettings; onSaved: (profile: ProfileSettings) => void }) {
  const { t } = useI18n();
  const confirmationDialog = useConfirmAction();
  const [email, setEmail] = useState(profile.backup_email ?? "");
  const [confirmation, setConfirmation] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const failure = (error: unknown) => error instanceof ApiError && error.status === 400
    ? t("settings.currentPasswordInvalid") : describeActionError(error, t, t("backup.saveFailed"));

  async function persist(address: string | null, repeated: string | null) {
    const updated = await saveBackupEmail(address, repeated, password);
    onSaved(updated); setEmail(updated.backup_email ?? ""); setConfirmation(""); setPassword("");
    return updated;
  }

  function requestRemoval() {
    setError(""); setMessage("");
    if (!password) { setError(t("backup.passwordRequired")); return; }
    confirmationDialog.request({
      title: t("backup.remove"), subject: profile.backup_email ?? undefined, description: t("backup.removeConfirm"),
      confirmLabel: t("backup.remove"), danger: true, failure, success: t("backup.removed"),
      run: async () => { await persist(null, null); },
    });
  }

  async function save() {
    const address = email.trim().toLowerCase();
    const repeated = confirmation.trim().toLowerCase();
    setError(""); setMessage("");
    if (!password) { setError(t("backup.passwordRequired")); return; }
    if (address !== repeated) { setError(t("backup.mismatch")); return; }
    if (address && !/^[a-z0-9][a-z0-9.]{0,63}@gmail\.com$/.test(address)) { setError(t("backup.invalid")); return; }
    if (!address && profile.backup_email) { requestRemoval(); return; }
    setBusy(true);
    try {
      const updated = await persist(address || null, repeated || null);
      setMessage(t(updated.backup_email ? "backup.saved" : "backup.removed"));
    } catch (cause) { setError(failure(cause)); }
    finally { setBusy(false); }
  }

  return <><form onSubmit={(event: FormEvent) => { event.preventDefault(); void save(); }}>
    <h2>{t("backup.title")}</h2><p>{t("backup.description")}</p>
    {!profile.backup_email && <p className="backup-warning" role="status"><TriangleAlert size={18} aria-hidden="true" />{t("backup.reminder")}</p>}
    <p className="muted-text" id="backup-email-notice">{t("backup.unverifiedNotice")}</p>
    <label><span>{t("backup.address")}</span><input type="email" dir="ltr" autoComplete="email" maxLength={254} value={email} disabled={busy} aria-describedby="backup-email-notice" onChange={event => setEmail(event.target.value)} /></label>
    <label><span>{t("backup.confirmAddress")}</span><input type="email" dir="ltr" autoComplete="off" maxLength={254} value={confirmation} disabled={busy} onChange={event => setConfirmation(event.target.value)} /></label>
    <PasswordField autoComplete="current-password" name="backup_current_password" label={t("settings.currentPassword")} value={password} onChange={setPassword} />
    {error && <p className="settings-alert error" role="alert">{error}</p>}
    {message && <p className="settings-alert success" role="status">{message}</p>}
    <div className="settings-form-actions"><button className="settings-primary" type="submit" disabled={busy}>{t(busy ? "settings.saving" : "backup.save")}</button>
      {profile.backup_email && <button className="secondary-button" type="button" disabled={busy} onClick={requestRemoval}>{t("backup.remove")}</button>}
    </div>
  </form>{confirmationDialog.dialog}</>;
}
