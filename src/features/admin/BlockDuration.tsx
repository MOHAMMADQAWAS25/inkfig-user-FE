import { useI18n } from "../../i18n/I18nProvider";
import "./restrictions.css";

const presets = [1, 24, 168, 720] as const;
export type Duration = typeof presets[number] | undefined;

export function BlockDuration({ value, onChange }: {
  value: Duration; onChange: (hours: Duration) => void;
}) {
  const { t } = useI18n();
  return <label className="block-level">{t("blocks.duration")}
    <select value={value ?? ""} onChange={event => onChange(presets.find(hours => hours === Number(event.target.value)))}>
      <option value="">{t("blocks.always")}</option>
      {presets.map(hours => <option key={hours} value={hours}>{t(`blocks.hours.${hours}`)}</option>)}
    </select>
  </label>;
}

export function Deadline({ until }: { until?: string | null }) {
  const { t, language } = useI18n();
  if (!until) return <small>{t("blocks.permanent")}</small>;
  const end = new Date(until);
  const minutes = Math.max(0, Math.ceil((end.getTime() - Date.now()) / 60000));
  const relative = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
  return <small>{t("blocks.expires")} <time dateTime={until}>
    {end.toLocaleString(language)} · {minutes >= 60
      ? relative.format(Math.round(minutes / 60), "hour") : relative.format(minutes, "minute")}
  </time></small>;
}
