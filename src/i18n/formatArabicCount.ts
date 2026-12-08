import { numberLocale } from "./numberLocale";
const numbers = new Intl.NumberFormat(numberLocale("ar"));
const plurals = new Intl.PluralRules("ar");

const phrases = {
  votes: {
    zero: "لا توجد أصوات",
    one: "صوت واحد",
    two: "صوتان",
    few: "{count} أصوات",
    many: "{count} صوتًا",
    other: "{count} صوت",
  },
  results: {
    zero: "لا توجد نتائج",
    one: "نتيجة واحدة",
    two: "نتيجتان",
    few: "{count} نتائج",
    many: "{count} نتيجةً",
    other: "{count} نتيجة",
  },
  artworks: {
    zero: "لم تُعرض أي أعمال فنية",
    one: "عُرض عمل فني واحد",
    two: "عُرض عملان فنيان",
    few: "عُرضت {count} أعمال فنية",
    many: "عُرض {count} عملًا فنيًا",
    other: "عُرض {count} عمل فني",
  },
};

export function formatArabicCount(kind: keyof typeof phrases, count: number): string {
  return phrases[kind][plurals.select(count)].replace("{count}", numbers.format(count));
}
