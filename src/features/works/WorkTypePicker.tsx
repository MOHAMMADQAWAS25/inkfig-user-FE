import { LayoutGrid } from "lucide-react";
import { WorkTypeIcon } from "./WorkTypeLabel";
import type { WorkType } from "./worksApi";
import { useI18n } from "../../i18n/I18nProvider";
import { sortWorkTypes, workCategories } from "./workCategories";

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

export function WorkTypePicker({ types, value, onChange, disabled }: { types: WorkType[]; value: string[]; onChange: (value: string[]) => void; disabled: boolean }) {
  const { language, t } = useI18n();
  return <fieldset className="work-type-picker" disabled={disabled}>
    <legend><LayoutGrid size={18} aria-hidden="true"/>{t("works.type")} <span aria-hidden="true">*</span></legend>
    <p className="work-type-selection-count" role="status">{t("works.typeSelectionCount").replace("{count}", String(value.length))}</p>
    <div className="work-type-options">{sortWorkTypes(types).map(type => {
      const selected = value.includes(type.type_id);
      return <label className="work-type-option" key={type.type_id}>
        <input type="checkbox" name="work_type" value={type.type_id} checked={selected}
          disabled={!selected && value.length >= 2}
          onChange={() => onChange(selected ? value.filter(id => id !== type.type_id) : [...value, type.type_id])}/>
        <WorkTypeIcon code={type.code} nameEn={type.name_en}/><span>{language === "ar" ? type.name_ar : type.name_en}</span><span className="work-type-indicator" aria-hidden="true"/>
      </label>;
    })}</div>
  </fieldset>;
}
