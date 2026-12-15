import { useI18n } from "../../i18n/I18nProvider";
import type { Submission } from "./exhibitionApi";

export type BlockLevel = "participation" | "full";
export type BlockChoice = BlockLevel | "none";

export function BlockLevelPicker({ current, value, onChange }: {
  current?: BlockLevel; value: BlockChoice; onChange: (level: BlockChoice) => void;
}) {
  const { t } = useI18n();
  return <div className="block-level">
    {current && <small>{t("blocks.current")} · {t(`blocks.level.${current}`)}</small>}
    <label>{t("blocks.level")}
      <select value={value} onChange={event => onChange(event.target.value as BlockChoice)}>
        {current && <option value="none">{t("blocks.restore")}</option>}
        <option value="participation">{t("blocks.level.participation")}</option>
        <option value="full">{t("blocks.level.full")}</option>
      </select>
    </label>
    <small>{t(`blocks.effect.${value}`)}</small>
  </div>;
}

export function RestrictionBadge({ item, expanded = false }: {item: Submission; expanded?: boolean}) {
  const { t, language } = useI18n();
  const entries = item.restrictions;
  if (!entries?.length) return null;
  const strongest = entries.reduce((best, next) =>
    (next.level === "full" ? 2 : 0) + Number(next.scope === "participation") >
    (best.level === "full" ? 2 : 0) + Number(best.scope === "participation") ? next : best);
  const describe = (entry: typeof strongest) => [
    t(`blocks.badge.${entry.scope}.${entry.level}`), entry.actor,
    entry.created_at && new Date(entry.created_at).toLocaleString(language), entry.reason,
    entry.expires_at ? t("blocks.expires")+" "+new Date(entry.expires_at).toLocaleString(language) : t("blocks.permanent"),
  ].filter(Boolean).join(" · ");
  const label = t(`blocks.badge.${strongest.scope}.${strongest.level}`);
  const details = entries.map(describe).join("\n");
  if (expanded) return <div className="block-summary">
    {entries.map(entry => <p key={entry.scope}><bdi>{describe(entry)}</bdi></p>)}
  </div>;
  return <span className="participant-restriction" data-level={strongest.level}
    title={details} aria-label={details}>{label}</span>;
}
