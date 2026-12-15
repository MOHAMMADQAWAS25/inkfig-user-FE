import { LayoutGrid } from "lucide-react";
import { useId, useState } from "react";
import { WorkTypeIcon } from "./WorkTypeLabel";
import type { WorkType } from "./worksApi";
import { useI18n } from "../../i18n/I18nProvider";
import { sortWorkTypes, workCategories } from "./workCategories";

const uploadGroups = [
  { code: "digital-art", label: "home.filter.digitalArt", types: [
    "flat-art", "mesh-art", "blend-art", "typography", "brand-design", "3d-modeling", "character-model-sheet",
  ] },
  { code: "hand-art", label: "home.filter.handArt", types: [
    "graphite-drawing", "colored-pencil-drawing", "hand-drawn-line-art", "stippling-art", "watercolor-painting",
    "chinese-ink-drawing", "charcoal-drawing", "gouache-painting", "acrylic-painting",
  ] },
  { code: "video", label: "home.filter.video", types: [
    "shooting-video", "motion-graphics", "2d-animation-video", "3d-animation-video", "hybrid-video",
  ] },
] as const;

const groupedCodes = new Set<string>(uploadGroups.flatMap(group => [...group.types]));

export function WorkTypePickerSkeleton() {
  const { t } = useI18n();
  return <fieldset className="work-type-picker" aria-busy="true" disabled>
    <legend><LayoutGrid size={18} aria-hidden="true"/>{t("works.type")}</legend>
    <span className="sr-only" role="status">{t("works.loadingTypes")}</span>
    <div className="work-type-options" aria-hidden="true">{workCategories.map(category =>
      <span className="work-type-option work-type-skeleton" key={category.code}><WorkTypeIcon code={category.code}/><span>{t(category.label)}</span><span className="work-type-indicator"/></span>
    )}</div>
  </fieldset>;
}

export function WorkTypePicker({ types, value, onChange, disabled, grouped = false }: {
  types: WorkType[];
  value: string[];
  onChange: (value: string[]) => void;
  disabled: boolean;
  grouped?: boolean;
}) {
  const { language, t } = useI18n();
  const [openGroup, setOpenGroup] = useState<string>("digital-art");
  const panelId = useId();

  function renderType(type: WorkType) {
    const selected = value.includes(type.type_id);
    return <label className="work-type-option" key={type.type_id}>
        <input type="checkbox" name="work_type" value={type.type_id} checked={selected}
          disabled={!selected && value.length >= 2}
          onChange={() => onChange(selected ? value.filter(id => id !== type.type_id) : [...value, type.type_id])}/>
        <WorkTypeIcon code={type.code} nameEn={type.name_en}/><span>{language === "ar" ? type.name_ar : type.name_en}</span><span className="work-type-indicator" aria-hidden="true"/>
    </label>;
  }

  const byCode = new Map(types.map(type => [type.code, type]));
  const groups = uploadGroups.map(group => ({
    ...group,
    options: group.types.flatMap(code => {
      const type = byCode.get(code);
      return type ? [type] : [];
    }),
  })).filter(group => group.options.length > 0);
  const activeGroup = groups.find(group => group.code === openGroup) ?? groups[0];
  const other = byCode.get("other");
  const ungrouped = sortWorkTypes(types.filter(type => type.code !== "other" && !groupedCodes.has(type.code)));

  return <fieldset className="work-type-picker" disabled={disabled}>
    <legend><LayoutGrid size={18} aria-hidden="true"/>{t("works.type")} <span aria-hidden="true">*</span></legend>
    <p className="work-type-selection-count" role="status">{t("works.typeSelectionCount").replace("{count}", String(value.length))}</p>
    {grouped ? <>
      {(groups.length > 0 || other) && <div className="work-type-options upload-type-groups">
        {groups.map(({ code, label }) => <button type="button" className="work-type-option upload-type-group"
          key={code} aria-pressed={activeGroup?.code === code} aria-controls={panelId} onClick={() => setOpenGroup(code)}>
          <WorkTypeIcon code={code}/><span>{t(label)}</span>
        </button>)}
        {other && renderType(other)}
      </div>}
      {activeGroup && <div id={panelId} role="group" aria-label={t(activeGroup.label)} className="work-type-options upload-type-panel">
        {activeGroup.options.map(renderType)}
      </div>}
      {ungrouped.length > 0 && <div className="work-type-options upload-type-extra">{ungrouped.map(renderType)}</div>}
    </> : <div className="work-type-options">{sortWorkTypes(types).map(renderType)}</div>}
  </fieldset>;
}
