import { numberLocale } from "../../i18n/numberLocale";
import { CalendarDays } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CalendarGrid } from "../layout/CalendarGrid";
import "../exhibitions/exhibitionSchedule.css";

import { useI18n } from "../../i18n/I18nProvider";

type DateOfBirthFieldProps = { label: string; value: string; onChange: (value: string) => void; errorId?: string; themed?: boolean };

export function latestBirthDate(): string {
  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  return yesterday.toISOString().slice(0, 10);
}

export function DateOfBirthField({ label, value, onChange, themed = false, errorId }: DateOfBirthFieldProps) {
  const { language, t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => new Date());
  const [day, setDay] = useState("");
  const maxDate = latestBirthDate();
  const arabic = language === "ar";
  useEffect(() => {
    if (open) dialog.current?.showModal();
  }, [open]);

  function close() {
    dialog.current?.close();
    setOpen(false);
  }

  function openPicker() {
    if (themed) {
      const current = new Date((value || maxDate) + "T00:00");
      setMonth(new Date(current.getFullYear(), current.getMonth(), 1));
      setDay(value);
      setOpen(true);
      return;
    }
    inputRef.current?.focus();
    inputRef.current?.showPicker?.();
  }
  return (
    <>
    <label>
      <span>{label}</span>
      <span className="date-input-shell">
        <input ref={inputRef} aria-invalid={errorId ? true : undefined} aria-errormessage={errorId} required dir="ltr" lang={numberLocale(language)} max={maxDate} name="date_of_birth" type="date" onClick={themed ? event => { event.preventDefault(); openPicker(); } : undefined} value={value} onChange={(event) => onChange(event.target.value)} />
        <button aria-label={t("auth.openCalendar")} className="field-icon-button" aria-haspopup={themed ? "dialog" : undefined} type="button" onClick={openPicker}><CalendarDays aria-hidden="true" size={19} /></button>
      </span>
    </label>
    {open && createPortal(
      <dialog ref={dialog} className="exhibition-schedule-picker" aria-labelledby={titleId}
        onCancel={event => { event.preventDefault(); close(); }}
        onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <div className="exhibition-schedule-picker-content">
          <h3 id={titleId}>{label}</h3>
          <CalendarGrid language={language} month={month} setMonth={setMonth} day={day} setDay={setDay} maxDate={maxDate}/>
          <div className="exhibition-schedule-controls">
            <button type="button" onClick={() => { onChange(""); close(); }}>{arabic ? "\u0645\u0633\u062d" : "Clear"}</button>
            <button type="button" onClick={close}>{t("confirmation.cancel")}</button>
            <button type="button" className="primary-button" disabled={!day || day > maxDate}
              onClick={() => { onChange(day); close(); }}>{arabic ? "\u062a\u0637\u0628\u064a\u0642" : "Apply"}</button>
          </div>
        </div>
      </dialog>,
      document.body,
    )}
    </>
  );
}
