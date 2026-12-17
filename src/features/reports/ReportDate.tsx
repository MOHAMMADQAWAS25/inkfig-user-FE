import { numberLocale } from "../../i18n/numberLocale";

export function ReportDate({ value, language, dateOnly = false, timeOnly = false }: {
  value: string;
  language: string;
  dateOnly?: boolean;
  timeOnly?: boolean;
}) {
  const formatted = new Intl.DateTimeFormat(numberLocale(language), {
    dateStyle: timeOnly ? undefined : language === "ar" ? "long" : "medium",
    timeStyle: dateOnly ? undefined : "short",
  }).format(new Date(value));

  return <time dateTime={value}><bdi dir={language === "ar" ? "rtl" : "ltr"}>{formatted}</bdi></time>;
}
