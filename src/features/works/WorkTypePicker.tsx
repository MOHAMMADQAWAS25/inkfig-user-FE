import { Brush, Camera, Clapperboard, Ellipsis, Monitor, Play, Shapes, LayoutGrid, Sparkles } from "lucide-react";
import type { WorkType } from "./worksApi";
import { useI18n } from "../../i18n/I18nProvider";
import { sortWorkTypes, workCategories } from "./workCategories";

const icons = { photography: Camera, "digital-art": Monitor, "hand-art": Brush, "ai-art": Sparkles, video: Play, animation: Clapperboard, other: Ellipsis };

export function WorkTypePickerSkeleton() {
  const { t } = useI18n();
  return <fieldset className="work-type-picker" aria-busy="true" disabled>
    <legend><LayoutGrid size={18} aria-hidden="true"/>{t("works.type")}</legend>
    <span className="sr-only" role="status">{t("works.loadingTypes")}</span>
    <div className="work-type-options" aria-hidden="true">{workCategories.map(category => {
      const Icon = icons[category.code];
      return <span className="work-type-option work-type-skeleton" key={category.code}><Icon size={22}/><span>{t(category.label)}</span><span className="work-type-indicator"/></span>;
    })}</div>
  </fieldset>;
}

export function WorkTypePicker({ types, value, onChange, disabled }: { types: WorkType[]; value: string[]; onChange: (value: string[]) => void; disabled: boolean }) {
  const { language, t } = useI18n();
  return <fieldset className="work-type-picker" disabled={disabled}>
    <legend><LayoutGrid size={18} aria-hidden="true"/>{t("works.type")} <span aria-hidden="true">*</span></legend>
    <p className="work-type-selection-count" role="status">{t("works.typeSelectionCount").replace("{count}", String(value.length))}</p>
    <div className="work-type-options">{sortWorkTypes(types).map(type => {
      const Icon = icons[type.code as keyof typeof icons] ?? Shapes;
      const selected = value.includes(type.type_id);
      return <label className="work-type-option" key={type.type_id}>
        <input type="checkbox" name="work_type" value={type.type_id} checked={selected}
          disabled={!selected && value.length >= 2}
          onChange={() => onChange(selected ? value.filter(id => id !== type.type_id) : [...value, type.type_id])}/>
        <Icon size={22} aria-hidden="true"/><span>{language === "ar" ? type.name_ar : type.name_en}</span><span className="work-type-indicator" aria-hidden="true"/>
      </label>;
    })}</div>
  </fieldset>;
}
