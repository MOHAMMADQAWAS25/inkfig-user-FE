import { LoadError } from "../layout/LoadError";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { describeActionError } from "../../api/describeActionError";
import { ApiError } from "../../api/httpClient";
import { useI18n } from "../../i18n/I18nProvider";
import { collegeOptions } from "../auth/colleges";
import { DateOfBirthField, latestBirthDate } from "../auth/DateOfBirthField";
import { ConfirmationDialog } from "../layout/ConfirmationDialog";
import { getManagedProfile, updateManagedProfile, type ManagedProfile, type ManagedUser } from "./administrationApi";
import "./managedProfile.css";

interface Props {
  user: ManagedUser;
  onClose: () => void;
  onSaved: () => void;
}

export function ManagedProfileDialog({ user, onClose, onSaved }: Props) {
  const { language, t } = useI18n();
  const [draft, setDraft] = useState<ManagedProfile>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const profile = useQuery({
    queryKey: ["managed-profile", user.user_id],
    queryFn: ({ signal }) => getManagedProfile(user.user_id, signal),
    gcTime: 0, retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false,
  });
  const fields = draft ?? profile.data;
  const original = profile.data;
  const changed = fields && original && (
    fields.full_name.trim().replace(/\s+/g, " ") !== original.full_name ||
    fields.college !== original.college ||
    fields.phone_number !== original.phone_number ||
    fields.gender !== original.gender ||
    fields.date_of_birth !== original.date_of_birth
  );

  function message(cause: unknown, fallback: string) {
    if (cause instanceof ApiError) {
      if (cause.status === 409) return t("auth.phoneExists");
      if (cause.status === 422) return t("admin.profileInvalid");
      if (cause.status === 403) return t("errors.permission");
      if (cause.status === 404) return t("errors.notFound");
    }
    return describeActionError(cause, t, fallback);
  }

  async function save() {
    if (!fields || !changed || saving) return;
    const full_name = fields.full_name.trim().replace(/\s+/g, " ");
    if (!fields.college) {
      setError(t("auth.selectCollege"));
      return;
    }
    if (full_name.length < 3 || !/^[0-9]{10}$/.test(fields.phone_number) ||
        !fields.date_of_birth || fields.date_of_birth > latestBirthDate()) {
      setError(t("admin.profileInvalid"));
      return;
    }
    setError("");
    setSaving(true);
    try {
      await updateManagedProfile(user.user_id, { ...fields, full_name });
      onSaved();
    } catch (cause) {
      setError(message(cause, t("admin.profileSaveFailed")));
      setSaving(false);
    }
  }

  return <ConfirmationDialog title={t("admin.editProfile")} subject={user.email}
    confirmLabel={t("settings.save")} busy={saving} busyLabel={t("admin.applying")}
    confirmDisabled={!changed} onConfirm={() => void save()} onCancel={onClose}
    inlineError error={error}>
    {profile.isFetching && <p role="status">{t("admin.profileLoading")}</p>}
    {profile.isError && <LoadError message={message(profile.error, t("admin.profileLoadFailed"))}
      label={t("admin.tryAgain")} busy={profile.isFetching} retry={() => void profile.refetch()}/>}
    {fields && <fieldset className="admin-profile-fields" disabled={saving} onChange={() => setError("")}>
      <label><span>{t("auth.fullName")}</span>
        <input required dir="auto" autoComplete="off" minLength={3} maxLength={60}
          value={fields.full_name} onChange={e => setDraft({ ...fields, full_name: e.target.value })}/>
      </label>
      <label><span>{t("auth.phoneNumber")}</span>
        <input required dir="ltr" type="tel" inputMode="numeric" autoComplete="off" minLength={10}
          maxLength={10} pattern="[0-9]{10}" title={t("auth.invalidPhoneNumber")} value={fields.phone_number}
          onChange={e => setDraft({ ...fields, phone_number: e.target.value })}/>
      </label>
      <label><span>{t("auth.college")}</span>
        <select required value={fields.college} onChange={e => setDraft({ ...fields, college: e.target.value })}>
          {collegeOptions(language).map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label><span>{t("auth.gender")}</span>
        <select required value={fields.gender}
          onChange={e => setDraft({ ...fields, gender: e.target.value as ManagedProfile["gender"] })}>
          <option value="female">{t("auth.genderFemale")}</option>
          <option value="male">{t("auth.genderMale")}</option>
        </select>
      </label>
      <DateOfBirthField label={t("auth.dateOfBirth")} value={fields.date_of_birth}
        onChange={date_of_birth => setDraft({ ...fields, date_of_birth })}/>
    </fieldset>}
  </ConfirmationDialog>;
}
