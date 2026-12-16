import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useState } from "react";
import { numberLocale } from "../../i18n/numberLocale";

const pad = (number: number) => String(number).padStart(2, "0");
const dateValue = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export function CalendarGrid({ language, month, setMonth, day, setDay, maxDate }: {
  language: "en" | "ar";
  month: Date;
  setMonth: (value: Date) => void;
  day: string;
  setDay: (value: string) => void;
  maxDate?: string;
}) {
  const arabic = language === "ar";
  const locale = numberLocale(language);
  const [showMonthList, setShowMonthList] = useState(false);
  const monthListId = useId();
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1).getDay();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const maxYear = maxDate ? Number(maxDate.slice(0, 4)) : undefined;
  function changeMonth(year: number, index: number) {
    const next = new Date(year, index, 1);
    setMonth(maxDate && dateValue(next) > maxDate ? new Date(maxDate.slice(0, 7) + "-01T00:00") : next);
  }
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    new Intl.DateTimeFormat(locale, { weekday: "short" }).format(new Date(2026, 0, 4 + index)),
  );

  return <>
    <div className="exhibition-schedule-month">
      <button type="button" aria-label={arabic ? "الشهر السابق" : "Previous month"} onClick={() => changeMonth(year, monthIndex - 1)}><ChevronLeft size={20}/></button>
      <button type="button" className="exhibition-schedule-month-heading" id={monthListId + "-toggle"} aria-expanded={showMonthList}
        aria-controls={showMonthList ? monthListId : undefined} onClick={() => setShowMonthList(open => !open)}>
        {new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month)}
      </button>
      <button type="button" aria-label={arabic ? "الشهر التالي" : "Next month"} disabled={Boolean(maxDate && dateValue(new Date(year, monthIndex + 1, 1)) > maxDate)} onClick={() => changeMonth(year, monthIndex + 1)}><ChevronRight size={20}/></button>
    </div>
    {showMonthList && <div className="exhibition-schedule-month-list" id={monthListId}>
      <label>
        {arabic ? "\u0627\u0644\u0633\u0646\u0629" : "Year"}
        <select value={year} onChange={event => changeMonth(Number(event.target.value), monthIndex)}>
          {Array.from({ length: 201 }, (_, index) => new Date().getFullYear() - 100 + index)
            .concat(year).filter((value, index, years) => years.indexOf(value) === index)
            .filter(value => maxYear === undefined || value <= maxYear)
            .sort((a, b) => maxDate ? b - a : a - b)
            .map(value => <option key={value} value={value}>{value}</option>)}
        </select>
      </label>
      <div className="exhibition-schedule-month-options">
        {Array.from({ length: 12 }, (_, index) => <button key={index} type="button"
          aria-pressed={monthIndex === index} disabled={Boolean(maxDate && dateValue(new Date(year, index, 1)) > maxDate)} onClick={() => {
            changeMonth(year, index);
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
          aria-pressed={day === value} disabled={Boolean(maxDate && value > maxDate)} onClick={() => setDay(value)}>{n}</button>;
      })}
    </div>
  </>;
}
