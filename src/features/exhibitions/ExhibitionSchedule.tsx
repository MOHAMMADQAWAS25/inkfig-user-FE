import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { numberLocale } from "../../i18n/numberLocale";
import "./exhibitionSchedule.css";

const fields = ["participation_opens_at", "participation_closes_at", "event_at", "event_ends_at"] as const;
type Field = typeof fields[number];
const pad = (number: number) => String(number).padStart(2, "0");
const dateValue = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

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
  const [showMonthList, setShowMonthList] = useState(false);
  const monthListId = useId();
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
    setShowMonthList(false);
    setActive(field);
  }

  const hours = Number(time.slice(0, 2));
  const minutes = Number(time.slice(2));
  const validTime = time.length === 4 && hours >= 1 && hours <= 12 && minutes <= 59;
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1).getDay();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const displayTime = time ? (time.length <= 2 ? time : `${time.slice(0, 2)}:${time.slice(2)}`) : "";
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2026, 0, 4 + index)),
  );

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
        <div className="exhibition-schedule-month">
          <button type="button" aria-label={arabic ? "الشهر السابق" : "Previous month"} onClick={() => setMonth(new Date(year, monthIndex - 1, 1))}><ChevronLeft size={20}/></button>
          <button type="button" className="exhibition-schedule-month-heading" id={monthListId + "-toggle"} aria-expanded={showMonthList}
            aria-controls={showMonthList ? monthListId : undefined} onClick={() => setShowMonthList(open => !open)}>
            {new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month)}
          </button>
          <button type="button" aria-label={arabic ? "الشهر التالي" : "Next month"} onClick={() => setMonth(new Date(year, monthIndex + 1, 1))}><ChevronRight size={20}/></button>
        </div>
        {showMonthList && <div className="exhibition-schedule-month-list" id={monthListId}>
          <label>
            {arabic ? "\u0627\u0644\u0633\u0646\u0629" : "Year"}
            <select value={year} onChange={event => setMonth(new Date(Number(event.target.value), monthIndex, 1))}>
              {Array.from({ length: 201 }, (_, index) => new Date().getFullYear() - 100 + index)
                .concat(year).filter((value, index, years) => years.indexOf(value) === index)
                .sort((a, b) => a - b)
                .map(value => <option key={value} value={value}>{value}</option>)}
            </select>
          </label>
          <div className="exhibition-schedule-month-options">
            {Array.from({ length: 12 }, (_, index) => <button key={index} type="button"
              aria-pressed={monthIndex === index} onClick={() => {
                setMonth(new Date(year, index, 1));
                setShowMonthList(false);
                document.getElementById(monthListId + "-toggle")?.focus();
              }}>
              {new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date(year, index, 1))}
            </button>)}
          </div>
        </div>}
        <div className="exhibition-schedule-calendar" hidden={showMonthList}>
          {weekdays.map((name, index) => <small key={index}>{name}</small>)}
          {Array.from({ length: first }, (_, index) => <span key={`blank-${index}`}/>)}
          {Array.from({ length: days }, (_, index) => {
            const n = index + 1;
            const date = new Date(year, monthIndex, n);
            const value = dateValue(date);
            return <button key={n} type="button" aria-label={new Intl.DateTimeFormat(locale, { dateStyle: "full" }).format(date)}
              aria-pressed={day === value} onClick={() => setDay(value)}>{n}</button>;
          })}
        </div>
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
