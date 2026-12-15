import { useEffect, useId, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CalendarDays, Trophy } from "lucide-react";
import { getEligibleExhibitions, listExhibitions, type Exhibition } from "../exhibitions/exhibitionApi";
import { exhibitionEnd, exhibitionPeriod } from "../exhibitions/exhibitionPeriod";
import { numberLocale } from "../../i18n/numberLocale";
import { usePreviewImage } from "../works/usePreviewImage";
import { useAuth } from "../auth/AuthContext";
import { HomeGalleryWall } from "./HomeGalleryWall";
import { HomeHeroPaper } from "./HomeHeroPaper";
import { useI18n } from "../../i18n/I18nProvider";
import "./homeTypographyHero.css";

async function loadExhibitions(signal: AbortSignal) {
  const exhibitions = new Map<string, Exhibition>();
  const cursors = new Set<number>();
  let cursor: number | null = 0;
  while (cursor !== null) {
    signal.throwIfAborted();
    if (cursors.has(cursor)) throw new Error("The exhibition list repeated a page.");
    cursors.add(cursor);
    const page = await listExhibitions(cursor, "featured", signal);
    for (const exhibition of page.items) exhibitions.set(exhibition.exhibition_id, exhibition);
    cursor = page.next_cursor;
  }
  return [...exhibitions.values()];
}

function isParticipationOpen(exhibition: Exhibition, now: number) {
  return exhibitionPeriod(exhibition, now) === "upcoming"
    && now >= Date.parse(exhibition.participation_opens_at)
    && now < Date.parse(exhibition.participation_closes_at);
}

function participationRemaining(closesAt: number, now: number, language: string) {
  const remaining = Math.max(0, Math.ceil((closesAt - now) / 1_000));
  const days = Math.floor(remaining / 86_400);
  const format = new Intl.NumberFormat(numberLocale(language), { minimumIntegerDigits: 2 });
  const clock = [Math.floor(remaining / 3_600) % 24, Math.floor(remaining / 60) % 60, remaining % 60].map(value => format.format(value)).join(":");
  if (!days) return clock;
  const day = new Intl.NumberFormat(numberLocale(language), { style: "unit", unit: "day", unitDisplay: "short" });
  return `${day.format(days)} ${clock}`;
}

function ExhibitionImage({ event, active }: { event: Exhibition; active: boolean }) {
  const image = event.logo_url || event.banner_url;
  const [failed, setFailed] = useState<string>();
  const preview = usePreviewImage(image || "", event.logo_url ? null : event.banner_sizes,
    "(max-width: 767px) 32vw, (max-width: 1200px) 40vw, 510px");
  return image && failed !== image
    ? <img className="home-exhibition-logo" {...preview.attributes} alt="" loading={active ? "eager" : "lazy"}
        decoding="async" draggable={false} onError={() => preview.onFailure(setFailed)}/>
    : null;
}

