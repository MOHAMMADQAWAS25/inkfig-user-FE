import { useI18n } from "../../i18n/I18nProvider";

export function VerificationAddress({address, busy, onChange}: {
  address: string;
  busy: boolean;
  onChange: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="verification-address">
      <bdi dir="ltr">{address}</bdi>
      <button className="text-button" type="button" disabled={busy} onClick={onChange}>
        {t("auth.changeEmail")}
      </button>
    </div>
  );
}
