import { CalendarDays } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { numberLocale } from "../../i18n/numberLocale";
import { CalendarGrid } from "../layout/CalendarGrid";
import "./exhibitionSchedule.css";

const fields = ["participation_opens_at", "participation_closes_at", "event_at", "event_ends_at"] as const;
type Field = typeof fields[number];
const pad = (number: number) => String(number).padStart(2, "0");

function normalizeDigits(value: string) {
  return value.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, digit => String(digit.charCodeAt(0) % 16));
}

export function ExhibitionSchedule({ values, language, onChange, hint }: {
  values: Partial<Record<Field, string>>;
  language: "en" | "ar";
  onChange: (field: Field, value: string) => void;
  hint: string;
}) {
  const arabic = language === "ar";
  const locale = numberLocale(language);
  const labels = arabic
    ? ["فتح باب المشاركة", "إغلاق باب المشاركة", "بداية المعرض", "نهاية المعرض"]
    : ["Participation opens", "Participation closes", "Exhibition starts", "Exhibition ends"];
  const [active, setActive] = useState<Field | null>(null);
  const [month, setMonth] = useState(() => new Date());
  const [day, setDay] = useState("");
  const [time, setTime] = useState("0000");
  const [period, setPeriod] = useState<"AM" | "PM">("AM");
  const timeInput = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => { if (active) dialog.current?.showModal(); }, [active]);

  useEffect(() => {
    const input = timeInput.current;
    if (!input) return;

    function applyEdit(event: InputEvent) {
      if (!input || !event.cancelable) return;
      const { inputType } = event;
      const deleting = inputType.startsWith("delete");
      if (!deleting && !inputType.startsWith("insert")) return;
      const text = event.data ?? event.dataTransfer?.getData("text/plain");
      if (!deleting && text == null) return;
      event.preventDefault();
      const start = input.selectionStart ?? 0;
      const end = input.selectionEnd ?? start;
      const chars = input.value.split("");
      const slots = chars.map((char, index) => char === ":" ? -1 : index).filter(index => index !== -1);
      const selected = slots.filter(index => index >= start && index < end);
      let caret = start;

      if (deleting) {
        const index = inputType.endsWith("Backward")
          ? [...slots].reverse().find(slot => slot < start)
          : slots.find(slot => slot >= start);
        const cleared = start !== end ? selected : index === undefined ? [] : [index];
        for (const slot of cleared) chars[slot] = "0";
        caret = cleared[0] ?? start;
      } else {
        const digits = normalizeDigits(text ?? "").replace(/\D/g, "");
        if (!digits) return;
        const targets = slots.filter(index => index >= start);
        for (const slot of selected) chars[slot] = "0";
        for (const [index, digit] of [...digits].entries()) {
          const slot = targets[index];
          if (slot === undefined) break;
          chars[slot] = digit;
          caret = slots.find(next => next > slot) ?? chars.length;
        }
      }

      input.value = chars.join("");
      input.setSelectionRange(caret, caret);
      setTime(chars.join("").replace(":", ""));
    }

    function paste(event: ClipboardEvent) {
      const text = event.clipboardData?.getData("text/plain");
      if (!text) return;
      event.preventDefault();
      applyEdit(new InputEvent("beforeinput", { inputType: "insertFromPaste", data: text, cancelable: true }));
    }

    input.addEventListener("beforeinput", applyEdit);
    input.addEventListener("paste", paste);
    return () => {
      input.removeEventListener("beforeinput", applyEdit);
      input.removeEventListener("paste", paste);
    };
  }, [active]);

  const close = () => { dialog.current?.close(); setActive(null); };
  function open(field: Field) {
    const value = values[field];
    const current = value ? new Date(value) : new Date();
    setMonth(new Date(current.getFullYear(), current.getMonth(), 1));
    setDay(value?.slice(0, 10) ?? "");
    setTime(value ? `${pad(current.getHours() % 12 || 12)}${pad(current.getMinutes())}` : "0000");
    setPeriod(value && current.getHours() >= 12 ? "PM" : "AM");
    setActive(field);
  }

  const hours = Number(time.slice(0, 2));
  const minutes = Number(time.slice(2));
  const validTime = time.length === 4 && hours >= 1 && hours <= 12 && minutes <= 59;
  const displayTime = time ? (time.length <= 2 ? time : `${time.slice(0, 2)}:${time.slice(2)}`) : "";

  return <>
    <div className="exhibition-editor-dates exhibition-schedule-timeline"><h3>{arabic ? "\u0627\u0644\u062c\u062f\u0648\u0644 \u0627\u0644\u0632\u0645\u0646\u064a" : "Schedule"}</h3><ol>
      {fields.map((field, index) => <li className="exhibition-schedule-field" key={field}>
        <span>{labels[index]}</span>
        <button type="button" aria-haspopup="dialog" aria-label={labels[index]} onClick={() => open(field)}>
          <span>{values[field] ? new Intl.DateTimeFormat(locale, {
            dateStyle: "medium", timeStyle: "short", hour12: true,
          }).format(new Date(values[field] ?? "")) : arabic ? "\u0627\u062e\u062a\u0631 \u0627\u0644\u062a\u0627\u0631\u064a\u062e \u0648\u0627\u0644\u0648\u0642\u062a" : "mm/dd/yyyy --:-- --"}</span>
          <CalendarDays size={17} aria-hidden="true"/>
        </button>
      </li>)}</ol></div><small>{hint}</small>
    {active && createPortal(<dialog ref={dialog} className="exhibition-schedule-picker" aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}>
      <div className="exhibition-schedule-picker-content">
        <h3 id={titleId}>{labels[fields.indexOf(active)]}</h3>
        <CalendarGrid language={language} month={month} setMonth={setMonth} day={day} setDay={setDay}/>
        <div className="exhibition-schedule-time">
          <label>{arabic ? "الوقت" : "Time"}
            <input ref={timeInput} dir="ltr" inputMode="numeric" placeholder="00:00" value={displayTime}
              aria-invalid={time !== "0000" && time.length === 4 && !validTime}
              onFocus={event => event.currentTarget.select()}
              onChange={event => setTime(normalizeDigits(event.target.value).replace(/\D/g, "").slice(0, 4).padEnd(4, "0"))}/>
          </label>
          <div className="exhibition-schedule-period" dir="ltr">
            {(["AM", "PM"] as const).map(value => <button key={value} type="button" aria-pressed={period === value}
              onClick={() => setPeriod(value)}>{arabic ? (value === "AM" ? "ص" : "م") : value}</button>)}
          </div>
        </div>
        {time !== "0000" && time.length === 4 && !validTime && <small role="alert">{arabic ? "أدخل وقتًا من 01:00 إلى 12:59." : "Enter a time from 01:00 to 12:59."}</small>}
        <div className="exhibition-schedule-controls">
          <button type="button" onClick={() => { setTime("0000"); }}>{arabic ? "مسح" : "Clear"}</button>
          <button type="button" onClick={close}>{arabic ? "إلغاء" : "Cancel"}</button>
          <button type="button" className="primary-button" disabled={!day || !validTime} onClick={() => {
            onChange(active, `${day}T${pad(hours % 12 + (period === "PM" ? 12 : 0))}:${pad(minutes)}`);
            close();
          }}>{arabic ? "تطبيق" : "Apply"}</button>
        </div>
      </div>
    </dialog>, document.body)}
  </>;
}