export function HomeTypographyHero() {
  const headingId = useId();
  const { language, t } = useI18n();
  const { session } = useAuth();
  const [slideId, setSlideId] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now);
  const [focusWithin, setFocusWithin] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  const { data: exhibitions = [] } = useQuery({
    queryKey: ["home-banner-exhibitions"],
    queryFn: ({ signal }) => loadExhibitions(signal),
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
  const scheduled = exhibitions.filter(event => exhibitionPeriod(event, now) !== "past");
  const past = exhibitions.filter(event => exhibitionPeriod(event, now) === "past")
    .sort((a, b) => Date.parse(exhibitionEnd(b)) - Date.parse(exhibitionEnd(a)));
  const events = scheduled.length ? scheduled : past.slice(0, 1);
  const exhibit = events.find(event => event.exhibition_id === slideId);
  const slideOrder = JSON.stringify([null, ...events.map(event => event.exhibition_id)]);

  useEffect(() => {
    // Only tick every second for a visible participation countdown.
    const boundaries = exhibitions.flatMap(event => [
      event.event_at, exhibitionEnd(event), event.participation_opens_at, event.participation_closes_at,
    ]).map(value => Date.parse(value)).filter(value => value > now);
    const deadline = exhibit && Date.parse(exhibit.participation_closes_at);
    const next = Math.min(...boundaries, deadline && deadline > now ? now + 1_000 : Infinity);
    if (!Number.isFinite(next)) return;
    const timer = window.setTimeout(() => setNow(Date.now()),
      Math.min(2_147_483_647, Math.max(0, next - Date.now())));
    return () => window.clearTimeout(timer);
  }, [exhibitions, exhibit, now]);

  useEffect(() => {
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!preference) return;
    const update = () => setReducedMotion(preference.matches);
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const ids: (string | null)[] = JSON.parse(slideOrder);
    if (ids.length < 2 || reducedMotion || focusWithin) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        setNow(Date.now());
        setSlideId(id => ids[(Math.max(0, ids.indexOf(id)) + 1) % ids.length]);
      }
    }, 6_000);
    return () => window.clearInterval(timer);
  }, [slideOrder, reducedMotion, focusWithin]);

  function move(direction: number) {
    setNow(Date.now());
    const ids: (string | null)[] = JSON.parse(slideOrder);
    setSlideId(id => ids[(Math.max(0, ids.indexOf(id)) + direction + ids.length) % ids.length]);
  }

  const date = useMemo(() => new Intl.DateTimeFormat(numberLocale(language), { dateStyle: "long", timeZone: "Asia/Hebron" }), [language]);
  const open = Boolean(exhibit && isParticipationOpen(exhibit, now));
  const userId = session?.userId;
  const checkEligibility = Boolean(userId && open && session?.permissions.includes("exhibitions.participate"));
  const { data: eligible } = useQuery({
    queryKey: ["home-banner-eligibility", userId, exhibit?.exhibition_id],
    queryFn: async ({ signal }) => Boolean((await getEligibleExhibitions(0, exhibit?.exhibition_id, signal)).items.length),
    enabled: checkEligibility,
    retry: false,
    staleTime: 15_000,
  });
  const canParticipate = checkEligibility && eligible;
  const exhibitionPath = exhibit && `/${language}/exhibition/${exhibit.exhibition_id}`;
  const guestUpcoming = !session && Boolean(exhibit && exhibitionPeriod(exhibit, now) === "upcoming");
  const actionPath = guestUpcoming ? `/${language}/login`
    : open && canParticipate ? `/${language}/upload?exhibition=${exhibit?.exhibition_id}` : exhibitionPath;
  const actionLabel = guestUpcoming ? t("auth.signIn")
    : open && canParticipate ? t("exhibitions.participateAction") : t("home.hero.exploreExhibition");

  return (
    <div className="home-hero-slides" onFocus={() => setFocusWithin(true)} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false);
    }}>
      <section className="home-typography-hero" aria-labelledby={headingId} data-active={!exhibit}
        inert={Boolean(exhibit)} aria-hidden={Boolean(exhibit)}>
        <HomeHeroPaper/>
        <HomeGalleryWall/>
        <div className="home-typography-copy">
          <h1 id={headingId}>
            <span>{t("home.hero.headlineLead")}</span>{" "}
            <span><strong>{t("home.hero.headlineAccent")}</strong>{" "}{t("home.hero.headlineEnd")}</span>
          </h1>
          <p>{t("home.hero.description")}</p>
          <div className="home-wall-actions">
            <a className="home-typography-cta" href="#home-artwork-filters">{t("home.hero.explore")}</a>
            {!session && <Link to={`/${language}/login`} className="home-typography-cta">{t("auth.signIn")}</Link>}
          </div>
        </div>
      </section>
      {events.map(event => {
        const active = event.exhibition_id === exhibit?.exhibition_id;
        const period = exhibitionPeriod(event, now);
        const deadline = Date.parse(event.participation_closes_at);
        const eventPath = `/${language}/exhibition/${event.exhibition_id}`;
        return (
          <section key={event.exhibition_id} className="home-exhibition-slide" data-active={active}
            inert={!active} aria-hidden={!active}>
            <p className="home-exhibition-kicker"><Trophy aria-hidden="true" size={16}/>{t("home.hero.exhibition")}</p>
            <div className="home-exhibition-copy">
              <h2><bdi>{event.name}</bdi></h2>
              <p className="home-exhibition-period">
                {t(period === "current" ? "exhibitions.currentBadge" : period === "upcoming" ? "home.hero.upcoming" : "exhibitions.pastBadge")}
              </p>
              <p><CalendarDays aria-hidden="true" size={17}/><time dateTime={event.event_at}>{date.format(new Date(event.event_at))}</time></p>
              {period === "upcoming" && Number.isFinite(deadline) && (
                <p className="home-exhibition-countdown">
                  {deadline > now ? <>{t("home.hero.closesIn")} <bdi>{participationRemaining(deadline, now, language)}</bdi></>
                    : t("exhibitions.closed")}
                </p>
              )}
              <Link className="home-typography-cta" to={active ? actionPath ?? eventPath : eventPath}>
                {active ? actionLabel : t("home.hero.exploreExhibition")}<ArrowRight aria-hidden="true" size={17}/>
              </Link>
            </div>
            <ExhibitionImage event={event} active={active}/>
          </section>
        );
      })}
      {events.length > 0 && <div className="home-hero-arrows">
        <button type="button" aria-label={t("home.hero.previous")} onClick={() => move(-1)}>
          <ArrowLeft aria-hidden="true" size={19}/>
        </button>
        <button type="button" aria-label={t("home.hero.next")} onClick={() => move(1)}>
          <ArrowRight aria-hidden="true" size={19}/>
        </button>
      </div>}
    </div>
  );
}
