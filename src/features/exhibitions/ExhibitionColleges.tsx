import { useId } from "react";
import { ChevronDown, GraduationCap, Info, X } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";
import { collegeOptions } from "../auth/colleges";
import "./exhibitionColleges.css";

type Choice = string[] | null;

export function CollegeSelector({ value, onChange, disabled }: {
  value: Choice;
  onChange: (value: Choice) => void;
  disabled: boolean;
}) {
  const { language, t } = useI18n();
  const id = useId();
  const options = collegeOptions(language);
  const selected = options.filter(option => value?.includes(option.value));
  function toggle(code: string) {
    const codes = value ?? [];
    onChange(codes.includes(code) ? codes.filter(item => item !== code) : [...codes, code]);
  }

  return <fieldset className="college-selector" disabled={disabled}>
    <legend><GraduationCap size={20} aria-hidden="true"/>{t("exhibitions.submissionColleges")}</legend>
    <div className="college-scope">
      {(["all", "specific"] as const).map(scope => (
        <label key={scope}>
          <input type="radio" name={id} value={scope} checked={(value === null) === (scope === "all")}
            onChange={() => onChange(scope === "all" ? null : [])}/>
          {t(scope === "all" ? "exhibitions.allColleges" : "exhibitions.specificColleges")}
        </label>
      ))}
    </div>
    {value !== null && <>
      <details className="college-picker">
        <summary>
          {t("exhibitions.chooseColleges")}
          <span>{selected.length} / {options.length}</span>
          <ChevronDown size={17} aria-hidden="true"/>
        </summary>
        <div className="college-list">
          {options.map(({ value: code, label }) => <label key={code}>
            <input type="checkbox" checked={value.includes(code)} onChange={() => toggle(code)}/>
            {label}
          </label>)}
        </div>
      </details>
      {selected.length > 0 && <div className="college-tags">
        {selected.map(({ value: code, label }) => <button type="button" key={code}
          aria-label={t("exhibitions.removeCollege") + " " + label} onClick={() => toggle(code)}>
          {label}<X size={14} aria-hidden="true"/>
        </button>)}
      </div>}
    </>}
    <small>{t("exhibitions.collegeHint")}</small>
  </fieldset>;
}

export function SubmissionColleges({ colleges, mismatch }: {
  colleges?: Choice;
  mismatch: boolean;
}) {
  const { language, t } = useI18n();
  return <div className="submission-colleges">
    <div className="college-heading"><GraduationCap size={21} aria-hidden="true"/>
      {t("exhibitions.submissionColleges")}
    </div>
    <div className="college-tags">
      {colleges ? collegeOptions(language).filter(option => colleges.includes(option.value))
        .map(option => <span dir="auto" key={option.value}>{option.label}</span>)
        : <span>{t("exhibitions.allColleges")}</span>}
    </div>
    {mismatch && <p role="status"><Info size={17} aria-hidden="true"/>{t("exhibitions.collegeMismatch")}</p>}
  </div>;
}
