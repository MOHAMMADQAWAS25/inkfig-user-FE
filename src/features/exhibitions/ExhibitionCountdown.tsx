import { numberLocale } from "../../i18n/numberLocale";
import { useEffect, useMemo, useRef, useState } from "react";
import { Timer } from "lucide-react";
import { useI18n } from "../../i18n/I18nProvider";

const countdownLabels = {
  start: ["exhibitions.startsIn", "exhibitions.started"],
  participation: ["home.hero.closesIn", "exhibitions.closed"],
  end: ["exhibitions.endsIn", "exhibitions.ended"],
} as const;

export function ExhibitionCountdown({ eventAt, kind = "start", active = true }: {
  eventAt: string;
  kind?: keyof typeof countdownLabels;
  active?: boolean;
}) {
  const { language, t } = useI18n();
  const target = new Date(eventAt).getTime();
  const element = useRef<HTMLDivElement>(null);
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.ceil((target - Date.now()) / 1000)));
  useEffect(() => {
    if (!active || !Number.isFinite(target)) return;
    let timer = 0;
    let inView = typeof IntersectionObserver === "undefined";
    let disposed = false;
    const update = () => {
      window.clearTimeout(timer);
      if (disposed || document.hidden || !inView) return;
      const remaining = target - Date.now();
      const next = Math.max(0, Math.ceil(remaining / 1000));
      setSeconds(next);
      if (next > 0) timer = window.setTimeout(update, remaining - (next - 1) * 1000);
    };
    const observer = !inView && element.current ? new IntersectionObserver(([entry]) => {
      inView = Boolean(entry?.isIntersecting);
      update();
    }) : undefined;
    if (observer && element.current) observer.observe(element.current);
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [active, target]);
  const number = useMemo(() => new Intl.NumberFormat(numberLocale(language), { minimumIntegerDigits: 2 }), [language]);
  if (!Number.isFinite(target)) return null;
  const units = [
    [Math.floor(seconds / 86400), "exhibitions.days"],
    [Math.floor(seconds / 3600) % 24, "exhibitions.hours"],
    [Math.floor(seconds / 60) % 60, "exhibitions.minutes"],
    [seconds % 60, "exhibitions.seconds"],
  ] as const;
  const [runningLabel, finishedLabel] = countdownLabels[kind];
  return (
    <div ref={element} className="exhibition-countdown" role="timer" aria-live="off">
      <span className="exhibition-countdown-label"><Timer size={16} aria-hidden="true" />{t(seconds === 0 ? finishedLabel : runningLabel)}</span>
      {seconds > 0 && <div className="exhibition-countdown-units">{units.map(([value, label]) => <span key={label}><strong>{number.format(value)}</strong><small>{t(label)}</small></span>)}</div>}
    </div>
  );
}
