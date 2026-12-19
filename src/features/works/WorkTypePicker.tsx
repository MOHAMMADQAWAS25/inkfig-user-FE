import { LayoutGrid } from "lucide-react";
import { useId, useState } from "react";
import { WorkTypeIcon } from "./WorkTypeLabel";
import type { WorkType, WorkTypeGroup } from "./worksApi";
import { useI18n } from "../../i18n/I18nProvider";
import { sortWorkTypes, workCategories } from "./workCategories";

export function WorkTypePickerSkeleton() {
  const { t } = useI18n();
  return <fieldset className="work-type-picker" aria-busy="true" disabled>
    <legend><LayoutGrid size={18} aria-hidden="true"/>{t("works.type")}</legend>
    <span className="sr-only" role="status">{t("works.loadingTypes")}</span>
    <div className="work-type-options" aria-hidden="true">{workCategories.map(category =>
      <span className="work-type-option work-type-skeleton" key={category.code}><WorkTypeIcon code={category.code}/><span dir="auto">{t(category.label)}</span><span className="work-type-indicator"/></span>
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
  const [openGroup, setOpenGroup] = useState<string>();
  const panelId = useId();

  function renderType(type: WorkType) {
    const selected = value.includes(type.type_id);
    return <label className="work-type-option" key={type.type_id}>
        <input type="checkbox" name="work_type" value={type.type_id} checked={selected}
          disabled={!selected && value.length >= 2}
          onChange={() => onChange(selected ? value.filter(id => id !== type.type_id) : [...value, type.type_id])}/>
        <WorkTypeIcon code={type.code} nameEn={type.name_en}/><span dir="auto">{language === "ar" ? type.name_ar : type.name_en}</span><span className="work-type-indicator" aria-hidden="true"/>
    </label>;
  }

  const sortedTypes = sortWorkTypes(types);
  const groups = new Map<string, { group: WorkTypeGroup; options: WorkType[] }>();
  const directTypes: WorkType[] = [];
  const ungrouped: WorkType[] = [];
  if (grouped) {
    for (const type of sortedTypes) {
      if (type.direct_selection) {
        directTypes.push(type);
      } else if (type.group) {
        const existing = groups.get(type.group.group_id);
        if (existing) existing.options.push(type);
        else groups.set(type.group.group_id, { group: type.group, options: [type] });
      } else {
        ungrouped.push(type);
      }
    }
  }
  const availableGroups = [...groups.values()];
  const activeGroup = (openGroup ? groups.get(openGroup) : undefined) ?? availableGroups[0];
  const groupLabel = (group: WorkTypeGroup) => language === "ar" ? group.name_ar : group.name_en;

  return <fieldset className="work-type-picker" disabled={disabled}>
    <legend><LayoutGrid size={18} aria-hidden="true"/>{t("works.type")} <span aria-hidden="true">*</span></legend>
    <p className="work-type-selection-count" role="status">{t("works.typeSelectionCount").replace("{count}", String(value.length))}</p>
    {grouped ? <>
      {(groups.size > 0 || directTypes.length > 0) && <div className="work-type-options upload-type-groups">
        {availableGroups.map(({ group }) => <button type="button" className="work-type-option upload-type-group"
          key={group.group_id} aria-pressed={activeGroup?.group.group_id === group.group_id} aria-controls={panelId} onClick={() => setOpenGroup(group.group_id)}>
          <WorkTypeIcon nameEn={group.name_en}/><span>{directTypes.some(type => type.group?.group_id === group.group_id)
            ? t("works.categoriesInGroup").replace("{group}", groupLabel(group))
            : groupLabel(group)}</span>
        </button>)}
        {directTypes.map(renderType)}
      </div>}
      {activeGroup && <div id={panelId} role="group" aria-label={groupLabel(activeGroup.group)} className="work-type-options upload-type-panel">
        {activeGroup.options.map(renderType)}
      </div>}
      {ungrouped.length > 0 && <div className="work-type-options upload-type-extra">{ungrouped.map(renderType)}</div>}
    </> : <div className="work-type-options">{sortedTypes.map(renderType)}</div>}
  </fieldset>;
}
